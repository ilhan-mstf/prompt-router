'use strict';

/* ── Providers (12 Models) ──────────────────────────────────── */
const enc = s => encodeURIComponent(s);
const providers = [
  { id: 'chatgpt',    label: 'ChatGPT',    cls: 'pc-chatgpt',    color: 'var(--chatgpt)',    url: q => `https://chatgpt.com/?q=${enc(q)}` },
  { id: 'claude',     label: 'Claude',     cls: 'pc-claude',     color: 'var(--claude)',     url: q => `https://claude.ai/new?q=${enc(q)}` },
  { id: 'gemini',     label: 'Gemini',     cls: 'pc-gemini',     color: 'var(--gemini)',     url: q => `https://gemini.google.com/app?q=${enc(q)}` },
  { id: 'copilot',    label: 'Copilot',    cls: 'pc-copilot',    color: 'var(--copilot)',    url: q => `https://copilot.microsoft.com/?q=${enc(q)}` },
  { id: 'perplexity', label: 'Perplexity', cls: 'pc-perplexity', color: 'var(--perplexity)', url: q => `https://www.perplexity.ai/search?q=${enc(q)}` },
  { id: 'deepseek',   label: 'DeepSeek',   cls: 'pc-deepseek',   color: 'var(--deepseek)',   url: q => `https://chat.deepseek.com/?q=${enc(q)}` },
  { id: 'grok',       label: 'Grok',       cls: 'pc-grok',       color: 'var(--grok)',       url: q => `https://x.com/i/grok?text=${enc(q)}` },
  { id: 'lechat',     label: 'Le Chat',    cls: 'pc-lechat',     color: 'var(--lechat)',     url: q => `https://chat.mistral.ai/chat?q=${enc(q)}` },
  { id: 'qwen',       label: 'Qwen',       cls: 'pc-qwen',       color: 'var(--qwen)',       url: q => `https://chat.qwen.ai/?q=${enc(q)}` },
  { id: 'kimi',       label: 'Kimi',       cls: 'pc-kimi',       color: 'var(--kimi)',       url: q => `https://www.kimi.com/en?q=${enc(q)}` },
  { id: 'zai',        label: 'Z.ai',       cls: 'pc-zai',        color: 'var(--zai)',        url: q => `https://z.ai/chat?q=${enc(q)}` },
  { id: 'meta',       label: 'Meta AI',    cls: 'pc-meta',       color: 'var(--meta)',       url: q => `https://www.meta.ai/?q=${enc(q)}` },
];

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
    return list.map((item, idx) => ({
      id: item.id || `s_legacy_${idx}`,
      title: item.title || item.name || (item.text || item.prompt || '').slice(0, 32) || 'Untitled Prompt',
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
    return list.map((item, idx) => {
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
  const existing = history.find(h => h.text.trim() === text.trim());
  if (existing) {
    existing.ts = Date.now();
    if (!Array.isArray(existing.providers)) existing.providers = [];
    if (providerId && !existing.providers.includes(providerId)) {
      existing.providers.push(providerId);
    }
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
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">check_circle</span> <span>${escapeHTML(msg)}</span>`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ── Prompt Actions ─────────────────────────────────────────── */
function copyPrompt() {
  const q = getPromptVal();
  if (!q) { showToast(currentLocale.toastNoCopy || 'Nothing to copy yet'); return; }
  navigator.clipboard.writeText(q).then(() => {
    showToast(currentLocale.copyBtnDone || '✓ Copied!');
    const btn = document.getElementById('copyBtn');
    if (btn) {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1500);
    }
  }).catch(() => {
    showToast(currentLocale.toastCopyFail || 'Copy failed — try manually');
  });
}

function savePrompt() {
  const q = getPromptVal();
  if (!q) { showToast(currentLocale.toastNoSave || 'Nothing to save'); return; }
  const saved = getSaved();
  if (saved.some(s => s.text.trim() === q.trim())) {
    showToast(currentLocale.toastDuplicate || 'Already in your library');
    return;
  }
  const title = q.split('\n')[0].slice(0, 38).trim() || 'Saved Prompt';
  const newItem = {
    id: 's_' + Date.now(),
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
    showToast(currentLocale.toastCleared || 'Prompt cleared. Press ⌘Z to undo');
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
  if (!q) { showToast(currentLocale.toastNoPrompt || 'Write a prompt first'); return; }
  logHistory(q, p.id);

  if (q.length > 2000) {
    navigator.clipboard.writeText(q).catch(() => {});
    showToast(`Prompt is large (${q.length} chars). Copied to clipboard for safety.`);
  }

  const w = window.open(p.url(q), '_blank', 'noopener,noreferrer');
  if (!w) showToast(currentLocale.toastPopup || 'Popup blocked — copy & paste instead');
}

/* ── Active Badge & Counter ─────────────────────────────────── */
function updateCharCount() {
  const el = getPromptEl();
  const counter = document.getElementById('charCount');
  if (!counter) return;
  const count = el ? el.value.length : 0;
  counter.textContent = `${count} characters`;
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
  const tpl = getTemplates().find(t => t.id === id || t.label === id);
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
  if (activeItemId === id) updateActiveBadge(null);
  renderSidebar();
}

function clearHistory() {
  setHistory([]);
  renderSidebar();
  showToast(currentLocale.clearHistory || 'History cleared');
}

/* ── Sidebar Rendering ──────────────────────────────────────── */
function renderSidebar() {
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
        <button type="button" class="item-btn ${activeItemId === t.id ? 'active' : ''}" onclick="loadPromptById('${t.id}')">
          <div class="item-label-wrap">
            <span class="material-symbols-outlined item-icon" aria-hidden="true">bolt</span>
            <span class="item-title">${escapeHTML(t.label)}</span>
          </div>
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
          <button type="button" class="item-main-btn" onclick="loadPromptById('${s.id}')" aria-label="${escapeHTML(s.title)}">
            <span class="material-symbols-outlined item-icon ${s.pinned ? 'pinned-star' : ''}" aria-hidden="true">star</span>
            <span class="item-title">${escapeHTML(s.title)}</span>
          </button>
          <div class="item-actions">
            <button type="button" class="action-sub-btn" title="${escapeHTML(s.pinned ? unpinLbl : pinLbl)}" aria-label="${escapeHTML(s.pinned ? unpinLbl : pinLbl)}" onclick="togglePin('${s.id}')"><span class="material-symbols-outlined ${s.pinned ? 'pinned-star' : ''}" aria-hidden="true">star</span></button>
            <button type="button" class="action-sub-btn delete" title="${escapeHTML(deleteLbl)}" aria-label="${escapeHTML(deleteLbl)}" onclick="deleteSaved('${s.id}')"><span class="material-symbols-outlined" aria-hidden="true">delete</span></button>
          </div>
          <span class="m3-state-layer"></span>
        </div>
      `).join('');
    }
  }

  // 3. History
  const history = getHistory();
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
          <button type="button" class="item-btn ${activeItemId === h.id ? 'active' : ''}" onclick="loadPromptById('${h.id}')" aria-label="${escapeHTML(h.title)}">
            <div class="item-label-wrap">
              <span class="material-symbols-outlined item-icon" aria-hidden="true">history</span>
              <span class="item-title">${escapeHTML(h.title)}</span>
            </div>
            <div class="hist-prov-dots" aria-hidden="true">${provDots}</div>
            <span class="m3-state-layer"></span>
          </button>
        `;
      }).join('');

      const clearLabel = currentLocale.clearHistory || 'Clear history';
      const clearBtnHtml = `
        <div class="history-footer">
          <button type="button" class="history-clear-btn" id="btnClearHistory" onclick="clearHistory()" aria-label="${escapeHTML(clearLabel)}">
            <span class="material-symbols-outlined clear-icon" aria-hidden="true" style="font-size: 16px;">delete_sweep</span>
            <span id="lblClearHistory">${escapeHTML(clearLabel)}</span>
          </button>
        </div>
      `;

      hList.innerHTML = itemsHtml + clearBtnHtml;
    }
  }

  // 4. Update Library links for active language & filter Prompt Libraries by search query
  const detectedLang = window.__LANG__ || (location.pathname.match(/^\/([a-z]{2})/)?.[1]) || 'en';
  const prefix = detectedLang === 'en' ? '' : `/${detectedLang}`;
  const validLibs = ['dev', 'writing', 'marketing', 'job', 'startup', 'data', 'design', 'student', 'productivity', 'legal', 'sales', 'stocks', 'finance'];

  document.querySelectorAll('#librariesList a.item-btn, #topbarLibMenu a, footer .footer-grid a, .related-grid a, a.brand-link, a.new-prompt-btn, .footer-links a[href="/"]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (href === '/' || href.match(/^\/[a-z]{2}$/)) {
      a.setAttribute('href', prefix || '/');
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
        } else if (a.matches('footer .footer-grid a, .related-grid a')) {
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
    const hrefSlug = (a.getAttribute('href') || '').toLowerCase();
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
    setSectionExpanded('quickSection', filteredTpls.length > 0);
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
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('backdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const collapseBtn = document.getElementById('collapseSidebarBtn');
  if (!sb) return;
  const isMobile = window.innerWidth <= 900;
  if (isMobile) {
    const isOpen = sb.classList.toggle('mobile-open');
    if (bd) bd.classList.toggle('show');
    if (openBtn) openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) { sb.removeAttribute('aria-hidden'); } else { sb.setAttribute('aria-hidden', 'true'); }
  } else {
    const isCollapsed = sb.classList.toggle('collapsed');
    const isOpen = !isCollapsed;
    if (openBtn) openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isCollapsed) { sb.setAttribute('aria-hidden', 'true'); } else { sb.removeAttribute('aria-hidden'); }
    safeSet('pr_sidebar_state', isCollapsed ? 'collapsed' : 'open');
  }
}

function closeMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('backdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const collapseBtn = document.getElementById('collapseSidebarBtn');
  const isMobile = window.innerWidth <= 900;
  if (sb && isMobile) {
    sb.classList.remove('mobile-open');
    sb.setAttribute('aria-hidden', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'false');
  }
  if (bd) bd.classList.remove('show');
}

/* ── Topbar Libraries Dropdown ──────────────────────────────── */
function toggleLibrariesDropdown(e) {
  if (e) e.stopPropagation();
  const dd = document.getElementById('topbarNavDropdown');
  const btn = document.getElementById('topbarNavDropdownBtn') || dd?.querySelector('.nav-dropdown-btn');
  if (dd) {
    const isOpen = dd.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
}
document.addEventListener('click', () => {
  const dd = document.getElementById('topbarNavDropdown');
  const btn = document.getElementById('topbarNavDropdownBtn') || dd?.querySelector('.nav-dropdown-btn');
  if (dd) dd.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  closeLangDropdown();
});

/* ── Providers Grid Rendering ───────────────────────────────── */
function renderProvidersGrid(targetEl) {
  const grid = targetEl || document.getElementById('providers');
  if (!grid) return;
  grid.innerHTML = '';
  providers.forEach(p => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-btn ${p.cls}`;
    btn.setAttribute('aria-label', `Open prompt in ${p.label}`);
    btn.onclick = () => openProvider(p);

    btn.innerHTML = `
      <div class="p-left">
        <span class="dot" style="background:${p.color}"></span>
        <span class="p-name">${p.label}</span>
      </div>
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
  descEl.innerHTML =
    `<strong>Prompt Router</strong> ${locale.footerDescIntro || ''} ` +
    `<a href="https://chatgpt.com" rel="noopener noreferrer" target="_blank">ChatGPT</a>, ` +
    `<a href="https://claude.ai" rel="noopener noreferrer" target="_blank">Claude</a>, ` +
    `<a href="https://gemini.google.com" rel="noopener noreferrer" target="_blank">Gemini</a>, ` +
    `<a href="https://copilot.microsoft.com" rel="noopener noreferrer" target="_blank">Copilot</a>, ` +
    `<a href="https://www.perplexity.ai" rel="noopener noreferrer" target="_blank">Perplexity</a>, ` +
    `<a href="https://chat.deepseek.com" rel="noopener noreferrer" target="_blank">DeepSeek</a>, ` +
    `<a href="https://x.com/i/grok" rel="noopener noreferrer" target="_blank">Grok</a>, ` +
    `<a href="https://chat.mistral.ai" rel="noopener noreferrer" target="_blank">Le Chat</a>, ` +
    `<a href="https://chat.qwen.ai" rel="noopener noreferrer" target="_blank">Qwen</a>, ` +
    `<a href="https://www.kimi.com" rel="noopener noreferrer" target="_blank">Kimi</a>, ` +
    `<a href="https://z.ai" rel="noopener noreferrer" target="_blank">Z.ai</a>, and ` +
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
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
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
  trigger.setAttribute('aria-label', langSel.getAttribute('aria-label') || 'Language selector');
  trigger.innerHTML = `
    <span class="lang-dropdown-btn-left">
      <span class="material-symbols-outlined lang-dropdown-icon" aria-hidden="true">language</span>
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
    }
  });

  wrap.classList.add('enhanced');
  langSel.hidden = true;
  langSel.tabIndex = -1;
  langSel.setAttribute('aria-hidden', 'true');
  wrap.appendChild(trigger);
  wrap.appendChild(menu);
}

function setLanguage(lang) {
  if (typeof LOCALES === 'undefined' || !LOCALES[lang]) return;
  currentLocale = LOCALES[lang];
  try { localStorage.setItem('pr_lang', lang); } catch {}
  document.documentElement.lang = lang;

  const langSel = document.getElementById('langSelect');
  if (langSel && langSel.value !== lang) langSel.value = lang;
  syncLangDropdown(lang);

  const tagline = document.getElementById('tagline');
  if (tagline && currentLocale.taglineHTML) tagline.innerHTML = currentLocale.taglineHTML;

  const heroSub = document.getElementById('hero-sub');
  if (heroSub && currentLocale.heroSub) heroSub.innerHTML = currentLocale.heroSub;

  const promptEl = getPromptEl();
  if (promptEl && currentLocale.placeholder) promptEl.placeholder = currentLocale.placeholder;

  const copyLbl = document.getElementById('lblCopyBtn');
  if (copyLbl && currentLocale.copyBtn) copyLbl.textContent = currentLocale.copyBtn;

  const saveLbl = document.getElementById('lblSaveBtn');
  if (saveLbl && currentLocale.saveBtn) saveLbl.textContent = currentLocale.saveBtn;

  const clearLbl = document.getElementById('lblClearBtn');
  if (clearLbl && currentLocale.clearBtn) clearLbl.textContent = currentLocale.clearBtn;

  const qLbl = document.getElementById('lblQuickPrompts');
  if (qLbl && currentLocale.quickPrompts) qLbl.textContent = currentLocale.quickPrompts;

  const libLbl = document.getElementById('lblPromptLibraries');
  if (libLbl && currentLocale.promptLibraries) libLbl.textContent = currentLocale.promptLibraries;

  const sLbl = document.getElementById('lblSavedPrompts');
  if (sLbl && currentLocale.savedPrompts) sLbl.textContent = currentLocale.savedPrompts;

  const hLbl = document.getElementById('lblHistory');
  if (hLbl && currentLocale.history) hLbl.textContent = currentLocale.history;

  const sbLbl = document.getElementById('lblToggleSidebar');
  if (sbLbl && currentLocale.sidebar) sbLbl.textContent = currentLocale.sidebar;

  const newLbl = document.getElementById('lblNewPrompt');
  if (newLbl && currentLocale.newPrompt) newLbl.textContent = currentLocale.newPrompt;

  const searchInput = document.getElementById('sidebarSearch');
  if (searchInput && currentLocale.search) searchInput.placeholder = currentLocale.search;

  const provHeading = document.getElementById('lbl-providers');
  if (provHeading && currentLocale.lblProviders) provHeading.textContent = currentLocale.lblProviders;

  const promptLabel = document.getElementById('lbl-prompt');
  if (promptLabel && currentLocale.lblPrompt) promptLabel.textContent = currentLocale.lblPrompt;

  const relatedHeading = document.getElementById('lbl-related');
  if (relatedHeading && currentLocale.lblRelated) relatedHeading.textContent = currentLocale.lblRelated;

  const footerLibHeading = document.getElementById('lblFooterLibraries');
  if (footerLibHeading && currentLocale.promptLibraries) footerLibHeading.textContent = currentLocale.promptLibraries;

  const allCatBtn = document.querySelector('#cats button.cat:first-child, .cat-btn[data-cat="all"]');
  if (allCatBtn && currentLocale.lblAll) allCatBtn.textContent = currentLocale.lblAll;

  renderSidebar();
  renderFooterDesc(currentLocale);

  try {
    const currentPath = window.location.pathname;
    const validLibs = ['dev', 'writing', 'marketing', 'job', 'startup', 'data', 'design', 'student', 'productivity', 'legal', 'sales', 'stocks', 'finance'];
    const libMatch = currentPath.match(/^(?:\/([a-z]{2}))?\/([a-z-]+)$/);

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

  // Language detection
  const detectedLang = window.__LANG__ || (location.pathname.match(/^\/([a-z]{2})/)?.[1]) || 'en';
  currentLocale = (typeof LOCALES !== 'undefined' && LOCALES[detectedLang]) ? LOCALES[detectedLang] : (typeof LOCALES !== 'undefined' ? LOCALES.en : {});

  // Wire up language select if present
  const langSel = document.getElementById('langSelect');
  if (langSel) {
    langSel.value = detectedLang;
    langSel.addEventListener('change', e => {
      setLanguage(e.target.value);
    });
    initCustomLangDropdown();
  }

  // Restore desktop collapsed sidebar
  const sb = document.getElementById('sidebar');
  const isDesktop = window.matchMedia && window.matchMedia('(min-width: 901px)').matches;
  if (sb && safeGet('pr_sidebar_state') === 'collapsed' && isDesktop) {
    sb.classList.add('collapsed');
    sb.setAttribute('aria-hidden', 'true');
    const openBtn = document.getElementById('openSidebarBtn');
    const collapseBtn = document.getElementById('collapseSidebarBtn');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'false');
  } else if (sb && isDesktop) {
    const openBtn = document.getElementById('openSidebarBtn');
    const collapseBtn = document.getElementById('collapseSidebarBtn');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', 'true');
  } else if (sb && !isDesktop) {
    sb.setAttribute('aria-hidden', 'true');
  }

  // Textarea listeners
  const promptEl = getPromptEl();
  if (promptEl) {
    promptEl.addEventListener('input', () => {
      updateCharCount();
      if (!promptEl.value) updateActiveBadge(null);
      clearCardSelections();
    });
  }

  // Render components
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
            showToast('Press Esc again to clear prompt (or click Clear)');
          }
        }
      } else {
        closeMobileSidebar();
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && inTextarea && !promptEl.value) {
      const backup = window.__lastClearedPrompt || (function(){ try { return sessionStorage.getItem('pr_draft_backup'); } catch { return null; } })();
      if (backup) {
        e.preventDefault();
        promptEl.value = backup;
        window.__lastClearedPrompt = null;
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
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c' && inTextarea && !window.getSelection()?.toString()) {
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


