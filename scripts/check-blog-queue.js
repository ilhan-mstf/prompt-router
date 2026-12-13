#!/usr/bin/env node

/**
 * scripts/check-blog-queue.js — Non-destructive dry-run validator for origin/queue/* branches
 *
 * Inspects every queued blog branch in git without modifying the working tree,
 * simulates publish-next-post.js date-stamping + sync-pages.js M3 upgrade, and
 * validates HTML, SEO metadata, landmarks, headings, and JSON-LD compatibility.
 */

import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transformBlogOrFaqHtml } from './sync-pages.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function runGit(cmd) {
  return execSync(cmd, { cwd: ROOT, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
}

function findDivInButton(text) {
  const re = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (/<div\b/i.test(m[1])) return true;
  }
  return false;
}

function checkQueuedPosts() {
  try {
    runGit('git fetch origin --prune');
  } catch (err) {
    console.warn(`[queue-check] Warning: git fetch origin failed (${err.message})`);
  }

  const branches = runGit('git branch -r')
    .split('\n')
    .map(b => b.trim())
    .filter(b => b.startsWith('origin/queue/'))
    .sort();

  if (branches.length === 0) {
    console.log('ℹ️  No remote queue/* branches found.');
    return;
  }

  console.log(`📬 Auditing ${branches.length} queued blog branches against M3 & SEO rules...\n`);

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayHuman = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const rows = [];
  let hasFailures = false;

  for (const branch of branches) {
    const shortBranch = branch.replace(/^origin\//, '');
    const changed = runGit(`git diff --name-only origin/main...${branch}`)
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const blogFiles = changed.filter(f => f.startsWith('blog-') && f.endsWith('.html'));

    if (blogFiles.length !== 1) {
      hasFailures = true;
      rows.push({ branch: shortBranch, file: blogFiles.join(', ') || 'none', ok: false, issues: `Expected 1 blog-*.html, got ${blogFiles.length}` });
      continue;
    }

    const file = blogFiles[0];
    const rawHtml = runGit(`git show ${branch}:${file}`);

    // Simulate publish-next-post.js date stamping + sync-pages.js transformBlogOrFaqHtml
    const stamped = rawHtml
      .replace(/(<meta\s+property="article:published_time"\s+content=")[^"]*(")/i, `$1${todayIso}$2`)
      .replace(/("datePublished"\s*:\s*")[^"]*(")/g, `$1${todayIso}$2`)
      .replace(/("dateModified"\s*:\s*")[^"]*(")/g, `$1${todayIso}$2`)
      .replace(/(<span\s+class="article-date">)[^<]*(<\/span>)/i, `$1${todayHuman}$2`);

    const upgraded = transformBlogOrFaqHtml(stamped, file);
    const issues = [];

    // Heading hierarchy & single H1
    const clean = upgraded.replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
    const levels = [...clean.matchAll(/<h([1-6])\b/g)].map(m => +m[1]);
    if (levels.filter(l => l === 1).length !== 1) issues.push('h1 count != 1');
    if (levels[0] !== 1) issues.push(`first heading h${levels[0]}`);
    for (let i = 1; i < levels.length; i++) {
      if (levels[i] > levels[i - 1] + 1) issues.push(`skip h${levels[i - 1]}->h${levels[i]}`);
    }

    // Required M3 & SEO structural elements
    if (!upgraded.includes('href="#main-content" class="skip"')) issues.push('missing .skip');
    if (!/<main\b[^>]*\bid="main-content"/.test(upgraded)) issues.push('missing <main id="main-content">');
    if (!upgraded.includes('<a href="/stocks">Libraries</a>')) issues.push('topbar missing /stocks Libraries');
    if (!upgraded.includes('href="/faq"')) issues.push('footer missing /faq');
    if (!upgraded.includes('https://grok.com')) issues.push('footer missing grok.com');
    if (!upgraded.includes('width="140" height="105"')) issues.push('clumsy.svg != 140x105');
    if (!upgraded.includes('Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300')) issues.push('legacy font URL');
    if (!upgraded.includes('property="og:locale"')) issues.push('missing og:locale');
    if (!upgraded.includes('property="og:image:alt"')) issues.push('missing og:image:alt');
    if (!upgraded.includes('class="related-libs"')) issues.push('missing related-libs');
    if (!upgraded.includes(`"datePublished": "${todayIso}"`)) issues.push('datePublished stamp failed');
    if (findDivInButton(upgraded)) issues.push('<div> inside <button>');

    const footerGridMatch = upgraded.match(/<nav\s+class="footer-grid"[^>]*>([\s\S]*?)<\/nav>/i);
    if (!footerGridMatch || !footerGridMatch[1].trim().startsWith('<a href="/stocks">')) {
      issues.push('footer-grid /stocks not first');
    }

    // JSON-LD parse & BreadcrumbList / Organization check
    const ldScripts = [...upgraded.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let hasOrgAuthor = false;
    let hasBreadcrumb = false;
    for (const m of ldScripts) {
      try {
        const parsed = JSON.parse(m[1]);
        const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
        for (const n of nodes) {
          if (n['@type'] === 'BlogPosting' && n.author && n.author['@type'] === 'Organization') hasOrgAuthor = true;
          if (n['@type'] === 'BreadcrumbList') hasBreadcrumb = true;
        }
      } catch (err) {
        issues.push(`JSON-LD error: ${err.message}`);
      }
    }
    if (!hasOrgAuthor) issues.push('BlogPosting author != Organization');
    if (!hasBreadcrumb) issues.push('missing BreadcrumbList');

    // Verify extractable title & description for blog.html card generation
    const h1Title = upgraded.match(/<h1 class="article-title">([\s\S]*?)<\/h1>/);
    const metaDesc = upgraded.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    if (!h1Title || !h1Title[1].trim()) issues.push('missing article-title');
    if (!metaDesc || !metaDesc[1].trim()) issues.push('missing meta description');

    if (issues.length > 0) hasFailures = true;
    rows.push({
      branch: shortBranch,
      file,
      ok: issues.length === 0,
      issues: issues.length ? issues.join('; ') : 'M3 + SEO + JSON-LD OK',
    });
  }

  console.table(rows);
  if (hasFailures) {
    console.error('❌ One or more queued blog branches failed M3 compatibility checks.');
    process.exit(1);
  }
  console.log(`\n✅ All ${branches.length} queued blog branches passed M3 & SEO simulation!`);
}

checkQueuedPosts();
