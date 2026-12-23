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
- **Visual QA (`@visual-qa`):** <!-- PASS / N/A (non-UI) — 1440x900 & 390x844, paper & dark -->
- **Code Review (`@code-reviewer`):** <!-- APPROVE_FOR_HUMAN_REVIEW -->

## Guardrails Checklist
- [ ] Stays strictly inside assigned file lane (no unrelated edits or `.paperclip/` artifacts)
- [ ] No new dependencies or edits to `.github/workflows/ci-cd.yml` / `vercel.json` / `.env*` without explicit approval
- [ ] Grounded `src/data/portfolio.ts` / `src/lib/ai-engine.ts` consistency preserved (if touched)
- [ ] No PII passed to `trackEvent()`, PostHog, or Clarity
- [ ] Keep issue open / in review until this PR is merged to `main`
