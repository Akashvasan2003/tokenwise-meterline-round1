# Retrospective

The assignment’s five exact retrospective questions were not included in the repository or prompt. These five responses cover the requested topics without claiming undocumented personal experience. Repository evidence is cited where available.

## 1. What is the strongest engineering outcome?

The cost calculator is a pure deterministic module with explicit prices, quality eligibility, stage deltas, and tests for arithmetic and non-overlapping optimizations. It can be exercised without React or a model API. The main remaining product limitation is that workload volumes come from the user; there is no provider billing ingestion to validate estimates against actual bills.

## 2. What real bug or failure occurred?

Next.js 16 with Cache Components rejected the older `runtime` and `dynamic = "force-dynamic"` route segment settings. The production build exposed this; the fix removed those declarations from API handlers and marked the dynamic bearer-report page with `instant = false`. A separate local browser check used `127.0.0.1`, which Next dev rejected as an unapproved cross-origin HMR host. Use the advertised `localhost` URL for local browsing; this was a test-host mismatch, not evidence that the production page is error-free.

## 3. Which decision was reversed?

The inherited Groq catalog treated Llama 3.3 70B as selectable even though current Groq documentation says developer-tier access was deprecated. It is now retained only to recognize old saved drafts and is not offered for new extraction or manual selection. An initial concern about GPT-OSS 120B price conflicts was reversed after checking current sources: the supported-model table and model card agree on standard rates, and the card publishes a cached-input rate. The catalog uses those official values; batch and cache remain separate cohorts because Groq says the discounts do not stack.

## 4. How did AI prompts and coding tools affect the work?

The AI intake prompt is documented in `PROMPTS.md` and instructs the model not to invent token counts, keep assumptions reviewable, treat descriptions as untrusted input, and return schema-checked JSON. The available repository shows the final prompt, not a version-by-version prompt experiment log, so no measured prompt improvement is claimed. ChatGPT Codex was used as an AI coding assistant to inspect files, propose/edit code and documentation, run commands, and diagnose errors. Generated changes were checked with TypeScript, ESLint, Vitest, Next build output, and official provider documentation; the tool did not perform customer interviews or deploy the app.

## 5. What should change next, and how is this work self-rated?

Next, connect an authorized Supabase project, verify Resend delivery, complete a browser flow through persisted report retrieval, and conduct three genuine customer interviews before changing positioning. Then collect Lighthouse and usage data and revise estimates against provider invoices. Assistant self-assessment (not a founder rating): deterministic-engine clarity 4/5; interaction design 3/5; evidence-backed GTM 2/5; production validation 2/5; deployment readiness 1/5. These ratings reflect missing live service configuration, interview evidence, and load testing—not actual customer outcomes.
