# Prompt Router — Growth & Product Roadmap (`NEXT_STEPS.md`)

Last Updated: **2026-12-13**
Primary Focus: **Doubling down on Retail Investing (`/stocks`), Personal Finance (`/finance`), and Job Search & Career (`/job`) multi-AI workflows and multilingual CTR.**

---

## GSC Baseline Snapshot (2026-12-12)

- **3-Month Performance (All Devices):** **33 clicks** / **1,342 impressions**
- **28-Day Performance:** **20 clicks** / **868 impressions**
- **Dec 2 Inflection Point:** Daily impressions jumped from a baseline of **5–15/day** to **61–87/day** following multilingual SSR indexing and library expansion.
- **Top Converting Vertical:** **Stock Analysis (`/stocks`) + Personal Finance (`/finance`) = 12 of 24 non-homepage clicks (50%)**, proving strong consumer pull for structured financial prompt templates.
- **Blog vs. Tool Pages:** Across **19 existing blog posts**, the entire blog drove **only 1 click total in 3 months** (`blog-writing-prompts`), whereas library/tool pages drove nearly all non-homepage organic clicks. Future content should prioritize interactive tools and high-signal proof pieces rather than generic listicles.
- **Multilingual CTR Edge:**
  - **Italy (`it`):** **10.7% CTR**
  - **Spain (`es`):** **5.0% CTR**
  - **Brazil (`pt`):** **3.8% CTR**
  - **Germany (`de`):** **46 impressions at average position 7.13 with 0 clicks** — high-visibility CTR gap addressed first in Round 1 via native 2027 titles, free/no-login hooks, and localized FAQ rich snippets.
- **Anti-Pattern to Avoid (B2B API-Routing Traffic):**
  - Queries like `"ai companies with budget-friendly prompt routing"` and `"routing llm calls by expense"` attract enterprise LLM API gateway / LiteLLM-style infra researchers rather than Prompt Router's core consumer multi-tab prompt-dispatch users.
  - **Policy:** Do not create new B2B API-cost-routing content or optimize titles around API inference gateways; focus new product and SEO investment on consumer multi-AI research workflows (Stocks, Personal Finance, and high-intent verticals).

---

## Completed — Round 1 (Step 1: SEO/CTR Quick Wins & Schema Fixes)

- [x] **Updated `/stocks` (`stocks.html`):**
  - Refreshed `<title>`, `meta[name="description"]`, Open Graph, Twitter Card, and `WebPage` JSON-LD to `2027` with high-CTR cues (`24 free AI prompts`, `10-K`, `DCF`, `Earnings`, `Perplexity`, `no login`).
  - Fixed `BreadcrumbList` JSON-LD bug (`https://prompt-router.pages.dev/sales` → `https://prompt-router.pages.dev/stocks`).
  - Added 4-question `FAQPage` JSON-LD schema covering prompt selection, model pairing (live-search vs. reasoning), multi-AI dispatch, and local-first privacy.
  - Updated stale example filing/quarter periods (`FY 2026 10-K or Q1 2027 10-Q`, `Q4 2026 / Q1 2027`, `Q1 2027 / FY 2027`) in both SSR HTML cards and `DEV_PROMPTS` JS array (preserving 100% parity and 316 total prompts).
- [x] **Updated `/finance` (`finance.html`):**
  - Refreshed `<title>`, `meta[name="description"]`, Open Graph, Twitter Card, and `WebPage` JSON-LD to `2027` (`Budget, Debt & ETFs`, `50/30/20`, `FI/RE`, `no login`).
  - Fixed `BreadcrumbList` JSON-LD bug (`https://prompt-router.pages.dev/sales` → `https://prompt-router.pages.dev/finance`).
  - Added 4-question `FAQPage` JSON-LD schema covering budgeting/investing prompts, debt payoff workflows, local-first privacy + sensitive-data guidance, and zero-account free access.
- [x] **Multilingual Metadata & Visible FAQs (`js/lib-locales.js` + `_worker.js` + `stocks.html` + `finance.html`):**
  - Tightened `LIB_LOCALES.stocks` and `LIB_LOCALES.finance` titles (≤ 65 chars) and descriptions (≤ 155 chars) across all 7 languages (`en`, `es`, `tr`, `fr`, `de`, `it`, `pt`) with `2027` and free/no-login hooks so SERP snippets avoid truncation (targeting DE CTR lift at pos 7.13).
  - Rendered visible collapsible `<details class="faq-item">` FAQ sections matching the `FAQPage` JSON-LD on `stocks.html` and `finance.html`, with localized Edge SSR rendering (`#lbl-faq`, `#faqList`, and `FAQPage` schema) in `_worker.js`.
- [x] **Internal Link & Count Parity (`faq.html`, `README.md`, `scripts/generate-seo.js`):**
  - Updated `faq.html` copy and `FAQPage` JSON-LD from 11 libraries / 260+ prompts to 13 libraries / 310+ prompts with direct links to `/stocks` and `/finance`.
  - Updated `README.md` library inventory, structure tree, and sitemap summary; added `/de/stocks` and `/it/finance` example endpoints in `scripts/generate-seo.js`.
- [x] **Automated Regression Coverage (`test/test_router.js`):**
  - Added assertions for all 13 `BreadcrumbList` canonicals, 2027 titles and `FAQPage` JSON-LD on `stocks.html` / `finance.html`, 7-language `LIB_LOCALES` parity, mocked `HTMLRewriter` Edge SSR injection for `/de/stocks` and `/it/finance`, and `faq.html` internal links.

---

## Round 1.5 (Blog Queue Triage, Material Design 3 Finish, Menu Priority & Quick Prompts — Before Round 2)

### Objective
Publish the ready-made investing/finance article, prevent off-niche blog dilution, and land the nearly complete Material Design 3 redesign (`feat/material-design`) + navigation upgrades before building Round 2 interactive components.

### Scope
1. **Blog Queue Triage (Completed):**
   - [x] **Published `queue/01-stocks-and-personal-finance-prompts` (`blog-stocks-and-personal-finance-prompts.html`):** Refreshed dates to `2026-12-12`, tightened `<title>` to `<= 65` chars, added `/finance` CTA link alongside `/stocks`, wired into `blog.html` / `sw.js` / `llms*.txt` / `sitemap.xml`, and deleted the merged `queue/01` branch.
   - [x] **Enabled Daily Auto-Publishing (`queue/02`–`queue/10`) & Fixed CI:** Updated `.github/workflows/publish-post.yml` to daily `cron: '0 0 * * *'` on Node `22`, added a mock `navigator` in `test/test_router.js`, added live UTC publish-date stamping in `scripts/publish-next-post.js`, and added dynamic blog indexing in `scripts/generate-seo.js`.
2. **Finish & Merge Material Design 3 Redesign (`feat/material-design` — Preview Testing Ready):**
   - [x] Merged latest `main` (`64c6455`) into `feat/material-design`, migrated `blog-stocks-and-personal-finance-prompts.html` to Material Design 3 fonts/CSS, and updated `index.html` `<noscript>` library count (`13+`).
   - [x] Completed 3-agent roast remediation (`6a464ea`): desktop single logo/toggle, mobile drawer close button & focus trap, aligned custom language dropdown, `#activeBadgeText` truncation with always-visible `×`, non-blocking subsetted Google Fonts (`168.4 KB` app total, `-15%` vs `main`), minified CSS, 7-language Edge SSR & UI parity, WCAG contrast fixes, hidden-`FAQPage` removal, reusable `scripts/sync-pages.js` & `scripts/audit-site.js`, and **205 / 205** automated tests passing.
   - [ ] Validate preview deployment (`https://feat-material-design.prompt-router.pages.dev`) for PageSpeed Insights & Lighthouse, finish 2–3 day Step 1 GSC observation window, then merge `feat/material-design` to `main`.
3. **Navigation Priority & Quick Prompts (Bundled on `feat/material-design`):**
   - [x] **Promoted `/stocks` & `/finance` in Navigation:** Moved **Stock Analysis** (#1) and **Personal Finance** (#2) to the top of `#librariesList`, `#topbarLibMenu`, and `.footer-grid` across all 36 HTML files.
   - [x] **Appended 2 Quick Prompts (`t_10` & `t_11`):** Added **`Analyze a stock`** (`t_10`) and **`Plan my budget`** (`t_11`) across all 7 languages (`js/locales.js`, `_worker.js`, `scripts/generate-seo.js`, `README.md`, `test/test_router.js`, and 14 app/library HTML pages).

---

## Round 2 (Step 2: Core Product Value — Interactive Ticker & Finance Context Bar + Multi-AI Verification Presets)

### Objective
Built directly on top of the merged Material Design 3 UI from Round 1.5, eliminate manual bracket editing (`[Ticker]`, `[Company]`, `[Price]`, `[Income]`, `[Goal]`) and turn single-model clicks into structured multi-AI verification workflows.

### Scope & UX Specification
1. **Stock Context Bar (on `/stocks`):**
   - Compact toolbar above `#cats` with inputs for `Ticker / Company` (e.g., `NVDA` / `Microsoft`), `Filing Period` (e.g., `Q1 2027`), `Share Price`, and `Peers`.
   - Clicking any prompt card auto-interpolates matching placeholders (`[Ticker]`, `[Company / Ticker]`, `[Company Name / Ticker]`, `[Price]`, `[Peers]`) live into `#prompt` without mutating the underlying template definitions.
   - **Local Watchlist Chips (`localStorage` key: `pr_stocks_ctx`):** Save up to 8 pinned tickers/context profiles locally in the browser; clicking a chip switches the active ticker context immediately.
2. **Personal Finance Context Bar (on `/finance`):**
   - Compact toolbar with optional rounded inputs (`Monthly Net Income`, `Currency`, `Savings Rate / Goal`, `Top Debt APR`).
   - Privacy reminder badge (`Local-only in browser — use rounded figures, never account numbers`).
   - **Local Profile Persistence (`localStorage` key: `pr_finance_ctx`):** Persists non-sensitive rounded parameters across sessions with a one-click `Reset` button.
3. **Multi-AI Verification Presets (Research Pairs):**
   - Preset action bar on `/stocks`, `/finance`, and `/job` (and reusable via `js/prompt.js`) with curated 2-tab / 3-tab launch combos:
     - **Fact-Check + Reasoning:** `Perplexity + Claude` (live filings/prices or company/interviewer research + deep analysis).
     - **Consensus Cross-Check:** `ChatGPT + Gemini + DeepSeek` (compare valuation math & spot hallucinations).
     - **Career Polish Pair (on `/job`):** `Claude + ChatGPT` (resume rewriting, cover letters & mock-interview grading).
   - Graceful popup-blocker fallback: if browser blocks secondary tabs, copy prompt to clipboard and surface a crisp toast with clickable fallback links.
4. **Job Search Context Bar (on `/job`):**
   - Compact toolbar above `#cats` with optional local inputs (`Target Role`, `Company`, `Experience Level`, `Job Description / Core Skills`).
   - Clicking any `/job` prompt card auto-interpolates matching placeholders (`[Role]`, `[Company]`, `[Job Description]`) live into `#prompt` while keeping persisted context local (`localStorage` key: `pr_job_ctx`) with a one-click `Reset`.

### Files to Touch
- `stocks.html`
- `finance.html`
- `job.html`
- `js/prompt.js`
- `css/prompt.css`
- `js/lib-locales.js` (localized context-bar labels, placeholders, and preset button strings across all 7 languages)

### Acceptance Criteria
- Filling `Ticker = AAPL` and clicking any `/stocks` card populates `AAPL` cleanly in `#prompt` while keeping the `316` base prompt count unchanged.
- Watchlist chips and finance context survive page reload via `localStorage` and clear cleanly via Reset.
- Multi-AI Verification Preset opens the selected providers with prefilled prompt (or displays accessible fallback links if popups are blocked).
- All CSS uses existing design tokens (zero raw `px`/`rem` font-size drift) and passes `npm test` (HTMLHint, ESLint, and route/schema tests).

---

## Round 3 (Step 3: Guided Research Playbooks & Chains)

### Objective
Increase session depth, repeat visits, and multi-prompt engagement by turning standalone templates into step-by-step research chains.

### Scope
1. **5-Step Equity Due-Diligence Checklist on `/stocks`:**
   - Guided sequence: `1. 10-K / 10-Q Teardown` → `2. Economic Moat Audit` → `3. Reverse DCF Expectations` → `4. Earnings Call Q&A` → `5. Pre-Mortem & Exit Plan`.
   - Tracks completion per active ticker in `localStorage` (`pr_stocks_checklist`) so investors can pause and resume research on any stock.
   - Optional "Carry forward thesis notes" snippet box that appends the user's brief summary into the next step's prompt.
2. **3-Step 2027 Money Reset Playbook on `/finance`:**
   - Guided sequence: `1. 50/30/20 Budget & Subscription Audit` → `2. Debt Avalanche vs. Snowball Plan` → `3. Emergency Fund & Index ETF Allocation`.
   - Tracks completion state in `localStorage` (`pr_finance_checklist`) with zero server telemetry.
3. **Warren Buffett Value-Investing Principles Pack on `/stocks`:**
   - Add a dedicated **`Warren Buffett Principles`** category inside `stocks.html` (and localized across all 7 languages in `data/prompts/{de,es,fr,it,pt,tr}.js`) with 6 specialized prompts:
     1. *Circle of Competence & Business Simplicity Filter*
     2. *Owner Earnings Calculation (Buffett's True Cash Flow)*
     3. *10-Year Durable Economic Moat ("Castle & Moat") Audit*
     4. *Margin of Safety & Intrinsic Value Purchase Discipline*
     5. *Management Integrity, Rationality & Shareholder Letter Check*
     6. *Mr. Market Volatility & Permanent Capital Loss Stress Test*
   - Update prompt parity assertion in `test/test_router.js` (`316` → `322`) and regenerate `llms-full.txt` via `npm run build`.

4. **5-Step Job-Landing Playbook on `/job` (Career Niche):**
   - Guided sequence: `1. ATS Resume & Keyword Tailoring` → `2. Hiring-Manager Outreach & Cover Letter` → `3. Company & Interviewer Deep-Dive` → `4. STAR Behavioral & Technical Mock Interview` → `5. Offer Evaluation & Salary Negotiation`.
   - Tracks completion state in `localStorage` (`pr_job_checklist`), paired with queued `queue/07-job-interview-prompts` and a Quick Prompt candidate (`Tailor my resume` as `t_12` across all 7 languages).

---

## Round 4 (Step 4: Interactive Micro-Tool Sub-Pages & Proof Content)

### Objective
Capture high-intent calculator/builder queries and earn organic backlinks/social distribution without violating existing HTML asset/route guards (or while updating `test_router.js` & `generate-seo.js` intentionally if new static pages are introduced).

### Scope
1. **Interactive Prompt Builders (Sub-Pages or Dedicated Sections):**
   - **Portfolio Review Prompt Builder:** Inputs for asset weights, sector exposure, and risk tolerance → generates a comprehensive rebalancing & correlation-risk prompt.
   - **Reverse DCF Assumption Builder:** Inputs for Market Cap, FCF, WACC, and Terminal Growth → builds an exact expectations-investing prompt ready for Claude/ChatGPT/DeepSeek.
   - **50/30/20 + Debt Payoff Prompt Builder:** Structured form generating an amortization + cash-flow optimization prompt.
   - **Warren Buffett Principles Sub-Page (`/stocks/warren-buffett-prompts`):** Dedicated SEO landing page & interactive value-investing checklist capturing high-intent Warren Buffett stock-analysis queries.
   - **ATS Resume & Interview Prep Builder + `/job` Visible FAQs:** Add 4 localized visible `<details class="faq-item">` + `FAQPage` JSON-LD across all 7 languages on `/job` (matching `/stocks` & `/finance`) plus an interactive JD-to-Resume Gap & Salary Negotiation prompt builder.
2. **Flagship Proof Content (Community Distribution):**
   - Publish a deep-dive **AI Model Showdown** blog post: *ChatGPT vs. Claude vs. Perplexity vs. DeepSeek on a Real 2027 Earnings Report* — showing side-by-side strengths (citation accuracy, DCF math, bear-case rigor) and linking directly into `/stocks` workflows for Reddit (`r/investing`, `r/ValueInvesting`, `r/SecurityAnalysis`), Hacker News, and X/LinkedIn sharing.

---

## Round 5 (Step 5: Deep Cultural Localization & Custom Domain Evaluation)

### Objective
Convert high-CTR non-English markets (`it`, `es`, `pt`, `de`) from translated US-centric terms into locally native investing & personal finance workflows, and prepare brand authority infrastructure.

### Scope
1. **Market-Specific Prompt Localization (`data/prompts/` + `js/lib-locales.js`):**
   - **Germany (`de`):** ETF-Sparplan, DAX/MDAX, Depot-Rebalancing, Freistellungsauftrag / Vorabpauschale, Riester/Rürup vs. MSCI World.
   - **Brazil / Portugal (`pt`):** B3 stocks, FIIs (Fundos Imobiliários), Tesouro Direto, CDI/Selic benchmarks, Dividend Yield / JCP.
   - **Italy (`it`):** PAC su ETF (Piano di Accumulo), BTP / Titoli di Stato, Fondo Pensione vs. TFR, tassazione 26% vs. 12,5%.
   - **Spain (`es`):** Fondos indexados (traspasos sin peaje fiscal), IBEX 35, Letras del Tesoro, planificación fiscal IRPF.
   - **Job Search & Career (`/job`) Localized Workflows Across All 6 Non-English Markets:** Adapt to native hiring norms — `Lebenslauf` / `Anschreiben` / `Gehaltsverhandlung` (`de`), `CV` / `colloquio` (`it`), `currículo` / `entrevista técnica` (`pt`), `CV` / `carta de presentación` (`es`), `CV` / `lettre de motivation` / `entretien` (`fr`), and `özgeçmiş` / `mülakat hazırlığı` (`tr`).
2. **Custom Domain & 301 Migration Checklist (Evaluate before executing):**
   - Register/configure dedicated domain (e.g., `promptrouter.app` or `.io`) in Cloudflare Pages.
   - Verify canonical tags, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `_worker.js` `BASE_URL`, and `og:url` updates.
   - Configure edge **301 wildcard redirects** from `https://prompt-router.pages.dev/*` → `https://<custom-domain>/*` preserving path and clean URLs.
   - Submit **Change of Address** in Google Search Console and re-submit updated sitemap.
3. **KPI Tracking Checkpoints (GSC & Analytics):**
   - **Day 30 Check:** Compare `/de/stocks` and `/de/finance` CTR vs. baseline `0%` (46 imp @ pos 7.13); verify `FAQPage` rich result impressions in GSC Enhancements.
   - **Day 60 Check:** Track non-homepage clicks on `/stocks` and `/finance` across all 7 languages (target: 2× baseline from 12 clicks/28d to 24+ clicks/28d) and monitor Round 2 context-bar adoption.
   - **Day 90 Check:** Evaluate top-performing country verticals (`it`, `es`, `pt`, `de`, `en`), review Round 4 showdown referral traffic, and finalize custom-domain migration go/no-go decision.

---

## Round 6 (Step 6: Multi-AI Verification & Triangulation Workbench + Monetization Roadmap)

### Strategic Context & Inspiration
- **Source Insight — IBM Technology, *"7 AI Skills You Actually Need"* (`https://www.youtube.com/watch?v=q90cWKfItQU`):** Highlights why raw prompting alone is no longer enough—real-world value comes from **Skill #2 (Sharp Questioning)**, **Skill #3 (Collaborative Iteration / Counterarguments)**, **Skill #4 (Rigorous Verification of load-bearing claims: numbers, dates, names, citations)** because LLMs can be *"confidently wrong"*, and **Skill #5 (Multi-Source Synthesis / Triangulation)**.
- **Big-Picture Positioning Shift:** Evolve Prompt Router from a *multi-tab prompt launcher* (convenience-only, low moat) into a **Multi-AI Verification & Triangulation Workbench** (*decision-confidence & anti-hallucination workflow*), anchored in high-stakes verticals (`/stocks`, `/finance`, `/legal`, `/dev`) where wrong numbers carry real financial risk.

### Part A — Product Roadmap (Zero-Backend First → Retention Loop → Pro SaaS)
1. **Composer Modes (`Write` | `Verify Answer` | `Synthesize`) — Zero Backend:**
   - **`Verify Answer` Mode:** User pastes an existing AI answer and picks a verification lens chip:
     1. *Load-Bearing Claim Audit:* Extract every number, date, ticker metric, and citation that must be true and flag unverified assumptions.
     2. *Red-Team / Counterarguments:* Force rival models to argue the bear case, missing variables, and logical blind spots.
     3. *Primary Source & Recency Check:* Web-grounded verification prompt optimized for Perplexity and Gemini.
     4. *Math & Formula Re-Check:* Re-derive DCF, CAGR, debt APR, or budget math from scratch without trusting prior steps.
     5. *Hiring-Manager / ATS Grader (`/job` Lens):* Paste AI-drafted resume bullets or STAR interview answers into a second model to audit exaggeration risk, missing job-description keywords, and vague metrics.
     - Smart rival-model nudges (e.g., *"Drafted in ChatGPT? Cross-check with Perplexity + Claude"*).
   - **`Synthesize (2–3 Models)` Mode:** Paste 2–3 model outputs into collapsible inputs → auto-generates a **Consensus & Contradiction Judge Prompt** highlighting points of agreement, exact numerical/factual discrepancies, claims needing primary-source checks, and a unified brief.
   - **Standing Architecture Rule:** Fully localized across all 7 languages (`en`, `es`, `tr`, `fr`, `de`, `it`, `pt`) and consistent across all app and library pages.
2. **Dedicated `/verify` Landing & Tool Page (SEO Capture):**
   - Target high-intent verification queries (`"verify AI answers"`, `"cross check ChatGPT with Claude"`, `"AI fact-check prompt"`, `"compare AI answers side by side"`) across all 7 languages with localized Edge SSR metadata, `FAQPage` JSON-LD, and funnel links into `/stocks` and `/finance`.
3. **Browser Extension — *"Verify This Answer"* Retention Loop (Chrome / Edge / Firefox):**
   - Lightweight companion extension injecting a non-intrusive **"Verify in Prompt Router"** button beside AI responses inside ChatGPT, Claude, Gemini, and Perplexity, opening Prompt Router directly in `Verify Answer` mode with the answer pre-loaded. Turns occasional search visits into a daily cross-checking habit and funnels power users to Pro.
4. **In-App Side-by-Side Multi-Model Diff & Contradiction Highlighter (Pro / BYOK):**
   - Run one prompt across 2–4 models inside Prompt Router using **BYOK** (OpenRouter / OpenAI / Anthropic / Gemini / Perplexity keys stored locally in browser — near-100% gross margin) or optional managed credits later.
   - Fast judge pass highlights **agreements vs. conflicting numbers/claims** side by side and exports a **Verified Research Memo (Markdown / PDF / Notion)**.

### Part B — Phased Monetization Strategy (Fastest ROI → Recurring SaaS)
1. **Phase 1 — Immediate / Low-Traffic Friendly (Zero Backend):**
   - **Contextual Finance, Research & Career Affiliates (*"Verify Primary Data With"*):** Clearly labeled partner cards on `/stocks`, `/finance`, and `/job` linking to primary-source filing/market-data tools, region-native brokers (Fiscal.ai, Koyfin, TradingView, Seeking Alpha, IBKR; Trade Republic / Scalable Capital in `de`, Fineco / Directa in `it`, XP / BTG in `pt`, MyInvestor in `es`), and high-intent career platforms on `/job` (Teal, Jobscan, Kickresume, mock-interview platforms).
   - **One-Time Digital Pro Playbook Packs ($9–$29 via LemonSqueezy / Gumroad):** Curated kits (e.g., *2027 Value Investor & Warren Buffett Verification Kit*, *Earnings Season Red-Team Pack*, *2027 AI Job-Landing & Interview Kit*) including an **importable `.json` prompt pack** that loads directly into Prompt Router's `Saved` library (`pr_library`) alongside Notion/Obsidian templates.
   - **Demand Validation Waitlist:** Add a lightweight *"Join Pro Side-by-Side Diff Waitlist"* CTA to validate willingness to pay before writing auth/billing backend code.
2. **Phase 2 — Product-Led Freemium SaaS (*"Prompt Router Pro"*: $7–$12/mo or $39–$49 Early-Adopter Lifetime):**
   - **Free Forever:** Multi-tab prompt routing, all prompt libraries, and manual `Write / Verify / Synthesize` prompt builders remain **100% free & no-login** to protect SEO CTR.
   - **Pro Unlocks:** BYOK Side-by-Side Multi-Model Runner + Automated Claim/Contradiction Diff, encrypted cloud sync for watchlists/saved prompts/playbooks, 1-click Export Verified Research Memo (PDF/Markdown), and Browser Extension Pro.
3. **Phase 3 — Scale & Higher ARPU (5k–20k+ Monthly Visits):**
   - **Managed Verification Credits Tier ($15–$19/mo):** Bundled monthly multi-model verification runs for non-technical retail investors who do not want to manage API keys.
   - **Curated Single-Slot Sponsorships:** One tasteful `"Supported by"` card on `/stocks` or `/finance` for fintech/AI research platforms (instead of generic display ad networks).
   - **Team / Advisory Verification Playbooks (B2B):** Shared verification SOPs and exportable audit logs for small research, advisory, and agency teams.
4. **Monetization Guardrails:**
   - Never add intrusive display ad networks (e.g., AdSense) or mandatory login walls to the free router—protect Material Design 3 clarity, Core Web Vitals, privacy-first trust, and *"free, no login"* search CTR.
   - Always label affiliate and sponsored placements transparently (`Partner` / `Affiliate`).
   - Sequence engineering by validation: ship Phase 1 (Affiliates + JSON Import/Export + Pro Pack + Waitlist) before committing to Phase 2 backend/billing infrastructure.

### Validation Milestones
- **Gate 1 (Affiliates & Packs):** Track `/stocks`, `/finance`, and `/job` affiliate click-through rates, JSON pack imports (`pr_library`), and initial Pro Pack sales before expanding SKU count.
- **Gate 2 (SaaS Readiness):** Trigger Phase 2 BYOK Side-by-Side Diff & Sync build once the waitlist conversion rate on `Verify` / `Synthesize` sessions validates recurring demand.

---

### Documentation Policy (Canonical Root Markdowns)
Only two markdown documents live at the repository root:
1. [`README.md`](README.md) — Engineering overview, architecture, local scripts, and test commands.
2. [`NEXT_STEPS.md`](NEXT_STEPS.md) — Consolidated growth, SEO, UX/UI, job-finding & investing verticals, verification, and monetization roadmap.
Obsolete drafts (`qa-report.md`, `blog-post.md`, `devto-article.md`) were removed from root on `feat/material-design` (preserved in git history) to keep deployments clean.
