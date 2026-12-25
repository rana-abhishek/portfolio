<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Constitution — `rana-abhishek`

Editorial, interactive AI frontend portfolio for Abhishek Rana (`src/`). Keep rules concise and grounded in the actual codebase.

### Stack & Runtime
- **Framework:** Next.js `16.5.0` (App Router + Turbopack, `cacheComponents: true`, `partialPrefetching: true`, `turbopackPluginRuntimeStrategy: "workerThreads"`)
- **UI & Language:** React `19.3.1`, TypeScript `5` (`strict: true`, path alias `@/*` -> `./src/*`)
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/turbopack` configured in `next.config.ts`)
- **Linting:** ESLint `10` (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`)
- **Analytics:** PostHog (`posthog-js`) + Microsoft Clarity (`@microsoft/clarity`)
- **Node.js:** Pinned to `22.17.0` in `.nvmrc` / `.node-version`, enforced as `"node": "22.x"` in `package.json` with `engine-strict=true` in `.npmrc`. Paperclip's host shell runs Node `24.x`, so switch first with `source ~/.nvm/nvm.sh && nvm use` (or `nvm exec 22.17.0 <cmd>`).

### Working Principles
Adapted from Karpathy's LLM coding guidelines (repo guardrails and Paperclip gates take precedence):
- **Think Before Coding:** State assumptions explicitly, surface multiple interpretations when a request is ambiguous, push back when a simpler approach exists, and stop to ask if anything is unclear.
- **Simplicity First:** Write the minimum code that solves the task. Avoid speculative features, single-use abstractions, extra configurability, or error handling for impossible scenarios.
- **Surgical Changes:** Touch only the lines required for the request. Match existing conventions, remove only dead code/imports *your* diff introduced, and leave unrelated code or starter assets untouched unless asked.
- **Goal-Driven Execution:** Convert vague requests into verifiable criteria before editing (e.g., failing test → fix → pass when `test` exists; exact Node `22.x` CI output; `visual-qa` for UI/route/asset/header/analytics/runtime-dep changes; `code-reviewer` for all diffs).

### Editorial Design System & Themes
- **Fonts:** Self-hosted `localFont` files in `src/app/fonts/` exposed as `--font-playfair` (400 normal & italic), `--font-dm-sans` (one variable file, weights 400 to 600, upright), and `--font-dm-mono` (400). Do not swap in runtime Google Fonts fetches.
- **Theme Tokens (`src/app/globals.css`):** Support both `[data-theme="paper"]` (default light) and `[data-theme="dark"]` using existing `--rv-*` custom properties:
  - Surfaces & text: `--rv-paper`, `--rv-surface`, `--rv-surface-alt`, `--rv-ink`, `--rv-muted`, `--rv-rule`, `--rv-wash`, `--rv-code-bg`, `--rv-code-ink`, `--rv-utility-height`
  - Accents: `--rv-accent`, `--rv-accent-soft`, `--rv-emerald`, `--rv-emerald-soft`, `--rv-amber`, `--rv-amber-soft`
- **Shared Utility Classes:** `.rv-serif`, `.rv-kicker`, `.rv-callout`, `.streaming-cursor`, `.rv-no-print`
- **UX Hygiene:** Preserve keyboard shortcuts (`Cmd+K`/`Ctrl+K`, `Escape`), `RAIL_NAV` section IDs (`overview`, `projects`, `experience`, `copilot`, `contact` — the home page has exactly these 5 sections) in `src/components/PortfolioShell.tsx` (plus the matching `#copilot` DOM ID in `AiCopilot.tsx`; the AI UX lab lives on its own `/lab` route, not on the home page), reduced-motion safety (`NeuralCanvas`), mobile clearance (`390px` viewport, bottom `--rv-utility-height`), and `@media print` CV styles.

### Folder Boundaries & Parallel Lanes
Assign non-overlapping lanes (or isolated git worktrees) when running agents in parallel:
- **Content & RAG Data:** `src/data/portfolio.ts`, `src/lib/ai-engine.ts`
- **UI & Styling:** `src/components/*.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- **API Routes:** `src/app/api/chat/route.ts`, `src/app/api/contact/route.ts`
- **SEO & Metadata:** `src/lib/site-url.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/opengraph-image.tsx`
- **Analytics & Errors:** `src/lib/analytics.ts`, `src/components/AnalyticsProvider.tsx`, `src/app/global-error.tsx`
- **CI/Infra & Public Assets:** `.github/workflows/ci-cd.yml`, `vercel.json`, `next.config.ts`, `public/`

### Core Invariants & Guardrails
- **Grounded Portfolio Data:** When editing projects, metrics, timeline entries, or skills in `src/data/portfolio.ts`, keep `knowledgeChunks` and `src/lib/ai-engine.ts` consistent.
- **Zero-Key Resilience & API Contracts:** Keep `/api/chat` running `buildLocalAiResponse()` first (preserving grounded cards/tools/citations), then upgrading narrative via `GEMINI_API_KEY` → `OPENAI_API_KEY` → local RAG fallback, and keep its SSE event order (`tool_start`, `tool_result`, `token`, `citations`, `ui_card`, `done` / `error`). Keep `/api/contact` treating `RESEND_API_KEY` / `CONTACT_WEBHOOK_URL` as non-fatal and (for valid requests) returning `{ ok: true, delivered, topic, mailtoUrl, confirmation }` with a `mailto:` fallback.
- **Analytics Privacy & Gating:** Use `trackEvent()` from `src/lib/analytics.ts` for new interactive controls and never pass PII (names, emails, raw message text) to PostHog or Clarity. Keep analytics production-gated by default (`NEXT_PUBLIC_VERCEL_ENV === "production"`, or `NODE_ENV === "production"` when unset; overridable via `NEXT_PUBLIC_ANALYTICS_ENABLED="true"`), preserve `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` fallback and `src/app/global-error.tsx` `captureException()`, and keep `Clarity.upgrade()` event names (`contact_submitted`, `copilot_prompt_submitted`). PostHog traffic goes through a first-party proxy (`/ingest/*` rewrites in `next.config.ts`, `api_host` defaults to `/ingest`) to avoid ad blockers. `AnalyticsProvider` fires a generic `section_viewed` event (`{ section: id }`) once per `section[id]` per page view (IntersectionObserver, threshold 0.5); do not hardcode section IDs.
- **SEO, URLs & Security:** Preserve `getSiteUrl()` priority (`NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` in production → `VERCEL_BRANCH_URL` → `VERCEL_URL` → prod URL fallback → `https://abhishekrana.dev`) for canonical URLs/OG/sitemap, keep `src/app/robots.ts` disallowing indexing when `VERCEL_ENV` is non-production, and preserve JSON-LD escaping (`.replace(/</g, "\\u003c")`) in `src/app/page.tsx`.
- **Protected Config & Secrets:** Never commit `.env*` (except `.env.example`) or hardcoded secrets. Do not disable `vercel.json`'s `"git": { "deploymentEnabled": false }` (deployments are CI-gated). Do not edit `.github/workflows/ci-cd.yml` or `vercel.json` without explicit human approval. For dependency additions/upgrades, document justification, lockfile integrity, and Node `22.x` compatibility in the PR description (autonomous reviewer merge applies once all gates pass).
- **Formatting (`.editorconfig`):** UTF-8, LF line endings, 2-space indent, trailing newline, trim trailing whitespace (except `*.md`).

### Mandatory Verification Gate
Run all four CI checks (matching `.github/workflows/ci-cd.yml`) before handing off code changes:
```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```
Never bypass, suppress, or weaken TypeScript or ESLint rules just to make checks pass. Run `npx next typegen` first because `src/app/layout.tsx` uses generated `LayoutProps<"/">`. If a `test` script exists in `package.json`, run `npm test` as well.

### Git Workflow, Paperclip & Specialist Review
- **Branching:** GitHub Flow — always branch off `main` and open a single PR targeting `main` (CI + Vercel Preview deploy run automatically on same-repo PRs; merging to `main` deploys to Production). Never commit or push directly to `main`.
- **Workspace Isolation:** If already running inside a Paperclip isolated workspace or git worktree, do NOT invoke `using-git-worktrees` to create a nested worktree.
- **Superpowers & Specialist Agent Routing (`.agents/agents/`):**
  - **Planning (`brainstorming`, `writing-plans`, `dispatching-parallel-agents`, `subagent-driven-development`):** Route to `@planner` (or the Paperclip `CEO` agent) for scope, file lanes, and acceptance criteria before large/ambiguous work.
  - **Building (`systematic-debugging`, `test-driven-development`, `receiving-code-review`, `verification-before-completion`, `finishing-a-development-branch`, `web-design-guidelines`):** Route UI, code, API, data, and SEO implementation to `@ui-builder`, running the 4 CI checks (plus `npm test` when `package.json` defines `test`) on Node `22.x` and pushing a PR targeting `main`.
  - **Verification (`verification-before-completion`, `web-design-guidelines`, `systematic-debugging`):** Run project typegen/typecheck/lint/build/test commands, then route UI/route/asset/header/analytics/runtime-dep changes to `@visual-qa` (preferring the PR Vercel Preview URL, falling back to `http://localhost:3000` only when CI skips Vercel deploys; `1440x900` and `390x844`, `paper` and `dark` themes, console/network health) without editing repo files.
  - **Review (`requesting-code-review`, `verification-before-completion`, `web-design-guidelines`):** Always run independent `@code-reviewer` (separate context from the builder, no repo edits) on `git diff` for security, accessibility, SEO, grounded data, privacy, and `AGENTS.md` compliance.
- **Reviewer ↔ Builder Loop & Autonomous Merge Gate:** Builders must never self-approve or merge their own PRs. If `@code-reviewer` returns `CHANGES_REQUESTED`, `@ui-builder` fixes findings and pushes updates in a loop (max **3 rounds** before escalating to the human owner) until `@code-reviewer` returns `APPROVE_FOR_MERGE` (0 Blocker / 0 Major findings). Independent `@code-reviewer` is authorized to merge approved PRs (including dependency PRs) using head-SHA-pinned merge (`--match-head-commit <reviewed-sha> --delete-branch`) once **all three gates** pass on the latest commit:
  1. GitHub CI (`Typecheck, Lint & Build`) is green, **plus** verified `npm test` output on Node `22.x` when `package.json` defines `test` (CI also runs `npm test` before the build step).
  2. `@visual-qa` returns `PASS` on the PR Vercel Preview URL (or `http://localhost:3000` fallback only when CI skips Vercel preview deploy) for any UI/route/asset/header/analytics/runtime-dep change; `N/A` only for pure non-UI/test/doc/dev-config diffs.
  3. Independent `@code-reviewer` returns `APPROVE_FOR_MERGE` (never editing, committing, or pushing any repository files itself).
  *(Never commit `.env*`/secrets, bypass CI/lint/type checks, or modify `.github/workflows/ci-cd.yml` or `vercel.json`'s `"git": { "deploymentEnabled": false }` without explicit human approval.)*
