# Prompt Router

**Write one prompt. Open every AI.**

Prompt Router is a free, privacy-first developer utility that lets you write your prompt once and instantly launch it pre-filled across 12 major AI providers: **ChatGPT, Claude, Gemini, Copilot, Perplexity, DeepSeek, Grok, Le Chat, Qwen, Kimi, Z.ai, and Meta AI**.

Live at: **[prompt-router.pages.dev](https://prompt-router.pages.dev)**

---

## Features

- **Zero friction** — No account, no login, no database, no tracking. Your prompts stay in your browser.
- **12 AI Providers** — ChatGPT (OpenAI), Claude (Anthropic), Gemini (Google), Copilot (Microsoft), Perplexity, DeepSeek, Grok (xAI), Le Chat (Mistral), Qwen (Alibaba), Kimi (Moonshot), Z.ai (Zhipu), and Meta AI.
- **13 Curated Prompt Libraries** — Battle-tested prompts across Dev & Coding, Writing, Marketing, Job Search, Startup, Data Analysis, Design & UX, Student, Productivity, Legal, Sales, Stock Analysis, and Personal Finance.
- **12 Quick Templates** — Core prompt patterns (Summarize, Explain it, Improve text, Brainstorm, Compare, Write email, Fix my code, Make a plan, Pros & cons, Ask questions, Analyze a stock, Plan my budget) across all 7 languages.
- **My Prompts & History** — Save, pin, search, and manage custom prompts in `localStorage` with dispatch history and safe undo buffer (`⌘Z`).
- **7 Languages with Edge SSR** — English (`/`), Spanish (`/es`), Turkish (`/tr`), French (`/fr`), German (`/de`), Italian (`/it`), and Portuguese (`/pt`).
- **Dark & Light Mode** — Automatically follows OS system preferences (`prefers-color-scheme`) with an accessible topbar toggle and session persistence.
- **PWA & Offline Ready** — Installable on desktop and mobile with a Service Worker precaching core assets and prompt libraries.
- **Material Design 3 & Accessibility (WCAG 2.1 AA)** — Top-level landmark layout, keyboard-accessible navigation/dropdowns, verified dark/light contrast, `aria-hidden` icon hygiene, and automated zero-drift CSS token & DOM guardrails.
- **Design Token System & Architecture** — Unified typography scale (`--text-2xs` to `--text-2xl`), standardized vertical rhythm (`--leading-*`), minified fingerprinted CSS, and subsetted icon fonts.
- **Keyboard Shortcuts**:
  - `⌘S` / `Ctrl+S` — Save prompt to library
  - `⌘C` / `Ctrl+C` (in empty selection) — Copy prompt to clipboard
  - `Esc` — Safe clear prompt (when focused) or clear sidebar search
  - `⌘Z` / `Ctrl+Z` — Restore cleared prompt
  - `⌘B` / `Ctrl+B` — Toggle sidebar navigation
- **20 In-Depth Articles** — Guides on AI investing, finance, prompt engineering, multi-model comparisons, and workflows.

---

## Project Structure

```
promptrouter/
├── index.html                  # Main application canvas and dispatch interface
├── dev.html                    # Developer & coding prompt library
├── writing.html                # Writing & content prompt library
├── marketing.html              # Marketing & growth prompt library
├── job.html                    # Job search & career prompt library
├── startup.html                # Startup & founder prompt library
├── data.html                   # Data analysis & SQL prompt library
├── design.html                 # UI/UX design prompt library
├── student.html                # Student & academic prompt library
├── productivity.html           # Productivity & workflow prompt library
├── legal.html                  # Legal & contracts prompt library
├── sales.html                  # Sales & outreach prompt library
├── stocks.html                 # Stock analysis & equity research prompt library
├── finance.html                # Personal finance & wealth prompt library
├── blog.html                   # Blog index listing 20 articles
├── faq.html                    # Frequently asked questions page with FAQPage schema
├── blog-*.html                 # 20 individual blog guides & technical deep dives
├── css/
│   ├── core.css                # M3 tokens, shared layout, blog styles, topbars, and footers
│   └── prompt.css              # Canvas, sidebar accordion, provider grid, dropdowns, and toasts
├── js/
│   ├── prompt.js               # Application logic, keyboard handlers, history, custom dropdowns, and theme sync
│   ├── locales.js              # UI translations for homepage and navigation (7 languages)
│   └── lib-locales.js          # Localized library content, FAQs, and UI bundles (7 languages)
├── scripts/
│   ├── build.js                # Minifies CSS, generates fingerprinted assets & updates HTML/sw.js
│   ├── generate-seo.js         # Generates sitemap.xml (with hreflang), llms.txt & llms-full.txt
│   ├── sync-pages.js           # Idempotently syncs metadata, landmarks, and parity across all 36 HTML pages
│   ├── audit-site.js           # Audits HTML5, ARIA, JSON-LD schemas, SEO tags & 7-locale key parity
│   └── publish-next-post.js    # Daily queue publisher for scheduled blog posts
├── _worker.js                  # Cloudflare Pages Worker for Edge SSR, clean URLs & security headers
├── sw.js                       # Service Worker for PWA precaching and offline navigation fallback
├── serve.py                    # Lightweight Python preview server with clean URL support
├── test/
│   └── test_router.js          # Automated regression test suite (205 checks)
├── site.webmanifest            # PWA manifest
├── robots.txt                  # Search engine and AI crawler rules
├── sitemap.xml                 # Multilingual XML sitemap with xhtml:link hreflang alternates (120 URLs)
├── llms.txt                    # Standardized AI agent documentation index
├── llms-full.txt               # Complete prompt library and routing reference for LLMs (316 prompts)
└── NEXT_STEPS.md               # Product growth, SEO, verification & monetization roadmap
```

---

## Local Development & Testing

### Prerequisites
- Node.js (v18+)
- Python 3 (for optional zero-dependency local preview)

### 1. Run with Cloudflare Wrangler (Recommended)
Simulates Cloudflare Pages Edge Worker (`_worker.js`) with server-side SSR, header injection, and 301 clean URL redirects:
```bash
npm run dev
# Starts local server at http://127.0.0.1:8788
```

### 2. Run with Python Local Preview Server
Lightweight zero-dependency preview server that routes clean paths (e.g. `/tr/dev` → `dev.html`):
```bash
npm run preview
# Starts local preview at http://localhost:8088
```

### 3. Run Automated Tests, Linters & Site Audit
The test suite performs 205 automated checks across routing, edge rewrites, CSS tokens, navigation parity, sitemaps, contrast, security headers, fingerprinted assets, PWA caches, and SSR output:
```bash
npm test
npm run audit
```

Individual checks & automation:
```bash
npm run build       # Generates icons, SEO manifests, minified hashed CSS/JS & updates sw.js
npm run sync:pages  # Idempotently syncs all 36 production HTML pages
npm run audit       # Runs scripts/audit-site.js across all 36 HTML pages & 7 locales
npm run lint:html   # Scans all HTML files with HTMLHint
npm run lint:js     # Scans _worker.js and config with ESLint
npm run test:routes # Executes test/test_router.js
```

---

## Cloudflare Pages Edge Worker (`_worker.js`)

`_worker.js` runs on Cloudflare's global edge network using the `HTMLRewriter` streaming API:

1. **Edge SSR Translation:** Automatically injects localized `<title>`, `<meta name="description">`, Open Graph tags, canonical links, `hreflang` headers, and translated content for `/es`, `/tr`, `/fr`, `/de`, `/it`, and `/pt`.
2. **Clean URL Enforcement:**
   - Automatically strips `.html` extensions with 301 permanent redirects (e.g. `/dev.html` → `/dev`).
   - Normalizes trailing slashes with 301 permanent redirects (e.g. `/tr/dev/` → `/tr/dev`).
   - Normalizes legacy query parameters preserving subpaths (e.g. `/dev?lang=tr` → `/tr/dev`).
   - Exempts verification files (e.g. `google*.html`).
3. **Enterprise Security Headers:** Every response is augmented with:
   - `Content-Security-Policy`: Restricts scripts, fonts, and embeds to authorized origins.
   - `X-Frame-Options: DENY`: Blocks clickjacking and unauthorized iframe embedding.
   - `X-Content-Type-Options: nosniff`: Prevents MIME-type confusion attacks.
   - `Referrer-Policy: strict-origin-when-cross-origin`: Protects referrer leakage.
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`: Disables unused browser hardware APIs.

---

## AI Agent & LLM Readability (`llms.txt`)

Prompt Router adheres to the `/llms.txt` standard to allow autonomous AI agents and LLM scrapers to discover and utilize prompt templates programmatically:

- [`/llms.txt`](https://prompt-router.pages.dev/llms.txt): Machine-readable index covering all 12 providers, query parameter syntax, library links, and articles.
- [`/llms-full.txt`](https://prompt-router.pages.dev/llms-full.txt): Comprehensive prompt catalog containing full prompt templates and categories.

---

## Deployment

Deployments are automated through Cloudflare Pages on pushes to `main`.

Manual deployment with Wrangler:
```bash
npx wrangler pages deploy . --project-name prompt-router
```

---

## License

Free, open-source web application for the AI community. Made with ❤️ in Munich.
