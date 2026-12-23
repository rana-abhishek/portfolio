## Summary
<!-- What changed and why? Link the Paperclip issue (e.g., POR-XX) if applicable. -->

- **Issue:** `POR-`
- **File lane:** <!-- e.g., UI & Styling / SEO & Metadata / Content & RAG / API / DX -->

## Verification (Node `22.x`)
<!-- Or run `npm run verify` for the first four checks. -->
- [ ] `npx next typegen`
- [ ] `npx tsc --noEmit`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] `npm test` (if a `test` script exists)

## Review Gates
- **Vercel Preview URL:** <!-- Paste preview URL from CI deploy job, or N/A -->
- **Visual QA (`@visual-qa`):** <!-- PASS (Preview URL or localhost fallback when deploy skipped) / N/A (pure non-UI/test/doc/dev-config) — 1440x900 & 390x844, paper & dark -->
- **Code Review (`@code-reviewer`):** <!-- APPROVE_FOR_MERGE / CHANGES_REQUESTED -->

## Guardrails Checklist
- [ ] Stays strictly inside assigned file lane (no unrelated edits or `.paperclip/` artifacts)
- [ ] No unapproved edits to `.github/workflows/ci-cd.yml`, `vercel.json`, or `.env*`; any dependency additions/upgrades are justified with Node `22.x` compatibility noted
- [ ] Grounded `src/data/portfolio.ts` / `src/lib/ai-engine.ts` consistency preserved (if touched)
- [ ] No PII passed to `trackEvent()`, PostHog, or Clarity
- [ ] Keep issue open / in review until this PR is merged to `main`
