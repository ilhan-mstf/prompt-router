#!/usr/bin/env node

/**
 * scripts/audit-site.js — Production HTML, Schema, A11y & Locale Audit
 *
 * Verifies all 36 production HTML pages (excluding mockup.html & google*.html),
 * plus js/locales.js, js/lib-locales.js, js/prompt.js, and _worker.js.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VALID_LIBS, SUPPORTED_LANGS, APP_LOCALES } from '../js/lib-locales.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const APP_PAGES = ['index.html', ...VALID_LIBS.map(l => `${l}.html`)];
const PROD_PAGES = fs.readdirSync(ROOT)
  .filter(f => f.endsWith('.html') && f !== 'mockup.html' && f !== '404.html' && !f.startsWith('google'))
  .sort();

const errors = [];
function check(cond, msg) {
  if (!cond) errors.push(msg);
}

// Helper: find any <button>...</button> containing <div
function findDivInButton(text) {
  const matches = [];
  const re = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (/<div\b/i.test(m[1])) {
      matches.push(m[0].slice(0, 100));
    }
  }
  return matches;
}

console.log(`🔍 Auditing ${PROD_PAGES.length} production HTML pages & locale bundles...\n`);
check(PROD_PAGES.length === 36, `Expected 36 production HTML pages, found ${PROD_PAGES.length}`);

// 1. Zero <div> inside <button> across all 36 pages, js/prompt.js, and _worker.js
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  const htmlWithoutScript = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const staticViolations = findDivInButton(htmlWithoutScript);
  check(staticViolations.length === 0, `[${page}] Found <div> inside <button>: ${staticViolations[0] || ''}`);
  // Also check inline template strings inside <script> (e.g. renderCards)
  check(!/<button\b[^>]*>[^\n]*<div\b/.test(html), `[${page}] Found inline template <div> inside <button>`);
}
for (const jsFile of ['js/prompt.js', '_worker.js']) {
  const code = fs.readFileSync(path.join(ROOT, jsFile), 'utf-8');
  const templateButtons = findDivInButton(code);
  check(templateButtons.length === 0, `[${jsFile}] Found <div> inside <button> template: ${templateButtons[0] || ''}`);
}

// 2. Zero .material-symbols-outlined missing aria-hidden="true"
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  check(
    !/<span\s+class="material-symbols-outlined(?![^>]*aria-hidden="true")[^>]*>/.test(html),
    `[${page}] Found .material-symbols-outlined missing aria-hidden="true"`
  );
}
for (const jsFile of ['js/prompt.js', '_worker.js']) {
  const code = fs.readFileSync(path.join(ROOT, jsFile), 'utf-8');
  check(
    !/<span\s+class="material-symbols-outlined(?![^>]*aria-hidden="true")[^>]*>/.test(code),
    `[${jsFile}] Found .material-symbols-outlined missing aria-hidden="true"`
  );
}

// 3. Zero hidden FAQPage schemas on index.html; valid JSON-LD parsing on all 36 pages
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  const ldScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  check(ldScripts.length >= 1, `[${page}] Missing JSON-LD structured data`);
  for (const m of ldScripts) {
    let parsed = null;
    try {
      parsed = JSON.parse(m[1]);
    } catch (err) {
      check(false, `[${page}] Invalid JSON-LD: ${err.message}`);
    }
    if (page === 'index.html' && parsed) {
      const types = Array.isArray(parsed['@graph'])
        ? parsed['@graph'].map(n => n['@type'])
        : [parsed['@type']];
      check(!types.includes('FAQPage'), '[index.html] Must not contain hidden FAQPage JSON-LD');
    }
  }
}

// 4. hreflang (exactly 8, no duplicates) + og:locale + og:image:alt present
for (const page of APP_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  const hreflangs = html.match(/rel="alternate"\s+hreflang="/g) || [];
  check(hreflangs.length === SUPPORTED_LANGS.length + 1, `[${page}] Expected ${SUPPORTED_LANGS.length + 1} hreflang tags, found ${hreflangs.length}`);
  check(html.includes('hreflang="x-default"'), `[${page}] Missing hreflang="x-default"`);
  for (const lang of SUPPORTED_LANGS) {
    check(html.includes(`hreflang="${lang}"`), `[${page}] Missing hreflang="${lang}"`);
  }
  check(html.includes('property="og:image:alt"'), `[${page}] Missing og:image:alt`);
}
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  check(html.includes('property="og:locale"'), `[${page}] Missing og:locale`);
}
for (const lib of VALID_LIBS) {
  const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
  check(html.includes('id="lbl-prompt"') && html.includes('class="sr-only" id="lbl-prompt"'), `[${lib}.html] #lbl-prompt should use class="sr-only"`);
}
const page404 = path.join(ROOT, '404.html');
check(fs.existsSync(page404), 'Missing 404.html');
if (fs.existsSync(page404)) {
  const h404 = fs.readFileSync(page404, 'utf-8');
  check(h404.includes('noindex'), '[404.html] Missing noindex meta');
  check(/<main\b[^>]*\bid="main-content"/.test(h404), '[404.html] Missing <main id="main-content">');
}

// 5. /faq present in .footer-links on all 36 pages
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  const footerMatch = html.match(/<nav\s+class="footer-links"[^>]*>([\s\S]*?)<\/nav>/);
  check(Boolean(footerMatch), `[${page}] Missing .footer-links nav`);
  if (footerMatch) {
    check(footerMatch[1].includes('href="/faq"'), `[${page}] Missing /faq link in .footer-links`);
  }
}

// 6. Skip link + <main ... id="main-content"> present on all 36 pages
for (const page of PROD_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  check(html.includes('href="#main-content" class="skip"'), `[${page}] Missing skip link to #main-content`);
  check(/<main\b[^>]*\bid="main-content"/.test(html), `[${page}] Missing <main id="main-content">`);
}

// 7. Monotonic headings (zero h1 -> h3 skips) across all 36 pages
for (const page of PROD_PAGES) {
  const clean = fs.readFileSync(path.join(ROOT, page), 'utf-8').replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
  const levels = [...clean.matchAll(/<h([1-6])\b/g)].map(m => +m[1]);
  check(levels[0] === 1, `[${page}] First heading should be h1, got h${levels[0]}`);
  for (let i = 1; i < levels.length; i++) {
    check(levels[i] <= levels[i - 1] + 1, `[${page}] Skips heading level h${levels[i - 1]} -> h${levels[i]}`);
  }
}

// 8. All 7 locales in LOCALES and APP_LOCALES share identical key sets and zero leftover typos
const localesRaw = fs.readFileSync(path.join(ROOT, 'js/locales.js'), 'utf-8');
const LOCALES = new Function(`${localesRaw}; return LOCALES;`)();

const clientEnKeys = Object.keys(LOCALES.en).sort();
const appEnKeys = Object.keys(APP_LOCALES.en).sort();

for (const lang of SUPPORTED_LANGS) {
  check(Boolean(LOCALES[lang]), `LOCALES missing language: ${lang}`);
  if (LOCALES[lang]) {
    const keys = Object.keys(LOCALES[lang]).sort();
    check(JSON.stringify(keys) === JSON.stringify(clientEnKeys), `LOCALES.${lang} key mismatch vs en`);
  }
  check(Boolean(APP_LOCALES[lang]), `APP_LOCALES missing language: ${lang}`);
  if (APP_LOCALES[lang]) {
    const keys = Object.keys(APP_LOCALES[lang]).sort();
    check(JSON.stringify(keys) === JSON.stringify(appEnKeys), `APP_LOCALES.${lang} key mismatch vs en`);
  }
}

// Zero leftover typos: "karşıstır" anywhere, or Portuguese "avanzados"
const ptClientStr = JSON.stringify(LOCALES.pt || {});
const ptAppStr = JSON.stringify(APP_LOCALES.pt || {});
check(!ptClientStr.includes('avanzados'), 'LOCALES.pt contains Spanish typo "avanzados"');
check(!ptAppStr.includes('avanzados'), 'APP_LOCALES.pt contains Spanish typo "avanzados"');
check(!JSON.stringify(LOCALES).includes('karşıstır'), 'LOCALES contains typo "karşıstır"');
check(!JSON.stringify(APP_LOCALES).includes('karşıstır'), 'APP_LOCALES contains typo "karşıstır"');

if (errors.length > 0) {
  console.error(`❌ Site audit failed with ${errors.length} issue(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('  ✓ 0 <div> inside <button> violations');
console.log('  ✓ 0 .material-symbols-outlined missing aria-hidden="true"');
console.log('  ✓ Valid JSON-LD across all 36 pages (0 hidden FAQPage on index.html)');
console.log('  ✓ Complete hreflang, og:locale & og:image:alt on all 14 app/library pages');
console.log('  ✓ /faq footer link, skip link & <main id="main-content"> on all 36 pages');
console.log('  ✓ Monotonic headings on all 36 pages');
console.log('  ✓ 100% key parity & zero typos across all 7 locales (LOCALES + APP_LOCALES)');
console.log('\n🎉 Site audit passed with 0 errors!');
