#!/usr/bin/env node

/**
 * scripts/sync-pages.js — Idempotent HTML synchronization across all 36 production pages
 *
 * Part A (14 app/library pages: index.html + 13 libraries):
 *   1. Fix canonical URL language hijacking in <head> early language script
 *   2. Preload subsetted Material Symbols font & standardize light theme-color (#f8f6f0)
 *   3. Eliminate HTML5 <div>-inside-<button> violations (static & inline JS)
 *   4. Pre-render #providers, clean #quickList & #librariesList M3 state layers, drop Esc badge on lib links
 *   5. Topbar id="lblTopbarLibraries", clean redundant English aria-labels, clean #prompt-cards, aria-hidden icons
 *   6. Footer /faq link parity & standardized clumsy.svg width="140" height="105"
 *   7. Library SEO metadata (robots, static hreflang, og:locale, og:image:alt, 2027 titles, "and 12 leading AIs"),
 *      guarded ItemList IIFE, escaped p.title, updateCharCount(), smooth scrollIntoView()
 *
 * Part B (22 Blog & FAQ pages: blog.html, faq.html, 20 blog-*.html):
 *   1. Add accessible skip link <a href="#main-content" class="skip">
 *   2. Wrap <article class="page"> in <main id="main-content"> (and add id="main-content" to blog/faq <main>)
 *   3. Update topbar <a href="/stocks">Libraries</a> & updIcon() aria-label/title sync
 *   4. Footer /faq link parity across all 20 blog posts
 *   5. Light theme-color (#f8f6f0), og:image:alt, Organization author in BlogPosting, BreadcrumbList JSON-LD
 *   6. Replace double &nbsp;&nbsp; CTA button spacing with <div class="cta-actions">
 *   7. Add Related Guides .related-libs section before </article> on blog-*.html posts
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VALID_LIBS, SUPPORTED_LANGS, LIB_LOCALES } from '../js/lib-locales.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://prompt-router.pages.dev';

const PROVIDERS = [
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'claude', name: 'Claude' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'copilot', name: 'Copilot' },
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'grok', name: 'Grok' },
  { id: 'lechat', name: 'Le Chat' },
  { id: 'qwen', name: 'Qwen' },
  { id: 'kimi', name: 'Kimi' },
  { id: 'zai', name: 'Z.ai' },
  { id: 'meta', name: 'Meta AI' },
];

const PROVIDERS_LIST_HTML = '\n' + PROVIDERS.map(p =>
  `  <li><button type="button" class="p-btn pc-${p.id}" aria-label="Open prompt in ${p.name}"><span class="p-left"><span class="dot" style="background:var(--${p.id})"></span><span class="p-name">${p.name}</span></span><span class="material-symbols-outlined p-arrow" aria-hidden="true">arrow_outward</span><span class="m3-state-layer"></span></button></li>`
).join('\n') + '\n';

const EARLY_LANG_SCRIPT = `<script>(function(){var S=['en','es','it','pt','fr','de','tr'],seg=location.pathname.split('/').filter(Boolean)[0],p=new URLSearchParams(location.search).get('lang');function n(r){if(!r)return null;var b=r.split('-')[0].toLowerCase();return S.indexOf(b)!==-1?b:null;}var explicit=n(seg)||n(p),l=n(window.__LANG__)||explicit||'en';if(explicit){try{localStorage.setItem('pr_lang',l);}catch(e){}}document.documentElement.lang=l;window.__LANG__=l;}());</script>`;

function buildHreflangBlock(lib) {
  const lines = [
    `<link rel="alternate" hreflang="x-default" href="${BASE_URL}/${lib}">`,
    `<link rel="alternate" hreflang="en" href="${BASE_URL}/${lib}">`,
  ];
  for (const lang of SUPPORTED_LANGS) {
    if (lang !== 'en') {
      lines.push(`<link rel="alternate" hreflang="${lang}" href="${BASE_URL}/${lang}/${lib}">`);
    }
  }
  return lines.join('\n');
}

function escapeHtmlText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(str) {
  return escapeHtmlText(str).replace(/"/g, '&quot;');
}

function ensureMaterialSymbolIcon(html, iconName) {
  return html.replace(/icon_names=([^&"']+)/g, (_, list) => {
    const icons = list.split(',').filter(Boolean);
    if (!icons.includes(iconName)) {
      icons.push(iconName);
      icons.sort();
    }
    return `icon_names=${icons.join(',')}`;
  });
}

function addAriaHiddenToMaterialIcons(html) {
  return html.replace(/<span(\s+class="material-symbols-outlined[^"]*")([^>]*)>/g, (match, cls, rest) => {
    if (/aria-hidden=/.test(rest) || /aria-hidden=/.test(cls)) return match;
    return `<span${cls}${rest} aria-hidden="true">`;
  });
}

function ensureLightThemeColor(html) {
  return html.replace(
    /<meta\s+name="theme-color"\s+content="#[^"]*"\s+media="\(prefers-color-scheme:\s*light\)">/i,
    '<meta name="theme-color" content="#f8f6f0" media="(prefers-color-scheme: light)">'
  );
}

function ensureFaqFooterLink(html) {
  return html.replace(
    /(<nav\s+class="footer-links"[^>]*>[\s\S]*?<a\s+href="\/blog">Blog<\/a>)(\s*<\/nav>)/i,
    (match, prefix, suffix) => {
      if (prefix.includes('href="/faq"')) return match;
      return `${prefix}\n            <a href="/faq">FAQ</a>${suffix}`;
    }
  );
}

function updateJsonLdScripts(html, transformFn) {
  return html.replace(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g, (match, jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const updated = transformFn(parsed);
      return `<script type="application/ld+json">\n${JSON.stringify(updated, null, 2)}\n</script>`;
    } catch {
      return match;
    }
  });
}

function syncAppOrLibPage(filePath, isLib, lib) {
  let html = fs.readFileSync(filePath, 'utf-8');

  // 1. Replace early language detector in <head>
  html = html.replace(
    /<script>\(function\(\)\{var S=\['en','es','it','pt','fr','de','tr'\][\s\S]*?window\.__LANG__=l;\}\(\)\);<\/script>/,
    EARLY_LANG_SCRIPT
  );

  // 2. Preload subsetted Material Symbols stylesheet + pin Fraunces italic 300 + light theme-color
  html = html.replace(
    /(?:<link\s+rel="preload"\s+href="https:\/\/fonts\.googleapis\.com\/css2\?family=Material\+Symbols\+Outlined:[^"]*"\s+as="style">\s*)?<link\s+rel="stylesheet"\s+href="(https:\/\/fonts\.googleapis\.com\/css2\?family=Material\+Symbols\+Outlined:[^"]*)"\s+media="print"\s+onload="this\.media='all'">/,
    `<link rel="preload" href="$1" as="style">\n<link rel="stylesheet" href="$1" media="print" onload="this.media='all'">`
  );
  html = html.replace(/1,9\.\.144,300\.\.600/g, '1,9..144,300');
  html = ensureLightThemeColor(html);
  html = ensureMaterialSymbolIcon(html, 'info');

  // 3. Eliminate HTML5 <div>-inside-<button> violations
  // 3a. Convert <div class="item-label-wrap">...</div> -> <span class="item-label-wrap">...</span>
  html = html.replace(
    /<div class="item-label-wrap">((?:(?!<div|<\/div>)[\s\S])*?)<\/div>(\s*(?:<span class="material-symbols-outlined p-arrow"|<span class="m3-state-layer"|<\/button>|<\/a>))/g,
    '<span class="item-label-wrap">$1</span>$2'
  );

  // 3b. Convert <div class="p-left">...</div> -> <span class="p-left">...</span>
  html = html.replace(
    /<div class="p-left">((?:(?!<div|<\/div>)[\s\S])*?)<\/div>(\s*<span class="material-symbols-outlined p-arrow")/g,
    '<span class="p-left">$1</span>$2'
  );

  // 3c. Static prompt cards: <div> -> <span>
  html = html.replace(
    /<div class="prompt-card-title">((?:(?!<\/div>)[\s\S])*?)<\/div><div class="prompt-card-preview">((?:(?!<\/div>)[\s\S])*?)<\/div>/g,
    '<span class="prompt-card-title">$1</span><span class="prompt-card-preview">$2</span>'
  );

  // Update #quickList across all 14 pages: clean stray arrow_outward, ensure m3-state-layer, and use data-action="load" data-id="t1..t12"
  html = html.replace(
    /(<div class="item-list" id="quickList">)([\s\S]*?)(<\/div>\s*<\/div>\s*<!-- Section: Prompt Libraries -->)/,
    (_, open, inner, close) => {
      let cleaned = inner.replace(
        /(<button[^>]*class="item-btn"[^>]*>[\s\S]*?<\/span>)\s*(?:<span class="material-symbols-outlined p-arrow"[^>]*>arrow_outward<\/span>)?\s*(?:<span class="m3-state-layer"><\/span>)?\s*<\/button>/g,
        '$1<span class="m3-state-layer"></span></button>'
      );
      cleaned = cleaned.replace(
        /data-tid="t_(\d+)"/g,
        (__, num) => `data-action="load" data-id="t${Number(num) + 1}"`
      );
      return open + cleaned + close;
    }
  );

  // 4. Eliminate library SSR flash & CLS (library pages)
  if (isLib) {
    // 4a. Pre-render all 12 providers inside <ul class="providers" id="providers" aria-labelledby="lbl-providers">
    html = html.replace(
      /<ul class="providers" id="providers" aria-labelledby="lbl-providers">[\s\S]*?<\/ul>/,
      `<ul class="providers" id="providers" aria-labelledby="lbl-providers">${PROVIDERS_LIST_HTML}</ul>`
    );

    // 4c. In #librariesList, ensure <span class="m3-state-layer"></span> inside each <a class="item-btn">
    html = html.replace(
      /(<div class="item-list" id="librariesList"[^>]*>)([\s\S]*?)(<\/div>\s*<\/div>\s*<!-- Section 2: Saved Prompts -->)/,
      (_, open, inner, close) => {
        const updated = inner.replace(
          /(<a[^>]*class="item-btn[^"]*"[^>]*>[\s\S]*?arrow_outward<\/span>)\s*(?:<span class="m3-state-layer"><\/span>)?\s*<\/a>/g,
          '$1<span class="m3-state-layer"></span></a>'
        );
        return open + updated + close;
      }
    );

    // 4d. Remove misleading <kbd class="btn-kbd">Esc</kbd> inside <a href="/" class="btn-new-prompt new-prompt-btn">
    html = html.replace(
      /(<a href="\/" class="btn-new-prompt new-prompt-btn"[^>]*>[\s\S]*?<\/span>\s*)<kbd class="btn-kbd">Esc<\/kbd>\s*(<span class="m3-state-layer"><\/span>\s*<\/a>)/,
      '$1$2'
    );
    html = html.replace(
      /(<a href="\/" class="btn-new-prompt new-prompt-btn"[^>]*?) title="New prompt \(Esc\)"/,
      '$1'
    );
  }

  // 5. Topbar id="lblTopbarLibraries" & Clean ARIA labels
  html = html.replace(
    /(<button[^>]*id="topbarNavDropdownBtn"[^>]*>[\s\S]*?)<span(?:\s+id="lblTopbarLibraries")?>Libraries<\/span>/,
    '$1<span id="lblTopbarLibraries">Libraries</span>'
  );

  // Remove redundant hardcoded English aria-label overrides on localized icon/label buttons
  for (const btnId of ['copyBtn', 'saveBtn', 'clearBtn', 'openSidebarBtn', 'topbarNavDropdownBtn']) {
    const re = new RegExp(`(<(?:button|a)[^>]*id="${btnId}"[^>]*)\\s+aria-label="[^"]*"`, 'g');
    html = html.replace(re, '$1');
  }

  // Ensure <label for="prompt" class="sr-only" id="lbl-prompt"> on index.html and library pages
  html = html.replace(
    '<label for="prompt" class="sr-only">',
    '<label for="prompt" class="sr-only" id="lbl-prompt">'
  );
  if (isLib) {
    html = html.replace(
      '<label for="prompt" class="lbl-heading" id="lbl-prompt">',
      '<label for="prompt" class="sr-only" id="lbl-prompt">'
    );
  }

  // On #prompt-cards in library pages: replace role="region" aria-live="polite"
  if (isLib) {
    html = html.replace(
      /<div class="prompt-cards" id="prompt-cards"(?:\s+role="region"\s+aria-live="polite")?>/,
      '<div class="prompt-cards" id="prompt-cards">'
    );
  }

  // Ensure zero .material-symbols-outlined lack aria-hidden="true"
  html = addAriaHiddenToMaterialIcons(html);

  // 6. Footer /faq link parity, Grok URL & clumsy.svg dimensions
  html = ensureFaqFooterLink(html);
  html = html.replace(
    /(<p class="footer-desc" id="footer-desc">[\s\S]*?)https:\/\/x\.com\/i\/grok([\s\S]*?<\/p>)/,
    '$1https://grok.com$2'
  );
  html = html.replace(
    /(<img src="\/clumsy\.svg"[^>]*?)width="\d+" height="\d+"/,
    '$1width="140" height="105"'
  );

  // 7. Library SEO Metadata, Static hreflang, Guarded ItemList & Smooth Scroll UX
  if (isLib) {
    // 7a. Robots meta with max-snippet
    html = html.replace(
      /<meta name="robots" content="[^"]*">/,
      '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">'
    );

    // 7b. Static hreflang block right after canonical link
    const hreflangBlock = buildHreflangBlock(lib);
    if (html.includes('hreflang="x-default"')) {
      html = html.replace(
        /(?:<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]*">\n?)+/,
        hreflangBlock + '\n'
      );
    } else {
      html = html.replace(
        /(<link rel="canonical" href="[^"]*">)/,
        `$1\n${hreflangBlock}`
      );
    }

    // 7c. Update year 2026 -> 2027 in <title>, og:title, twitter:title, and WebPage.name
    //     and replace "and 5 other AIs" -> "and 12 leading AIs" in meta/JSON-LD descriptions,
    //     then sync canonical EN title & description from LIB_LOCALES[lib].en
    const enMeta = LIB_LOCALES[lib]?.en;
    const enTitle = enMeta?.title;
    const enDesc = enMeta?.desc;

    html = html
      .replace(/<title>([\s\S]*?)<\/title>/, (_, t) => `<title>${t.replace(/\b2026\b/g, '2027').replace(/\bfor Student\b/g, 'for Students').replace(/\bfor Startup\b/g, 'for Startups')}</title>`)
      .replace(/(<meta property="og:title" content=")([^"]*)(")/g, (_, a, b, c) => `${a}${b.replace(/\b2026\b/g, '2027').replace(/\bfor Student\b/g, 'for Students').replace(/\bfor Startup\b/g, 'for Startups')}${c}`)
      .replace(/(<meta name="twitter:title" content=")([^"]*)(")/g, (_, a, b, c) => `${a}${b.replace(/\b2026\b/g, '2027').replace(/\bfor Student\b/g, 'for Students').replace(/\bfor Startup\b/g, 'for Startups')}${c}`)
      .replace(/(<meta name="description" content=")([^"]*)(")/g, (_, a, b, c) => `${a}${b.replace(/and 5 other AIs/g, 'and 12 leading AIs')}${c}`)
      .replace(/(<meta property="og:description" content=")([^"]*)(")/g, (_, a, b, c) => `${a}${b.replace(/and 5 other AIs/g, 'and 12 leading AIs')}${c}`)
      .replace(/(<meta name="twitter:description" content=")([^"]*)(")/g, (_, a, b, c) => `${a}${b.replace(/and 5 other AIs/g, 'and 12 leading AIs')}${c}`);

    if (enTitle && enDesc) {
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtmlText(enTitle)}</title>`)
        .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${escapeHtmlAttr(enDesc)}">`)
        .replace(/<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="${escapeHtmlAttr(enTitle)}">`)
        .replace(/<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${escapeHtmlAttr(enDesc)}">`)
        .replace(/<meta property="og:image:alt" content="[^"]*">/, () => `<meta property="og:image:alt" content="${escapeHtmlAttr(enTitle)}">`)
        .replace(/<meta name="twitter:title" content="[^"]*">/, () => `<meta name="twitter:title" content="${escapeHtmlAttr(enTitle)}">`)
        .replace(/<meta name="twitter:description" content="[^"]*">/, () => `<meta name="twitter:description" content="${escapeHtmlAttr(enDesc)}">`);
    }

    html = updateJsonLdScripts(html, data => {
      if (data['@type'] === 'WebPage') {
        if (enTitle && enDesc) {
          data.name = enTitle;
          data.description = enDesc;
        } else {
          if (typeof data.name === 'string') data.name = data.name.replace(/\b2026\b/g, '2027').replace(/\bfor Student\b/g, 'for Students').replace(/\bfor Startup\b/g, 'for Startups');
          if (typeof data.description === 'string') data.description = data.description.replace(/and 5 other AIs/g, 'and 12 leading AIs');
        }
      }
      return data;
    });

    // 7d. Inject og:locale & og:image:alt if missing
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
    const altText = enTitle ? escapeHtmlAttr(enTitle) : (titleMatch ? titleMatch[1].replace(/"/g, '&quot;') : 'Prompt Router');
    if (!html.includes('property="og:locale"')) {
      html = html.replace(
        /(<meta property="og:image:height" content="\d+">)/,
        `$1\n<meta property="og:image:alt" content="${altText}">\n<meta property="og:locale" content="en_US">`
      );
    } else if (!html.includes('property="og:image:alt"')) {
      html = html.replace(
        /(<meta property="og:image:height" content="\d+">)/,
        `$1\n<meta property="og:image:alt" content="${altText}">`
      );
    }

    // 7e. Inline renderCats() focus preservation, renderCards() UX, and static #prompt-cards sync
    if (!html.includes('const shouldRefocus = catsEl.contains(document.activeElement);')) {
      html = html.replace(
        /(function renderCats\(\) \{\s*\n\s*if \(!catsEl\) return;\s*\n[\s\S]*?)(catsEl\.innerHTML = '';)/,
        '$1const shouldRefocus = catsEl.contains(document.activeElement);\n  $2'
      );
      html = html.replace(
        /(catsEl\.appendChild\(btn\);\s*\n\s*\}\);)(\s*\n\})/,
        '$1\n  if (shouldRefocus) {\n    const activeBtn = catsEl.querySelector(\'button.cat.active\');\n    if (activeBtn) activeBtn.focus();\n  }$2'
      );
    }

    if (!html.includes('clearSidebarActive')) {
      html = html.replace(
        /(\s*)(selectedCard = p;)/,
        '$1if (typeof clearSidebarActive === \'function\') clearSidebarActive();$1$2'
      );
    }

    html = html.replace(
      /card\.innerHTML = `<div class=\\"prompt-card-title\\">\$\{(?:escHtml\()?p\.title(?:\))?\}<\/div><div class=\\"prompt-card-preview\\">\$\{escHtml\(p\.text\)\}<\/div>`;/,
      'card.innerHTML = `<span class=\\"prompt-card-title\\">${escHtml(p.title)}</span><span class=\\"prompt-card-preview\\">${escHtml(p.text)}</span>`;'
    );
    html = html.replace(
      /card\.innerHTML = `<span class=\\"prompt-card-title\\">\$\{p\.title\}<\/span><span class=\\"prompt-card-preview\\">\$\{escHtml\(p\.text\)\}<\/span>`;/,
      'card.innerHTML = `<span class=\\"prompt-card-title\\">${escHtml(p.title)}</span><span class=\\"prompt-card-preview\\">${escHtml(p.text)}</span>`;'
    );

    // Replace inline charCounter assignment with guarded updateCharCount()
    html = html.replace(
      /const charCounter = document\.getElementById\('charCount'\);\s*\n\s*if \(charCounter\) charCounter\.textContent = `\$\{p\.text\.length\} characters`;/,
      "if (typeof updateCharCount === 'function') updateCharCount(); else { const charCounter = document.getElementById('charCount'); if (charCounter) charCounter.textContent = `${p.text.length} characters`; }"
    );

    // Add smooth scrollIntoView before promptEl.focus() if not already present, and preventScroll on focus
    if (!html.includes('editorCard.scrollIntoView')) {
      html = html.replace(
        /(\s*)(promptEl\.focus\(\);)/,
        `$1const editorCard = document.getElementById('editorCard');$1if (editorCard && editorCard.scrollIntoView) editorCard.scrollIntoView({ behavior: 'smooth', block: 'center' });$1$2`
      );
    }
    if (!html.includes('promptEl.focus({ preventScroll: true })')) {
      html = html.replace(
        /(\s*)promptEl\.focus\(\);/,
        '$1try { promptEl.focus({ preventScroll: true }); } catch { promptEl.focus(); }'
      );
    }

    // Add defer to locales/prompt scripts & guard inline renderCats()/renderCards() execution order
    html = html.replace(
      /<script src="(\/js\/(?:locales|prompt)(?:\.[a-f0-9]{8})?\.js)"><\/script>/g,
      '<script src="$1" defer></script>'
    );
    html = html.replace(
      /\n(?:if \(document\.readyState === 'loading'\) document\.addEventListener\('DOMContentLoaded', function\(\) \{ renderCats\(\); renderCards\(\); \}\); else \{ renderCats\(\); renderCards\(\); \}|renderCats\(\);\nrenderCards\(\);)\n/,
      `\nif (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { renderCats(); renderCards(); }); else { renderCats(); renderCards(); }\n`
    );

    // 7f. Sync static #cats & #prompt-cards HTML from inline *_PROMPTS array and guard ItemList IIFE
    const promptsMatch = html.match(/const\s+([A-Z_]+PROMPTS)\s*=\s*(\[\s*\{[\s\S]*?\n\]);/);
    const promptsVar = promptsMatch ? promptsMatch[1] : 'DEV_PROMPTS';
    if (promptsMatch) {
      const promptGroups = new Function('return ' + promptsMatch[2])();
      const catLines = ['<button type="button" class="cat active" aria-pressed="true">All</button>'];
      const cardLines = [];
      promptGroups.forEach((group, idx) => {
        catLines.push(`<button type="button" class="cat" aria-pressed="false">${escapeHtmlText(group.cat)}</button>`);
        const marginTop = idx === 0 ? '0' : '16px';
        cardLines.push(`<span class="lbl-heading" style="margin-top: ${marginTop}; display: block;">${escapeHtmlAttr(group.cat)}</span>`);
        for (const p of group.prompts) {
          cardLines.push(`<button type="button" class="prompt-card" aria-pressed="false"><span class="prompt-card-title">${escapeHtmlAttr(p.title)}</span><span class="prompt-card-preview">${escapeHtmlAttr(p.text)}</span></button>`);
        }
      });
      html = html.replace(
        /<div class="cats" id="cats" role="group" aria-label="Categories">[\s\S]*?<\/div>(\s*<\/section>)/,
        (_, closeSection) => `<div class="cats" id="cats" role="group" aria-label="Categories">\n${catLines.join('\n')}\n</div>${closeSection}`
      );
      html = html.replace(
        /<div class="prompt-cards" id="prompt-cards">[\s\S]*?<\/div>(\s*<\/section>)/,
        (_, closeSection) => `<div class="prompt-cards" id="prompt-cards">\n${cardLines.join('\n')}\n</div>${closeSection}`
      );
    }

    html = html.replace(
      /\(function\(\)\{(?:if\(document\.querySelector\('script\[type="application\/ld\+json"\]\[data-server="true"\]'\)\)return;)?var n=1,items=\[\][^\n]*?"@type":"ItemList"[^\n]*?document\.head\.appendChild\(s\);\}\)\(\);/,
      `(function(){if(document.querySelector('script[type="application/ld+json"][data-server="true"]'))return;var n=1,items=[],src=(typeof window!=='undefined'&&window.__PROMPTS__)||${promptsVar};src.forEach(function(c){c.prompts.forEach(function(p){items.push({"@type":"ListItem","position":n++,"name":p.title});});});var s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":document.title.split('|')[0].split('—')[0].trim(),"numberOfItems":items.length,"itemListElement":items});document.head.appendChild(s);})();`
    );
  }

  fs.writeFileSync(filePath, html, 'utf-8');
}

const RELATED_GUIDES_POOL = [
  { href: '/stocks', label: 'Stock Analysis Prompts' },
  { href: '/finance', label: 'Personal Finance Prompts' },
  { href: '/blog-stocks-and-personal-finance-prompts', label: 'AI for Stock Analysis &amp; Finance' },
  { href: '/blog-compare-ai', label: 'ChatGPT vs Claude vs Gemini' },
  { href: '/blog-prompt-library', label: '310+ Curated Prompts Guide' },
  { href: '/blog-budget-prompt-routing', label: 'Budget-Friendly Prompt Routing' },
];

function buildRelatedGuidesHtml(currentSlug) {
  const links = RELATED_GUIDES_POOL
    .filter(item => item.href !== `/${currentSlug}`)
    .slice(0, 5)
    .map(item => `      <a href="${item.href}">${item.label} &rarr;</a>`)
    .join('\n');

  return `\n  <section class="related-libs" aria-labelledby="lbl-related">\n    <span class="lbl-heading" id="lbl-related">Related Guides</span>\n    <nav class="related-grid" aria-label="Related guides and prompt libraries">\n${links}\n    </nav>\n  </section>`;
}

const BLOG_FOOTER_GRID_HTML = `<nav class="footer-grid" aria-label="Prompt libraries">
        <a href="/stocks">Stock Analysis</a>
        <a href="/finance">Personal Finance</a>
        <a href="/dev">Dev &amp; Coding</a>
        <a href="/writing">Writing &amp; Content</a>
        <a href="/marketing">Marketing &amp; Growth</a>
        <a href="/job">Job Search</a>
        <a href="/startup">Startup &amp; Founders</a>
        <a href="/data">Data Analysis</a>
        <a href="/design">Design &amp; UX</a>
        <a href="/student">Student &amp; Study</a>
        <a href="/productivity">Productivity</a>
        <a href="/legal">Legal &amp; Contracts</a>
        <a href="/sales">Sales &amp; Deals</a>
      </nav>`;

export function transformBlogOrFaqHtml(inputHtml, fileName) {
  let html = inputHtml;
  const slug = fileName.replace('.html', '');
  const isPost = fileName.startsWith('blog-');

  // 1. Add skip link right after <body>
  if (!html.includes('href="#main-content" class="skip"')) {
    html = html.replace(
      /(<body[^>]*>\s*)/,
      '$1\n<a href="#main-content" class="skip">Skip to main content</a>\n'
    );
  }

  // 2. Wrap <article class="page"> in <main id="main-content"> on blog-* posts; add id="main-content" on blog.html & faq.html
  if (isPost) {
    if (!html.includes('<main id="main-content">')) {
      html = html.replace(
        /(<article class="page">[\s\S]*?<\/article>)/,
        '<main id="main-content">\n$1\n</main>'
      );
    }
  } else {
    html = html.replace(/<main class="page"(?!\s+id="main-content")>/, '<main class="page" id="main-content">');
  }

  // 3. Topbar <a href="/dev">Libraries</a> -> <a href="/stocks">Libraries</a>
  html = html.replace(/<a href="\/dev">Libraries<\/a>/g, '<a href="/stocks">Libraries</a>');

  // Update inline toggleTheme() updIcon() to set btn.title & aria-label
  html = html.replace(
    /function updIcon\(t\)\{var i=document\.getElementById\('themeToggleIcon'\);if\(i\)i\.textContent=t==='dark'\?'☀️':'🌙';\}/,
    `function updIcon(t){var i=document.getElementById('themeToggleIcon'),b=document.getElementById('themeToggleBtn'),lbl=t==='dark'?'Switch to light mode':'Switch to dark mode';if(i)i.textContent=t==='dark'?'☀️':'🌙';if(b){b.title=lbl;b.setAttribute('aria-label',lbl);}}`
  );

  // 4. Footer /faq link parity, library order, Grok URL & clumsy.svg dimensions
  html = html.replace(
    /<nav\s+class="footer-grid"[^>]*>[\s\S]*?<\/nav>/i,
    BLOG_FOOTER_GRID_HTML
  );
  html = html.replace(
    /(<nav\s+class="footer-links"[^>]*>[\s\S]*?<a\s+href="\/blog">Blog<\/a>)(\s*<\/nav>)/i,
    (match, prefix, suffix) => {
      if (prefix.includes('href="/faq"')) return match;
      return `${prefix}\n        <a href="/faq">FAQ</a>${suffix}`;
    }
  );
  html = html.replace(/https:\/\/x\.com\/i\/grok/g, 'https://grok.com');
  html = html.replace(
    /(<img\s+src="\/clumsy\.svg"[^>]*?)width="\d+"\s+height="\d+"/i,
    '$1width="140" height="105"'
  );

  // 5. Light theme-color, M3 Google Fonts URL, og:locale, og:image:alt, Organization author, BreadcrumbList JSON-LD
  html = ensureLightThemeColor(html);
  html = ensureMaterialSymbolIcon(html, 'info');
  html = html.replace(
    /DM\+Mono:ital,wght@0,400;0,500;1,400&amp;family=Fraunces:ital,opsz,wght@0,9\.\.144,200;0,9\.\.144,600;1,9\.\.144,200|DM\+Mono:ital,wght@0,400;0,500;1,400&family=Fraunces:ital,opsz,wght@0,9\.\.144,200;0,9\.\.144,600;1,9\.\.144,200/g,
    'DM+Mono:wght@400;500&family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300'
  );
  html = html.replace(/1,9\.\.144,300\.\.600/g, '1,9..144,300');

  if (!html.includes('property="og:locale"')) {
    html = html.replace(
      /(<meta property="og:image:height" content="\d+">)/,
      '$1\n<meta property="og:locale" content="en_US">'
    );
  }

  if (!html.includes('property="og:image:alt"')) {
    html = html.replace(
      /(<meta property="og:image:height" content="\d+">)/,
      '$1\n<meta property="og:image:alt" content="Prompt Router">'
    );
  }

  // Upgrade BlogPosting.author from Person -> Organization with url
  html = updateJsonLdScripts(html, data => {
    const upgradeNode = node => {
      if (node && node['@type'] === 'BlogPosting' && node.author) {
        node.author = {
          '@type': 'Organization',
          name: node.author.name || 'Prompt Router',
          url: `${BASE_URL}/`,
        };
      }
    };
    if (Array.isArray(data['@graph'])) {
      data['@graph'].forEach(upgradeNode);
    } else {
      upgradeNode(data);
    }
    return data;
  });

  // Inject BreadcrumbList JSON-LD if not present
  if (!html.includes('"BreadcrumbList"')) {
    let breadcrumbSchema;
    if (fileName === 'blog.html') {
      breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
        ],
      };
    } else if (fileName === 'faq.html') {
      breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${BASE_URL}/faq` },
        ],
      };
    } else {
      const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
      const articleTitle = h1Match
        ? h1Match[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&mdash;/g, '—').trim()
        : slug;
      breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: articleTitle, item: `${BASE_URL}/${slug}` },
        ],
      };
    }

    const bcScript = `<script type="application/ld+json">\n${JSON.stringify(breadcrumbSchema, null, 2)}\n</script>`;
    html = html.replace(
      /(<script\s+type="application\/ld\+json">[\s\S]*?<\/script>)/,
      `$1\n${bcScript}`
    );
  }

  // 6. Convert <div class="cta-box"> double &nbsp;&nbsp; spacing to <div class="cta-actions">
  html = html.replace(
    /<div class="cta-box">([\s\S]*?)<\/div>(\s*(?:<\/article>|<\/main>|\n\s*<h2>Summary))/g,
    (match, inner, after) => {
      if (inner.includes('class="cta-actions"') || !inner.includes('&nbsp;')) return match;
      const splitIdx = inner.indexOf('<a ');
      if (splitIdx === -1) return match;
      const head = inner.slice(0, splitIdx);
      const linksPart = inner.slice(splitIdx).replace(/\s*&nbsp;\s*&nbsp;\s*/g, '\n      ').trim();
      const indentedLinks = linksPart.split('\n').map(l => `      ${l.trim()}`).join('\n');
      return `<div class="cta-box">${head}<div class="cta-actions">\n${indentedLinks}\n    </div>\n  </div>${after}`;
    }
  );

  // 7. Add Related Guides .related-libs section right before </article> on blog-* posts
  if (isPost && !html.includes('class="related-libs"')) {
    const relatedHtml = buildRelatedGuidesHtml(slug);
    html = html.replace(/\s*<\/article>/, `${relatedHtml}\n</article>`);
  }

  return html;
}

function syncBlogOrFaqPage(filePath, fileName) {
  const inputHtml = fs.readFileSync(filePath, 'utf-8');
  const html = transformBlogOrFaqHtml(inputHtml, fileName);
  fs.writeFileSync(filePath, html, 'utf-8');
}

export function syncPages() {
  const blogPosts = fs.readdirSync(ROOT)
    .filter(f => f.startsWith('blog-') && f.endsWith('.html'))
    .sort();
  const contentPages = ['blog.html', 'faq.html', ...blogPosts];
  const totalPages = 1 + VALID_LIBS.length + contentPages.length;
  console.log(`⚡ Syncing all ${totalPages} production HTML pages...`);

  // Part A: index.html + 13 library pages
  syncAppOrLibPage(path.join(ROOT, 'index.html'), false, null);
  for (const lib of VALID_LIBS) {
    syncAppOrLibPage(path.join(ROOT, `${lib}.html`), true, lib);
  }
  console.log(`  ✓ Synced 14 app/library pages (index.html + ${VALID_LIBS.length} libraries)`);

  // Part B: blog.html, faq.html, and all blog-*.html posts
  for (const file of contentPages) {
    syncBlogOrFaqPage(path.join(ROOT, file), file);
  }
  console.log(`  ✓ Synced ${contentPages.length} blog/FAQ pages (blog.html, faq.html, ${blogPosts.length} posts)`);
  console.log(`🎉 All ${totalPages} production pages synced idempotently!\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  syncPages();
}
