import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';
import { LIB_LOCALES, VALID_LIBS, SUPPORTED_LANGS } from '../js/lib-locales.js';
import worker from '../_worker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

console.log('🧪 Running Prompt Router Automated Test Suite...\n');

let passed = 0;
let failed = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  ✓ ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

async function itAsync(desc, fn) {
  try {
    await fn();
    console.log(`  ✓ ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

// ─────────────────────────────────────────────────────────────
// 1. Static Asset Integrity (Guarantees zero 404s)
// ─────────────────────────────────────────────────────────────
console.log('📁 1. Static Asset Integrity:');

const CORE_STATIC_FILES = [
  'favicon.ico',
  'favicon-32x32.png',
  'favicon-16x16.png',
  'apple-touch-icon.png',
  'favicon.svg',
  'og-image.png',
  'site.webmanifest',
  'clumsy.svg',
  'sw.js',
  'serve.py',
  'index.html',
  'blog.html',
  'faq.html',
  'blog-new-look.html',
  'sitemap.xml',
  'robots.txt',
  'llms.txt',
  'llms-full.txt',
  'js/locales.js',
  'js/lib-locales.js',
  'js/prompt.js',
  'css/core.css',
  'css/prompt.css'
];

CORE_STATIC_FILES.forEach(file => {
  it(`Asset exists on disk: ${file}`, () => {
    const fullPath = path.join(ROOT, file);
    assert.strictEqual(fs.existsSync(fullPath), true, `Missing file: ${file}`);
  });
});

VALID_LIBS.forEach(lib => {
  it(`Library HTML file exists: ${lib}.html`, () => {
    const fullPath = path.join(ROOT, `${lib}.html`);
    assert.strictEqual(fs.existsSync(fullPath), true, `Missing library file: ${lib}.html`);
  });
});

// ─────────────────────────────────────────────────────────────
// 2. SEO & Multi-Language Dictionary Completeness
// ─────────────────────────────────────────────────────────────
console.log('\n🌐 2. Multi-Language SEO Dictionary:');

it('Supported languages count is exactly 7', () => {
  assert.deepStrictEqual(SUPPORTED_LANGS, ['en', 'es', 'tr', 'fr', 'de', 'it', 'pt']);
});

it('All 13 libraries exist in LIB_LOCALES', () => {
  assert.strictEqual(VALID_LIBS.length, 13);
  VALID_LIBS.forEach(lib => {
    assert.strictEqual(Boolean(LIB_LOCALES[lib]), true, `Missing lib in LIB_LOCALES: ${lib}`);
  });
});

VALID_LIBS.forEach(lib => {
  it(`Library "${lib}" has complete metadata across all 7 languages`, () => {
    const libData = LIB_LOCALES[lib];
    SUPPORTED_LANGS.forEach(lang => {
      const meta = libData[lang];
      assert.strictEqual(Boolean(meta), true, `Missing ${lang} for ${lib}`);
      assert.strictEqual(typeof meta.title, 'string', `Missing title for ${lib}.${lang}`);
      assert.strictEqual(meta.title.length > 5, true, `Empty title for ${lib}.${lang}`);
      assert.strictEqual(typeof meta.desc, 'string', `Missing desc for ${lib}.${lang}`);
      assert.strictEqual(meta.desc.length > 10, true, `Empty desc for ${lib}.${lang}`);
      assert.strictEqual(typeof meta.tagline, 'string', `Missing tagline for ${lib}.${lang}`);
      assert.strictEqual(typeof meta.sub, 'string', `Missing sub for ${lib}.${lang}`);
    });
  });
});

// ─────────────────────────────────────────────────────────────
// 3. Sitemap Integrity & Index Coverage
// ─────────────────────────────────────────────────────────────
console.log('\n🗺️ 3. Sitemap Coverage:');

const sitemapContent = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf-8');
const locMatches = [...sitemapContent.matchAll(/<loc>(https:\/\/prompt-router\.pages\.dev[^<]+)<\/loc>/g)].map(m => m[1]);

it('Sitemap contains zero duplicate URLs', () => {
  const seen = new Set();
  const duplicates = [];
  locMatches.forEach(url => {
    if (seen.has(url)) duplicates.push(url);
    seen.add(url);
  });
  assert.strictEqual(duplicates.length, 0, `Duplicate URLs in sitemap: ${duplicates.join(', ')}`);
});

it('Sitemap includes all 7 homepage routes', () => {
  const homeUrls = [
    'https://prompt-router.pages.dev/',
    'https://prompt-router.pages.dev/es',
    'https://prompt-router.pages.dev/tr',
    'https://prompt-router.pages.dev/fr',
    'https://prompt-router.pages.dev/de',
    'https://prompt-router.pages.dev/it',
    'https://prompt-router.pages.dev/pt'
  ];
  homeUrls.forEach(url => {
    assert.strictEqual(locMatches.includes(url), true, `Missing homepage URL in sitemap: ${url}`);
  });
});

it('Sitemap includes all 91 library URLs (13 libraries × 7 languages)', () => {
  VALID_LIBS.forEach(lib => {
    // English canonical
    assert.strictEqual(locMatches.includes(`https://prompt-router.pages.dev/${lib}`), true, `Missing English lib in sitemap: /${lib}`);
    // Non-English subpaths
    SUPPORTED_LANGS.filter(l => l !== 'en').forEach(lang => {
      const url = `https://prompt-router.pages.dev/${lang}/${lib}`;
      assert.strictEqual(locMatches.includes(url), true, `Missing localized lib in sitemap: ${url}`);
    });
  });
});

it('Sitemap includes new redesign blog post', () => {
  assert.strictEqual(locMatches.includes('https://prompt-router.pages.dev/blog-new-look'), true, 'Missing blog-new-look in sitemap');
});

it('Sitemap includes blog index and all blog posts', () => {
  assert.strictEqual(locMatches.includes('https://prompt-router.pages.dev/blog'), true, 'Missing /blog in sitemap');
  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  assert.strictEqual(blogFiles.length >= 19, true, `Expected at least 19 blog post files, found ${blogFiles.length}`);
  blogFiles.forEach(file => {
    const route = `https://prompt-router.pages.dev/${file.replace('.html', '')}`;
    assert.strictEqual(locMatches.includes(route), true, `Missing blog post in sitemap: ${route}`);
  });
});

it('Sitemap has proper UTF-8 XML declaration, exact URL count, and no stale dates', () => {
  assert.strictEqual(sitemapContent.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), true, 'Missing UTF-8 XML declaration');
  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  const expectedSitemapUrls = 100 + blogFiles.length;
  assert.strictEqual(locMatches.length, expectedSitemapUrls, `Expected ${expectedSitemapUrls} URLs, found ${locMatches.length}`);
  assert.strictEqual(sitemapContent.includes('2026-04-11'), false, 'Found stale 2026-04-11 lastmod dates in sitemap');
});

// ─────────────────────────────────────────────────────────────
// 4. AI Search & llms.txt Coverage
// ─────────────────────────────────────────────────────────────
console.log('\n🤖 4. AI Search & llms.txt Verification:');

const llmsTxt = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf-8');
const llmsFullTxt = fs.readFileSync(path.join(ROOT, 'llms-full.txt'), 'utf-8');

const REQUIRED_PROVIDERS = [
  'ChatGPT', 'Claude', 'Gemini', 'Copilot', 'Perplexity',
  'DeepSeek', 'Grok', 'Le Chat', 'Qwen', 'Kimi', 'Z.ai', 'Meta AI'
];

REQUIRED_PROVIDERS.forEach(provider => {
  it(`llms.txt documents provider: ${provider}`, () => {
    assert.strictEqual(llmsTxt.includes(provider), true, `llms.txt missing provider: ${provider}`);
  });
  it(`llms-full.txt documents provider: ${provider}`, () => {
    assert.strictEqual(llmsFullTxt.includes(provider), true, `llms-full.txt missing provider: ${provider}`);
  });
});

it('llms.txt documents multi-language library subdirectories', () => {
  assert.strictEqual(llmsTxt.includes('/tr/dev'), true, 'llms.txt missing /tr/dev reference');
  assert.strictEqual(llmsTxt.includes('/es/writing'), true, 'llms.txt missing /es/writing reference');
});

it('llms.txt references the new redesign blog post', () => {
  assert.strictEqual(llmsTxt.includes('/blog-new-look'), true, 'llms.txt missing /blog-new-look');
});

it('llms.txt documents blog index and all 13 prompt libraries', () => {
  assert.strictEqual(llmsTxt.includes('/blog'), true, 'llms.txt missing /blog');
  VALID_LIBS.forEach(lib => {
    assert.strictEqual(llmsTxt.includes(`https://prompt-router.pages.dev/${lib}`), true, `llms.txt missing library link: /${lib}`);
  });
});

it('llms-full.txt has zero mojibake, contains 12 core quick templates, and all 13 prompt libraries', () => {
  assert.strictEqual(/â€|â\x80|\ufffd/.test(llmsFullTxt), false, 'Found mojibake in llms-full.txt');
  VALID_LIBS.forEach(lib => {
    assert.strictEqual(llmsFullTxt.includes(`https://prompt-router.pages.dev/${lib}`), true, `llms-full.txt missing library link: /${lib}`);
  });
  const coreTemplates = [
    'Summarize', 'Explain it', 'Improve text', 'Brainstorm', 'Compare',
    'Write email', 'Fix my code', 'Make a plan', 'Pros & cons', 'Ask questions',
    'Analyze a stock', 'Plan my budget'
  ];
  coreTemplates.forEach(tpl => {
    assert.strictEqual(llmsFullTxt.includes(`### ${tpl}`), true, `llms-full.txt missing core template: ${tpl}`);
  });
});

it('All HTML application and blog pages contain <link rel="alternate" href="/llms.txt">', () => {
  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  const allPages = [
    'index.html',
    'blog.html',
    'faq.html',
    ...VALID_LIBS.map(l => `${l}.html`),
    ...blogFiles
  ];
  assert.strictEqual(allPages.length, 16 + blogFiles.length);
  allPages.forEach(p => {
    const html = fs.readFileSync(path.join(ROOT, p), 'utf-8');
    assert.strictEqual(html.includes('href="/llms.txt"'), true, `Missing llms.txt alternate link in ${p}`);
  });
});

it('robots.txt allows all AI bots and references sitemap.xml and llms.txt', () => {
  const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf-8');
  assert.strictEqual(robots.includes('Sitemap: https://prompt-router.pages.dev/sitemap.xml'), true);
  assert.strictEqual(robots.includes('llms.txt'), true);
});

it('Zero files contain mojibake or corrupt encoding sequences across repository', () => {
  const filesToCheck = [
    'llms.txt', 'llms-full.txt', 'sitemap.xml', 'robots.txt',
    'index.html', 'blog.html', ...VALID_LIBS.map(l => `${l}.html`)
  ];
  const mojibakeRegex = /â€|â\x80|\ufffd/;
  filesToCheck.forEach(f => {
    const content = fs.readFileSync(path.join(ROOT, f), 'utf-8');
    assert.strictEqual(mojibakeRegex.test(content), false, `Mojibake encoding error found in ${f}`);
  });
});

it('Prompt parity: llms-full.txt contains exactly 316 prompts matching all 13 library HTML files', () => {
  let expectedTotal = 0;
  for (const lib of VALID_LIBS) {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    const match = html.match(/const\s+[A-Z_]+PROMPTS\s*=\s*(\[\s*\{[\s\S]*?\n\]);/);
    assert.ok(match, `Could not parse prompts from ${lib}.html`);
    const data = eval(match[1]);
    for (const cat of data) {
      expectedTotal += cat.prompts.length;
    }
  }
  const fullPromptsCount = (llmsFullTxt.match(/##### /g) || []).length;
  assert.strictEqual(fullPromptsCount, expectedTotal, `Mismatch: llms-full.txt has ${fullPromptsCount} prompts, HTML files have ${expectedTotal}`);
  assert.strictEqual(fullPromptsCount, 316, `Expected exactly 316 prompts, got ${fullPromptsCount}`);
});

it('Sitemap 1:1 parity: every non-exempt HTML file corresponds to an indexed sitemap URL', () => {
  const allHtml = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !f.startsWith('google') && f !== 'mockup.html' && f !== '404.html');
  allHtml.forEach(file => {
    const route = file === 'index.html' ? 'https://prompt-router.pages.dev/' : `https://prompt-router.pages.dev/${file.replace('.html', '')}`;
    assert.strictEqual(locMatches.includes(route), true, `Missing HTML page in sitemap: ${route}`);
  });
});

// ─────────────────────────────────────────────────────────────
// 5. Worker Routing Simulation (Edge SSR logic)
// ─────────────────────────────────────────────────────────────
console.log('\n⚙️ 5. Edge Worker Route Matching:');

const NON_EN_LANGS = new Set(['es', 'it', 'pt', 'fr', 'de', 'tr']);

function simulateRoute(pathname) {
  const matchedTrailingLang = pathname.match(/^\/([a-z]{2})\/$/);
  if (matchedTrailingLang && NON_EN_LANGS.has(matchedTrailingLang[1])) {
    return { type: 'redirect', status: 301, target: `/${matchedTrailingLang[1]}` };
  }
  const matchedTrailingLib = pathname.match(/^\/([a-z]{2})\/([a-z-]+)\/$/);
  if (matchedTrailingLib && NON_EN_LANGS.has(matchedTrailingLib[1]) && VALID_LIBS.includes(matchedTrailingLib[2])) {
    return { type: 'redirect', status: 301, target: `/${matchedTrailingLib[1]}/${matchedTrailingLib[2]}` };
  }
  const langMatch = pathname.match(/^\/([a-z]{2})$/);
  if (langMatch && NON_EN_LANGS.has(langMatch[1])) {
    return { type: 'localized-homepage', lang: langMatch[1] };
  }
  const libMatch = pathname.match(/^\/([a-z]{2})\/([a-z-]+)$/);
  if (libMatch && NON_EN_LANGS.has(libMatch[1]) && VALID_LIBS.includes(libMatch[2])) {
    return { type: 'localized-library', lang: libMatch[1], lib: libMatch[2] };
  }
  const enLibMatch = pathname.match(/^\/([a-z-]+)$/);
  if (enLibMatch && VALID_LIBS.includes(enLibMatch[1])) {
    return { type: 'english-library', lib: enLibMatch[1] };
  }
  return { type: 'static-asset', path: pathname };
}

it('Routes /tr/dev correctly to localized library', () => {
  const res = simulateRoute('/tr/dev');
  assert.strictEqual(res.type, 'localized-library');
  assert.strictEqual(res.lang, 'tr');
  assert.strictEqual(res.lib, 'dev');
});

it('Routes /es/writing correctly to localized library', () => {
  const res = simulateRoute('/es/writing');
  assert.strictEqual(res.type, 'localized-library');
  assert.strictEqual(res.lang, 'es');
  assert.strictEqual(res.lib, 'writing');
});

it('Redirects trailing slash /tr/dev/ to /tr/dev (301)', () => {
  const res = simulateRoute('/tr/dev/');
  assert.strictEqual(res.type, 'redirect');
  assert.strictEqual(res.status, 301);
  assert.strictEqual(res.target, '/tr/dev');
});

it('Routes /dev to English library with hreflang', () => {
  const res = simulateRoute('/dev');
  assert.strictEqual(res.type, 'english-library');
  assert.strictEqual(res.lib, 'dev');
});

it('Routes /tr to localized homepage', () => {
  const res = simulateRoute('/tr');
  assert.strictEqual(res.type, 'localized-homepage');
  assert.strictEqual(res.lang, 'tr');
});

// ─────────────────────────────────────────────────────────────
// 6. Theme Switching & Contrast Verification
// ─────────────────────────────────────────────────────────────
console.log('\n🎨 6. Theme Switching & UI Contrast:');

const APP_PAGES = [
  'index.html',
  ...VALID_LIBS.map(l => `${l}.html`)
];

APP_PAGES.forEach(page => {
  it(`Page ${page} has #themeToggleBtn in topbar`, () => {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(content.includes('id="themeToggleBtn"'), true, `Missing #themeToggleBtn in ${page}`);
    assert.strictEqual(content.includes('main-topbar'), true, `Missing main-topbar in ${page}`);
  });
});

it('core.css defines both data-theme="light" and data-theme="dark"', () => {
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  assert.strictEqual(coreCSS.includes(':root[data-theme="light"]'), true, 'Missing :root[data-theme="light"]');
  assert.strictEqual(coreCSS.includes(':root[data-theme="dark"]'), true, 'Missing :root[data-theme="dark"]');
});

it('prompt.css defines readable, high-contrast light theme .btn-primary', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('[data-theme="light"] .btn-primary'), true, 'Missing [data-theme="light"] .btn-primary');
  assert.strictEqual(promptCSS.includes('.theme-toggle-btn'), true, 'Missing .theme-toggle-btn styling');
});

it('All application pages, blog pages, and mockup.html include automatic system theme initialization in <head>', () => {
  const pagesToCheck = [
    'index.html',
    ...VALID_LIBS.map(l => `${l}.html`),
    'blog.html',
    'mockup.html'
  ];
  pagesToCheck.forEach(p => {
    const html = fs.readFileSync(path.join(ROOT, p), 'utf-8');
    assert.strictEqual(html.includes("localStorage.removeItem('pr_theme')"), true, `Missing legacy theme purge in ${p}`);
    assert.strictEqual(html.includes("prefers-color-scheme: dark"), true, `Missing system dark check in ${p}`);
  });
});

it('prompt.js implements getSystemTheme, auto system sync, and dynamic prefers-color-scheme listener', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('function getSystemTheme()'), true, 'Missing getSystemTheme');
  assert.strictEqual(promptJS.includes("window.matchMedia('(prefers-color-scheme: dark)')"), true, 'Missing prefers-color-scheme listener');
  assert.strictEqual(promptJS.includes("sessionStorage.removeItem('pr_theme')"), true, 'Missing session override clear logic');
});

it('Theme behavior automatically follows OS appearance and correctly manages session overrides', () => {
  let systemDark = true;
  const attributes = {};
  const sessionStorage = {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
  };
  const localStorage = {
    _data: { pr_theme: 'light' },
    getItem(k) { return this._data[k] || null; },
    removeItem(k) { delete this._data[k]; }
  };
  const mockWindow = {
    location: { search: '', pathname: '/' },
    matchMedia(q) {
      return {
        matches: q.includes('dark') ? systemDark : !systemDark,
        addEventListener() {}
      };
    }
  };
  const mockDoc = {
    documentElement: {
      setAttribute(k, v) { attributes[k] = v; },
      getAttribute(k) { return attributes[k] || null; }
    },
    getElementById() { return { textContent: '', title: '', setAttribute() {} }; },
    addEventListener() {}
  };

  const mockNavigator = { language: 'en', languages: ['en'], clipboard: { writeText: async () => {} } };
  const fn = new Function('window', 'document', 'localStorage', 'sessionStorage', 'URLSearchParams', 'navigator', `
    ${fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8')}
    return { initTheme, toggleTheme, getSystemTheme };
  `);
  const { initTheme, toggleTheme } = fn(mockWindow, mockDoc, localStorage, sessionStorage, class { get() { return null; } }, mockNavigator);

  // 1. Legacy localStorage override is purged and system dark is adopted
  initTheme();
  assert.strictEqual(localStorage.getItem('pr_theme'), null, 'Legacy pr_theme must be purged');
  assert.strictEqual(attributes['data-theme'], 'dark', 'Must adopt system dark mode');

  // 2. Toggle to light mode
  toggleTheme();
  assert.strictEqual(attributes['data-theme'], 'light', 'Must toggle to light');
  assert.strictEqual(sessionStorage.getItem('pr_theme'), 'light', 'Session override saved');

  // 3. Toggle back to system dark
  toggleTheme();
  assert.strictEqual(attributes['data-theme'], 'dark', 'Must toggle back to dark');
  assert.strictEqual(sessionStorage.getItem('pr_theme'), null, 'Toggling back to system must clear session override');
});

// ─────────────────────────────────────────────────────────────
// 7. Accessibility & WCAG Compliance Verification
// ─────────────────────────────────────────────────────────────
console.log('\n♿ 7. Accessibility & WCAG Compliance:');

function srgbToLin(val) {
  const c = val / 255.0;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(hex1, hex2) {
  const l1 = relLum(hex1);
  const l2 = relLum(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

it('All app pages have accessible skip links pointing to #main-content', () => {
  APP_PAGES.forEach(page => {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(content.includes('href="#main-content" class="skip"'), true, `Missing skip link to #main-content in ${page}`);
  });
});

it('All app pages provide proper ARIA attributes for sidebar and navigation', () => {
  APP_PAGES.forEach(page => {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(content.includes('aria-controls="sidebar"'), true, `Missing aria-controls on sidebar buttons in ${page}`);
    assert.strictEqual(content.includes('aria-haspopup="true"'), true, `Missing aria-haspopup on dropdown in ${page}`);
    assert.strictEqual(content.includes('id="btnQuickSection"'), true, `Missing accessible button for quick section in ${page}`);
    assert.strictEqual(content.includes('aria-label="Prompt text"'), true, `Missing aria-label on textarea in ${page}`);
  });
});

it('CSS files provide .sr-only utility and prefers-reduced-motion support', () => {
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(coreCSS.includes('.sr-only'), true, 'Missing .sr-only utility in core.css');
  assert.strictEqual(coreCSS.includes('prefers-reduced-motion'), true, 'Missing prefers-reduced-motion in core.css');
  assert.strictEqual(promptCSS.includes('prefers-reduced-motion'), true, 'Missing prefers-reduced-motion in prompt.css');
});

it('Dark mode color tokens meet WCAG AA and AAA contrast standards', () => {
  assert.ok(contrastRatio('#0f0f10', '#f0ece4') >= 14.0, 'Dark mode text should exceed 14:1 (AAA)');
  assert.ok(contrastRatio('#1a1a1c', '#c5c0b9') >= 9.0, 'Dark mode text-2 should exceed 9:1 (AAA)');
  assert.ok(contrastRatio('#222225', '#9c9690') >= 5.0, 'Dark mode text-3 should exceed 5:1 (AA)');
  assert.ok(contrastRatio('#0f0f10', '#d4a847') >= 7.0, 'Dark mode gold should exceed 7:1 (AAA)');
  assert.ok(contrastRatio('#222225', '#e06c6c') >= 4.5, 'Dark mode red should exceed 4.5:1 (AA)');
});

it('Light mode color tokens meet WCAG AA and AAA contrast standards', () => {
  assert.ok(contrastRatio('#f8f6f0', '#1a1714') >= 15.0, 'Light mode text should exceed 15:1 (AAA)');
  assert.ok(contrastRatio('#efebe2', '#3d3832') >= 9.0, 'Light mode text-2 should exceed 9:1 (AAA)');
  assert.ok(contrastRatio('#ffffff', '#5c564f') >= 7.0, 'Light mode text-3 should exceed 7:1 (AAA)');
  assert.ok(contrastRatio('#f8f6f0', '#855306') >= 5.0, 'Light mode gold should exceed 5:1 (AA)');
  assert.ok(contrastRatio('#efebe2', '#903030') >= 6.0, 'Light mode red should exceed 6:1 (AA/AAA)');
});

it('Primary buttons exceed WCAG AAA contrast ratio in both modes', () => {
  const darkBtnRatio = contrastRatio('#d4a847', '#0f0f10');
  const lightBtnRatio = contrastRatio('#d4a847', '#141210');
  assert.ok(darkBtnRatio >= 7.0, `Dark button contrast ${darkBtnRatio} must be >= 7.0:1 (AAA)`);
  assert.ok(lightBtnRatio >= 7.0, `Light button contrast ${lightBtnRatio} must be >= 7.0:1 (AAA)`);
});

// ─────────────────────────────────────────────────────────────
// 8. Sidebar Accordion & Shortcut Badge Integrity
// ─────────────────────────────────────────────────────────────
console.log('\n📑 8. Sidebar Accordion & Shortcut Badge Integrity:');

APP_PAGES.forEach(page => {
  it(`Page ${page} has valid unescaped accordion handlers, spaced command badges, and no misplaced header clear button`, () => {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(content.includes("toggleSection(\\'"), false, `Invalid escaped toggleSection in ${page}`);
    assert.strictEqual(content.includes("toggleSection('quickSection')"), true, `Missing quickSection toggle in ${page}`);
    assert.strictEqual(content.includes("toggleSection('librariesSection')"), true, `Missing librariesSection toggle in ${page}`);
    assert.strictEqual(content.includes("toggleSection('savedSection')"), true, `Missing savedSection toggle in ${page}`);
    assert.strictEqual(content.includes("toggleSection('historySection')"), true, `Missing historySection toggle in ${page}`);
    assert.strictEqual(content.includes('<span class="kbd-cmd">⌘</span> C'), true, `Missing spaced ⌘ C badge in ${page}`);
    assert.strictEqual(content.includes('<span class="kbd-cmd">⌘</span> S'), true, `Missing spaced ⌘ S badge in ${page}`);
    assert.strictEqual(content.includes('id="btnClearHistory"'), false, `History clear button must not be in static header in ${page}`);
  });
});

it('prompt.css defines .kbd-cmd and .history-clear-btn styling', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('.kbd-cmd'), true, 'Missing .kbd-cmd rule in prompt.css');
  assert.strictEqual(promptCSS.includes('margin-right: 2.5px'), true, 'Missing margin-right on .kbd-cmd in prompt.css');
  assert.strictEqual(promptCSS.includes('.history-clear-btn'), true, 'Missing .history-clear-btn in prompt.css');
  assert.strictEqual(promptCSS.includes('.history-footer'), true, 'Missing .history-footer in prompt.css');
});

it('prompt.js dynamically provides Clear history action when history items exist', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('id="btnClearHistory"'), true, 'Missing dynamic btnClearHistory in prompt.js');
  assert.strictEqual(promptJS.includes('history-clear-btn'), true, 'Missing history-clear-btn in prompt.js');
});

it('prompt.css completely hides .toast when not .show (opacity: 0 and visibility: hidden)', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('opacity: 0;'), true, 'Missing opacity: 0 on .toast in prompt.css');
  assert.strictEqual(promptCSS.includes('visibility: hidden;'), true, 'Missing visibility: hidden on .toast in prompt.css');
  assert.strictEqual(promptCSS.includes('visibility: visible;'), true, 'Missing visibility: visible on .toast.show in prompt.css');
});

it('prompt.css and mockup.html ensure .canvas-container min-height keeps footer below fold until scrolled', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  const mockupHTML = fs.readFileSync(path.join(ROOT, 'mockup.html'), 'utf-8');
  assert.strictEqual(promptCSS.includes('min-height: calc(100vh - var(--header-h));'), true, 'Missing canvas min-height in prompt.css');
  assert.strictEqual(mockupHTML.includes('min-height: calc(100vh - var(--header-h));'), true, 'Missing canvas min-height in mockup.html');
});

it('prompt.css and mockup.html trim active badge text with ellipsis while keeping close button visible', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  const mockupHTML = fs.readFileSync(path.join(ROOT, 'mockup.html'), 'utf-8');
  assert.strictEqual(/#activeBadgeText\s*\{[^}]*text-overflow:\s*ellipsis;/.test(promptCSS), true, 'Missing text-overflow: ellipsis on #activeBadgeText in prompt.css');
  assert.strictEqual(/\.active-badge\s*\{[^}]*max-width:\s*100%;/.test(promptCSS), true, 'Missing max-width: 100% on .active-badge in prompt.css');
  assert.strictEqual(/\.active-badge\s+\.chip-close\s*\{[^}]*flex-shrink:\s*0;/.test(promptCSS), true, 'Missing flex-shrink: 0 on .chip-close in prompt.css');
  assert.strictEqual(mockupHTML.includes('text-overflow: ellipsis;'), true, 'Missing text-overflow: ellipsis in mockup.html');
  assert.strictEqual(mockupHTML.includes('max-width: 160px;'), true, 'Missing max-width: 160px on .active-badge in mockup.html');
});

it('prompt.js sets badge.title for full tooltip on activeBadge', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('badge.title = title;'), true, 'Missing badge.title assignment in prompt.js');
});

it('blog.html provides top padding for the Blog title', () => {
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  assert.strictEqual(coreCSS.includes('main.page') && coreCSS.includes('padding-top: 40px;'), true, 'Missing padding-top: 40px on main.page in core.css');
});

it('all blog post pages provide top padding for article date and title', () => {
  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  assert.strictEqual(blogFiles.length >= 19, true, `Expected at least 19 blog post files, found ${blogFiles.length}`);
  blogFiles.forEach(file => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    assert.strictEqual(html.includes('article.page { padding-top: 40px; padding-bottom: 60px; }'), true, `Missing padding-top: 40px on article.page in ${file}`);
  });
});

// ─────────────────────────────────────────────────────────────
// 9. Semantic Headings & Accessibility
// ─────────────────────────────────────────────────────────────
console.log('\n🏷️ 9. Semantic Headings & Accessibility:');

it('All 19 blog posts and blog.html have zero <h1 class="logo"> tags', () => {
  const blogFiles = ['blog.html', ...fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'))];
  blogFiles.forEach(file => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    assert.strictEqual(html.includes('<h1 class="logo">'), false, `Unexpected <h1 class="logo"> found in ${file}`);
  });
});

it('All 19 blog posts and blog.html have exactly one primary <h1> tag', () => {
  const blogFiles = ['blog.html', ...fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'))];
  blogFiles.forEach(file => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    const h1Matches = html.match(/<h1[\s>]/g) || [];
    assert.strictEqual(h1Matches.length, 1, `Expected exactly 1 <h1> in ${file}, found ${h1Matches.length}`);
  });
});

it('index.html has no competing <h1> tags (noscript heading is <h2>)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  assert.strictEqual(html.includes('<h2>Free Multi-LLM Prompt Router & AI Comparison Tool</h2>'), true, 'noscript heading in index.html is not <h2>');
  const h1Matches = html.match(/<h1[\s>]/g) || [];
  assert.strictEqual(h1Matches.length, 1, `Expected exactly 1 <h1> in index.html, found ${h1Matches.length}`);
});

it('All 19 blog posts and blog.html include #themeToggleBtn in topbar', () => {
  const blogFiles = ['blog.html', ...fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'))];
  blogFiles.forEach(file => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    assert.strictEqual(html.includes('id="themeToggleBtn"'), true, `Missing #themeToggleBtn in ${file}`);
  });
});

it('core.css defines .theme-toggle-btn styling for universal topbars', () => {
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  assert.strictEqual(coreCSS.includes('.theme-toggle-btn {'), true, 'Missing .theme-toggle-btn in core.css');
});

it('prompt.css hides collapsed sidebar from keyboard focus and tabbing', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('visibility: hidden;'), true, 'Missing visibility: hidden in prompt.css');
  assert.strictEqual(promptCSS.includes('pointer-events: none;'), true, 'Missing pointer-events: none in prompt.css');
});

it('prompt.css defines .item-main-btn styling for unnested button item structure', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('.item-main-btn {'), true, 'Missing .item-main-btn in prompt.css');
});

// ─────────────────────────────────────────────────────────────
// 10. Library Page Health & Accordions
// ─────────────────────────────────────────────────────────────
console.log('\n📚 10. Library Page Health & Accordions:');

it('All 13 library pages contain early language detector script in <head>', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes("window.__LANG__"), true, `Missing language detector script in ${lib}.html`);
    assert.strictEqual(html.includes("location.pathname.split('/').filter(Boolean)[0]"), true, `Missing path segment detector in ${lib}.html`);
  });
});

it('All 13 library pages have initial accordion state matching open list (aria-expanded="true")', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes('id="btnLibrariesSection" onclick="toggleSection(\'librariesSection\')" aria-expanded="true"'), true, `btnLibrariesSection not aria-expanded="true" in ${lib}.html`);
    assert.strictEqual(html.includes('id="librariesChevron" aria-hidden="true">&#9662;</span>') || html.includes('id="librariesChevron" aria-hidden="true">expand_more</span>'), true, `librariesChevron rotated in ${lib}.html`);
  });
});

it('All 13 library pages and index.html have populated static English #footer-desc', () => {
  const pages = ['index.html', ...VALID_LIBS.map(l => `${l}.html`)];
  pages.forEach(p => {
    const html = fs.readFileSync(path.join(ROOT, p), 'utf-8');
    assert.strictEqual(html.includes('<p class="footer-desc" id="footer-desc"></p>'), false, `Empty #footer-desc in ${p}`);
    assert.strictEqual(html.includes('<p class="footer-desc" id="footer-desc"><strong>Prompt Router</strong>'), true, `Missing static text in #footer-desc in ${p}`);
  });
});

it('All 13 library pages wire window.__onPromptCleared to deselect cards', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes('window.__onPromptCleared = function()'), true, `Missing window.__onPromptCleared in ${lib}.html`);
  });
});

it('All 13 library pages support localized "All" category button', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes("cat === 'All' ? allLabel : cat"), true, `Missing allLabel check in ${lib}.html`);
  });
});

it('prompt.css configures prompt-cards with 2-column grid, hidden preview, and mobile single-column fallback', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('grid-template-columns: repeat(2, minmax(0, 1fr));'), true, 'Missing 2-column grid-template-columns for .prompt-cards in prompt.css');
  assert.strictEqual(promptCSS.includes('.prompt-cards .lbl-heading'), true, 'Missing .prompt-cards .lbl-heading rule in prompt.css');
  assert.strictEqual(promptCSS.includes('grid-column: 1 / -1;'), true, 'Missing grid-column: 1 / -1 in prompt.css');
  assert.strictEqual(promptCSS.includes('.prompt-card-preview {\n  display: none;\n}'), true, 'prompt-card-preview must be hidden via display: none in prompt.css');
});

it('All 13 library pages have removed lbl-cats and lbl-prompts headings', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes('id="lbl-cats"'), false, `Found removed id="lbl-cats" in ${lib}.html`);
    assert.strictEqual(html.includes('id="lbl-prompts"'), false, `Found removed id="lbl-prompts" in ${lib}.html`);
  });
});

it('index.html has no development console.log listeners on window load', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  assert.strictEqual(html.includes("CLIENT_WIDTH="), false, 'Debug CLIENT_WIDTH console.log found in index.html');
  assert.strictEqual(html.includes("OVERFLOW_ELEMENT"), false, 'Debug OVERFLOW_ELEMENT console.log found in index.html');
});

it('prompt.js closeMobileSidebar restricts aria-expanded reset to mobile viewports', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('const isMobile = window.innerWidth <= 900;'), true, 'Missing isMobile viewport check in closeMobileSidebar');
  assert.strictEqual(promptJS.includes('if (sb && isMobile) {'), true, 'closeMobileSidebar does not guard sidebar aria attributes with isMobile');
});

it('prompt.js setLanguage updates #lbl-providers and matches #cats button:first-child', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes("document.getElementById('lbl-providers')"), true, 'Missing lbl-providers update in setLanguage');
  assert.strictEqual(promptJS.includes("document.querySelector('#cats button.cat:first-child, .cat-btn[data-cat=\"all\"]')"), true, 'Missing updated allCatBtn selector in setLanguage');
});

it('prompt.js setLanguage and _worker.js translate #lblPromptLibraries for i18n', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes("document.getElementById('lblPromptLibraries')"), true, 'Missing lblPromptLibraries update in prompt.js');
  const workerJS = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf-8');
  assert.strictEqual(workerJS.includes("span#lblPromptLibraries"), true, 'Missing span#lblPromptLibraries rewrite in _worker.js');
});

it('locales.js provides libNames across all supported languages for seamless client translation', () => {
  const localesRaw = fs.readFileSync(path.join(ROOT, 'js/locales.js'), 'utf-8');
  const fn = new Function(localesRaw + '; return LOCALES;');
  const LOCALES = fn();
  SUPPORTED_LANGS.forEach(lang => {
    assert.ok(LOCALES[lang], `Missing locale definition for ${lang}`);
    assert.ok(LOCALES[lang].libNames, `Missing libNames dictionary for ${lang}`);
    VALID_LIBS.forEach(lib => {
      assert.ok(LOCALES[lang].libNames[lib], `Missing libName for ${lib} in ${lang}`);
    });
  });
});

it('LIB_LOCALES and PROMPTS_I18N maintain 100% translation coverage across all 13 libraries', async () => {
  const { default: PROMPTS_I18N } = await import('../data/prompts/index.js');
  const NON_EN = ['es', 'de', 'fr', 'tr', 'it', 'pt'];
  
  VALID_LIBS.forEach(lib => {
    SUPPORTED_LANGS.forEach(lang => {
      assert.ok(LIB_LOCALES[lib][lang], `Missing LIB_LOCALES entry for ${lib} in ${lang}`);
      assert.ok(LIB_LOCALES[lib][lang].name, `Missing LIB_LOCALES name for ${lib} in ${lang}`);
      assert.ok(LIB_LOCALES[lib][lang].title, `Missing LIB_LOCALES title for ${lib} in ${lang}`);
      assert.ok(LIB_LOCALES[lib][lang].desc, `Missing LIB_LOCALES desc for ${lib} in ${lang}`);
    });
    
    NON_EN.forEach(lang => {
      assert.ok(PROMPTS_I18N[lang][lib], `Missing PROMPTS_I18N entry for ${lib} in ${lang}`);
      assert.strictEqual(PROMPTS_I18N[lang][lib].length > 0, true, `Empty PROMPTS_I18N for ${lib} in ${lang}`);
    });
  });
});

it('Edge Worker maintains full provider parity including Meta AI in footer and noscript', () => {
  const workerCode = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf-8');
  assert.strictEqual(workerCode.includes('https://www.meta.ai'), true, 'Missing Meta AI in _worker.js getFooterDescHTML');
  assert.strictEqual(workerCode.includes('Z.ai (Zhipu) e Meta AI'), true, 'Missing Meta AI in Portuguese noscript');
});

it('.section-title and .section-badge in prompt.css use uppercase and text-sm', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('text-transform: uppercase'), true, 'Missing text-transform: uppercase in prompt.css');
});

it('All application pages, library pages, blog index and blog posts include centered Munich footer badge with heart emoji', () => {
  const allHtmlFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !f.startsWith('google'));
  allHtmlFiles.forEach(file => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    assert.strictEqual(html.includes('footer-made'), true, `Missing footer-made in ${file}`);
    assert.strictEqual(html.includes('Made with ❤️ in Munich'), true, `Missing "Made with ❤️ in Munich" in ${file}`);
  });
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(coreCSS.includes('text-align: center'), true, 'Missing text-align: center in core.css footer-made');
  assert.strictEqual(promptCSS.includes('text-align: center'), true, 'Missing text-align: center in prompt.css footer-made');
});


// ─────────────────────────────────────────────────────────────
// 11. Service Worker & Offline Resiliency
// ─────────────────────────────────────────────────────────────
console.log('\n⚡ 11. Service Worker & Offline Resiliency:');

it('sw.js precaches all blog posts and version bumped to pr-v11', () => {
  const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf-8');
  assert.strictEqual(swCode.includes("const CACHE_NAME = 'pr-v11';"), true, 'sw.js cache name is not pr-v11');
  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  blogFiles.forEach(file => {
    const cleanRoute = `/${file.replace('.html', '')}`;
    assert.strictEqual(swCode.includes(`'${cleanRoute}'`), true, `sw.js missing route ${cleanRoute}`);
  });
});

it('sw.js guards against caching non-200 responses and handles offline fallback', () => {
  const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf-8');
  assert.strictEqual(swCode.includes("res.status === 200"), true, 'sw.js does not verify res.status === 200');
  assert.strictEqual(swCode.includes("e.request.mode === 'navigate'"), true, 'sw.js missing navigate offline fallback');
});

it('asset-manifest.json exists and fingerprinted assets are generated on disk', () => {
  const manifestPath = path.join(ROOT, 'asset-manifest.json');
  assert.strictEqual(fs.existsSync(manifestPath), true, 'Missing asset-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  ['/css/core.css', '/css/prompt.css', '/js/locales.js', '/js/prompt.js'].forEach(orig => {
    assert.strictEqual(Boolean(manifest[orig]), true, `Missing manifest entry for ${orig}`);
    const hashedPath = path.join(ROOT, manifest[orig].replace(/^\//, ''));
    assert.strictEqual(fs.existsSync(hashedPath), true, `Missing hashed file on disk: ${hashedPath}`);
  });
});

// ─────────────────────────────────────────────────────────────
// 12. Edge Worker Security Headers & Universal Normalization
// ─────────────────────────────────────────────────────────────
console.log('\n🛡️ 12. Edge Worker Security & Universal Normalization:');

const mockAssetResponse = new Response('<html><head></head><body><h1>Asset</h1></body></html>', {
  status: 200,
  headers: { 'content-type': 'text/html; charset=utf-8' }
});

const mockEnv = {
  ASSETS: {
    fetch: async () => mockAssetResponse.clone()
  }
};

await itAsync('Edge worker normalizes universal trailing slash to 301', async () => {
  const res = await worker.fetch(new Request('https://prompt-router.pages.dev/dev/'), mockEnv);
  assert.strictEqual(res.status, 301);
  assert.strictEqual(res.headers.get('location'), 'https://prompt-router.pages.dev/dev');
});

await itAsync('Edge worker normalizes .html extensions to 301 (clean URLs)', async () => {
  const resDev = await worker.fetch(new Request('https://prompt-router.pages.dev/dev.html'), mockEnv);
  assert.strictEqual(resDev.status, 301);
  assert.strictEqual(resDev.headers.get('location'), 'https://prompt-router.pages.dev/dev');

  const resIndex = await worker.fetch(new Request('https://prompt-router.pages.dev/index.html'), mockEnv);
  assert.strictEqual(resIndex.status, 301);
  assert.strictEqual(resIndex.headers.get('location'), 'https://prompt-router.pages.dev/');
});

await itAsync('Edge worker preserves google site verification file without redirecting', async () => {
  const res = await worker.fetch(new Request('https://prompt-router.pages.dev/googlee5dbd159d1306862.html'), mockEnv);
  assert.strictEqual(res.status, 200);
});

await itAsync('Edge worker redirects legacy ?lang= parameter preserving subpath', async () => {
  const res1 = await worker.fetch(new Request('https://prompt-router.pages.dev/?lang=es'), mockEnv);
  assert.strictEqual(res1.status, 301);
  assert.strictEqual(res1.headers.get('location'), 'https://prompt-router.pages.dev/es');

  const res2 = await worker.fetch(new Request('https://prompt-router.pages.dev/dev?lang=tr'), mockEnv);
  assert.strictEqual(res2.status, 301);
  assert.strictEqual(res2.headers.get('location'), 'https://prompt-router.pages.dev/tr/dev');
});

await itAsync('Edge worker attaches security headers on all responses', async () => {
  const res = await worker.fetch(new Request('https://prompt-router.pages.dev/'), mockEnv);
  assert.strictEqual(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.strictEqual(res.headers.get('X-Frame-Options'), 'DENY');
  assert.strictEqual(res.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.strictEqual(res.headers.get('Permissions-Policy'), 'camera=(), microphone=(), geolocation=()');
  assert.strictEqual(res.headers.has('Content-Security-Policy'), true);
  assert.strictEqual(res.headers.get('Link'), '</llms.txt>; rel="alternate"; type="text/markdown"');
});

// ─────────────────────────────────────────────────────────────
// 13. Favicon & App Icon Single-Source-of-Truth Integrity
// ─────────────────────────────────────────────────────────────
console.log('\n🎨 13. Favicon & App Icon SSOT Integrity:');

it('Master favicon.svg exists and defines the canonical vector icon', () => {
  const svgPath = path.join(ROOT, 'favicon.svg');
  assert.strictEqual(fs.existsSync(svgPath), true, 'Missing master favicon.svg');
  const content = fs.readFileSync(svgPath, 'utf-8');
  assert.strictEqual(content.includes('<svg'), true, 'favicon.svg must contain valid SVG');
  assert.strictEqual(content.includes('#0f0f10'), true, 'favicon.svg background must be #0f0f10');
  assert.strictEqual(content.includes('#d4a847'), true, 'favicon.svg text color must be #d4a847');
});

it('All HTML pages use an inline SVG favicon that matches master favicon.svg', () => {
  const svgContent = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf-8');
  const compact = svgContent.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  const encoded = compact.replace(/"/g, "'").replace(/#/g, '%23');
  const expectedDataUri = `data:image/svg+xml,${encoded}`;

  const blogFiles = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  const htmlFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !f.startsWith('google'));
  assert.strictEqual(htmlFiles.length, 18 + blogFiles.length, `Expected exactly ${18 + blogFiles.length} application, utility, and blog HTML files`);

  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    const match = html.match(/<link\s+rel="icon"\s+type="image\/svg\+xml"\s+href="([^"]+)">/);
    assert.strictEqual(Boolean(match), true, `Page ${file} is missing <link rel="icon" type="image/svg+xml"> tag`);
    assert.strictEqual(
      match[1],
      expectedDataUri,
      `Inline SVG favicon in ${file} drifted from master favicon.svg. Run 'npm run build' or 'npm run icons' to synchronize.`
    );
  }
});

it('All derived static icon files exist, are non-empty, and up to date', () => {
  const icons = [
    { file: 'favicon.ico', minSize: 1000 },
    { file: 'favicon-16x16.png', minSize: 200 },
    { file: 'favicon-32x32.png', minSize: 400 },
    { file: 'apple-touch-icon.png', minSize: 1000 },
    { file: 'icons/icon-192.png', minSize: 1000 },
    { file: 'icons/icon-512.png', minSize: 3000 }
  ];

  for (const item of icons) {
    const p = path.join(ROOT, item.file);
    assert.strictEqual(fs.existsSync(p), true, `Missing icon file: ${item.file}`);
    const stat = fs.statSync(p);
    assert.strictEqual(stat.size >= item.minSize, true, `Icon file ${item.file} is unexpectedly small: ${stat.size} bytes`);
  }
});

// ─────────────────────────────────────────────────────────────
// 14. Typography Token Enforcement & Navigation Parity Guard
// ─────────────────────────────────────────────────────────────
console.log('\n🎨 14. Typography Token Enforcement & Navigation Parity:');

it('All CSS font-sizes in core.css and prompt.css strictly adhere to design tokens (zero raw px/rem drift)', () => {
  const ALLOWED_VALUES = [
    'var(--text-2xs)',
    'var(--text-xs)',
    'var(--text-caption)',
    'var(--text-sm)',
    'var(--text-ui)',
    'var(--text-base)',
    'var(--text-md)',
    'var(--text-lg)',
    'var(--text-xl)',
    'var(--text-2xl)',
    'var(--icon-xs)',
    'var(--icon-sm)',
    'var(--icon-toggle)',
    'var(--icon-md)',
    'var(--icon-base)',
    'var(--icon-lg)',
    'inherit',
    '0'
  ];

  const violations = [];
  for (const cssFile of ['css/core.css', 'css/prompt.css']) {
    const raw = fs.readFileSync(path.join(ROOT, cssFile), 'utf-8');
    // Strip comments
    const clean = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    const lines = clean.split('\n');

    lines.forEach((line, idx) => {
      const match = line.match(/font-size\s*:\s*([^;]+);/);
      if (match) {
        const val = match[1].trim();
        // Allow root token definitions and html base 16px
        if (line.includes('--text-') || line.includes('--icon-') || line.includes('16px')) {
          return;
        }
        if (!ALLOWED_VALUES.includes(val)) {
          violations.push(`${cssFile}:${idx + 1} declared invalid '${val}' in '${line.trim()}'`);
        }
      }
    });
  }

  assert.strictEqual(
    violations.length,
    0,
    `Found hardcoded non-token font-size values in CSS:\n${violations.join('\n')}`
  );
});

it('Topbar and footer navigation maintain complete parity across all application and library pages', () => {
  const appPages = ['index.html', ...VALID_LIBS.map(l => `${l}.html`)];

  for (const page of appPages) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');

    // Topbar check: Libraries dropdown & Blog link
    assert.strictEqual(
      html.includes('<span id="lblTopbarLibraries">Libraries</span>'),
      true,
      `Page ${page} missing '<span id="lblTopbarLibraries">Libraries</span>' in topbar navigation`
    );
    assert.strictEqual(
      html.includes('<a href="/blog" class="nav-link">Blog</a>'),
      false,
      `Page ${page} should not have '<a href="/blog" class="nav-link">Blog</a>' in topbar (moved to footer)`
    );

    // Footer check: Heading & links
    assert.strictEqual(
      /<span class="footer-heading"[^>]*>Prompt Libraries<\/span>/.test(html),
      true,
      `Page ${page} missing 'Prompt Libraries' footer-heading`
    );
    assert.strictEqual(
      html.includes('<a href="/">Home</a>') && html.includes('<a href="/blog">Blog</a>'),
      true,
      `Page ${page} missing Home/Blog links in footer-links`
    );
  }
});

it('Topbar and footer navigation maintain complete parity across blog.html and all blog posts', () => {
  const blogPosts = fs.readdirSync(ROOT).filter(f => f.startsWith('blog-') && f.endsWith('.html'));
  const blogFiles = ['blog.html', ...blogPosts];
  assert.strictEqual(blogFiles.length, 1 + blogPosts.length, `Expected exactly ${1 + blogPosts.length} blog pages`);

  for (const file of blogFiles) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf-8');

    // Topbar check: Home, Libraries (never Dev), Blog
    assert.strictEqual(
      html.includes('<a href="/">Home</a>'),
      true,
      `Blog page ${file} missing '<a href="/">Home</a>' in topbar`
    );
    assert.strictEqual(
      html.includes('<a href="/stocks">Libraries</a>'),
      true,
      `Blog page ${file} must have '<a href="/stocks">Libraries</a>' in topbar (found legacy 'Dev' or drifted text)`
    );
    assert.strictEqual(
      html.includes('<a href="/blog"'),
      true,
      `Blog page ${file} missing '<a href="/blog"' in topbar`
    );

    // Footer check: Heading & links
    assert.strictEqual(
      /<span class="footer-heading"[^>]*>Prompt Libraries<\/span>/.test(html),
      true,
      `Blog page ${file} missing 'Prompt Libraries' footer-heading`
    );
    assert.strictEqual(
      html.includes('<a href="/">Home</a>') && html.includes('<a href="/blog">Blog</a>'),
      true,
      `Blog page ${file} missing Home/Blog links in footer-links`
    );
  }
});

it('Sidebar section badges adhere to M3 badge specifications and tokens', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('.section-badge {'), true, 'Missing .section-badge in prompt.css');
  assert.strictEqual(promptCSS.includes('font-size: var(--text-sm)'), true, '.section-badge must use font-size: var(--text-sm)');
  assert.strictEqual(promptCSS.includes('border-radius: var(--md-shape-corner-medium, 12px)'), true, '.section-badge must use standardized 12px border-radius');
  assert.strictEqual(promptCSS.includes('padding: 2px 7px'), true, '.section-badge must use padding: 2px 7px');
});

// ─────────────────────────────────────────────────────────────
// 15. Stocks & Finance SEO, Schema & Localized FAQ Regression Guards
// ─────────────────────────────────────────────────────────────
console.log('\n📈 15. Stocks & Finance SEO, Schema & Localized FAQ Guards:');

it('Every library HTML page has matching canonical BreadcrumbList item URL', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const schemas = ldMatches.map(m => JSON.parse(m[1]));
    const webPage = schemas.find(s => s['@type'] === 'WebPage');
    assert.ok(webPage, `Missing WebPage JSON-LD in ${lib}.html`);
    assert.strictEqual(
      webPage.breadcrumb.itemListElement[1].item,
      `https://prompt-router.pages.dev/${lib}`,
      `Breadcrumb item mismatch in ${lib}.html`
    );
  });
});

it('stocks.html and finance.html titles use 2027 (not 2026), include valid FAQPage JSON-LD, and render matching visible FAQs', () => {
  ['stocks', 'finance'].forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch, `Missing <title> in ${lib}.html`);
    assert.strictEqual(titleMatch[1].includes('2027'), true, `<title> in ${lib}.html must include 2027`);
    assert.strictEqual(titleMatch[1].includes('2026'), false, `<title> in ${lib}.html must not contain stale 2026`);

    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const schemas = ldMatches.map(m => JSON.parse(m[1]));
    const faqPage = schemas.find(s => s['@type'] === 'FAQPage');
    assert.ok(faqPage, `Missing FAQPage JSON-LD in ${lib}.html`);
    assert.strictEqual(Array.isArray(faqPage.mainEntity) && faqPage.mainEntity.length >= 3, true, `FAQPage in ${lib}.html must have >= 3 questions`);

    const faqListMatch = html.match(/<div class="faq-list" id="faqList">([\s\S]*?)<\/div>\s*<\/section>/);
    assert.ok(faqListMatch, `Missing visible #faqList in ${lib}.html`);
    assert.strictEqual(faqListMatch[1].includes('<details class="faq-item">'), true, `Missing <details class="faq-item"> in ${lib}.html`);
    const decodedFaqText = faqListMatch[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
    faqPage.mainEntity.forEach(q => {
      assert.strictEqual(decodedFaqText.includes(q.name), true, `Visible #faqList in ${lib}.html missing FAQ question: ${q.name}`);
    });
  });
});

it('LIB_LOCALES.stocks and LIB_LOCALES.finance include SERP-safe 2027 titles/descriptions and >= 3 native FAQs for all 7 languages', () => {
  ['stocks', 'finance'].forEach(lib => {
    SUPPORTED_LANGS.forEach(lang => {
      const meta = LIB_LOCALES[lib][lang];
      assert.strictEqual(meta.title.includes('2027'), true, `LIB_LOCALES.${lib}.${lang}.title must include 2027`);
      assert.strictEqual(meta.title.length <= 65, true, `LIB_LOCALES.${lib}.${lang}.title exceeds 65 chars (${meta.title.length})`);
      assert.strictEqual(meta.desc.includes('2027'), true, `LIB_LOCALES.${lib}.${lang}.desc must include 2027`);
      assert.strictEqual(meta.desc.length <= 155, true, `LIB_LOCALES.${lib}.${lang}.desc exceeds 155 chars (${meta.desc.length})`);
      assert.strictEqual(Array.isArray(meta.faqs) && meta.faqs.length >= 3, true, `LIB_LOCALES.${lib}.${lang}.faqs must have >= 3 Q&As`);
      meta.faqs.forEach((item, idx) => {
        assert.strictEqual(typeof item.q === 'string' && item.q.length > 5, true, `Invalid FAQ question ${idx} in ${lib}.${lang}`);
        assert.strictEqual(typeof item.a === 'string' && item.a.length > 10, true, `Invalid FAQ answer ${idx} in ${lib}.${lang}`);
      });
    });
  });
});

await itAsync('Edge worker injects localized FAQPage, WebPage, ItemList JSON-LD and visible FAQ HTML for /de/stocks and /it/finance', async () => {
  const OriginalHTMLRewriter = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class MockHTMLRewriter {
    constructor() { this.handlers = []; }
    on(selector, handler) {
      this.handlers.push({ selector, handler });
      return this;
    }
    transform() {
      let headAppended = '';
      let faqLabel = '';
      let faqList = '';
      for (const { selector, handler } of this.handlers) {
        if (typeof handler.element === 'function') {
          const mockEl = {
            setAttribute() {},
            setInnerContent(content) {
              if (selector === 'span#lbl-faq') faqLabel = content;
              if (selector === 'div#faqList') faqList = content;
            },
            getAttribute() { return null; },
            remove() {},
            append(content) {
              if (selector === 'head') headAppended += content;
            }
          };
          handler.element(mockEl);
        }
      }
      return new Response(`<!DOCTYPE html><html><head>${headAppended}</head><body><span id="lbl-faq">${faqLabel}</span><div id="faqList">${faqList}</div></body></html>`, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' }
      });
    }
  };

  try {
    for (const [route, expectedCanonical, expectedFaqHeading] of [
      ['https://prompt-router.pages.dev/de/stocks', 'https://prompt-router.pages.dev/de/stocks', 'Häufig gestellte Fragen'],
      ['https://prompt-router.pages.dev/it/finance', 'https://prompt-router.pages.dev/it/finance', 'Domande Frequenti']
    ]) {
      const res = await worker.fetch(new Request(route), mockEnv);
      assert.strictEqual(res.status, 200);
      const html = await res.text();
      const ldMatches = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
      const schemas = ldMatches.map(m => JSON.parse(m[1]));

      const webPage = schemas.find(s => s['@type'] === 'WebPage');
      const itemList = schemas.find(s => s['@type'] === 'ItemList');
      const faqPage = schemas.find(s => s['@type'] === 'FAQPage');

      assert.ok(webPage, `Missing WebPage JSON-LD for ${route}`);
      assert.strictEqual(webPage.breadcrumb.itemListElement[1].item, expectedCanonical, `Wrong localized breadcrumb for ${route}`);
      assert.ok(itemList && itemList.numberOfItems === 24, `Expected 24 ItemList items for ${route}`);
      assert.ok(faqPage && Array.isArray(faqPage.mainEntity) && faqPage.mainEntity.length >= 3, `Missing or incomplete FAQPage JSON-LD for ${route}`);
      assert.strictEqual(html.includes(`<span id="lbl-faq">${expectedFaqHeading}</span>`), true, `Missing localized FAQ heading for ${route}`);
      assert.strictEqual(html.includes('<details class="faq-item">'), true, `Missing localized visible FAQ items for ${route}`);
    }
  } finally {
    if (OriginalHTMLRewriter === undefined) {
      delete globalThis.HTMLRewriter;
    } else {
      globalThis.HTMLRewriter = OriginalHTMLRewriter;
    }
  }
});

it('faq.html links to /stocks and /finance and documents both domains in FAQPage JSON-LD', () => {
  const faqHtml = fs.readFileSync(path.join(ROOT, 'faq.html'), 'utf-8');
  assert.strictEqual(faqHtml.includes('href="/stocks"'), true, 'faq.html missing /stocks link');
  assert.strictEqual(faqHtml.includes('href="/finance"'), true, 'faq.html missing /finance link');
  const ldMatch = faqHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'Missing FAQPage JSON-LD in faq.html');
  const faqSchema = JSON.parse(ldMatch[1]);
  const libAnswer = faqSchema.mainEntity.map(q => q.acceptedAnswer.text).join(' ');
  assert.strictEqual(libAnswer.includes('Stock Analysis'), true, 'faq.html JSON-LD missing Stock Analysis');
  assert.strictEqual(libAnswer.includes('Personal Finance'), true, 'faq.html JSON-LD missing Personal Finance');
});

it('Navigation menus prioritize /stocks (#1) and /finance (#2) across app, library, and footer grids', () => {
  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    const libBlock = html.match(/<div class="item-list" id="librariesList"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
    const topbarBlock = html.match(/<div class="nav-dropdown-menu" id="topbarLibMenu"[^>]*>([\s\S]*?)<\/div>/);
    const footerBlock = html.match(/<nav class="footer-grid"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(libBlock && topbarBlock && footerBlock, `Missing menu blocks in ${page}`);
    for (const [name, block] of [['#librariesList', libBlock[1]], ['#topbarLibMenu', topbarBlock[1]], ['.footer-grid', footerBlock[1]]]) {
      const hrefs = [...block.matchAll(/href="\/([a-z-]+)"/g)].map(m => m[1]);
      assert.strictEqual(hrefs[0], 'stocks', `${page} ${name} must list /stocks first (got ${hrefs[0]})`);
      assert.strictEqual(hrefs[1], 'finance', `${page} ${name} must list /finance second (got ${hrefs[1]})`);
    }
  });
});

it('Quick Prompts include 12 templates (t_0..t_11) across all 7 languages and static HTML', () => {
  const localesRaw = fs.readFileSync(path.join(ROOT, 'js/locales.js'), 'utf-8');
  const LOCALES_OBJ = new Function(`${localesRaw}; return LOCALES;`)();
  SUPPORTED_LANGS.forEach(lang => {
    assert.strictEqual(LOCALES_OBJ[lang].templates.length, 12, `LOCALES.${lang}.templates must have 12 entries`);
  });
  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(html.includes('<span class="section-badge" id="quickCount">12</span>'), true, `${page} #quickCount must be 12`);
    assert.strictEqual(html.includes('data-tid="t_10"'), true, `${page} missing t_10 Quick Prompt`);
    assert.strictEqual(html.includes('data-tid="t_11"'), true, `${page} missing t_11 Quick Prompt`);
  });
});

it('blog-stocks-and-personal-finance-prompts.html loads non-blocking M3 text fonts without unused icon font', () => {
  const html = fs.readFileSync(path.join(ROOT, 'blog-stocks-and-personal-finance-prompts.html'), 'utf-8');
  assert.strictEqual(html.includes("media=\"print\" onload=\"this.media='all'\""), true, 'blog-stocks-and-personal-finance-prompts.html must load Google Fonts non-blocking');
  assert.strictEqual(html.includes('Material+Symbols+Outlined'), false, 'blog-stocks-and-personal-finance-prompts.html should not download unused Material Symbols font');
});

// ─────────────────────────────────────────────────────────────
// 16. M3 Visual Parity, Search & Legacy Storage Guards
// ─────────────────────────────────────────────────────────────
console.log('\n🧩 16. M3 Visual Parity, Search & Legacy Storage Guards:');

it('Footer headings match .footer-links sizing without forced uppercase in core.css and prompt.css', () => {
  for (const cssFile of ['css/core.css', 'css/prompt.css']) {
    const css = fs.readFileSync(path.join(ROOT, cssFile), 'utf-8');
    const fhMatch = css.match(/\.footer-heading\s*\{([^}]*)\}/);
    assert.ok(fhMatch, `Missing .footer-heading in ${cssFile}`);
    assert.strictEqual(fhMatch[1].includes('text-transform: uppercase'), false, `${cssFile} .footer-heading must not force uppercase`);
    assert.strictEqual(fhMatch[1].includes('font-size: var(--text-sm)'), true, `${cssFile} .footer-heading must use var(--text-sm)`);
    assert.strictEqual(fhMatch[1].includes('color: var(--text)'), true, `${cssFile} .footer-heading must use var(--text)`);
  }
});

it('Brand icon has zero inline width overrides and matches across sidebar and topbar', () => {
  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(html.includes('brand-icon" style="width: 28px'), false, `${page} must not override .brand-icon width inline`);
    assert.strictEqual(html.includes('id="librariesCount"'), true, `${page} missing #librariesCount badge`);
  });
});

it('Language selector, textarea chip wrapper, and action button hover states match M3 polish rules', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(/\.lang-select\s*\{[^}]*width:\s*100%/.test(promptCSS), true, '.lang-select must span 100% width');
  assert.strictEqual(/\.lang-select-wrap\s+\.select-arrow\s*\{[^}]*pointer-events:\s*none/.test(promptCSS), true, '.select-arrow must have pointer-events: none');
  assert.strictEqual(/\.lang-select-wrap\s+\.item-icon\s*\{[^}]*pointer-events:\s*none/.test(promptCSS), true, '.lang-select-wrap .item-icon must have pointer-events: none');
  assert.strictEqual(/\.editor-header-chip-wrap\s*\{[^}]*display:\s*none/.test(promptCSS), true, '.editor-header-chip-wrap must default to display: none');
  assert.strictEqual(promptCSS.includes('.editor-header-chip-wrap.has-badge'), true, 'Missing .editor-header-chip-wrap.has-badge');
  assert.strictEqual(/\.btn-primary:hover\s*\{[^}]*translateY\(-2px\)/.test(promptCSS), true, '.btn-primary:hover must translateY(-2px)');
  assert.strictEqual(/\.btn-secondary:hover\s*\{[^}]*translateY\(-2px\)/.test(promptCSS), true, '.btn-secondary:hover must translateY(-2px)');
  assert.strictEqual(/\.btn-ghost:hover\s*\{[^}]*translateY\(-2px\)/.test(promptCSS), true, '.btn-ghost:hover must translateY(-2px)');
});

it('js/prompt.js preserves legacy saved/history data and searches across all 4 sections including collapsed libraries', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('star_outline'), false, 'js/prompt.js must not use invalid star_outline glyph');
  assert.strictEqual(promptJS.includes('pinned-star'), true, 'js/prompt.js must use .pinned-star class');
  assert.strictEqual(promptJS.includes('window.clearActiveTemplate = clearActiveTemplate'), true, 'js/prompt.js must export clearActiveTemplate');

  const store = {
    pr_library: JSON.stringify([{ name: 'Legacy Stock Note', prompt: 'Analyze stock moat' }]),
    pr_history: JSON.stringify([{ text: 'Legacy history stock prompt' }])
  };
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  const sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };

  const makeEl = (id, initDisplay = '') => ({
    id,
    innerHTML: '',
    textContent: '',
    title: '',
    value: '',
    style: { display: initDisplay, transform: '' },
    attrs: {},
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      toggle(c, force) { if (force) this._set.add(c); else this._set.delete(c); },
      contains(c) { return this._set.has(c); }
    },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    removeAttribute(k) { delete this.attrs[k]; }
  });

  const els = {
    quickList: makeEl('quickList', ''),
    librariesList: makeEl('librariesList', 'none'),
    savedList: makeEl('savedList', ''),
    historyList: makeEl('historyList', ''),
    quickCount: makeEl('quickCount'),
    librariesCount: makeEl('librariesCount'),
    savedCount: makeEl('savedCount'),
    historyCount: makeEl('historyCount'),
    btnQuickSection: makeEl('btnQuickSection'),
    btnLibrariesSection: makeEl('btnLibrariesSection'),
    btnSavedSection: makeEl('btnSavedSection'),
    btnHistorySection: makeEl('btnHistorySection'),
    quickChevron: makeEl('quickChevron'),
    librariesChevron: makeEl('librariesChevron'),
    savedChevron: makeEl('savedChevron'),
    historyChevron: makeEl('historyChevron'),
    activeBadge: makeEl('activeBadge'),
    toast: makeEl('toast')
  };

  const libLinkStocks = {
    style: { display: '' },
    getAttribute: k => (k === 'href' ? '/stocks' : null),
    setAttribute() {},
    matches: () => false,
    querySelector: sel => (sel === '.item-title' ? { textContent: 'Stock Analysis' } : null)
  };
  const libLinkDev = {
    style: { display: '' },
    getAttribute: k => (k === 'href' ? '/dev' : null),
    setAttribute() {},
    matches: () => false,
    querySelector: sel => (sel === '.item-title' ? { textContent: 'Dev & Coding' } : null)
  };

  const mockWindow = { location: { pathname: '/', search: '', protocol: 'https:' } };
  const mockDoc = {
    documentElement: { setAttribute() {}, getAttribute: () => 'dark' },
    getElementById: id => els[id] || null,
    querySelectorAll: sel => (sel === '#librariesList a.item-btn' ? [libLinkStocks, libLinkDev] : []),
    addEventListener() {}
  };
  const mockNav = { language: 'en', languages: ['en'], clipboard: { writeText: async () => {} } };
  const localesRaw = fs.readFileSync(path.join(ROOT, 'js/locales.js'), 'utf-8');
  const LOCALES_OBJ = new Function(`${localesRaw}; return LOCALES;`)();

  const fn = new Function('window', 'location', 'document', 'localStorage', 'sessionStorage', 'URLSearchParams', 'navigator', 'LOCALES', `
    ${promptJS}
    return { getSaved, togglePin, deleteSaved, getHistory, logHistory, clearHistory, filterSidebar, renderSidebar, updateActiveBadge };
  `);
  const api = fn(mockWindow, mockWindow.location, mockDoc, localStorage, sessionStorage, class { get() { return null; } }, mockNav, LOCALES_OBJ);

  // Legacy saved & history normalization
  const saved = api.getSaved();
  assert.strictEqual(saved.length, 1);
  assert.strictEqual(saved[0].id, 's_legacy_0');
  assert.strictEqual(saved[0].title, 'Legacy Stock Note');
  api.togglePin('s_legacy_0');
  assert.strictEqual(api.getSaved()[0].pinned, true, 'Legacy saved item must toggle pin reliably');

  const hist = api.getHistory();
  assert.strictEqual(hist.length, 1);
  assert.strictEqual(Array.isArray(hist[0].providers), true, 'Legacy history item must normalize providers array');
  api.logHistory('Legacy history stock prompt', 'chatgpt');
  assert.strictEqual(api.getHistory()[0].providers.includes('chatgpt'), true);

  // Search across all 4 sections including collapsed libraries
  api.filterSidebar('stock');
  assert.strictEqual(els.librariesList.style.display, '', 'Collapsed #librariesList must auto-expand on match');
  assert.strictEqual(libLinkStocks.style.display, '', 'Matching /stocks library link must be visible');
  assert.strictEqual(libLinkDev.style.display, 'none', 'Non-matching /dev library link must be hidden');
  assert.strictEqual(els.librariesCount.textContent, 1, '#librariesCount must reflect matched count during search');
  assert.strictEqual(els.quickCount.textContent, 1, '#quickCount must reflect matched Quick Prompts during search');
  assert.strictEqual(els.savedCount.textContent, 1, '#savedCount must reflect matched Saved items during search');
  assert.strictEqual(els.historyCount.textContent, 1, '#historyCount must reflect matched History items during search');

  // Clearing search restores pre-search collapsed state
  api.filterSidebar('');
  assert.strictEqual(els.librariesList.style.display, 'none', '#librariesList must restore collapsed state when search cleared');
  assert.strictEqual(libLinkDev.style.display, '', 'All library links must restore visibility when search cleared');

  // Delete & clear history work cleanly
  api.deleteSaved('s_legacy_0');
  assert.strictEqual(api.getSaved().length, 0);
  api.clearHistory();
  assert.strictEqual(api.getHistory().length, 0);
});

it('App layout expands .canvas-container (flex: 1 0 auto) so footer never overlaps tall pages like /stocks', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(/\.canvas-container\s*\{[^}]*flex:\s*1\s+0\s+auto;/.test(promptCSS), true, '.canvas-container must use flex: 1 0 auto');
});

it('All 14 app and library pages unify #activeBadge markup with close button and ellipsis span', () => {
  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(html.includes('id="activeBadge"'), true, `${page} missing #activeBadge`);
    assert.strictEqual(html.includes('id="activeBadgeText"'), true, `${page} missing #activeBadgeText`);
    assert.strictEqual(html.includes('class="chip-close"'), true, `${page} missing .chip-close`);
  });
});

it('Custom aligned language dropdown menu spans 100% width with zero horizontal offset', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(/\.lang-dropdown-menu\s*\{[^}]*left:\s*0;[^}]*right:\s*0;[^}]*width:\s*100%;/.test(promptCSS), true, '.lang-dropdown-menu must align flush (left: 0; right: 0; width: 100%)');
  assert.strictEqual(promptJS.includes('function initCustomLangDropdown()'), true, 'js/prompt.js must define initCustomLangDropdown');
  assert.strictEqual(promptJS.includes('syncLangDropdown(lang)'), true, 'js/prompt.js setLanguage must sync custom dropdown');
});

it('PageSpeed optimizations: non-blocking fonts, subsetted icons, CLS-safe icon boxes, and minified CSS', () => {
  const coreCSS = fs.readFileSync(path.join(ROOT, 'css/core.css'), 'utf-8');
  assert.strictEqual(/\.material-symbols-outlined\s*\{[^}]*width:\s*1em;[^}]*height:\s*1em;[^}]*overflow:\s*hidden;/.test(coreCSS), true, '.material-symbols-outlined must enforce 1em box for 0 CLS');

  const prodPages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'mockup.html' && f !== '404.html' && !f.startsWith('google'));
  prodPages.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(html.includes("media=\"print\" onload=\"this.media='all'\""), true, `${page} must load Google Fonts asynchronously`);
    if (APP_PAGES.includes(page)) {
      assert.strictEqual(html.includes('icon_names='), true, `${page} must load subsetted Material Symbols font`);
    } else {
      assert.strictEqual(html.includes('Material+Symbols+Outlined'), false, `${page} should not load unused Material Symbols font`);
    }
  });

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-manifest.json'), 'utf-8'));
  const coreMin = fs.readFileSync(path.join(ROOT, manifest['/css/core.css'].replace(/^\//, '')), 'utf-8');
  const promptMin = fs.readFileSync(path.join(ROOT, manifest['/css/prompt.css'].replace(/^\//, '')), 'utf-8');
  assert.strictEqual(coreMin.length < coreCSS.length, true, 'Hashed core CSS must be minified smaller than source');
  assert.strictEqual(promptMin.length < fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8').length, true, 'Hashed prompt CSS must be minified smaller than source');
});

it('Accessibility guards: aria-hidden icons, unnested main landmark, and monotonic headings across all 36 pages', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(/<span class="material-symbols-outlined item-icon"(?![^>]*aria-hidden)[^>]*>/.test(promptJS), false, 'Dynamic icons in js/prompt.js must include aria-hidden="true"');

  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    assert.strictEqual(/<span\s+class="material-symbols-outlined(?![^>]*aria-hidden)[^>]*>/.test(html), false, `${page} contains .material-symbols-outlined missing aria-hidden="true"`);
    assert.strictEqual(html.includes('<div class="main-workspace">'), true, `${page} must use <div class="main-workspace"> so <aside> is a top-level landmark`);
    assert.strictEqual(html.includes('<main class="canvas-container" id="main-content">'), true, `${page} must use <main class="canvas-container" id="main-content">`);
  });

  const prodPages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'mockup.html' && f !== '404.html' && !f.startsWith('google'));
  prodPages.forEach(page => {
    const clean = fs.readFileSync(path.join(ROOT, page), 'utf-8').replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
    const levels = [...clean.matchAll(/<h([1-6])\b/g)].map(m => +m[1]);
    for (let i = 1; i < levels.length; i++) {
      assert.strictEqual(levels[i] <= levels[i - 1] + 1, true, `${page} skips heading level h${levels[i - 1]} -> h${levels[i]}`);
    }
  });
});

it('index.html omits hidden FAQPage schema and _worker.js serves localized WebApplication schema on /de', async () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const indexLd = [...indexHtml.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  assert.strictEqual(indexLd.some(s => s['@type'] === 'FAQPage'), false, 'index.html must not embed hidden FAQPage JSON-LD');

  const OriginalHTMLRewriter = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class MockHomeHTMLRewriter {
    constructor() { this.handlers = []; }
    on(selector, handler) { this.handlers.push({ selector, handler }); return this; }
    transform() {
      let headAppended = '';
      for (const { selector, handler } of this.handlers) {
        if (typeof handler.element === 'function') {
          handler.element({
            setAttribute() {},
            setInnerContent() {},
            getAttribute() { return null; },
            remove() {},
            append(content) { if (selector === 'head') headAppended += content; }
          });
        }
      }
      return new Response(`<!DOCTYPE html><html><head>${headAppended}</head><body></body></html>`, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' }
      });
    }
  };

  try {
    const res = await worker.fetch(new Request('https://prompt-router.pages.dev/de'), mockEnv);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const webApp = schemas.find(s => s['@type'] === 'WebApplication');
    assert.ok(webApp, 'Missing WebApplication JSON-LD on /de');
    assert.strictEqual(webApp.url, 'https://prompt-router.pages.dev/de');
    assert.strictEqual(webApp.description.includes('Prompt Router'), true);
  } finally {
    globalThis.HTMLRewriter = OriginalHTMLRewriter;
  }
});

it('BreadcrumbList position 1 is Startseite on /de/stocks and _worker.js icons have aria-hidden and zero div-in-button', async () => {
  const workerJS = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf-8');
  assert.strictEqual(/<span\s+class="material-symbols-outlined(?![^>]*aria-hidden="true")[^>]*>/.test(workerJS), false, '_worker.js has icon missing aria-hidden="true"');
  assert.strictEqual(/<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?<div\b(?:(?!<\/button>)[\s\S])*?<\/button>/i.test(workerJS), false, '_worker.js must not put <div> inside <button>');

  const OriginalHTMLRewriter = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class MockLibHTMLRewriter {
    constructor() { this.handlers = []; }
    on(selector, handler) { this.handlers.push({ selector, handler }); return this; }
    transform() {
      let headAppended = '';
      for (const { selector, handler } of this.handlers) {
        if (typeof handler.element === 'function') {
          handler.element({
            setAttribute() {},
            setInnerContent() {},
            getAttribute() { return null; },
            remove() {},
            append(content) { if (selector === 'head') headAppended += content; }
          });
        }
      }
      return new Response(`<!DOCTYPE html><html><head>${headAppended}</head><body></body></html>`, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' }
      });
    }
  };

  try {
    const res = await worker.fetch(new Request('https://prompt-router.pages.dev/de/stocks'), mockEnv);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const webPage = schemas.find(s => s['@type'] === 'WebPage');
    assert.ok(webPage, 'Missing WebPage JSON-LD on /de/stocks');
    assert.strictEqual(webPage.breadcrumb.itemListElement[0].name, 'Startseite', 'BreadcrumbList position 1 on /de/stocks must be Startseite');
  } finally {
    globalThis.HTMLRewriter = OriginalHTMLRewriter;
  }
});

it('Zero <div> inside <button> across all 14 app/library pages and js/prompt.js', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(/<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?<div\b(?:(?!<\/button>)[\s\S])*?<\/button>/i.test(promptJS), false, 'js/prompt.js contains <div> inside <button>');

  APP_PAGES.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    const noScript = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert.strictEqual(/<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?<div\b(?:(?!<\/button>)[\s\S])*?<\/button>/i.test(noScript), false, `${page} contains static <div> inside <button>`);
    assert.strictEqual(/<button\b[^>]*>[^\n]*<div\b/i.test(html), false, `${page} contains inline template <div> inside <button>`);
  });
});

it('All 36 production pages include /faq footer link, <main id="main-content">, skip link, and valid JSON-LD', () => {
  const prodPages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'mockup.html' && f !== '404.html' && !f.startsWith('google'));
  assert.strictEqual(prodPages.length, 36, `Expected 36 production HTML pages, got ${prodPages.length}`);
  prodPages.forEach(page => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    const footerNav = html.match(/<nav\s+class="footer-links"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(footerNav && footerNav[1].includes('href="/faq"'), `${page} missing /faq link in .footer-links`);
    assert.strictEqual(/<main\b[^>]*\bid="main-content"/.test(html), true, `${page} missing <main id="main-content">`);
    assert.strictEqual(html.includes('href="#main-content" class="skip"'), true, `${page} missing skip link`);
    const ldScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.strictEqual(ldScripts.length >= 1, true, `${page} missing JSON-LD`);
    ldScripts.forEach(m => JSON.parse(m[1]));
  });
});

it('All 13 library pages pre-render #providers, include static hreflang + og:locale + max-snippet, and guard ItemList with data-server="true"', () => {
  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    const provMatch = html.match(/<ul class="providers" id="providers"[^>]*>([\s\S]*?)<\/ul>/);
    assert.ok(provMatch && provMatch[1].includes('pc-chatgpt') && provMatch[1].includes('pc-meta'), `${lib}.html must pre-render all 12 #providers`);
    assert.strictEqual(html.includes(`hreflang="x-default" href="https://prompt-router.pages.dev/${lib}"`), true, `${lib}.html missing static x-default hreflang`);
    SUPPORTED_LANGS.forEach(lang => {
      assert.strictEqual(html.includes(`hreflang="${lang}"`), true, `${lib}.html missing static hreflang="${lang}"`);
    });
    assert.strictEqual(html.includes('property="og:locale"'), true, `${lib}.html missing og:locale`);
    assert.strictEqual(html.includes('max-snippet:-1'), true, `${lib}.html missing robots max-snippet:-1`);
    assert.strictEqual(html.includes('data-server="true"'), true, `${lib}.html ItemList IIFE must check data-server="true"`);
  });
});

it('sw.js precaches /stocks & /finance, drops /index.html & /og-image.png, and bypasses ?lang=', () => {
  const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf-8');
  const coreMatch = swCode.match(/const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(coreMatch, 'Missing CORE_ASSETS in sw.js');
  const coreAssets = coreMatch[1];
  assert.strictEqual(coreAssets.includes("'/stocks'"), true, 'sw.js missing /stocks precache');
  assert.strictEqual(coreAssets.includes("'/finance'"), true, 'sw.js missing /finance precache');
  assert.strictEqual(coreAssets.includes("'/index.html'"), false, 'sw.js should not precache redundant /index.html');
  assert.strictEqual(coreAssets.includes("'/og-image.png'"), false, 'sw.js should not precache /og-image.png');
  assert.strictEqual(swCode.includes("url.searchParams.has('lang')"), true, 'sw.js must bypass ?lang= query params');
});

it('js/prompt.js guards selectionStart === selectionEnd, clipboard, opener=null, sessionStorage backup, charCount, lblTopbarLibraries, and lang regex', () => {
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');
  assert.strictEqual(promptJS.includes('promptEl.selectionStart === promptEl.selectionEnd'), true, 'Missing selectionStart === selectionEnd guard on Cmd/Ctrl+C');
  assert.strictEqual(promptJS.includes('!navigator.clipboard || !navigator.clipboard.writeText'), true, 'Missing navigator.clipboard guard');
  assert.strictEqual(promptJS.includes('w.opener = null'), true, 'Missing window.open opener=null hardening');
  assert.strictEqual(promptJS.includes("sessionStorage.removeItem('pr_draft_backup')"), true, 'Missing pr_draft_backup cleanup');
  assert.strictEqual(promptJS.includes('currentLocale.charSingular'), true, 'Missing localized charSingular in updateCharCount');
  assert.strictEqual(promptJS.includes("document.getElementById('lblTopbarLibraries')"), true, 'Missing lblTopbarLibraries localization');
  assert.strictEqual(promptJS.includes('/^\\/([a-z]{2})(?=\\/|$)/'), true, 'Missing boundary regex /^\\/([a-z]{2})(?=\\/|$)/');
});

it('css/prompt.css hides desktop duplicate topbar logo/toggle, keeps mobile .collapse-btn visible, scrolls .nav-dropdown-menu, and fixes light copied & contrast', () => {
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  assert.strictEqual(promptCSS.includes('.app-layout:not(.sidebar-collapsed) .topbar-left .brand-link'), true, 'Missing desktop duplicate brand-link hiding rule');
  assert.strictEqual(promptCSS.includes('.app-layout:not(.sidebar-collapsed) #openSidebarBtn'), true, 'Missing desktop duplicate #openSidebarBtn hiding rule');
  const mobileBlock = promptCSS.slice(promptCSS.indexOf('@media (max-width: 900px)'));
  assert.strictEqual(/\.collapse-btn\s*\{\s*display:\s*none\s*;?\s*\}/.test(mobileBlock), false, 'Mobile breakpoint must keep .collapse-btn visible');
  assert.strictEqual(/\.nav-dropdown-menu\s*\{[^}]*overflow-y:\s*auto;/.test(promptCSS), true, '.nav-dropdown-menu must set overflow-y: auto');
  assert.strictEqual(promptCSS.includes('[data-theme="light"] .btn-primary.copied'), true, 'Missing light theme .btn-primary.copied contrast fix');
  assert.strictEqual(promptCSS.includes('.toast.toast-warn .material-symbols-outlined'), true, 'Missing .toast.toast-warn contrast rule');
  assert.strictEqual(/\.action-sub-btn\.delete:hover\s*\{[^}]*--md-sys-color-on-error-container/.test(promptCSS), true, 'Missing .action-sub-btn.delete:hover contrast token');
  assert.strictEqual(promptCSS.includes('[data-theme="light"] .nav-dropdown-menu a:hover'), true, 'Missing light theme .nav-dropdown-menu a:hover contrast fix');
});

it('Fixes duplicate hreflang in _worker.js, adds 404.html, polishes lang dropdown & chip separator, and defers library JS', () => {
  const workerCode = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf-8');
  const promptCSS = fs.readFileSync(path.join(ROOT, 'css/prompt.css'), 'utf-8');
  const promptJS = fs.readFileSync(path.join(ROOT, 'js/prompt.js'), 'utf-8');

  assert.strictEqual(
    (workerCode.match(/\.on\('link\[rel="alternate"\]\[hreflang\]'/g) || []).length >= 2,
    true,
    '_worker.js must remove existing hreflang links on both localized and English library routes'
  );
  assert.strictEqual(workerCode.includes('public, max-age=86400'), true, '_worker.js must cache static media assets for 86400s');

  assert.strictEqual(fs.existsSync(path.join(ROOT, '404.html')), true, 'Missing 404.html');
  const html404 = fs.readFileSync(path.join(ROOT, '404.html'), 'utf-8');
  assert.strictEqual(html404.includes('noindex'), true, '404.html must include noindex');

  assert.strictEqual(promptCSS.includes('.lang-select-wrap > .material-symbols-outlined'), true, '.lang-select-wrap icon positioning must use direct-child combinator');
  assert.strictEqual(/\.editor-header-chip-wrap\s*\{[^}]*border-bottom:\s*1px solid var\(--border\);/.test(promptCSS), true, '.editor-header-chip-wrap must render bottom separator border');
  assert.strictEqual(/trigger\.setAttribute\('aria-label'/.test(promptJS), false, '#langDropdownBtn must not override visible label with mismatched aria-label');
  assert.strictEqual(promptJS.includes('class="sr-only"'), true, '#langDropdownBtn must use .sr-only prefix so visible text matches accessible name');

  VALID_LIBS.forEach(lib => {
    const html = fs.readFileSync(path.join(ROOT, `${lib}.html`), 'utf-8');
    assert.strictEqual(html.includes('class="sr-only" id="lbl-prompt"'), true, `${lib}.html #lbl-prompt must be sr-only`);
    assert.strictEqual(/<script src="\/js\/prompt\.[a-f0-9]{8}\.js" defer><\/script>/.test(html), true, `${lib}.html must defer prompt.js`);
    assert.strictEqual(html.includes('1,9..144,300'), true, `${lib}.html must use trimmed Fraunces italic axis`);
  });
});

// ─────────────────────────────────────────────────────────────
// Summary
// ─────────────────────────────────────────────────────────────
console.log(`\n==================================================`);
console.log(`Total tests: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
console.log(`==================================================\n`);

if (failed > 0) {
  process.exit(1);
}
