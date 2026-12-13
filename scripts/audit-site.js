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
import { LIB_LOCALES, VALID_LIBS, SUPPORTED_LANGS, APP_LOCALES } from '../js/lib-locales.js';
import PROMPTS_I18N from '../data/prompts/index.js';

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

const BLOG_POSTS = PROD_PAGES.filter(f => f.startsWith('blog-') && f.endsWith('.html'));
const EXPECTED_PROD_PAGES = 1 + VALID_LIBS.length + 2 + BLOG_POSTS.length;

console.log(`🔍 Auditing ${PROD_PAGES.length} production HTML pages & locale bundles...\n`);
check(BLOG_POSTS.length >= 20, `Expected at least 20 blog posts, found ${BLOG_POSTS.length}`);
check(PROD_PAGES.length === EXPECTED_PROD_PAGES, `Expected ${EXPECTED_PROD_PAGES} production HTML pages, found ${PROD_PAGES.length}`);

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

// 9. Material Symbols icon_names= full glyph parity across all 14 app/library pages, js/prompt.js & _worker.js
const usedGlyphs = new Set(['info', 'check_circle', 'bolt', 'arrow_outward', 'star', 'delete', 'language', 'expand_more', 'check']);
for (const page of APP_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  for (const m of html.matchAll(/<span\s+class="material-symbols-outlined[^"]*"[^>]*>([^<]+)<\/span>/g)) {
    const glyph = m[1].trim();
    if (glyph) usedGlyphs.add(glyph);
  }
}
const promptJsCode = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
for (const m of promptJsCode.matchAll(/<span\s+class="material-symbols-outlined[^"]*"[^>]*>([^<${}]+)<\/span>/g)) {
  const glyph = m[1].trim();
  if (glyph) usedGlyphs.add(glyph);
}
const workerJsCode = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf-8');
for (const m of workerJsCode.matchAll(/<span\s+class="material-symbols-outlined[^"]*"[^>]*>([^<${}]+)<\/span>/g)) {
  const glyph = m[1].trim();
  if (glyph) usedGlyphs.add(glyph);
}
const libIconsMatch = workerJsCode.match(/const\s+LIB_MATERIAL_ICONS\s*=\s*(\{[\s\S]*?\});/);
check(Boolean(libIconsMatch), '[_worker.js] Missing LIB_MATERIAL_ICONS');
if (libIconsMatch) {
  const libIcons = new Function(`return ${libIconsMatch[1]}`)();
  Object.values(libIcons).forEach(g => usedGlyphs.add(g));
}
usedGlyphs.add('auto_stories');

for (const page of APP_PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
  const iconUrls = [...html.matchAll(/fonts\.googleapis\.com\/css2\?[^"]*icon_names=([a-z0-9_,]+)/g)];
  check(iconUrls.length >= 1, `[${page}] Missing Material Symbols icon_names= URL`);
  for (const m of iconUrls) {
    const declared = new Set(m[1].split(',').map(s => s.trim()).filter(Boolean));
    for (const glyph of usedGlyphs) {
      check(declared.has(glyph), `[${page}] Material Symbols icon_names= missing glyph "${glyph}"`);
    }
  }
}

// 10. SERP Length Guards (title <= 65, desc/metaDesc <= 160)
for (const lib of VALID_LIBS) {
  for (const lang of SUPPORTED_LANGS) {
    const meta = LIB_LOCALES[lib] && LIB_LOCALES[lib][lang];
    check(Boolean(meta), `LIB_LOCALES.${lib}.${lang} missing`);
    if (meta) {
      check(meta.title.length <= 65, `[LIB_LOCALES.${lib}.${lang}] title exceeds 65 chars (${meta.title.length}): ${meta.title}`);
      check(meta.desc.length <= 160, `[LIB_LOCALES.${lib}.${lang}] desc exceeds 160 chars (${meta.desc.length})`);
    }
  }
}
for (const lang of SUPPORTED_LANGS) {
  const meta = APP_LOCALES[lang];
  check(Boolean(meta), `APP_LOCALES.${lang} missing`);
  if (meta) {
    check(meta.title.length <= 65, `[APP_LOCALES.${lang}] title exceeds 65 chars (${meta.title.length}): ${meta.title}`);
    check(meta.metaDesc.length <= 160, `[APP_LOCALES.${lang}] metaDesc exceeds 160 chars (${meta.metaDesc.length})`);
  }
}

// 11. Zero Nested [... [ ... ] ...] Placeholders + 12. Zero Stale Years + 13. Static #prompt-cards <-> *_PROMPTS Parity
const NESTED_BRACKET_RE = /\[[^\[\]]*\[/;
const STALE_YEAR_RE = /\b(?:2025|2026|4T25|1T26|2T26)\b/i;

function decodeBasicEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

let totalEnPrompts = 0;
let totalI18nPrompts = 0;

for (const lib of VALID_LIBS) {
  const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
  const promptVarMatch = html.match(/const\s+[A-Z_]+PROMPTS\s*=\s*(\[\s*\{[\s\S]*?\n\]);/);
  check(Boolean(promptVarMatch), `[${lib}.html] Could not parse inline *_PROMPTS`);
  if (!promptVarMatch) continue;

  const groups = new Function(`return ${promptVarMatch[1]}`)();
  const jsTitles = [];

  for (const g of groups) {
    check(!STALE_YEAR_RE.test(g.cat || ''), `[${lib}.html] Stale year in category "${g.cat}"`);
    for (const p of g.prompts) {
      totalEnPrompts++;
      jsTitles.push(p.title);
      check(!NESTED_BRACKET_RE.test(p.text || ''), `[${lib}.html] Nested [ placeholder in "${p.title}"`);
      check(!NESTED_BRACKET_RE.test(p.title || ''), `[${lib}.html] Nested [ placeholder in title "${p.title}"`);
      check(!STALE_YEAR_RE.test(`${p.title} ${p.text}`), `[${lib}.html] Stale year in prompt "${p.title}"`);
    }
  }

  // 13. Static #cats & #prompt-cards <-> inline *_PROMPTS parity
  const expectedCount = lib === 'dev' ? 28 : lib === 'stocks' ? 32 : 24;
  check(jsTitles.length === expectedCount, `[${lib}.html] Expected ${expectedCount} inline prompts, found ${jsTitles.length}`);

  const catsBlockMatch = html.match(/<div class="cats" id="cats"[^>]*>([\s\S]*?)<\/div>/);
  check(Boolean(catsBlockMatch), `[${lib}.html] Missing static #cats container`);
  if (catsBlockMatch) {
    const staticCats = [...catsBlockMatch[1].matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)]
      .map(m => decodeBasicEntities(m[1].trim()));
    const expectedCats = ['All', ...groups.map(g => g.cat)];
    check(
      JSON.stringify(staticCats) === JSON.stringify(expectedCats),
      `[${lib}.html] Static #cats buttons do not match inline *_PROMPTS categories 1:1`
    );
  }

  const cardsBlockMatch = html.match(/<div class="prompt-cards" id="prompt-cards">([\s\S]*?)<\/div>/);
  check(Boolean(cardsBlockMatch), `[${lib}.html] Missing static #prompt-cards container`);
  if (cardsBlockMatch) {
    const staticTitles = [...cardsBlockMatch[1].matchAll(/class="prompt-card-title">([\s\S]*?)<\/span>/g)]
      .map(m => decodeBasicEntities(m[1].trim()));
    check(staticTitles.length === expectedCount, `[${lib}.html] Expected ${expectedCount} static #prompt-cards, found ${staticTitles.length}`);
    check(
      JSON.stringify(staticTitles) === JSON.stringify(jsTitles),
      `[${lib}.html] Static #prompt-cards titles do not match inline *_PROMPTS 1:1`
    );
  }
}
check(totalEnPrompts === 324, `Expected 324 EN library prompts, audited ${totalEnPrompts}`);

for (const lang of SUPPORTED_LANGS.filter(l => l !== 'en')) {
  for (const lib of VALID_LIBS) {
    const groups = (PROMPTS_I18N[lang] && PROMPTS_I18N[lang][lib]) || [];
    for (const g of groups) {
      check(!STALE_YEAR_RE.test(g.cat || ''), `[data/prompts/${lang}.js:${lib}] Stale year in category "${g.cat}"`);
      for (const p of g.prompts) {
        totalI18nPrompts++;
        check(!NESTED_BRACKET_RE.test(p.text || ''), `[data/prompts/${lang}.js:${lib}] Nested [ placeholder in "${p.title}"`);
        check(!NESTED_BRACKET_RE.test(p.title || ''), `[data/prompts/${lang}.js:${lib}] Nested [ placeholder in title "${p.title}"`);
        check(!STALE_YEAR_RE.test(`${p.title} ${p.text}`), `[data/prompts/${lang}.js:${lib}] Stale year in prompt "${p.title}"`);
      }
    }
  }
}
check(totalI18nPrompts === 1944, `Expected 1944 localized prompts, audited ${totalI18nPrompts}`);

check(!STALE_YEAR_RE.test(JSON.stringify(LIB_LOCALES)), 'LIB_LOCALES contains stale year (2025/2026/4T25/1T26/2T26)');
check(!STALE_YEAR_RE.test(JSON.stringify(APP_LOCALES)), 'APP_LOCALES contains stale year (2025/2026/4T25/1T26/2T26)');
check(!STALE_YEAR_RE.test(JSON.stringify(LOCALES)), 'LOCALES contains stale year (2025/2026/4T25/1T26/2T26)');

// 14. Skip-to-content CSS lives in css/core.css + robots.txt AI-user crawlers allowed
const coreCss = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
check(/\.skip\s*\{[^}]*position:\s*absolute;[^}]*top:\s*-100px;/s.test(coreCss), '[css/core.css] .skip must position off-screen (top: -100px)');
check(/\.skip:focus\s*\{[^}]*top:\s*0;/s.test(coreCss), '[css/core.css] .skip:focus must reveal at top: 0');
const robotsTxt = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf-8');
for (const bot of ['ChatGPT-User', 'Claude-User', 'Perplexity-User', 'MistralAI-User', 'DuckAssistBot']) {
  check(robotsTxt.includes(`User-agent: ${bot}`), `[robots.txt] Missing User-agent: ${bot}`);
}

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
console.log(`  ✓ Material Symbols icon_names= full glyph parity (${usedGlyphs.size} glyphs across 14 pages)`);
console.log('  ✓ SERP length guards (91 LIB_LOCALES + 7 APP_LOCALES: title <= 65, desc <= 160)');
console.log(`  ✓ Zero nested [...] placeholders (${totalEnPrompts} EN + ${totalI18nPrompts} i18n prompts)`);
console.log('  ✓ Zero stale years (2025/2026/4T25/1T26/2T26) across prompts & all locale bundles');
console.log('  ✓ 100% static #prompt-cards <-> inline *_PROMPTS parity across all 13 libraries');
console.log('\n🎉 Site audit passed with 0 errors!');
