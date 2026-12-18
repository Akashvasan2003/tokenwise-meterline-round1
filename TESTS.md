# Tests

Run all repository tests with:

```powershell
npm test -- --maxWorkers=1
```

The single-worker option is recommended in this constrained Windows environment. A parallel run hit Vitest worker-startup timeouts; that run produced no test results. The serial run must pass before submission. The current source inventory is:

## `src/lib/pricing/engine.test.ts` — 11 tests

1. `calculates standard monthly input and output token arithmetic`
2. `applies warm prompt caching only to the repeated input prefix`
3. `uses provider batch rates only for batch-eligible requests`
4. `does not apply a batch discount to input tokens already receiving a cache discount`
5. `enforces frontier-only model eligibility and returns up to three priced candidates`
6. `accounts for each pipeline savings dollar once`
7. `returns a stable zero cost for zero traffic`
8. `rejects negative and fractional token counts`
9. `keeps missing public prices unavailable rather than estimating them`
10. `uses published Groq Qwen preview pricing for documented task families`
11. `does not permit an unrelated task model into recommendations`

## `src/lib/ai-intake/schema.test.ts` — 5 tests

1. `accepts a valid structured response`
2. `accepts missing token counts only when marked for confirmation`
3. `rejects invalid JSON and markdown-wrapped JSON`
4. `rejects unknown providers, catalog mismatches, invalid counts, and extra fields` (also covers deprecated Groq model rejection)
5. `rejects token counts presented as explicit when left null`

## `src/services/reports/report-service.test.ts` — 4 tests

1. `keeps email, company, role, and user workload labels out of public report JSON`
2. `keeps the saved report and unique URL when Resend delivery fails`
3. `validates required email and optional lead field limits server-side`
4. `retrieves only a valid public report by its unguessable token`

## `src/tests/smoke.test.ts` — 1 test

1. `has a passing test runner`

The smoke test checks only the test harness; it is not an application journey or deployment check. These tests use service fakes for report persistence and mail. They do not prove a real Supabase database, Resend account, Gemini key, or Vercel deployment works.

Other checks:

```powershell
npm run typecheck
npm run lint
npm run build
```

GitHub Actions CI is defined at `.github/workflows/ci.yml` and runs lint, typecheck, and tests on pushes to `main` and pull requests targeting `main`.
