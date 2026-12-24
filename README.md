<div align="center">

# Abhishek Rana — Interactive AI Frontend Portfolio

An editorial, interactive AI frontend portfolio and technical review built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, and **Tailwind CSS 4** — featuring a live SSE AI Copilot, a 60fps AI UX Lab, CI-gated Vercel deploys, and zero-PII production analytics.

**[Live Site](https://abhishekrana.dev)** · **[Repository](https://github.com/rana-abhishek/portfolio)** · **[GitHub Actions](https://github.com/rana-abhishek/portfolio/actions/workflows/ci-cd.yml)** · **[Issues](https://github.com/rana-abhishek/portfolio/issues)** · **[Pull Requests](https://github.com/rana-abhishek/portfolio/pulls)**

[![CI/CD](https://github.com/rana-abhishek/portfolio/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/rana-abhishek/portfolio/actions/workflows/ci-cd.yml)
![Node.js 22.x](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)
![Next.js 16.5](https://img.shields.io/badge/Next.js-16.5-000000?logo=next.js&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

</div>

---

## Hosting & Project Links

| What | Hosted on | Link |
| --- | --- | --- |
| Portfolio site | Vercel (production) | [portfolio-wine-three-qtu3157pw5.vercel.app](https://portfolio-wine-three-qtu3157pw5.vercel.app) |
| Previews | Vercel, one URL per pull request | Linked from each [pull request](https://github.com/rana-abhishek/portfolio/pulls) |
| Source code and CI | GitHub and GitHub Actions | [Repository](https://github.com/rana-abhishek/portfolio) · [Actions](https://github.com/rana-abhishek/portfolio/actions) · [CI/CD workflow](.github/workflows/ci-cd.yml) |
| Paperclip (manages the AI agents that work on this project) | AWS EC2, Mumbai (ap-south-1) | [abhishek-paperclip.duckdns.org](https://abhishek-paperclip.duckdns.org) — sign-in required, normally online 9 AM to 9 PM IST |
| Design | Figma | [Portfolio - Current Site and Flows](https://www.figma.com/design/Hj3z7f2DshktZMn2mnMzvR/Portfolio---Current-Site-and-Flows?node-id=0-1) — may ask for sign-in |
| Local development | Your machine | [http://localhost:3000](http://localhost:3000) |

## Table of Contents

- [Hosting & Project Links](#hosting--project-links)
- [Tech Stack](#tech-stack)
- [Features & Architecture](#features--architecture)
  - [Key Features](#key-features)
  - [Project Structure](#project-structure)
  - [Architecture Diagrams](#architecture-diagrams)
- [CI/CD Pipeline & Deployment](#cicd-pipeline--deployment)
  - [GitHub Actions Secrets vs Vercel Runtime Variables](#github-actions-secrets-vs-vercel-runtime-variables)
- [Requirements, Local Setup & Verification Scripts](#requirements-local-setup--verification-scripts)
  - [Scripts & CI Checks](#scripts--ci-checks)
- [Environment Variables](#environment-variables)
- [Accessibility, SEO, Security & Privacy](#accessibility-seo-security--privacy)
- [AI-Assisted Multi-Agent Workflow](#ai-assisted-multi-agent-workflow)
- [Contributing, Troubleshooting & Contact](#contributing-troubleshooting--contact)
  - [Contributor Checklist](#contributor-checklist)
  - [Troubleshooting](#troubleshooting)
  - [Author & Contact](#author--contact)

---

## Tech Stack

| Layer | Package / Tool | Version | Role & Configuration |
| --- | --- | --- | --- |
| **Framework** | `next` | `16.5.0` | App Router + Turbopack; `cacheComponents: true`, `partialPrefetching: true`, `experimental.turbopackPluginRuntimeStrategy: "workerThreads"`, and a custom `*.css` rule in [`next.config.ts`](next.config.ts) |
| **UI Runtime** | `react` / `react-dom` | `19.3.1` | Interactive React 19 UI, streaming client state, and Generative UI cards |
| **Language** | `typescript` | `^5` | Strict type checking (`strict: true`, path alias `@/*` → `./src/*` in [`tsconfig.json`](tsconfig.json)) |
| **Styling** | `tailwindcss` + `@tailwindcss/turbopack` | `^4.3.5` | Utility styling via Turbopack CSS loader plus `--rv-*` design tokens in [`src/app/globals.css`](src/app/globals.css) |
| **Linting** | `eslint` + `eslint-config-next` | `^10` / `16.5.0` | Flat config ([`eslint.config.mjs`](eslint.config.mjs)) with `core-web-vitals` and `typescript` rules |
| **Analytics** | `posthog-js` | `^1.457.7` | Production-gated product analytics, pageviews, and global exception tracking |
| **Heatmaps** | `@microsoft/clarity` | `^1.0.2` | Production-gated heatmaps, session recordings, and event upgrades |
| **Runtime** | Node.js | `22.x` | Pinned to `22.17.0` in [`.nvmrc`](.nvmrc) / [`.node-version`](.node-version); enforced via `engine-strict=true` in [`.npmrc`](.npmrc) |
| **Delivery** | GitHub Actions + Vercel | CI-gated | Remote Vercel builds triggered from [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) with [`vercel.json`](vercel.json) git auto-deploy disabled |

---

## Features & Architecture

### Key Features

- **Editorial Portfolio Shell ([`src/components/PortfolioShell.tsx`](src/components/PortfolioShell.tsx)):** Five home sections (hero, projects, experience, copilot, contact). Includes Paper (light) & Dark theme toggle, `Cmd+K` / `Ctrl+K` Command Palette, sticky reading-rail navigation, interactive `NeuralCanvas` background, and print-ready CV styles.
- **Live SSE AI Copilot & JD Analyzer ([`src/components/AiCopilot.tsx`](src/components/AiCopilot.tsx), [`src/app/api/chat/route.ts`](src/app/api/chat/route.ts)):** Streams tool execution traces, progressive answer tokens, grounded RAG citations, and Generative UI cards (`project`, `timeline`, `skills`, `role_fit`, `architecture`). Supports **Q&A + Architecture** and **JD Role-Fit Analyzer** modes with automatic fallback to local grounded RAG when no LLM API key is configured.
- **60fps AI UX Lab ([`src/components/AiUxLab.tsx`](src/components/AiUxLab.tsx)):** Interactive streaming benchmark comparing naive per-token updates against `requestAnimationFrame`-batched commits, plus a Tool-Call → Generative UI payload inspector and RAG citation tracer.
- **Contact Form & Direct Delivery ([`src/app/api/contact/route.ts`](src/app/api/contact/route.ts)):** Topic-aware inquiry drafts (`project`, `coffee`, `hiring`). Delivers via **Resend** (`RESEND_API_KEY`) and/or `CONTACT_WEBHOOK_URL` as non-fatal integrations, returning `{ ok: true, delivered, topic, mailtoUrl, confirmation }` with a prefilled `mailto:` fallback.
- **Environment-Aware SEO & Analytics:** Canonical URL resolution ([`src/lib/site-url.ts`](src/lib/site-url.ts)), dynamic [`robots.ts`](src/app/robots.ts), [`sitemap.ts`](src/app/sitemap.ts), [`opengraph-image.tsx`](src/app/opengraph-image.tsx), escaped `ProfilePage` JSON-LD ([`src/app/page.tsx`](src/app/page.tsx)), and zero-PII production-gated PostHog & Microsoft Clarity ([`src/lib/analytics.ts`](src/lib/analytics.ts), [`src/components/AnalyticsProvider.tsx`](src/components/AnalyticsProvider.tsx)).

### Project Structure

```text
├── .agents/agents/
│   ├── code-reviewer/agent.md      # Read-only diff, security, SEO & AGENTS.md auditor
│   ├── planner/agent.md            # Read-only architecture & implementation planner
│   ├── ui-builder/agent.md         # Scoped Next.js / React / Tailwind implementer
│   └── visual-qa/agent.md          # Desktop & 390px mobile browser QA specialist
├── .github/workflows/
│   └── ci-cd.yml                   # CI checks + PR preview & main production deploy
├── public/                         # Static SVG assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts       # SSE AI Copilot endpoint (Gemini → OpenAI → local RAG)
│   │   │   └── contact/route.ts    # Contact handler (Resend / webhook / mailto fallback)
│   │   ├── fonts/                  # Self-hosted Playfair Display, DM Sans & DM Mono woff2
│   │   ├── favicon.ico             # Site icon
│   │   ├── global-error.tsx        # Client error boundary reporting via captureException()
│   │   ├── globals.css             # Theme tokens ([data-theme="paper"|"dark"]) & print styles
│   │   ├── layout.tsx              # Root layout, local fonts, metadata & AnalyticsProvider
│   │   ├── opengraph-image.tsx     # Dynamic 1200x630 OpenGraph image generator
│   │   ├── page.tsx                # Home page + escaped ProfilePage JSON-LD
│   │   ├── robots.ts               # Disallows indexing on non-production deployments
│   │   └── sitemap.ts              # Dynamic XML sitemap
│   ├── components/
│   │   ├── AiCopilot.tsx           # Streaming chat UI, tool traces, citations & JD analyzer
│   │   ├── AiUxLab.tsx             # 60fps streaming benchmark & RAG / GenUI labs
│   │   ├── AnalyticsProvider.tsx   # Initializes PostHog & Microsoft Clarity in production
│   │   ├── GenerativeCards.tsx     # Project, timeline, skills, role_fit & architecture cards
│   │   ├── MarkdownText.tsx        # Inline markdown & citation badge renderer
│   │   ├── NeuralCanvas.tsx        # Reduced-motion-aware hero canvas
│   │   └── PortfolioShell.tsx      # Editorial shell, command palette & contact UI
│   ├── data/
│   │   └── portfolio.ts            # Grounded portfolio copy, case studies, metrics & RAG chunks
│   └── lib/
│       ├── ai-engine.ts            # Local grounded RAG engine, tools & card builder
│       ├── analytics.ts            # Production-gated PostHog & Clarity helpers
│       └── site-url.ts             # Canonical URL resolution across environments
├── .editorconfig                   # UTF-8, LF, 2-space indent rules
├── .env.example                    # Complete template of 13 environment variables
├── .gitignore                      # Git ignore rules
├── .node-version                   # Pinned Node 22.17.0
├── .npmrc                          # Enforces engine-strict=true
├── .nvmrc                          # Pinned Node 22.17.0 for nvm & GitHub Actions
├── AGENTS.md                       # Project constitution & multi-agent guardrails
├── eslint.config.mjs               # ESLint 10 flat configuration
├── next.config.ts                  # Next.js 16 + Turbopack configuration
├── package.json                    # Dependencies, scripts & Node engine constraint
├── tsconfig.json                   # TypeScript strict configuration & path aliases
└── vercel.json                     # Disables direct Vercel Git auto-deploys
```

### Architecture Diagrams

#### CI/CD GitHub Flow Pipeline

```mermaid
flowchart LR
  FB["Feature Branch"] --> PR["Pull Request to main"]
  PR --> CI_PR["CI: Typecheck, Lint & Build (Node 22.17.0)"]
  CI_PR --> GUARD{"Same-repo PR?"}
  GUARD -->|"Yes"| PREVIEW["Deploy preview (noindex via robots.ts)"]
  GUARD -->|"Fork PR"| SKIP["Skip deploy (protect secrets)"]
  PREVIEW --> MERGE["Push / Merge to main"]
  MERGE --> CI_MAIN["CI: Typecheck, Lint & Build (Node 22.17.0)"]
  CI_MAIN --> PROD["Deploy production (vercel --prod)"]
```

#### `/api/chat` SSE Fallback Chain

```mermaid
flowchart LR
  REQ["POST /api/chat"] --> LOCAL["buildLocalAiResponse() (cards, tools, citations)"]
  LOCAL --> GEM{"GEMINI_API_KEY set?"}
  GEM -->|"Yes & OK"| SSE["Stream SSE"]
  GEM -->|"No / Error"| OAI{"OPENAI_API_KEY set?"}
  OAI -->|"Yes & OK"| SSE
  OAI -->|"No / Error"| RAG["Local grounded RAG narrative"]
  RAG --> SSE
  SSE --> ORDER["tool_start -> tool_result -> token -> citations -> ui_card -> done / error"]
```

---

## CI/CD Pipeline & Deployment

[`vercel.json`](vercel.json) sets `"git": { "deploymentEnabled": false }` so Vercel waits for GitHub Actions CI checks to pass before any deployment occurs.

The workflow [`CI/CD — Check & Deploy to Vercel`](.github/workflows/ci-cd.yml) defines:

- **Triggers:** `push` and `pull_request` targeting `main`.
- **Concurrency:** `${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress` enabled **only** for `pull_request` runs (production pushes finish cleanly).
- **`ci` job (`Typecheck, Lint & Build`):** `permissions: { contents: read }`, Node `22.17.0` from `.nvmrc` with `npm` cache:
  1. `npm ci`
  2. `npx next typegen`
  3. `npx tsc --noEmit`
  4. `npm run lint`
  5. `npm run build`
- **`deploy` job (`needs: ci`):** `permissions: { contents: read, deployments: write }`:
  - **Fork PR guard:** Runs only for pushes to `main` or same-repo pull requests (`github.event.pull_request.head.repo.full_name == github.repository`), ensuring repository secrets are never exposed to fork PRs.
  - **Graceful skip:** Emits a GitHub Actions notice and skips deploy if `VERCEL_TOKEN`, `VERCEL_ORG_ID`, or `VERCEL_PROJECT_ID` is unset.
  - **Environments:** Deploys to **`preview`** (`vercel deploy --yes`) on same-repo PRs and **`production`** (`vercel deploy --yes --prod`) on pushes to `main`, writing the live deploy URL to `$GITHUB_STEP_SUMMARY`.

### GitHub Actions Secrets vs Vercel Runtime Variables

| Location | Variables | Purpose |
| --- | --- | --- |
| **GitHub Actions Secrets** (`Settings → Secrets and variables → Actions`) | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Authenticates the remote Vercel CLI deploy step in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml). |
| **Vercel Runtime Environment Variables** (`Project → Settings → Environment Variables`) | `GEMINI_API_KEY`, `OPENAI_API_KEY`, `RESEND_API_KEY`, `CONTACT_WEBHOOK_URL`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_CLARITY_ID`, etc. | Loaded by Vercel during Preview and Production builds/runtime. Vercel does **not** inherit secrets stored only in GitHub Environments. |

---

## Requirements, Local Setup & Verification Scripts

- **Node.js:** `22.17.0` (pinned in [`.nvmrc`](.nvmrc) and [`.node-version`](.node-version); [`.npmrc`](.npmrc) enforces `engine-strict=true` against `"node": "22.x"` in [`package.json`](package.json)).

```bash
git clone https://github.com/rana-abhishek/portfolio.git
cd portfolio
nvm use
npm ci

# Optional: copy environment template (all keys are optional locally)
cp .env.example .env.local

# Start the local dev server at http://localhost:3000
npm run dev
```

> **Zero-key local resilience:** With no API keys set in `.env.local`, the AI Copilot automatically runs on local grounded RAG (`src/lib/ai-engine.ts`), the Contact Form returns a valid prefilled `mailto:` fallback, and analytics stay disabled outside Production.

### Scripts & CI Checks

| Command | Source | Description |
| --- | --- | --- |
| `npm run dev` | `package.json` | Starts the Next.js 16 Turbopack dev server on `http://localhost:3000`. |
| `npm run build` | `package.json` | Runs the production Next.js build. |
| `npm run start` | `package.json` | Serves the production build locally. |
| `npm run lint` | `package.json` | Runs ESLint 10 (`core-web-vitals` + `typescript`). |
| `npx next typegen` | CI check | Generates Next.js route types required by `src/app/layout.tsx` (`LayoutProps<"/">`). |
| `npx tsc --noEmit` | CI check | Runs strict TypeScript checking without emitting artifacts. |

---

## Environment Variables

Matches all 13 variables documented in [`.env.example`](.env.example):

| Variable | Scope | Default / Fallback | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Build / Public | Auto-resolved via `getSiteUrl()` → `https://abhishekrana.dev` | Optional override for canonical URLs, OpenGraph tags, and `sitemap.xml`. |
| `GEMINI_API_KEY` | Server | Unset (falls back to OpenAI or local RAG) | Enables Google Gemini responses in `/api/chat`. |
| `GEMINI_MODEL` | Server | `gemini-2.5-flash` | Optional Gemini model override. |
| `OPENAI_API_KEY` | Server | Unset (falls back to local RAG) | Alternative LLM provider for `/api/chat` when `GEMINI_API_KEY` is unset. |
| `OPENAI_MODEL` | Server | `gpt-4o-mini` | Optional OpenAI model override. |
| `RESEND_API_KEY` | Server | Unset (non-fatal `mailto:` fallback) | Direct email delivery for `/api/contact` via Resend. |
| `CONTACT_TO_EMAIL` | Server | `PORTFOLIO_DATA.identity.email` | Recipient email address override for contact submissions. |
| `CONTACT_FROM_EMAIL` | Server | `"Portfolio Contact <onboarding@resend.dev>"` | Sender address used by Resend. |
| `CONTACT_WEBHOOK_URL` | Server | Unset (non-fatal) | Optional Slack / Discord / Zapier / Formspree webhook URL for contact notes. |
| `NEXT_PUBLIC_POSTHOG_KEY` | Client / Public | Also accepts `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` alias | PostHog project key for analytics and exception capture. |
| `NEXT_PUBLIC_POSTHOG_HOST` | Client / Public | `/ingest` (first-party proxy to PostHog) | Optional PostHog ingest host override. |
| `NEXT_PUBLIC_CLARITY_ID` | Client / Public | Unset unless configured | Microsoft Clarity project ID for heatmaps and session recordings. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Client / Public | Production-only (`NODE_ENV === "production"`, or `NEXT_PUBLIC_VERCEL_ENV === "production"` when set) | Set to `"true"` to enable analytics outside Production (e.g., localhost/preview). |

---

## Accessibility, SEO, Security & Privacy

- **Keyboard & Focus UX:** Theme-aware `focus-visible` outlines across both `paper` and `dark` themes ([`src/app/globals.css`](src/app/globals.css), PR #8) and mobile/rail/dialog polish (PR #4). Global shortcuts include `Cmd+K` / `Ctrl+K` (Command Palette) and `Escape` (dismiss).
- **Motion & Print Support:** `prefers-reduced-motion` safety in [`src/components/NeuralCanvas.tsx`](src/components/NeuralCanvas.tsx) and `@media print` CV rules using `.rv-no-print`.
- **Self-Hosted Fonts:** `localFont` assets in `src/app/fonts/` (`--font-playfair` 400 normal & italic, `--font-dm-sans` 400/500/600, `--font-dm-mono` 400) — zero runtime Google Fonts requests.
- **Canonical URLs & Indexing:** `getSiteUrl()` resolves `NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` (production) → `VERCEL_BRANCH_URL` → `VERCEL_URL` → `VERCEL_PROJECT_PRODUCTION_URL` fallback → `https://abhishekrana.dev`. [`src/app/robots.ts`](src/app/robots.ts) serves `Disallow: /` whenever `VERCEL_ENV` is set and `!== "production"`.
- **Structured Data Security:** `ProfilePage` JSON-LD in [`src/app/page.tsx`](src/app/page.tsx) escapes `<` characters via `.replace(/</g, "\\u003c")`.
- **Zero-PII Production Analytics & Errors:** PostHog runs with `person_profiles: "identified_only"` and Microsoft Clarity upgrades sessions on `contact_submitted` and `copilot_prompt_submitted`. Never send names, emails, or raw message text through `trackEvent()`. Unhandled runtime errors are reported via `captureException()` in [`src/app/global-error.tsx`](src/app/global-error.tsx).

---

## AI-Assisted Multi-Agent Workflow

Repository rules and specialist agent lanes are documented in [`AGENTS.md`](AGENTS.md) and `.agents/agents/`:

- **Branching:** Single-branch GitHub Flow (`main`); all changes land via pull request after CI checks pass.
- **Specialist Agents:**
  - [`planner`](.agents/agents/planner/agent.md) — Read-only architect defining scope, file lanes, and acceptance criteria.
  - [`ui-builder`](.agents/agents/ui-builder/agent.md) — Implements scoped changes inside assigned lanes and runs the 4-check CI gate.
  - [`visual-qa`](.agents/agents/visual-qa/agent.md) — Read-only browser QA across desktop and `390px` mobile in `paper` and `dark` themes.
  - [`code-reviewer`](.agents/agents/code-reviewer/agent.md) — Read-only reviewer auditing diffs for security, accessibility, SEO, privacy, and `AGENTS.md` compliance.
- **Grounded Data Invariant:** Whenever projects, metrics, or timeline entries change in [`src/data/portfolio.ts`](src/data/portfolio.ts), keep `knowledgeChunks` and [`src/lib/ai-engine.ts`](src/lib/ai-engine.ts) synchronized.

---

## Contributing, Troubleshooting & Contact

### Contributor Checklist

1. Branch off `main` (never commit or push directly to `main`).
2. Keep [`src/data/portfolio.ts`](src/data/portfolio.ts) and [`src/lib/ai-engine.ts`](src/lib/ai-engine.ts) synchronized when updating portfolio content.
3. Use `trackEvent()` from [`src/lib/analytics.ts`](src/lib/analytics.ts) for new interactive controls with **zero PII**.
4. Use Node `22.x` and follow [`.editorconfig`](.editorconfig) (UTF-8, LF line endings, 2-space indent, trailing newline).
5. Run all four CI checks before opening a PR:
   ```bash
   npx next typegen && npx tsc --noEmit && npm run lint && npm run build
   ```
6. Open a PR targeting `main`, verify the Vercel Preview deployment, and wait for review before merging.

### Troubleshooting

- **Node engine mismatch (`EBADENGINE` on Node 16/24):** `.npmrc` sets `engine-strict=true` for `"node": "22.x"`. Switch to Node `22.17.0` using `source ~/.nvm/nvm.sh && nvm use`, or prepend it directly:
  ```bash
  export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"
  ```
- **Missing API keys in local development:** `/api/chat` falls back to local grounded RAG and `/api/contact` falls back to a prefilled `mailto:` link automatically.
- **Analytics events not firing locally:** Analytics are production-gated by default. Set `NEXT_PUBLIC_ANALYTICS_ENABLED="true"` in `.env.local` to test events outside Production.

### Author & Contact

- **Name:** Abhishek Rana — Senior AI Frontend Engineer, Senior Software Engineer at BlinkRx (BH), Gurugram / Delhi, India
- **Website:** [https://abhishekrana.dev](https://abhishekrana.dev)
- **GitHub:** [https://github.com/rana-abhishek](https://github.com/rana-abhishek)
- **LinkedIn:** [https://www.linkedin.com/in/09-07-1996-abhishek-rana/](https://www.linkedin.com/in/09-07-1996-abhishek-rana/)
- **Email:** [abhishek971996@gmail.com](mailto:abhishek971996@gmail.com)
