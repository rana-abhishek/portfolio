# Abhishek Rana — Interactive AI Frontend Portfolio

An editorial, interactive portfolio and technical review built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, and **Tailwind CSS 4**, featuring a live Server-Sent Events (SSE) AI Copilot, an interactive 60fps AI Frontend UX Lab, CI-gated GitHub Flow deploys to Vercel, and production behavior analytics.

---

## Key Features

- **Editorial Portfolio Shell (`src/components/PortfolioShell.tsx`)**
  - Audience lenses (**Hiring Manager / Recruiter**, **Staff / Frontend Peer**, **Founder / Product Lead**) that dynamically adapt headlines, summaries, and hero metrics.
  - Paper (light) & Dark theme toggle, `⌘K` / `Ctrl+K` AI Command Palette, sticky reading-rail navigation, interactive `NeuralCanvas` background, and print-ready CV styles.
- **Live SSE AI Portfolio Copilot (`src/components/AiCopilot.tsx`, `src/app/api/chat/route.ts`)**
  - Streams tool-execution traces (`tool_start`, `tool_result`), progressive answer tokens (`token`), grounded RAG citations (`citations`), and Generative UI React cards (`ui_card` for projects, timelines, skill matrices, architecture diagrams, and JD role-fit scores).
  - Supports **Google Gemini** (`GEMINI_API_KEY`, default `gemini-2.5-flash`), **OpenAI** (`OPENAI_API_KEY`, default `gpt-4o-mini`), and automatic **local grounded RAG** fallback (`src/lib/ai-engine.ts`).
  - Includes both **Q&A + Architecture** and **JD Role-Fit Analyzer** modes.
- **AI Frontend UX Lab (`src/components/AiUxLab.tsx`)**
  - Interactive **60fps Streaming Benchmark** comparing naive per-token state updates against `requestAnimationFrame`-batched commits.
  - Tool-Call → Generative UI payload inspector and Grounded RAG citation tracer.
- **Contact Form & Direct Delivery (`src/app/api/contact/route.ts`)**
  - Topic-aware inquiry drafts (`project`, `coffee`, `hiring`).
  - Sends emails directly via **Resend** (`RESEND_API_KEY`), optionally forwards to `CONTACT_WEBHOOK_URL`, and falls back to a prefilled `mailto:` link when no server delivery key is configured.
- **Environment-Aware SEO & Analytics**
  - Canonical URL resolution across local dev, Vercel branch/preview deploys, and production (`src/lib/site-url.ts`).
  - Dynamic `robots.txt` (`src/app/robots.ts`) that automatically sets `Disallow: /` on non-production deployments so PR previews are never indexed.
  - Dynamic OpenGraph image (`src/app/opengraph-image.tsx`), `sitemap.xml` (`src/app/sitemap.ts`), and `ProfilePage` JSON-LD (`src/app/page.tsx`).
  - Production-only **PostHog** product analytics and **Microsoft Clarity** session replays/heatmaps (`src/components/AnalyticsProvider.tsx`, `src/lib/analytics.ts`).

---

## Project Structure

```text
├── .github/workflows/
│   └── ci-cd.yml                 # CI checks + PR preview & main prod Vercel deploy
├── public/                       # Static SVG assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts     # SSE streaming AI Copilot endpoint (Gemini / OpenAI / local RAG)
│   │   │   └── contact/route.ts  # Contact form handler (Resend / webhook / mailto fallback)
│   │   ├── fonts/                # Self-hosted Playfair Display, DM Sans & DM Mono woff2 fonts
│   │   ├── globals.css           # Theme tokens ([data-theme="paper"|"dark"]) & print styles
│   │   ├── layout.tsx            # Root layout, metadata, local fonts & AnalyticsProvider
│   │   ├── opengraph-image.tsx   # Dynamic 1200x630 OG PNG generator
│   │   ├── page.tsx              # Home page + ProfilePage JSON-LD structured data
│   │   ├── robots.ts             # Allows prod indexing; disallows non-prod deployments
│   │   └── sitemap.ts            # Dynamic XML sitemap
│   ├── components/
│   │   ├── AiCopilot.tsx         # Streaming chat UI, tool traces, citations & JD analyzer
│   │   ├── AiUxLab.tsx           # Interactive 60fps streaming benchmark & RAG/GenUI labs
│   │   ├── AnalyticsProvider.tsx # Initializes PostHog & loads Microsoft Clarity
│   │   ├── GenerativeCards.tsx   # Renders project, timeline, skills, role_fit & architecture cards
│   │   ├── MarkdownText.tsx      # Inline markdown & citation badge renderer
│   │   ├── NeuralCanvas.tsx      # Reduced-motion-aware interactive hero canvas
│   │   └── PortfolioShell.tsx    # Main layout, lenses, sections, command palette & contact form
│   ├── data/
│   │   └── portfolio.ts          # Grounded portfolio copy, case studies, metrics & RAG chunks
│   └── lib/
│       ├── ai-engine.ts          # Deterministic grounded RAG, JD scoring & Generative UI builder
│       ├── analytics.ts          # PostHog initialization & typed trackEvent() helper
│       └── site-url.ts           # Resolves canonical URL across local, preview & production
├── .editorconfig                 # UTF-8, LF line endings & 2-space formatting
├── .env.example                  # Environment variable template
├── .node-version                 # Node 22.17.0 (fnm / mise / asdf)
├── .npmrc                        # engine-strict=true to enforce package.json engines
├── .nvmrc                        # Node 22.17.0 (nvm / GitHub Actions)
├── next.config.ts                # Next.js 16 config (cacheComponents, partialPrefetching)
├── package.json                  # Dependencies, scripts & engines.node ("22.x")
└── vercel.json                   # Disables Vercel auto-Git builds so deploys gate on CI
```

---

## Requirements & Local Setup

### Prerequisites
- **Node.js `22.x`** (`22.17.0` is pinned in `.nvmrc` and `.node-version`, and enforced via `engines.node` in `package.json` + `engine-strict=true` in `.npmrc`).
  - Next.js 16 requires Node `>=20.9.0`; older versions (such as Node 16) will fail with an engine error.

### Quick Start
1. **Select the pinned Node version and install dependencies:**
   ```bash
   nvm use
   npm ci
   ```
2. **Configure local environment variables (optional):**
   ```bash
   cp .env.example .env.local
   ```
   Fill in any keys you want to test locally (`.env*` except `.env.example` is gitignored). Without any keys, the app still runs cleanly using the local RAG Copilot and `mailto:` contact fallback.
3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Available Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js Turbopack dev server on port 3000 |
| `npm run build` | Create production build (`.next`) |
| `npm run start` | Serve production build locally |
| `npm run lint` | Run ESLint (`eslint-config-next` core-web-vitals + TypeScript) |
| `npx next typegen` | Generate `.next/types` route types (`LayoutProps`, etc.) |
| `npx tsc --noEmit` | Run strict TypeScript type-checking |

---

## Environment Variables

See [`.env.example`](.env.example) for the complete template:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server | Enables Google Gemini answers in `/api/chat` (falls back to OpenAI or local RAG if unset). |
| `GEMINI_MODEL` | Server | Optional Gemini model override (defaults to `gemini-2.5-flash`). |
| `OPENAI_API_KEY` | Server | Optional fallback LLM provider in `/api/chat` when `GEMINI_API_KEY` is unset. |
| `OPENAI_MODEL` | Server | Optional OpenAI model override (defaults to `gpt-4o-mini`). |
| `RESEND_API_KEY` | Server | Enables direct email delivery from `/api/contact` via Resend. |
| `CONTACT_TO_EMAIL` | Server | Recipient inbox override (defaults to `PORTFOLIO_DATA.identity.email`). |
| `CONTACT_FROM_EMAIL` | Server | Sender address (defaults to `Portfolio Contact <onboarding@resend.dev>`). |
| `CONTACT_WEBHOOK_URL` | Server | Optional webhook endpoint (Slack / Discord / Zapier / Formspree) for contact notes. |
| `NEXT_PUBLIC_SITE_URL` | Build / Public | Optional override for `getSiteUrl()`; otherwise auto-resolved from Vercel system vars. |
| `NEXT_PUBLIC_POSTHOG_KEY` | Client / Public | PostHog project key for funnel and interaction events. |
| `NEXT_PUBLIC_POSTHOG_HOST` | Client / Public | Optional PostHog ingest host (defaults to `https://us.i.posthog.com`). |
| `NEXT_PUBLIC_CLARITY_ID` | Client / Public | Microsoft Clarity project ID for heatmaps and session recordings. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Client / Public | Set `"true"` to test analytics outside Production (defaults to Production-only). |

---

## Git Workflow & CI/CD Pipeline

This repository uses **GitHub Flow** (single long-lived branch: `main`) paired with GitHub Actions and Vercel:

### Branching Model
- **Short-lived feature/fix branches → Preview environment** (Vercel Preview, `noindex` enforced by `robots.ts`).
- **`main` → Production environment** (Vercel Production, indexed by search engines & analytics enabled).
- **Day-to-day flow:**
  1. Create a feature branch from `main`:
     ```bash
     git checkout main
     git pull origin main
     git checkout -b feat/your-change
     ```
  2. Commit changes and open a single Pull Request into `main`.
  3. Wait for CI checks and verify the live **Preview** deployment attached to the PR's `preview` deployment card / Actions run summary (for same-repo PRs).
  4. Merge the PR into `main` to deploy automatically to **Production**.

### How `.github/workflows/ci-cd.yml` Works
`vercel.json` sets `"git": { "deploymentEnabled": false }` so Vercel waits for CI before deploying:

1. **`ci` job (`Typecheck, Lint & Build`)** — runs on every `push` and `pull_request` targeting `main` using Node `22.17.0` (`.nvmrc`):
   - `npm ci`
   - `npx next typegen`
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
2. **`deploy` job** — runs only after `ci` passes:
   - On **same-repo `pull_request` → `main`**: targets GitHub Environment **`preview`** and runs `vercel deploy --yes` (Vercel Preview; fork PRs are skipped so secrets are never exposed).
   - On **`push` to `main`**: targets GitHub Environment **`production`** and runs `vercel deploy --yes --prod` (Vercel Production).
   - Uses `vercel deploy --yes` (remote Vercel build) so Vercel's system variables (`VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_BRANCH_URL`, `VERCEL_ENV`) and sensitive runtime secrets (`GEMINI_API_KEY`, `RESEND_API_KEY`) load cleanly.

### Required Secrets (GitHub & Vercel)
- **GitHub → Settings → Secrets and variables → Actions:**
  - `VERCEL_TOKEN`
  - `VERCEL_ORG_ID`
  - `VERCEL_PROJECT_ID`
- **Vercel → Project → Settings → Environment Variables:**
  - Add runtime keys (`GEMINI_API_KEY`, `RESEND_API_KEY`, and optionally `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_CLARITY_ID`) scoped to **Production** and/or **Preview**.
  - *(Note: Vercel does not automatically read secrets stored only in GitHub Environments.)*

---

## Contributing

1. **Keep portfolio content grounded:** Update projects, metrics, timeline entries, and RAG `knowledgeChunks` in [`src/data/portfolio.ts`](src/data/portfolio.ts). When adding new projects or metrics, ensure the corresponding `knowledgeChunks` and `ai-engine.ts` cards stay consistent.
2. **Track meaningful user interactions:** Use `trackEvent()` from [`src/lib/analytics.ts`](src/lib/analytics.ts) for new interactive controls; keep PII out of analytics payloads.
3. **Respect Node & formatting rules:** Use Node `22.x` (`.nvmrc`) and follow `.editorconfig` (LF line endings, 2-space indent).
4. **Run the full verification suite before opening a PR:**
   ```bash
   npx next typegen
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
5. **Target `main` for PRs**, verify the Vercel Preview deployment URL attached to the PR's `preview` deployment / GitHub Actions run summary, then merge to deploy directly to Production.
