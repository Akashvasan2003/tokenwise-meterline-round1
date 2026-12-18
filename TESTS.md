# Tests

Run the repository test suite serially:

```powershell
npm test -- --maxWorkers=1
```

A parallel Windows run previously hit Vitest worker-startup timeouts and produced no cases. The serial run currently passes all 25 tests in five files.

## `src/lib/pricing/engine.test.ts` (11 tests)

1. Standard request/input/output token arithmetic.
2. Warm prompt cache applies only to repeated-prefix tokens.
3. Batch rates apply only to eligible requests.
4. Cached and batch cohorts do not double-discount traffic.
5. Frontier-only eligibility and up to three priced recommendations.
6. Optimization contributions count each savings dollar once.
7. Zero traffic produces stable zero cost.
8. Negative and fractional token counts are rejected.
9. Missing public prices remain unavailable.
10. Groq Qwen preview pricing is used for supported task families.
11. Unrelated-task models are excluded from recommendations.

## `src/lib/ai-intake/schema.test.ts` (5 tests)

Valid structured output; missing token counts require confirmation; invalid/markdown-wrapped JSON is rejected; unknown providers, mismatched/deprecated models, invalid counts, and extra fields are rejected; null counts cannot be marked explicit.

## `src/services/reports/report-service.test.ts` (4 tests)

Public report excludes lead and entered labels; mail failure preserves the saved report; lead fields are validated; public retrieval accepts only a valid random report token.

## `src/lib/rate-limit/upstash.test.ts` (4 tests)

Atomic Redis EVAL permits in-limit requests; over-limit requests are denied; missing credentials/network failures fail closed; hashed IP scopes and fixed windows produce distinct keys.

## `src/tests/smoke.test.ts` (1 test)

The test runner smoke test passes. It is not an application-journey test.

The rate-limit tests mock the REST boundary; a real Upstash database is not configured here. Report tests use service fakes and do not verify live Supabase, Resend, Gemini, or Vercel integrations.

Run other checks with:

```powershell
npm run typecheck
npm run lint
npm run build
```

GitHub Actions in `.github/workflows/ci.yml` runs lint, typecheck, and tests on pushes and pull requests targeting `main`.
