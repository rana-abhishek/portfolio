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
- **Node.js:** Pinned to `22.17.0` in `.nvmrc` / `.node-version`, enforced as `"node": "22.x"` in `package.json` with `engine-strict=true` in `.npmrc`. Confirm Node `22.x` before running install/build/check commands.

### Editorial Design System & Themes
- **Fonts:** Self-hosted `localFont` files in `src/app/fonts/` exposed as `--font-playfair` (400 normal & italic), `--font-dm-sans` (400, 500, 600), and `--font-dm-mono` (400). Do not swap in runtime Google Fonts fetches.
- **Theme Tokens (`src/app/globals.css`):** Support both `[data-theme="paper"]` (default light) and `[data-theme="dark"]` using existing `--rv-*` custom properties:
  - Surfaces & text: `--rv-paper`, `--rv-surface`, `--rv-surface-alt`, `--rv-ink`, `--rv-muted`, `--rv-rule`, `--rv-wash`, `--rv-code-bg`, `--rv-code-ink`, `--rv-utility-height`
  - Accents: `--rv-accent`, `--rv-accent-soft`, `--rv-emerald`, `--rv-emerald-soft`, `--rv-amber`, `--rv-amber-soft`
- **Shared Utility Classes:** `.rv-serif`, `.rv-kicker`, `.rv-callout`, `.streaming-cursor`, `.rv-no-print`
- **UX Hygiene:** Preserve keyboard shortcuts (`Cmd+K`/`Ctrl+K`, `Escape`), `RAIL_NAV` section IDs in `src/components/PortfolioShell.tsx` (plus matching `#copilot` / `#ai-lab` DOM IDs in `AiCopilot.tsx` and `AiUxLab.tsx`), reduced-motion safety (`NeuralCanvas`), mobile clearance (`390px` viewport, bottom `--rv-utility-height`), and `@media print` CV styles.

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
- **Zero-Key Resilience:** Keep `/api/chat` falling back cleanly to local grounded RAG when `GEMINI_API_KEY` / `OPENAI_API_KEY` are unset, and keep `/api/contact` falling back to `mailto:` when `RESEND_API_KEY` / `CONTACT_WEBHOOK_URL` are unset.
- **Analytics Privacy:** Use `trackEvent()` from `src/lib/analytics.ts` for new interactive controls. Never pass PII (names, emails, raw message text) to PostHog or Clarity.
- **SEO & Security:** Preserve `getSiteUrl()` for canonical URLs/OG/sitemap, keep `src/app/robots.ts` disallowing indexing when `VERCEL_ENV` is non-production, and preserve JSON-LD escaping (`.replace(/</g, "\\u003c")`) in `src/app/page.tsx`.
- **Protected Config & Secrets:** Never commit `.env*` (except `.env.example`) or hardcoded secrets. Do not disable `vercel.json`'s `"git": { "deploymentEnabled": false }` (deployments are CI-gated). Do not add new runtime dependencies or edit `.github/workflows/ci-cd.yml` unless explicitly approved in the plan.
- **Formatting (`.editorconfig`):** UTF-8, LF line endings, 2-space indent, trailing newline, trim trailing whitespace (except `*.md`).

### Mandatory Verification Gate
Run all four CI checks (matching `.github/workflows/ci-cd.yml`) before handing off code changes:
```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```
Never bypass, suppress, or weaken TypeScript or ESLint rules just to make checks pass.

### Git Workflow, Paperclip & Specialist Review
- **Branching:** GitHub Flow — always branch off `main` and open a single PR targeting `main` (CI + Vercel Preview deploy run automatically on same-repo PRs; merging to `main` deploys to Production). Never commit or push directly to `main`.
- **Workspace Isolation:** If already running inside a Paperclip isolated workspace or git worktree, do NOT invoke `using-git-worktrees` to create a nested worktree.
- **Superpowers & Specialist Agent Routing (`.agents/agents/`):**
  - **Planning (`brainstorming`, `writing-plans`):** Route to `@planner` (or the Paperclip `CEO` agent) for scope, file lanes, and acceptance criteria. Wait for explicit human approval before editing files.
  - **Building (`subagent-driven-development`, `dispatching-parallel-agents`):** Route UI, code, API, data, and SEO implementation to `@ui-builder`, applying `web-design-guidelines` on all UI work, and running the 4 CI checks on Node `22.x`.
  - **Verification (`verification-before-completion`):** Run project typegen/typecheck/lint/build commands, then route UI/route changes to `@visual-qa` against the local dev server (`1440x900` and `390x844`, `paper` and `dark` themes, console/network health) without editing repo files.
  - **Review (`requesting-code-review`):** Always run read-only `@code-reviewer` on `git diff` for security, accessibility, SEO, grounded data, privacy, and `AGENTS.md` compliance.
- **Approval Gate:** Builders must never self-approve. Route UI/route changes through `@visual-qa`, and route all diffs through `@code-reviewer`, before requesting human approval.
