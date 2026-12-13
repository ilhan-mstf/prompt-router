#!/usr/bin/env node

/**
 * scripts/e2e-smoke.js — Zero-Dependency Headless Chrome CDP E2E Smoke Suite
 *
 * Uses only Node 22 built-ins (node:http, node:child_process, node:fs,
 * node:path, node:os, fetch, WebSocket) to drive real headless Chrome over CDP.
 */

import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`Could not find headless Chrome binary. Checked: ${candidates.join(', ')}`);
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/') {
      pathname = '/index.html';
    } else if (!path.extname(pathname)) {
      const candidateHtml = path.join(ROOT, `${pathname.slice(1)}.html`);
      if (fs.existsSync(candidateHtml) && fs.statSync(candidateHtml).isFile()) {
        pathname = `${pathname}.html`;
      }
    }

    const filePath = path.resolve(ROOT, `.${pathname}`);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const notFoundPath = path.join(ROOT, '404.html');
      const body404 = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : 'Not Found';
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(body404);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function launchChrome(chromePath, userDataDir) {
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-background-networking',
    '--disable-dev-shm-usage',
    '--no-sandbox',
    '--window-size=1440,900',
    'about:blank',
  ], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const wsBrowserUrl = await new Promise((resolve, reject) => {
    let settled = false;
    let stderrBuf = '';
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Timed out waiting for Chrome DevTools port. stderr:\n${stderrBuf}`));
      }
    }, 15000);

    const checkPortFile = () => {
      const portFile = path.join(userDataDir, 'DevToolsActivePort');
      if (fs.existsSync(portFile)) {
        const lines = fs.readFileSync(portFile, 'utf-8').trim().split('\n');
        if (lines.length >= 2 && lines[0]) {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(`ws://127.0.0.1:${lines[0].trim()}${lines[1].trim()}`);
          }
        }
      }
    };

    const poll = setInterval(() => {
      if (settled) { clearInterval(poll); return; }
      checkPortFile();
    }, 50);

    proc.stderr.on('data', chunk => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m && !settled) {
        settled = true;
        clearTimeout(timer);
        clearInterval(poll);
        resolve(m[1]);
      }
    });

    proc.on('exit', code => {
      clearTimeout(timer);
      clearInterval(poll);
      if (!settled) {
        settled = true;
        reject(new Error(`Chrome exited prematurely with code ${code}. stderr:\n${stderrBuf}`));
      }
    });
  });

  const devToolsUrl = new URL(wsBrowserUrl);
  const httpBase = `http://127.0.0.1:${devToolsUrl.port}`;

  // Wait for an attachable page target
  let pageTarget = null;
  for (let i = 0; i < 40; i++) {
    const res = await fetch(`${httpBase}/json/list`);
    const targets = await res.json();
    pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    if (pageTarget) break;
    await new Promise(r => setTimeout(r, 50));
  }
  if (!pageTarget) {
    throw new Error('No attachable Chrome page target found');
  }

  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', err => reject(new Error(`CDP WebSocket error: ${err.message || err}`)), { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(`${p.method} failed: ${msg.error.message}`));
          else p.resolve(msg.result);
        }
      } else if (msg.method) {
        const fns = this.listeners.get(msg.method);
        if (fns) fns.forEach(fn => fn(msg.params));
      }
    });
  }

  async connect() {
    await this.ready;
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('Network.enable');
    await this.send('DOM.enable');
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(fn);
  }

  waitForEvent(event, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${event}`)), timeoutMs);
      const handler = params => {
        clearTimeout(timer);
        const list = this.listeners.get(event) || [];
        this.listeners.set(event, list.filter(fn => fn !== handler));
        resolve(params);
      };
      this.on(event, handler);
    });
  }

  async evalJS(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS evaluation error';
      throw new Error(desc);
    }
    return res.result ? res.result.value : undefined;
  }

  async navigate(url) {
    const loadPromise = this.waitForEvent('Page.loadEventFired');
    await this.send('Page.navigate', { url });
    await loadPromise;
    await this.evalJS('document.fonts ? document.fonts.ready.then(() => true) : true');
  }

  async reload() {
    const loadPromise = this.waitForEvent('Page.loadEventFired');
    await this.send('Page.reload', { ignoreCache: false });
    await loadPromise;
    await this.evalJS('document.fonts ? document.fonts.ready.then(() => true) : true');
  }

  close() {
    try { this.ws.close(); } catch {}
  }
}

async function run() {
  console.log('🌐 Running Prompt Router Headless Chrome E2E Smoke Suite...\n');

  let passed = 0;
  let failed = 0;
  async function step(name, fn) {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ ${name}`);
      console.error(`    ${err.stack || err.message}`);
      failed++;
    }
  }

  const chromePath = findChromeBinary();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-e2e-'));
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  let chromeProc = null;
  let cdp = null;

  const consoleErrors = [];
  const exceptions = [];
  const failedRequests = [];
  let allow404 = false;

  try {
    const launched = await launchChrome(chromePath, userDataDir);
    chromeProc = launched.proc;
    cdp = new CDPClient(launched.pageWsUrl);
    await cdp.connect();

    cdp.on('Runtime.consoleAPICalled', params => {
      if (params.type === 'error') {
        const text = (params.args || []).map(a => a.value || a.description || '').join(' ');
        if (!allow404) consoleErrors.push(text);
      }
    });
    cdp.on('Runtime.exceptionThrown', params => {
      exceptions.push(params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Uncaught exception');
    });
    cdp.on('Network.loadingFailed', params => {
      if (!allow404) failedRequests.push(`loadingFailed: ${params.errorText} (${params.type})`);
    });
    cdp.on('Network.responseReceived', params => {
      const url = params.response?.url || '';
      const status = params.response?.status || 0;
      if (url.startsWith(baseUrl) && status >= 400 && !allow404) {
        failedRequests.push(`HTTP ${status} for ${url}`);
      }
    });

    // 1. Desktop '/' (1440x900)
    await step('Desktop /: 12 providers, quick prompt, save, clear, Ctrl/Cmd+Z undo, empty copy warn toast, search, lang dropdown, theme & reload persistence', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await cdp.navigate(`${baseUrl}/`);

      const provCount = await cdp.evalJS(`document.querySelectorAll('#providers button.p-btn').length`);
      assert.strictEqual(provCount, 12, `Expected 12 provider buttons, got ${provCount}`);

      // Click first quick prompt
      const loadedState = await cdp.evalJS(`(() => {
        document.querySelector('#quickList button').click();
        return {
          val: document.getElementById('prompt').value,
          badgeShow: document.getElementById('activeBadge').classList.contains('show'),
          charText: document.getElementById('charCount').textContent
        };
      })()`);
      assert.ok(loadedState.val.length > 0, 'Clicking first quick prompt must populate #prompt');
      assert.strictEqual(loadedState.badgeShow, true, '#activeBadge must have .show');
      assert.notStrictEqual(loadedState.charText, '0 characters', '#charCount must update');

      // Save prompt -> toast.show (check_circle) & #savedList populated
      const savedState = await cdp.evalJS(`(() => {
        document.getElementById('saveBtn').click();
        const toast = document.getElementById('toast');
        return {
          toastShow: toast.classList.contains('show'),
          toastWarn: toast.classList.contains('toast-warn'),
          toastHtml: toast.innerHTML,
          savedItems: document.querySelectorAll('#savedList .item-title').length
        };
      })()`);
      assert.strictEqual(savedState.toastShow, true, 'Save must show toast');
      assert.strictEqual(savedState.toastWarn, false, 'Save toast must not be warn');
      assert.strictEqual(savedState.toastHtml.includes('check_circle'), true, 'Save toast must use check_circle icon');
      assert.strictEqual(savedState.savedItems, 1, '#savedList must contain 1 saved item');

      // Clear & Ctrl/Meta+Z undo
      const undoState = await cdp.evalJS(`(() => {
        const promptEl = document.getElementById('prompt');
        document.getElementById('clearBtn').click();
        const afterClear = promptEl.value;
        const clearToast = document.getElementById('toast').classList.contains('show');
        promptEl.focus();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, metaKey: true, bubbles: true }));
        return { afterClear, clearToast, afterUndo: promptEl.value };
      })()`);
      assert.strictEqual(undoState.afterClear, '', '#clearBtn must empty #prompt');
      assert.strictEqual(undoState.clearToast, true, '#clearBtn must show undo toast');
      assert.strictEqual(undoState.afterUndo, loadedState.val, 'Ctrl/Meta+Z on focused #prompt must restore draft');

      // Clear & Copy on empty -> .toast.show.toast-warn with rendered info glyph
      const warnToast = await cdp.evalJS(`(() => {
        document.getElementById('clearBtn').click();
        document.getElementById('copyBtn').click();
        const toast = document.getElementById('toast');
        const icon = toast.querySelector('.material-symbols-outlined');
        const rect = icon ? icon.getBoundingClientRect() : { width: 0, height: 0 };
        return {
          show: toast.classList.contains('show'),
          warn: toast.classList.contains('toast-warn'),
          glyph: icon ? icon.textContent.trim() : '',
          width: rect.width,
          height: rect.height
        };
      })()`);
      assert.strictEqual(warnToast.show, true, 'Empty copy must show toast');
      assert.strictEqual(warnToast.warn, true, 'Empty copy toast must have .toast-warn');
      assert.strictEqual(warnToast.glyph, 'info', 'Warn toast must use info glyph');
      assert.ok(warnToast.width > 0 && warnToast.height > 0, 'Warn toast info icon must render with non-zero bounding box');

      // #sidebarSearch filter -> nonexistent -> clear
      const searchState = await cdp.evalJS(`(() => {
        const s = document.getElementById('sidebarSearch');
        const setQuery = q => {
          s.value = q;
          s.dispatchEvent(new Event('input', { bubbles: true }));
        };
        setQuery('stock');
        const stockCount = document.querySelectorAll('#quickList button').length;
        setQuery('zzzznonexistent999');
        const emptyEl = document.querySelector('#quickList .item-empty');
        const emptyVisible = emptyEl ? emptyEl.getBoundingClientRect().height > 0 : false;
        setQuery('');
        const restoredCount = document.querySelectorAll('#quickList button').length;
        return { stockCount, emptyVisible, restoredCount };
      })()`);
      assert.strictEqual(searchState.stockCount, 1, 'Search for "stock" must filter #quickList to 1 item');
      assert.strictEqual(searchState.emptyVisible, true, 'Nonexistent query must show visible .item-empty');
      assert.strictEqual(searchState.restoredCount, 12, 'Clearing search must restore all 12 quick prompts');

      // #langDropdownBtn open, alignment check, close via Escape
      const langState = await cdp.evalJS(`(() => {
        const btn = document.getElementById('langDropdownBtn');
        const menu = document.getElementById('langDropdownMenu');
        btn.click();
        const openBeforeEsc = document.querySelector('.lang-select-wrap').classList.contains('open');
        const btnRect = btn.getBoundingClientRect();
        const menuRect = menu.getBoundingClientRect();
        menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const openAfterEsc = document.querySelector('.lang-select-wrap').classList.contains('open');
        return {
          openBeforeEsc,
          openAfterEsc,
          leftDiff: Math.abs(menuRect.left - btnRect.left),
          rightDiff: Math.abs(menuRect.right - btnRect.right)
        };
      })()`);
      assert.strictEqual(langState.openBeforeEsc, true, '#langDropdownBtn click must open dropdown');
      assert.ok(langState.leftDiff <= 2, `Dropdown left offset ${langState.leftDiff}px must be <= 2px`);
      assert.ok(langState.rightDiff <= 2, `Dropdown right offset ${langState.rightDiff}px must be <= 2px`);
      assert.strictEqual(langState.openAfterEsc, false, 'Escape must close language dropdown');

      // #themeToggleBtn toggles data-theme
      const themeState = await cdp.evalJS(`(() => {
        const before = document.documentElement.dataset.theme;
        document.getElementById('themeToggleBtn').click();
        const after = document.documentElement.dataset.theme;
        return { before, after };
      })()`);
      assert.notStrictEqual(themeState.before, themeState.after, '#themeToggleBtn must toggle data-theme');

      // Reload & verify saved prompt persists
      await cdp.reload();
      const persistedSaved = await cdp.evalJS(`document.querySelectorAll('#savedList .item-title').length`);
      assert.strictEqual(persistedSaved, 1, 'Saved prompt must persist in #savedList across reload');
    });

    // 2. Desktop '/stocks' (1440x900)
    await step('Desktop /stocks: 24 cards, Enter category filtering keeps focus, card select/deselect toggle', async () => {
      await cdp.navigate(`${baseUrl}/stocks`);
      const totalCards = await cdp.evalJS(`document.querySelectorAll('#prompt-cards .prompt-card').length`);
      assert.strictEqual(totalCards, 24, `Expected 24 prompt cards on /stocks, got ${totalCards}`);

      // Focus first non-All category button and press Enter via CDP
      await cdp.evalJS(`document.querySelectorAll('#cats button.cat')[1].focus()`);
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'char', text: '\r', unmodifiedText: '\r' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });

      const catCheck = await cdp.evalJS(`(() => {
        const cats = document.getElementById('cats');
        const active = cats.querySelector('button.cat.active');
        return {
          cards: document.querySelectorAll('#prompt-cards .prompt-card').length,
          focusPreserved: document.activeElement === active && cats.contains(document.activeElement),
          activeText: active ? active.textContent : ''
        };
      })()`);
      assert.strictEqual(catCheck.cards, 4, `Filtered category must show 4 cards, got ${catCheck.cards}`);
      assert.strictEqual(catCheck.focusPreserved, true, 'Active category button in #cats must keep focus after filtering');

      // Click All -> select card -> click same card again to deselect & clear
      const toggleCard = await cdp.evalJS(`(() => {
        document.querySelector('#cats button.cat:first-child').click();
        const allCount = document.querySelectorAll('#prompt-cards .prompt-card').length;
        const card = document.querySelector('#prompt-cards .prompt-card');
        card.click();
        const afterSelect = {
          promptVal: document.getElementById('prompt').value,
          badgeShow: document.getElementById('activeBadge').classList.contains('show'),
          cardSelected: card.classList.contains('selected')
        };
        card.click();
        const afterDeselect = {
          promptVal: document.getElementById('prompt').value,
          badgeShow: document.getElementById('activeBadge').classList.contains('show'),
          cardSelected: card.classList.contains('selected')
        };
        return { allCount, afterSelect, afterDeselect };
      })()`);
      assert.strictEqual(toggleCard.allCount, 24);
      assert.ok(toggleCard.afterSelect.promptVal.length > 0);
      assert.strictEqual(toggleCard.afterSelect.badgeShow, true);
      assert.strictEqual(toggleCard.afterSelect.cardSelected, true);
      assert.strictEqual(toggleCard.afterDeselect.promptVal, '');
      assert.strictEqual(toggleCard.afterDeselect.cardSelected, false);
    });

    // 3. Mobile '/' (390x844)
    await step('Mobile / (390x844): drawer ARIA dialog, visible collapse btn, Escape on empty #sidebarSearch closes & restores focus', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await cdp.navigate(`${baseUrl}/`);

      const iw = await cdp.evalJS('window.innerWidth');
      assert.strictEqual(iw, 390, `Expected mobile innerWidth 390, got ${iw}`);

      const drawerOpen = await cdp.evalJS(`(() => {
        document.getElementById('openSidebarBtn').click();
        const sb = document.getElementById('sidebar');
        const colRect = document.getElementById('collapseSidebarBtn').getBoundingClientRect();
        return {
          mobileOpen: sb.classList.contains('mobile-open'),
          role: sb.getAttribute('role'),
          ariaModal: sb.getAttribute('aria-modal'),
          collapseWidth: colRect.width
        };
      })()`);
      assert.strictEqual(drawerOpen.mobileOpen, true, '#sidebar must open with .mobile-open');
      assert.strictEqual(drawerOpen.role, 'dialog', '#sidebar.mobile-open must set role="dialog"');
      assert.strictEqual(drawerOpen.ariaModal, 'true', '#sidebar.mobile-open must set aria-modal="true"');
      assert.ok(drawerOpen.collapseWidth > 0, '#collapseSidebarBtn must be visible on mobile');

      // Focus empty #sidebarSearch and send Escape via CDP
      await cdp.evalJS(`(() => { const s = document.getElementById('sidebarSearch'); s.value = ''; s.focus(); })()`);
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });

      const drawerClosed = await cdp.evalJS(`(() => ({
        mobileOpen: document.getElementById('sidebar').classList.contains('mobile-open'),
        activeId: document.activeElement ? document.activeElement.id : null
      }))()`);
      assert.strictEqual(drawerClosed.mobileOpen, false, 'Escape on empty #sidebarSearch must close mobile drawer');
      assert.strictEqual(drawerClosed.activeId, 'openSidebarBtn', 'Focus must return to #openSidebarBtn');
    });

    // 4. Content pages & 404
    await step('Content pages (/blog, /blog-stocks-and-personal-finance-prompts, /faq) & 404 (/nonexistent-test-404)', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

      for (const route of ['/blog', '/blog-stocks-and-personal-finance-prompts', '/faq']) {
        const res = await fetch(`${baseUrl}${route}`);
        assert.strictEqual(res.status, 200, `${route} must return HTTP 200`);
        await cdp.navigate(`${baseUrl}${route}`);
        const checkBefore = await cdp.evalJS(`(() => {
          const main = document.querySelector('main#main-content');
          const skip = document.querySelector('a.skip');
          return {
            hasMain: Boolean(main),
            hasSkip: Boolean(skip),
            skipBefore: skip ? skip.getBoundingClientRect().bottom : 999
          };
        })()`);
        assert.strictEqual(checkBefore.hasMain, true, `${route} must contain <main id="main-content">`);
        assert.strictEqual(checkBefore.hasSkip, true, `${route} must contain a.skip link`);
        assert.ok(checkBefore.skipBefore <= 0, `${route} a.skip must be hidden off-screen before focus (bottom=${checkBefore.skipBefore})`);

        await cdp.send('Page.bringToFront');
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await new Promise(r => setTimeout(r, 220));

        const checkAfter = await cdp.evalJS(`(() => {
          const skip = document.querySelector('a.skip');
          const activeClass = document.activeElement ? document.activeElement.className : '';
          const skipFocusedTop = skip ? skip.getBoundingClientRect().top : -999;
          const before = document.documentElement.dataset.theme;
          document.getElementById('themeToggleBtn').click();
          const after = document.documentElement.dataset.theme;
          return { activeClass, skipFocusedTop, before, after };
        })()`);
        assert.strictEqual(checkAfter.activeClass, 'skip', `${route} first Tab press must focus a.skip`);
        assert.ok(checkAfter.skipFocusedTop >= 0, `${route} a.skip must transition into view when focused (top=${checkAfter.skipFocusedTop})`);
        assert.notStrictEqual(checkAfter.before, checkAfter.after, `${route} #themeToggleBtn must toggle data-theme`);
      }

      const res404 = await fetch(`${baseUrl}/nonexistent-test-404`);
      assert.strictEqual(res404.status, 404, '/nonexistent-test-404 must return HTTP 404');
      allow404 = true;
      await cdp.navigate(`${baseUrl}/nonexistent-test-404`);
      allow404 = false;
      const meta404 = await cdp.evalJS(`(() => {
        const robots = document.querySelector('meta[name="robots"]');
        return robots ? robots.getAttribute('content') : '';
      })()`);
      assert.strictEqual(meta404.includes('noindex'), true, '404 page must include noindex robots meta');
    });

    await step('Zero console errors, uncaught exceptions, or failed first-party HTTP requests', async () => {
      assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
      assert.strictEqual(exceptions.length, 0, `Uncaught exceptions: ${exceptions.join('; ')}`);
      assert.strictEqual(failedRequests.length, 0, `Failed first-party requests: ${failedRequests.join('; ')}`);
    });
  } finally {
    if (cdp) cdp.close();
    if (chromeProc && !chromeProc.killed) {
      chromeProc.kill('SIGTERM');
      await new Promise(r => setTimeout(r, 200));
      if (!chromeProc.killed) chromeProc.kill('SIGKILL');
    }
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  console.log(`\n==================================================`);
  console.log(`E2E Smoke Suite: Total ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`==================================================\n`);

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('❌ E2E runner crashed:', err);
  process.exit(1);
});
