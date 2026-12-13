'use strict';

/* ── Providers (12 Models) ──────────────────────────────────── */
function safeEncode(s) {
  const str = String(s || '');
  const wellFormed = typeof str.toWellFormed === 'function'
    ? str.toWellFormed()
    : str.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, m =>
        m.length === 2 ? m : '\uFFFD'
      );
  return encodeURIComponent(wellFormed);
}
const enc = safeEncode;

const providers = [
  { id: 'chatgpt',    label: 'ChatGPT',    cls: 'pc-chatgpt',    color: 'var(--chatgpt)',    prefill: true,  baseUrl: 'https://chatgpt.com/',             url: q => `https://chatgpt.com/?q=${enc(q)}` },
  { id: 'claude',     label: 'Claude',     cls: 'pc-claude',     color: 'var(--claude)',     prefill: true,  baseUrl: 'https://claude.ai/new',            url: q => `https://claude.ai/new?q=${enc(q)}` },
  { id: 'gemini',     label: 'Gemini',     cls: 'pc-gemini',     color: 'var(--gemini)',     prefill: false, baseUrl: 'https://gemini.google.com/app',    url: q => `https://gemini.google.com/app?q=${enc(q)}` },
  { id: 'copilot',    label: 'Copilot',    cls: 'pc-copilot',    color: 'var(--copilot)',    prefill: false, baseUrl: 'https://copilot.microsoft.com/',   url: q => `https://copilot.microsoft.com/?q=${enc(q)}` },
  { id: 'perplexity', label: 'Perplexity', cls: 'pc-perplexity', color: 'var(--perplexity)', prefill: true,  baseUrl: 'https://www.perplexity.ai/',       url: q => `https://www.perplexity.ai/search?q=${enc(q)}` },
  { id: 'deepseek',   label: 'DeepSeek',   cls: 'pc-deepseek',   color: 'var(--deepseek)',   prefill: true,  baseUrl: 'https://chat.deepseek.com/',       url: q => `https://chat.deepseek.com/?q=${enc(q)}` },
  { id: 'grok',       label: 'Grok',       cls: 'pc-grok',       color: 'var(--grok)',       prefill: true,  baseUrl: 'https://grok.com/',                url: q => `https://grok.com/?q=${enc(q)}` },
  { id: 'lechat',     label: 'Le Chat',    cls: 'pc-lechat',     color: 'var(--lechat)',     prefill: true,  baseUrl: 'https://chat.mistral.ai/chat',     url: q => `https://chat.mistral.ai/chat?q=${enc(q)}` },
  { id: 'qwen',       label: 'Qwen',       cls: 'pc-qwen',       color: 'var(--qwen)',       prefill: false, baseUrl: 'https://chat.qwen.ai/',            url: q => `https://chat.qwen.ai/?q=${enc(q)}` },
  { id: 'kimi',       label: 'Kimi',       cls: 'pc-kimi',       color: 'var(--kimi)',       prefill: false, baseUrl: 'https://www.kimi.com/en',          url: q => `https://www.kimi.com/en?q=${enc(q)}` },
  { id: 'zai',        label: 'Z.ai',       cls: 'pc-zai',        color: 'var(--zai)',        prefill: false, baseUrl: 'https://z.ai/chat',                url: q => `https://z.ai/chat?q=${enc(q)}` },
  { id: 'meta',       label: 'Meta AI',    cls: 'pc-meta',       color: 'var(--meta)',       prefill: true,  baseUrl: 'https://www.meta.ai/',             url: q => `https://www.meta.ai/?prompt=${enc(q)}` },
];

function isMacOS() {
  return /Mac|iPhone|iPad|iPod/i.test(((navigator && navigator.platform) || '') + ' ' + ((navigator && navigator.userAgent) || ''));
}

/* ── Safe Storage Fallback ──────────────────────────────────── */
const memStore = {};
function safeGet(k) {
  try { return localStorage.getItem(k) ?? memStore[k] ?? null; }
  catch { return memStore[k] ?? null; }
}
function safeSet(k, v) {
  memStore[k] = v;
  try { localStorage.setItem(k, v); } catch {}
}

/* ── Storage Helpers ────────────────────────────────────────── */
function getSaved() {
  try {
    const raw = safeGet('pr_library');
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(x => x && typeof x === 'object').map((item, idx) => ({
      id: item.id || `s_legacy_${idx}`,
      title: item.title || item.name || (item.text || item.prompt || '').slice(0, 32) || (currentLocale && currentLocale.untitledPrompt) || 'Untitled Prompt',
      text: item.text || item.prompt || '',
      pinned: !!item.pinned,
      ts: item.ts || 0,
    }));
  } catch {
    return [];
  }
}
function setSaved(list) { safeSet('pr_library', JSON.stringify(list)); }

function getHistory() {
  try {
    const raw = safeGet('pr_history');
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(x => x && typeof x === 'object').map((item, idx) => {
      const text = item.text || item.prompt || '';
      const fallbackTitle = text.split('\n')[0].slice(0, 42).trim() || 'Prompt';
      return {
        id: item.id || `h_legacy_${idx}`,
        title: item.title || item.name || (fallbackTitle + (text.length > 42 ? '...' : '')),
        text,
        ts: item.ts || 0,
        providers: Array.isArray(item.providers) ? item.providers : [],
      };
    });
  } catch {
    return [];
  }
}
function setHistory(list) { safeSet('pr_history', JSON.stringify(list)); }

function logHistory(text, providerId) {
  if (!text) return;
  const history = getHistory();
  const existingIdx = history.findIndex(h => h.text.trim() === text.trim());
  if (existingIdx !== -1) {
    const [existing] = history.splice(existingIdx, 1);
    existing.ts = Date.now();
    if (!Array.isArray(existing.providers)) existing.providers = [];
    if (providerId && !existing.providers.includes(providerId)) {
      existing.providers.push(providerId);
    }
    history.unshift(existing);
  } else {
    const title = text.split('\n')[0].slice(0, 42).trim() || 'Prompt';
    history.unshift({
      id: 'h_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: title + (text.length > 42 ? '...' : ''),
      text,
      ts: Date.now(),
      providers: providerId ? [providerId] : []
    });
  }
  setHistory(history.slice(0, 50));
  renderSidebar();
}

/* ── DOM & State ────────────────────────────────────────────── */
let activeItemId = null;
let searchQuery = '';
let preSearchAccordionState = null;
let currentLocale = (typeof LOCALES !== 'undefined' ? LOCALES.en : {});

function getPromptEl() { return document.getElementById('prompt'); }
function getPromptVal() { const el = getPromptEl(); return el ? el.value.trim() : ''; }

/* ── Toast ──────────────────────────────────────────────────── */
let toastTimer;
function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  if (!el) return;
  const cleanMsg = String(msg || '').replace(/^[✓✔]\s*/, '');
  const iconName = type === 'warn' ? 'info' : 'check_circle';
  if (el.classList && el.classList.toggle) {
    el.classList.toggle('toast-warn', type === 'warn');
  }
  el.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">${iconName}</span> <span>${escapeHTML(cleanMsg)}</span>`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ── Prompt Actions ─────────────────────────────────────────── */
function copyPrompt() {
  const q = getPromptVal();
  if (!q) { showToast(currentLocale.toastNoCopy || 'Nothing to copy yet', 'warn'); return; }
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    showToast(currentLocale.toastCopyFail || 'Copy failed — try manually', 'warn');
    return;
  }
  navigator.clipboard.writeText(q).then(() => {
    showToast(currentLocale.copyBtnDone || 'Copied!');
    const btn = document.getElementById('copyBtn');
    if (btn) {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1500);
    }
  }).catch(() => {
    showToast(currentLocale.toastCopyFail || 'Copy failed — try manually', 'warn');
  });
}

function savePrompt() {
  const q = getPromptVal();
  if (!q) { showToast(currentLocale.toastNoSave || 'Nothing to save', 'warn'); return; }
  const saved = getSaved();
  if (saved.some(s => s.text.trim() === q.trim())) {
    showToast(currentLocale.toastDuplicate || 'Already in your library', 'warn');
    return;
  }
  const fallbackTitle = (currentLocale && currentLocale.savedPromptFallback) || 'Saved Prompt';
  const title = q.split('\n')[0].slice(0, 38).trim() || fallbackTitle;
  const newItem = {
    id: 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    title: title + (q.length > 38 ? '...' : ''),
    text: q,
    pinned: false,
    ts: Date.now(),
  };
  saved.unshift(newItem);
  setSaved(saved);
  activeItemId = newItem.id;
  showToast(currentLocale.toastSaved || '✓ Saved');
  renderSidebar();
  updateActiveBadge(newItem.title);
  clearCardSelections();
}

function clearCardSelections() {
  document.querySelectorAll('.prompt-card.selected').forEach(c => {
    c.classList.remove('selected');
    c.setAttribute('aria-pressed', 'false');
  });
  if (typeof window.__onPromptCleared === 'function') {
    window.__onPromptCleared();
  }
}

function clearPrompt() {
  const el = getPromptEl();
  const val = el ? el.value : '';
  if (val.trim()) {
    window.__lastClearedPrompt = val;
    try { sessionStorage.setItem('pr_draft_backup', val); } catch {}
    let clearedMsg = currentLocale.toastCleared || 'Prompt cleared. Press ⌘Z to undo';
    if (!isMacOS()) clearedMsg = clearedMsg.replace(/⌘\s*Z/g, 'Ctrl+Z');
    showToast(clearedMsg);
  }
  if (el) el.value = '';
  activeItemId = null;
  updateActiveBadge(null);
  updateCharCount();
  renderSidebar();
  clearCardSelections();
  if (el) el.focus();
}

function undoClearPrompt() {
  const backup = window.__lastClearedPrompt || (function(){ try { return sessionStorage.getItem('pr_draft_backup'); } catch { return null; } })();
  if (backup) {
    const el = getPromptEl();
    if (el) { el.value = backup; el.focus(); }
    window.__lastClearedPrompt = null;
    try { sessionStorage.removeItem('pr_draft_backup'); } catch {}
    updateCharCount();
    showToast(currentLocale.toastRestored || 'Draft restored');
  }
}

function newPrompt() {
  clearPrompt();
  closeMobileSidebar();
}

function openProvider(p) {
  const q = getPromptVal();
  if (!q) { showToast(currentLocale.toastNoPrompt || 'Write a prompt first', 'warn'); return; }
  logHistory(q, p.id);

  const encoded = enc(q);
  const isTooLong = q.length > 2000 || encoded.length > 3200;
  const needsClipboard = p.prefill === false || isTooLong;
  const targetUrl = needsClipboard ? (p.baseUrl || p.url('')) : p.url(q);

  const w = window.open(targetUrl, '_blank');
  if (!w) {
    showToast(currentLocale.toastPopup || 'Popup blocked — copy & paste instead', 'warn');
    return;
  }
  try { w.opener = null; } catch {}

  if (needsClipboard) {
    const toastType = isTooLong ? 'warn' : 'success';
    const msg = isTooLong
      ? (currentLocale.toastLargePrompt || 'Prompt is large ({count} chars). Copied — paste into {name}.')
          .replace('{count}', String(q.length))
          .replace('{name}', p.label)
      : (currentLocale.toastCopiedOpen || 'Copied! Paste into {name}')
          .replace('{name}', p.label);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(q)
        .then(() => showToast(msg, toastType))
        .catch(() => showToast(currentLocale.toastCopyFail || 'Copy failed — try manually', 'warn'));
    } else {
      showToast(currentLocale.toastCopyFail || 'Copy failed — try manually', 'warn');
    }
  }
}

/* ── Active Badge & Counter ─────────────────────────────────── */
function updateCharCount() {
  const el = getPromptEl();
  const counter = document.getElementById('charCount');
  if (!counter) return;
  const count = el ? el.value.length : 0;
  const unit = count === 1
    ? (currentLocale.charSingular || 'character')
    : (currentLocale.charPlural || 'characters');
  counter.textContent = `${count} ${unit}`;
}

function updateActiveBadge(title) {
  const badge = document.getElementById('activeBadge');
  if (!badge) return;
  const badgeText = document.getElementById('activeBadgeText');
  const wrap = badge.closest ? badge.closest('.editor-header-chip-wrap') : badge.parentElement;
  if (title) {
    if (badgeText) {
      badgeText.textContent = title;
    } else {
      badge.textContent = title;
    }
    badge.title = title;
    badge.classList.add('show');
    if (wrap) wrap.classList.add('has-badge');
  } else {
    if (badgeText) badgeText.textContent = '';
    else badge.textContent = '';
    badge.removeAttribute('title');
    badge.classList.remove('show');
    if (wrap) wrap.classList.remove('has-badge');
  }
}

function clearSidebarActive() {
  activeItemId = null;
  renderSidebar();
}

function clearActiveTemplate(e) {
  if (e) e.stopPropagation();
  activeItemId = null;
  updateActiveBadge(null);
  clearCardSelections();
  renderSidebar();
}

/* ── Templates Helper (DRY) ─────────────────────────────────── */
function getTemplates() {
  const raw = currentLocale.templates || (typeof LOCALES !== 'undefined' ? LOCALES.en.templates : []);
  return raw.map((t, idx) => ({
    ...t,
    id: t.id || `t${idx + 1}`
  }));
}

/* ── Load Prompt Item ───────────────────────────────────────── */
function loadPromptById(id) {
  const legacyMatch = typeof id === 'string' ? id.match(/^t_(\d+)$/) : null;
  const normalizedId = legacyMatch ? `t${Number(legacyMatch[1]) + 1}` : id;
  const tpl = getTemplates().find(t => t.id === normalizedId || t.id === id || t.label === id);
  if (tpl) {
    loadPrompt(tpl.id, tpl.text, tpl.label);
    return;
  }
  const saved = getSaved().find(s => s.id === id);
  if (saved) {
    loadPrompt(saved.id, saved.text, saved.title);
    return;
  }
  const hist = getHistory().find(h => h.id === id);
  if (hist) {
    loadPrompt(hist.id, hist.text, hist.title);
    return;
  }
}

function loadPrompt(id, text, title) {
  const el = getPromptEl();
  if (!el) return;
  el.value = text;
  activeItemId = id;
  updateCharCount();
  updateActiveBadge(title);
  renderSidebar();
  clearCardSelections();
  closeMobileSidebar();
  el.focus();
}

function togglePin(id) {
  const list = getSaved();
  const item = list.find(s => s.id === id);
  if (item) item.pinned = !item.pinned;
  setSaved(list);
  renderSidebar();
}

function deleteSaved(id) {
  setSaved(getSaved().filter(s => s.id !== id));
  if (activeItemId === id) {
    activeItemId = null;
    updateActiveBadge(null);
  }
  renderSidebar();
}

function clearHistory() {
  setHistory([]);
  renderSidebar();
  showToast(currentLocale.toastHistoryCleared || 'History cleared');
}

function bindSidebarListDelegates() {
  ['quickList', 'savedList', 'historyList'].forEach(listId => {
    const el = document.getElementById(listId);
    if (!el || !el.addEventListener || el.__prDelegated) return;
    el.__prDelegated = true;
    el.addEventListener('click', e => {
      const target = e.target && e.target.closest ? e.target.closest('[data-action], [data-tid]') : null;
      if (!target) return;
      const action = target.getAttribute('data-action');
      const id = target.getAttribute('data-id') || target.getAttribute('data-tid');
      if (action === 'pin' && id) {
        e.stopPropagation();
        togglePin(id);
      } else if (action === 'delete' && id) {
        e.stopPropagation();
        deleteSaved(id);
      } else if (action === 'clear-history') {
        e.stopPropagation();
        clearHistory();
      } else if ((action === 'load' || target.hasAttribute('data-tid')) && id) {
        loadPromptById(id);
      }
    });
  });
}

/* ── Sidebar Rendering ──────────────────────────────────────── */
function renderSidebar() {
  bindSidebarListDelegates();
  const q = (searchQuery || '').trim().toLowerCase();
  const qList = document.getElementById('quickList');
  const sList = document.getElementById('savedList');
  const hList = document.getElementById('historyList');

  // 1. Quick Prompts
  const tpls = getTemplates();
  const filteredTpls = q
    ? tpls.filter(t => (t.label || '').toLowerCase().includes(q) || (t.text || '').toLowerCase().includes(q))
    : tpls;
  const qCount = document.getElementById('quickCount');
  if (qCount) qCount.textContent = q ? filteredTpls.length : tpls.length;

  if (qList) {
    if (!filteredTpls.length) {
      qList.innerHTML = `<div class="item-empty">${escapeHTML(currentLocale.noMatches || 'No matching prompts.')}</div>`;
    } else {
      qList.innerHTML = filteredTpls.map(t => `
        <button type="button" class="item-btn ${activeItemId === t.id ? 'active' : ''}" data-action="load" data-id="${escapeHTML(t.id)}">
          <span class="item-label-wrap">
            <span class="material-symbols-outlined item-icon" aria-hidden="true">bolt</span>
            <span class="item-title">${escapeHTML(t.label)}</span>
          </span>
          <span class="m3-state-layer"></span>
        </button>
      `).join('');
    }
  }

  // 2. Saved Prompts
  const saved = getSaved();
  saved.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts);
  const filteredSaved = q
    ? saved.filter(s => (s.title || '').toLowerCase().includes(q) || (s.text || '').toLowerCase().includes(q))
    : saved;
  const sCount = document.getElementById('savedCount');
  if (sCount) sCount.textContent = q ? filteredSaved.length : saved.length;

  const pinLbl = currentLocale.pinTitle || 'Pin to top';
  const unpinLbl = currentLocale.unpinTitle || 'Unpin';
  const deleteLbl = currentLocale.deleteTitle || 'Delete';

  if (sList) {
    if (!filteredSaved.length) {
      sList.innerHTML = `<div class="item-empty">${escapeHTML(currentLocale.noSaved || 'No saved prompts.')}</div>`;
    } else {
      sList.innerHTML = filteredSaved.map(s => `
        <div class="item-btn ${activeItemId === s.id ? 'active' : ''}">
          <button type="button" class="item-main-btn" data-action="load" data-id="${escapeHTML(s.id)}" aria-label="${escapeHTML(s.title)}">
            <span class="material-symbols-outlined item-icon ${s.pinned ? 'pinned-star' : ''}" aria-hidden="true">star</span>
            <span class="item-title">${escapeHTML(s.title)}</span>
          </button>
          <div class="item-actions">
            <button type="button" class="action-sub-btn" title="${escapeHTML(s.pinned ? unpinLbl : pinLbl)}" aria-label="${escapeHTML(s.pinned ? unpinLbl : pinLbl)}" data-action="pin" data-id="${escapeHTML(s.id)}"><span class="material-symbols-outlined ${s.pinned ? 'pinned-star' : ''}" aria-hidden="true">star</span></button>
            <button type="button" class="action-sub-btn delete" title="${escapeHTML(deleteLbl)}" aria-label="${escapeHTML(deleteLbl)}" data-action="delete" data-id="${escapeHTML(s.id)}"><span class="material-symbols-outlined" aria-hidden="true">delete</span></button>
          </div>
          <span class="m3-state-layer"></span>
        </div>
      `).join('');
    }
  }

  // 3. History
  const history = getHistory().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const filteredHist = q
    ? history.filter(h => (h.title || '').toLowerCase().includes(q) || (h.text || '').toLowerCase().includes(q))
    : history;
  const hCount = document.getElementById('historyCount');
  if (hCount) hCount.textContent = q ? filteredHist.length : history.length;

  if (hList) {
    if (!filteredHist.length) {
      hList.innerHTML = `<div class="item-empty">${escapeHTML(currentLocale.noHistory || 'No history yet.')}</div>`;
    } else {
      const itemsHtml = filteredHist.map(h => {
        const provDots = (h.providers || []).map(pid => {
          const p = providers.find(x => x.id === pid);
          return p ? `<span class="prov-badge" style="background:${p.color}" title="${p.label}"></span>` : '';
        }).join('');

        return `
          <button type="button" class="item-btn ${activeItemId === h.id ? 'active' : ''}" data-action="load" data-id="${escapeHTML(h.id)}" aria-label="${escapeHTML(h.title)}">
            <span class="item-label-wrap">
              <span class="material-symbols-outlined item-icon" aria-hidden="true">history</span>
              <span class="item-title">${escapeHTML(h.title)}</span>
            </span>
            <span class="hist-prov-dots" aria-hidden="true">${provDots}</span>
            <span class="m3-state-layer"></span>
          </button>
        `;
      }).join('');

      const clearLabel = currentLocale.clearHistory || 'Clear history';
      const clearBtnHtml = `
        <div class="history-footer">
          <button type="button" class="history-clear-btn" id="btnClearHistory" data-action="clear-history" aria-label="${escapeHTML(clearLabel)}">
            <span class="material-symbols-outlined clear-icon" aria-hidden="true">delete_sweep</span>
            <span id="lblClearHistory">${escapeHTML(clearLabel)}</span>
          </button>
        </div>
      `;

      hList.innerHTML = itemsHtml + clearBtnHtml;
    }
  }

  // 4. Update Library links for active language & filter Prompt Libraries by search query
  const detectedLang = window.__LANG__ || (location.pathname.match(/^\/([a-z]{2})(?=\/|$)/)?.[1]) || (document.documentElement && document.documentElement.lang) || 'en';
  const prefix = detectedLang === 'en' ? '' : `/${detectedLang}`;
  const validLibs = ['dev', 'writing', 'marketing', 'job', 'startup', 'data', 'design', 'student', 'productivity', 'legal', 'sales', 'stocks', 'finance'];

  document.querySelectorAll('#librariesList a.item-btn, #topbarLibMenu a, footer .footer-grid a, .related-grid a, a.brand-link, a.new-prompt-btn, .footer-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (href === '/' || /^\/[a-z]{2}$/.test(href)) {
      a.setAttribute('href', prefix || '/');
      if (a.matches && a.matches('.footer-links a') && currentLocale && currentLocale.footerHome) {
        a.textContent = currentLocale.footerHome;
      }
      return;
    }
    if (href === '/blog') {
      if (a.matches && a.matches('.footer-links a') && currentLocale && currentLocale.footerBlog) {
        a.textContent = currentLocale.footerBlog;
      }
      return;
    }
    if (href === '/faq') {
      if (a.matches && a.matches('.footer-links a') && currentLocale && currentLocale.footerFaq) {
        a.textContent = currentLocale.footerFaq;
      }
      return;
    }
    const cleanLib = href.replace(/^\/[a-z]{2}\//, '/').replace(/^\//, '');
    if (validLibs.includes(cleanLib)) {
      a.setAttribute('href', `${prefix}/${cleanLib}`);
      if (currentLocale && currentLocale.libNames && currentLocale.libNames[cleanLib]) {
        const titleSpan = a.querySelector('.item-title');
        const iconSpan = a.querySelector('.material-symbols-outlined');
        if (titleSpan) {
          titleSpan.textContent = currentLocale.libNames[cleanLib];
        } else if (iconSpan) {
          // Safely preserve icon element and update only the text node
          let textFound = false;
          for (const node of Array.from(a.childNodes)) {
            if (node !== iconSpan) {
              if (!textFound && node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
                node.textContent = currentLocale.libNames[cleanLib];
                textFound = true;
              } else if (node.nodeType === Node.TEXT_NODE && textFound) {
                node.remove();
              }
            }
          }
          if (!textFound) {
            a.appendChild(document.createTextNode(currentLocale.libNames[cleanLib]));
          }
        } else if (a.matches('.related-grid a')) {
          a.textContent = `${currentLocale.libNames[cleanLib]} →`;
        } else if (a.matches('footer .footer-grid a')) {
          a.textContent = currentLocale.libNames[cleanLib];
        }
      }
    }
  });

  const libLinks = Array.from(document.querySelectorAll('#librariesList a.item-btn'));
  let matchedLibs = 0;
  libLinks.forEach(a => {
    const titleEl = a.querySelector('.item-title');
    const titleText = (titleEl ? titleEl.textContent : a.textContent || '').toLowerCase();
    const rawHref = (a.getAttribute('href') || '').toLowerCase();
    const hrefSlug = rawHref.replace(/^\/[a-z]{2}\//, '').replace(/^\//, '');
    const matches = !q || titleText.includes(q) || hrefSlug.includes(q);
    a.style.display = matches ? '' : 'none';
    if (matches) matchedLibs++;
  });
  const libCountEl = document.getElementById('librariesCount');
  if (libCountEl && libLinks.length) {
    libCountEl.textContent = q ? matchedLibs : libLinks.length;
  }

  // Auto-expand sections with matches while searching (even if previously collapsed)
  if (q) {
    const anyMatch = filteredTpls.length > 0 || matchedLibs > 0 || filteredSaved.length > 0 || filteredHist.length > 0;
    setSectionExpanded('quickSection', filteredTpls.length > 0 || !anyMatch);
    setSectionExpanded('librariesSection', matchedLibs > 0);
    setSectionExpanded('savedSection', filteredSaved.length > 0);
    setSectionExpanded('historySection', filteredHist.length > 0);
  }
}

function filterSidebar(val) {
  const prevQ = (searchQuery || '').trim();
  const nextVal = val || '';
  const nextQ = nextVal.trim();
  const sections = ['quickSection', 'librariesSection', 'savedSection', 'historySection'];

  if (!prevQ && nextQ) {
    preSearchAccordionState = {};
    sections.forEach(sec => {
      const ids = getSectionIds(sec);
      const el = ids ? document.getElementById(ids.listId) : null;
      if (el) preSearchAccordionState[sec] = el.style.display !== 'none';
    });
  }

  searchQuery = nextVal;
  renderSidebar();

  if (prevQ && !nextQ && preSearchAccordionState) {
    const snapshot = preSearchAccordionState;
    preSearchAccordionState = null;
    sections.forEach(sec => {
      if (typeof snapshot[sec] === 'boolean') {
        setSectionExpanded(sec, snapshot[sec]);
      }
    });
  }
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ── Accordion Sections ─────────────────────────────────────── */
function getSectionIds(sec) {
  if (sec === 'quickSection') return { listId: 'quickList', chevronId: 'quickChevron', btnId: 'btnQuickSection' };
  if (sec === 'librariesSection') return { listId: 'librariesList', chevronId: 'librariesChevron', btnId: 'btnLibrariesSection' };
  if (sec === 'savedSection') return { listId: 'savedList', chevronId: 'savedChevron', btnId: 'btnSavedSection' };
  if (sec === 'historySection') return { listId: 'historyList', chevronId: 'historyChevron', btnId: 'btnHistorySection' };
  return null;
}

function setSectionExpanded(sec, expanded) {
  const ids = getSectionIds(sec);
  if (!ids) return;
  const el = document.getElementById(ids.listId);
  const ch = document.getElementById(ids.chevronId);
  const btn = document.getElementById(ids.btnId);
  if (!el) return;
  el.style.display = expanded ? '' : 'none';
  if (ch) {
    ch.style.transform = expanded ? 'rotate(0deg)' : 'rotate(-90deg)';
  }
  if (btn) {
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }
}

function toggleSection(sec) {
  const ids = getSectionIds(sec);
  if (!ids) return;
  const el = document.getElementById(ids.listId);
  if (!el) return;
  const isHidden = el.style.display === 'none';
  setSectionExpanded(sec, isHidden);
}

/* ── Sidebar Shell Toggle ───────────────────────────────────── */
function syncLayoutCollapsed(collapsed) {
  const layout = document.querySelector ? document.querySelector('.app-layout') : null;
  if (layout && layout.classList) {
    layout.classList.toggle('sidebar-collapsed', !!collapsed);
  }
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('backdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const collapseBtn = document.getElementById('collapseSidebarBtn');
  if (!sb) return;
  const isMobile = window.innerWidth <= 900;
  if (isMobile) {
    const isOpen = sb.classList.toggle('mobile-open');
    if (bd) bd.classList.toggle('show', isOpen);
    if (openBtn) openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) {
      closeLibrariesDropdown();
      closeLangDropdown(false);
      sb.removeAttribute('aria-hidden');
      sb.setAttribute('role', 'dialog');
      sb.setAttribute('aria-modal', 'true');
      const focusTarget = collapseBtn || document.getElementById('sidebarSearch');
      if (focusTarget && focusTarget.focus) focusTarget.focus();
    } else {
      sb.setAttribute('aria-hidden', 'true');
      sb.removeAttribute('role');
      sb.removeAttribute('aria-modal');
      if (openBtn && openBtn.focus) openBtn.focus();
    }
  } else {
    const isCollapsed = sb.classList.toggle('collapsed');
    syncLayoutCollapsed(isCollapsed);
    const isOpen = !isCollapsed;
    if (openBtn) openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isCollapsed) { sb.setAttribute('aria-hidden', 'true'); } else { sb.removeAttribute('aria-hidden'); }
    safeSet('pr_sidebar_state', isCollapsed ? 'collapsed' : 'open');
  }
}

function closeMobileSidebar(restoreFocus) {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('backdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const collapseBtn = document.getElementById('collapseSidebarBtn');
  const isMobile = window.innerWidth <= 900;
  if (sb && isMobile) {
    const wasOpen = sb.classList.contains('mobile-open');
    const hadFocus = sb.contains && sb.contains(document.activeElement);
    sb.classList.remove('mobile-open');
    sb.setAttribute('aria-hidden', 'true');
    sb.removeAttribute('role');
    sb.removeAttribute('aria-modal');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'false');
    if ((restoreFocus || (wasOpen && hadFocus)) && openBtn && openBtn.focus) {
      openBtn.focus();
    }
  }
  if (bd) bd.classList.remove('show');
}

/* ── Topbar Libraries Dropdown ──────────────────────────────── */
function closeLibrariesDropdown() {
  const dd = document.getElementById('topbarNavDropdown');
  const btn = document.getElementById('topbarNavDropdownBtn') || dd?.querySelector?.('.nav-dropdown-btn');
  if (dd) dd.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleLibrariesDropdown(e) {
  if (e) e.stopPropagation();
  const dd = document.getElementById('topbarNavDropdown');
  const btn = document.getElementById('topbarNavDropdownBtn') || dd?.querySelector?.('.nav-dropdown-btn');
  if (dd) {
    const isOpen = dd.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) closeLangDropdown(false);
  }
}
document.addEventListener('click', () => {
  closeLibrariesDropdown();
  closeLangDropdown();
});
document.addEventListener('focusin', e => {
  const dd = document.getElementById('topbarNavDropdown');
  if (dd && dd.classList.contains('open') && dd.contains && !dd.contains(e.target)) {
    closeLibrariesDropdown();
  }
  const langWrap = document.querySelector ? document.querySelector('.lang-select-wrap') : null;
  if (langWrap && langWrap.classList.contains('open') && langWrap.contains && !langWrap.contains(e.target)) {
    closeLangDropdown(false);
  }
});

/* ── Providers Grid Rendering ───────────────────────────────── */
function renderProvidersGrid(targetEl) {
  const grid = targetEl || document.getElementById('providers');
  if (!grid) return;
  grid.innerHTML = '';
  const ariaTpl = (currentLocale && currentLocale.openInProvider) || 'Open prompt in {name}';
  providers.forEach(p => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-btn ${p.cls}`;
    btn.setAttribute('aria-label', ariaTpl.replace('{name}', p.label));
    btn.onclick = () => openProvider(p);

    btn.innerHTML = `
      <span class="p-left">
        <span class="dot" style="background:${p.color}"></span>
        <span class="p-name">${p.label}</span>
      </span>
      <span class="material-symbols-outlined p-arrow" aria-hidden="true">arrow_outward</span>
      <span class="m3-state-layer"></span>
    `;
    li.appendChild(btn);
    grid.appendChild(li);
  });
}

/* ── Footer SEO Description ─────────────────────────────────── */
function renderFooterDesc(locale) {
  const descEl = document.getElementById('footer-desc');
  if (!descEl) return;
  const activeLang = window.__LANG__ || (document.documentElement && document.documentElement.lang) || 'en';
  const conjAnd = escapeHTML((locale && locale.conjAnd) || 'and');
  const conjSep = activeLang === 'en' ? ', ' : ' ';
  descEl.innerHTML =
    `<strong>Prompt Router</strong> ${locale.footerDescIntro || ''} ` +
    `<a href="https://chatgpt.com" rel="noopener noreferrer" target="_blank">ChatGPT</a>, ` +
    `<a href="https://claude.ai" rel="noopener noreferrer" target="_blank">Claude</a>, ` +
    `<a href="https://gemini.google.com" rel="noopener noreferrer" target="_blank">Gemini</a>, ` +
    `<a href="https://copilot.microsoft.com" rel="noopener noreferrer" target="_blank">Copilot</a>, ` +
    `<a href="https://www.perplexity.ai" rel="noopener noreferrer" target="_blank">Perplexity</a>, ` +
    `<a href="https://chat.deepseek.com" rel="noopener noreferrer" target="_blank">DeepSeek</a>, ` +
    `<a href="https://grok.com" rel="noopener noreferrer" target="_blank">Grok</a>, ` +
    `<a href="https://chat.mistral.ai" rel="noopener noreferrer" target="_blank">Le Chat</a>, ` +
    `<a href="https://chat.qwen.ai" rel="noopener noreferrer" target="_blank">Qwen</a>, ` +
    `<a href="https://www.kimi.com" rel="noopener noreferrer" target="_blank">Kimi</a>, ` +
    `<a href="https://z.ai" rel="noopener noreferrer" target="_blank">Z.ai</a>${conjSep}${conjAnd} ` +
    `<a href="https://www.meta.ai" rel="noopener noreferrer" target="_blank">Meta AI</a>. ` +
    `${locale.footerDescOutro || ''}`;
}

/* ── Theme Handling (Automatic System Settings) ─────────────── */
function getSystemTheme() {
  try {
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  } catch {
    return 'dark';
  }
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeToggleIcon');
  const btn = document.getElementById('themeToggleBtn');
  const isDark = theme === 'dark';
  if (icon) {
    icon.textContent = isDark ? '☀️' : '🌙'; // Native emoji: ☀️ in dark mode, 🌙 in light mode
  }
  if (btn) {
    btn.title = isDark
      ? ((currentLocale && currentLocale.themeLight) || 'Switch to light mode')
      : ((currentLocale && currentLocale.themeDark) || 'Switch to dark mode');
    btn.setAttribute('aria-label', btn.title);
  }
}

function initTheme() {
  // Purge legacy permanent localStorage theme override so system settings take priority
  try { localStorage.removeItem('pr_theme'); } catch {}

  let activeTheme = null;
  try {
    const urlParam = new URLSearchParams(window.location.search).get('theme');
    if (urlParam === 'light' || urlParam === 'dark') {
      activeTheme = urlParam;
      try { sessionStorage.setItem('pr_theme', urlParam); } catch {}
    }
  } catch {}

  if (!activeTheme) {
    try { activeTheme = sessionStorage.getItem('pr_theme'); } catch {}
  }

  // Automatically use system settings
  if (!activeTheme) {
    activeTheme = getSystemTheme();
  }

  document.documentElement.setAttribute('data-theme', activeTheme);
  updateThemeIcon(activeTheme);
}

function toggleTheme() {
  const sys = getSystemTheme();
  const curr = document.documentElement.getAttribute('data-theme') || sys;
  const next = curr === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);

  if (next === sys) {
    // Returned back to system preference — clear manual override
    try {
      sessionStorage.removeItem('pr_theme');
      localStorage.removeItem('pr_theme');
    } catch {}
  } else {
    // User explicitly chose an override for the active session
    try { sessionStorage.setItem('pr_theme', next); } catch {}
  }

  updateThemeIcon(next);
}

/* ── Language Handling ───────────────────────────────────────── */
function closeLangDropdown(restoreFocus) {
  const wrap = document.querySelector ? document.querySelector('.lang-select-wrap') : null;
  const btn = document.getElementById('langDropdownBtn');
  if (wrap) wrap.classList.remove('open');
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) btn.focus();
  }
}

function syncLangDropdown(lang) {
  const langSel = document.getElementById('langSelect');
  const lbl = document.getElementById('langDropdownLabel');
  const menu = document.getElementById('langDropdownMenu');
  if (!langSel || !lbl || !menu) return;
  const opts = Array.from(langSel.options || []);
  const activeOpt = opts.find(o => o.value === lang) || opts[0];
  if (activeOpt) lbl.textContent = activeOpt.textContent;
  menu.querySelectorAll('.lang-dropdown-option').forEach(item => {
    item.setAttribute('aria-selected', item.dataset.lang === lang ? 'true' : 'false');
  });
}

function initCustomLangDropdown() {
  const langSel = document.getElementById('langSelect');
  if (!langSel || !langSel.closest || !document.createElement) return;
  const wrap = langSel.closest('.lang-select-wrap');
  if (!wrap || wrap.classList.contains('enhanced')) return;

  const opts = Array.from(langSel.options || []);
  if (!opts.length) return;
  const active = langSel.value || 'en';
  const activeOpt = opts.find(o => o.value === active) || opts[0];

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'lang-dropdown-btn';
  trigger.id = 'langDropdownBtn';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'langDropdownMenu');
  trigger.innerHTML = `
    <span class="lang-dropdown-btn-left">
      <span class="material-symbols-outlined lang-dropdown-icon" aria-hidden="true">language</span>
      <span class="sr-only">${escapeHTML(langSel.getAttribute('aria-label') || 'Language selector')}: </span>
      <span class="lang-dropdown-label" id="langDropdownLabel">${escapeHTML(activeOpt.textContent)}</span>
    </span>
    <span class="material-symbols-outlined lang-dropdown-arrow" aria-hidden="true">expand_more</span>
  `;

  const menu = document.createElement('ul');
  menu.className = 'lang-dropdown-menu';
  menu.id = 'langDropdownMenu';
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', langSel.getAttribute('aria-label') || 'Language selector');
  menu.innerHTML = opts.map(o => `
    <li role="option" class="lang-dropdown-option" tabindex="-1" data-lang="${escapeHTML(o.value)}" aria-selected="${o.value === active ? 'true' : 'false'}">
      <span>${escapeHTML(o.textContent)}</span>
      <span class="material-symbols-outlined lang-dropdown-check" aria-hidden="true">check</span>
    </li>
  `).join('');

  const focusOptionAt = idx => {
    const items = Array.from(menu.querySelectorAll('.lang-dropdown-option'));
    if (!items.length) return;
    const clamped = (idx + items.length) % items.length;
    items[clamped].focus();
  };

  const openMenu = focusFirstSelected => {
    closeLibrariesDropdown();
    wrap.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    if (focusFirstSelected) {
      const items = Array.from(menu.querySelectorAll('.lang-dropdown-option'));
      const selIdx = Math.max(0, items.findIndex(i => i.getAttribute('aria-selected') === 'true'));
      items[selIdx]?.focus();
    }
  };

  trigger.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = wrap.classList.contains('open');
    if (isOpen) closeLangDropdown(false);
    else openMenu(false);
  });

  trigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openMenu(true);
    }
  });

  menu.addEventListener('click', e => {
    e.stopPropagation();
    const opt = e.target.closest ? e.target.closest('.lang-dropdown-option') : null;
    if (!opt || !opt.dataset.lang) return;
    const chosen = opt.dataset.lang;
    langSel.value = chosen;
    syncLangDropdown(chosen);
    closeLangDropdown(true);
    setLanguage(chosen);
  });

  menu.addEventListener('keydown', e => {
    const items = Array.from(menu.querySelectorAll('.lang-dropdown-option'));
    const cur = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusOptionAt(cur === -1 ? 0 : cur + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusOptionAt(cur === -1 ? items.length - 1 : cur - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusOptionAt(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusOptionAt(items.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = items[cur];
      if (target && target.dataset.lang) {
        langSel.value = target.dataset.lang;
        syncLangDropdown(target.dataset.lang);
        closeLangDropdown(true);
        setLanguage(target.dataset.lang);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeLangDropdown(true);
    } else if (e.key === 'Tab') {
      closeLangDropdown(false);
    }
  });

  wrap.classList.add('enhanced');
  langSel.hidden = true;
  langSel.tabIndex = -1;
  langSel.setAttribute('aria-hidden', 'true');
  wrap.appendChild(trigger);
  wrap.appendChild(menu);
}

function applyLocaleStaticUI(locale) {
  if (!locale) return;
  const topbarLibLbl = document.getElementById('lblTopbarLibraries')
    || (document.querySelector ? document.querySelector('#topbarNavDropdownBtn > span:not(.material-symbols-outlined)') : null);
  if (topbarLibLbl && locale.topbarLibraries) {
    topbarLibLbl.textContent = locale.topbarLibraries;
  }
  const chipClose = document.querySelector ? document.querySelector('#activeBadge .chip-close') : null;
  if (chipClose && locale.dismissTemplate) {
    chipClose.setAttribute('aria-label', locale.dismissTemplate);
  }
  const footerLinks = document.querySelectorAll ? document.querySelectorAll('.footer-links a') : [];
  footerLinks.forEach(a => {
    const href = a.getAttribute('href');
    if (href === '/' || /^\/[a-z]{2}$/.test(href)) {
      if (locale.footerHome) a.textContent = locale.footerHome;
    } else if (href === '/blog') {
      if (locale.footerBlog) a.textContent = locale.footerBlog;
    } else if (href === '/faq') {
      if (locale.footerFaq) a.textContent = locale.footerFaq;
    }
  });

  const footerCopyEl = document.querySelector ? document.querySelector('.footer-copy') : null;
  if (footerCopyEl && locale.footerDisclaimer) footerCopyEl.textContent = locale.footerDisclaimer;

  const footerMadeEl = document.querySelector ? document.querySelector('.footer-made') : null;
  if (footerMadeEl && locale.footerMade) footerMadeEl.textContent = locale.footerMade;

  const skipEl = document.querySelector ? document.querySelector('a.skip') : null;
  if (skipEl && locale.skipToContent) skipEl.textContent = locale.skipToContent;

  const promptEl = getPromptEl();
  if (promptEl && locale.ariaPromptText) promptEl.setAttribute('aria-label', locale.ariaPromptText);

  const promptSrLbl = document.querySelector ? document.querySelector('label[for="prompt"]:not(#lbl-prompt)') : null;
  if (promptSrLbl && locale.ariaPromptText) promptSrLbl.textContent = locale.ariaPromptText;

  const langSel = document.getElementById('langSelect');
  if (langSel && locale.ariaLangSelector) langSel.setAttribute('aria-label', locale.ariaLangSelector);

  const langMenu = document.getElementById('langDropdownMenu');
  if (langMenu && locale.ariaLangSelector) langMenu.setAttribute('aria-label', locale.ariaLangSelector);

  const langSr = document.querySelector ? document.querySelector('#langDropdownBtn .sr-only') : null;
  if (langSr && locale.ariaLangSelector) langSr.textContent = `${locale.ariaLangSelector}: `;

  const mac = isMacOS();
  const normTitle = t => (mac ? t : t.replace(/⌘\s*/g, 'Ctrl+'));
  const titleMap = [
    ['#copyBtn', locale.titleCopy],
    ['#saveBtn', locale.titleSave],
    ['#clearBtn', locale.titleClear],
    ['#collapseSidebarBtn', locale.titleCollapseSidebar],
    ['#openSidebarBtn', locale.titleToggleSidebar],
    ['.btn-new-prompt', locale.titleNewPrompt],
  ];
  titleMap.forEach(([sel, val]) => {
    if (!val) return;
    const el = document.querySelector ? document.querySelector(sel) : null;
    if (el) el.setAttribute('title', normTitle(val));
  });
}

function applyLocaleDOM(locale) {
  if (!locale) return;
  const tagline = document.getElementById('tagline');
  if (tagline && locale.taglineHTML) tagline.innerHTML = locale.taglineHTML;

  const heroSub = document.getElementById('hero-sub');
  if (heroSub && locale.heroSub) heroSub.innerHTML = locale.heroSub;

  const promptEl = getPromptEl();
  if (promptEl && locale.placeholder) promptEl.placeholder = locale.placeholder;

  const copyLbl = document.getElementById('lblCopyBtn');
  if (copyLbl && locale.copyBtn) copyLbl.textContent = locale.copyBtn;

  const saveLbl = document.getElementById('lblSaveBtn');
  if (saveLbl && locale.saveBtn) saveLbl.textContent = locale.saveBtn;

  const clearLbl = document.getElementById('lblClearBtn');
  if (clearLbl && locale.clearBtn) clearLbl.textContent = locale.clearBtn;

  const qLbl = document.getElementById('lblQuickPrompts');
  if (qLbl && locale.quickPrompts) qLbl.textContent = locale.quickPrompts;

  const libLbl = document.getElementById('lblPromptLibraries');
  if (libLbl && locale.promptLibraries) libLbl.textContent = locale.promptLibraries;

  const sLbl = document.getElementById('lblSavedPrompts');
  if (sLbl && locale.savedPrompts) sLbl.textContent = locale.savedPrompts;

  const hLbl = document.getElementById('lblHistory');
  if (hLbl && locale.history) hLbl.textContent = locale.history;

  const sbLbl = document.getElementById('lblToggleSidebar');
  if (sbLbl && locale.sidebar) sbLbl.textContent = locale.sidebar;

  const newLbl = document.getElementById('lblNewPrompt');
  if (newLbl && locale.newPrompt) newLbl.textContent = locale.newPrompt;

  const searchInput = document.getElementById('sidebarSearch');
  if (searchInput && locale.search) searchInput.placeholder = locale.search;

  const provHeading = document.getElementById('lbl-providers');
  if (provHeading && locale.lblProviders) provHeading.textContent = locale.lblProviders;

  const promptLabel = document.getElementById('lbl-prompt');
  if (promptLabel && locale.lblPrompt) promptLabel.textContent = locale.lblPrompt;

  const relatedHeading = document.getElementById('lbl-related');
  if (relatedHeading && locale.lblRelated) relatedHeading.textContent = locale.lblRelated;

  const footerLibHeading = document.getElementById('lblFooterLibraries');
  if (footerLibHeading && locale.promptLibraries) footerLibHeading.textContent = locale.promptLibraries;

  const allCatBtn = document.querySelector('#cats button.cat:first-child, .cat-btn[data-cat="all"]');
  if (allCatBtn && locale.lblAll) allCatBtn.textContent = locale.lblAll;

  applyLocaleStaticUI(locale);
}

function setLanguage(lang) {
  if (typeof LOCALES === 'undefined' || !LOCALES[lang]) return;
  currentLocale = LOCALES[lang];
  window.__LANG__ = lang;
  try { localStorage.setItem('pr_lang', lang); } catch {}
  document.documentElement.lang = lang;

  const langSel = document.getElementById('langSelect');
  if (langSel && langSel.value !== lang) langSel.value = lang;
  syncLangDropdown(lang);

  applyLocaleDOM(currentLocale);
  renderProvidersGrid();
  renderSidebar();
  renderFooterDesc(currentLocale);
  updateCharCount();
  updateThemeIcon(document.documentElement.getAttribute('data-theme') || getSystemTheme());

  try {
    const cleanPath = window.location.pathname.replace(/\.html$/, '');
    const validLibs = ['dev', 'writing', 'marketing', 'job', 'startup', 'data', 'design', 'student', 'productivity', 'legal', 'sales', 'stocks', 'finance'];
    const libMatch = cleanPath.match(/^(?:\/([a-z]{2}))?\/([a-z-]+)$/);

    let targetPath;
    if (libMatch && validLibs.includes(libMatch[2])) {
      const lib = libMatch[2];
      targetPath = lang === 'en' ? `/${lib}` : `/${lang}/${lib}`;
    } else {
      targetPath = lang === 'en' ? '/' : `/${lang}`;
    }

    if (window.location.pathname !== targetPath && window.location.protocol.startsWith('http')) {
      window.location.href = targetPath;
      return;
    }
  } catch {}
}

/* ── Initialization ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Language detection (before theme & UI init so tooltips/labels are localized immediately)
  const detectedLang = window.__LANG__ || (location.pathname.match(/^\/([a-z]{2})(?=\/|$)/)?.[1]) || (document.documentElement && document.documentElement.lang) || 'en';
  currentLocale = (typeof LOCALES !== 'undefined' && LOCALES[detectedLang]) ? LOCALES[detectedLang] : (typeof LOCALES !== 'undefined' ? LOCALES.en : {});
  if (document.documentElement && detectedLang) {
    document.documentElement.lang = detectedLang;
  }

  // Theme initialization & automatic system settings synchronization
  initTheme();
  if (window.matchMedia) {
    const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = e => {
      // Clear manual override when system setting changes so the app automatically tracks OS appearance
      try {
        sessionStorage.removeItem('pr_theme');
        localStorage.removeItem('pr_theme');
      } catch {}
      const newTheme = e.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);
      updateThemeIcon(newTheme);
    };
    if (darkMedia.addEventListener) {
      darkMedia.addEventListener('change', handleSystemThemeChange);
    } else if (darkMedia.addListener) {
      darkMedia.addListener(handleSystemThemeChange);
    }
  }

  // Wire up language select if present
  const langSel = document.getElementById('langSelect');
  if (langSel) {
    langSel.value = detectedLang;
    langSel.addEventListener('change', e => {
      setLanguage(e.target.value);
    });
    initCustomLangDropdown();
  }

  // Non-Mac OS shortcut badges & titles
  const isMac = isMacOS();
  if (!isMac && document.querySelectorAll) {
    document.querySelectorAll('.kbd-cmd').forEach(el => {
      if (el.textContent.includes('⌘')) el.textContent = el.textContent.replace(/⌘/g, 'Ctrl');
    });
    document.querySelectorAll('[title*="⌘"]').forEach(el => {
      const t = el.getAttribute('title');
      if (t) el.setAttribute('title', t.replace(/⌘\s*/g, 'Ctrl+'));
    });
  }

  // Restore desktop collapsed sidebar & sync viewport breakpoint changes
  const sb = document.getElementById('sidebar');
  const isDesktop = window.matchMedia && window.matchMedia('(min-width: 901px)').matches;
  if (sb && safeGet('pr_sidebar_state') === 'collapsed' && isDesktop) {
    sb.classList.add('collapsed');
    syncLayoutCollapsed(true);
    sb.setAttribute('aria-hidden', 'true');
    const openBtn = document.getElementById('openSidebarBtn');
    const collapseBtn = document.getElementById('collapseSidebarBtn');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'false');
  } else if (sb && isDesktop) {
    syncLayoutCollapsed(false);
    const openBtn = document.getElementById('openSidebarBtn');
    const collapseBtn = document.getElementById('collapseSidebarBtn');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'true');
  } else if (sb && !isDesktop) {
    syncLayoutCollapsed(false);
    sb.setAttribute('aria-hidden', 'true');
  }

  if (window.matchMedia) {
    const desktopMedia = window.matchMedia('(min-width: 901px)');
    const syncSidebarViewport = e => {
      const sbEl = document.getElementById('sidebar');
      const bdEl = document.getElementById('backdrop');
      const openBtnEl = document.getElementById('openSidebarBtn');
      const collapseBtnEl = document.getElementById('collapseSidebarBtn');
      if (!sbEl) return;
      if (e.matches) {
        sbEl.classList.remove('mobile-open');
        sbEl.removeAttribute('role');
        sbEl.removeAttribute('aria-modal');
        if (bdEl) bdEl.classList.remove('show');
        const isCollapsed = safeGet('pr_sidebar_state') === 'collapsed';
        sbEl.classList.toggle('collapsed', isCollapsed);
        syncLayoutCollapsed(isCollapsed);
        if (isCollapsed) {
          if (sbEl.contains && sbEl.contains(document.activeElement)) {
            if (openBtnEl && openBtnEl.focus) openBtnEl.focus();
            else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          }
          sbEl.setAttribute('aria-hidden', 'true');
        } else {
          sbEl.removeAttribute('aria-hidden');
        }
        if (openBtnEl) openBtnEl.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
        if (collapseBtnEl) collapseBtnEl.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
      } else {
        syncLayoutCollapsed(false);
        const isMobileOpen = sbEl.classList.contains('mobile-open');
        if (!isMobileOpen) {
          sbEl.setAttribute('aria-hidden', 'true');
          if (openBtnEl) openBtnEl.setAttribute('aria-expanded', 'false');
          if (collapseBtnEl) collapseBtnEl.setAttribute('aria-expanded', 'false');
        }
      }
    };
    if (desktopMedia.addEventListener) desktopMedia.addEventListener('change', syncSidebarViewport);
    else if (desktopMedia.addListener) desktopMedia.addListener(syncSidebarViewport);
  }

  // Topbar dropdown keyboard navigation
  const ddBtnInit = document.getElementById('topbarNavDropdownBtn');
  const ddInit = document.getElementById('topbarNavDropdown');
  const libMenuInit = document.getElementById('topbarLibMenu');
  if (ddBtnInit && ddInit && libMenuInit && ddBtnInit.addEventListener) {
    ddBtnInit.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        closeLangDropdown(false);
        ddInit.classList.add('open');
        ddBtnInit.setAttribute('aria-expanded', 'true');
        const links = Array.from(libMenuInit.querySelectorAll('a'));
        if (links.length) {
          (e.key === 'ArrowDown' ? links[0] : links[links.length - 1]).focus();
        }
      }
    });
  }

  // Textarea listeners
  const promptEl = getPromptEl();
  if (promptEl) {
    promptEl.addEventListener('input', () => {
      updateCharCount();
      if (!promptEl.value) {
        activeItemId = null;
        updateActiveBadge(null);
        renderSidebar();
      }
      clearCardSelections();
    });
  }

  // Render components
  if (detectedLang !== 'en') {
    applyLocaleDOM(currentLocale);
  } else {
    applyLocaleStaticUI(currentLocale);
  }
  renderProvidersGrid();
  renderSidebar();
  renderFooterDesc(currentLocale);
  updateCharCount();

  // Keyboard Shortcuts
  document.addEventListener('keydown', e => {
    const inTextarea = document.activeElement === promptEl;
    const libMenu = document.getElementById('topbarLibMenu');
    const dd = document.getElementById('topbarNavDropdown');
    if (dd && dd.classList.contains('open') && libMenu && libMenu.contains(document.activeElement)) {
      const links = Array.from(libMenu.querySelectorAll('a'));
      const curIdx = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const nextIdx = e.key === 'Home' ? 0
          : e.key === 'End' ? links.length - 1
          : e.key === 'ArrowDown' ? (curIdx + 1) % links.length
          : (curIdx - 1 + links.length) % links.length;
        links[nextIdx]?.focus();
        return;
      }
    }

    // Mobile drawer focus trap
    const sbEl = document.getElementById('sidebar');
    if (e.key === 'Tab' && sbEl && sbEl.classList.contains('mobile-open') && window.innerWidth <= 900) {
      const focusables = Array.from(sbEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null && !el.hidden);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !sbEl.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
          return;
        }
        if (!e.shiftKey && (document.activeElement === last || !sbEl.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
          return;
        }
      }
    }

    if (e.key === 'Escape') {
      const langWrap = document.querySelector ? document.querySelector('.lang-select-wrap') : null;
      if (langWrap && langWrap.classList.contains('open')) {
        closeLangDropdown(true);
        return;
      }

      // Close topbar dropdown first if open
      if (dd && dd.classList.contains('open')) {
        dd.classList.remove('open');
        const ddBtn = document.getElementById('topbarNavDropdownBtn');
        if (ddBtn) {
          ddBtn.setAttribute('aria-expanded', 'false');
          ddBtn.focus();
        }
        return;
      }

      // Clear sidebar search if focused and non-empty without clearing prompt or closing drawer
      const searchInputEl = document.getElementById('sidebarSearch');
      if (searchInputEl && document.activeElement === searchInputEl && searchInputEl.value) {
        searchInputEl.value = '';
        filterSidebar('');
        return;
      }

      if (inTextarea) {
        const val = promptEl.value.trim();
        if (!val) return;
        if (val.length < 20) {
          clearPrompt();
        } else {
          const now = Date.now();
          if (window.__lastEscPress && (now - window.__lastEscPress < 1500)) {
            window.__lastEscPress = 0;
            clearPrompt();
          } else {
            window.__lastEscPress = now;
            showToast(currentLocale.toastEscAgain || 'Press Esc again to clear prompt', 'warn');
          }
        }
      } else {
        closeMobileSidebar(true);
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && inTextarea && !promptEl.value) {
      const backup = window.__lastClearedPrompt || (function(){ try { return sessionStorage.getItem('pr_draft_backup'); } catch { return null; } })();
      if (backup) {
        e.preventDefault();
        promptEl.value = backup;
        window.__lastClearedPrompt = null;
        try { sessionStorage.removeItem('pr_draft_backup'); } catch {}
        updateCharCount();
        showToast(currentLocale.toastRestored || 'Draft restored');
        return;
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      toggleSidebar();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      savePrompt();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c' && inTextarea && promptEl.selectionStart === promptEl.selectionEnd) {
      e.preventDefault();
      copyPrompt();
      return;
    }
  });
});

/* ── Service Worker Registration ────────────────────────────── */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

/* ── Global Exports ─────────────────────────────────────────── */
window.copyPrompt = copyPrompt;
window.savePrompt = savePrompt;
window.clearPrompt = clearPrompt;
window.undoClearPrompt = undoClearPrompt;
window.clearActiveTemplate = clearActiveTemplate;
window.clearSidebarActive = clearSidebarActive;
window.updateActiveBadge = updateActiveBadge;
window.clearCardSelections = clearCardSelections;
window.newPrompt = newPrompt;
window.toggleSidebar = toggleSidebar;
window.closeMobileSidebar = closeMobileSidebar;
window.toggleLibrariesDropdown = toggleLibrariesDropdown;
window.toggleSection = toggleSection;
window.togglePin = togglePin;
window.deleteSaved = deleteSaved;
window.clearHistory = clearHistory;
window.loadPromptById = loadPromptById;
window.providers = providers;
window.renderProviders = renderProvidersGrid;
window.renderProvidersGrid = renderProvidersGrid;
window.getTemplates = getTemplates;
window.getSaved = getSaved;
window.getHistory = getHistory;
window.openProvider = openProvider;
window.filterSidebar = filterSidebar;
window.toggleTheme = toggleTheme;
window.getSystemTheme = getSystemTheme;
window.initTheme = initTheme;
window.updateThemeIcon = updateThemeIcon;
window.setLanguage = setLanguage;


