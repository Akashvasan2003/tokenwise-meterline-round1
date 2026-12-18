# Architecture

## System diagram

```mermaid
flowchart TD
  Browser[Browser: manual workload form]
  Local[(localStorage: draft lines only)]
  AI[Next.js AI intake route]
  Guard[(Supabase atomic $5/day budget + IP counters)]
  Gemini[Gemini API]
  Review[User reviews extracted fields]
  Engine[Typed deterministic cost engine]
  Results[Results + Recharts]
  Submit[Next.js report API: Zod + request limits]
  RPC[Supabase transactional submission RPC]
  Lead[(Private lead table, RLS)]
  Report[(Anonymous report JSON, RLS)]
  Email[Resend]
  Public[Bearer report page + JSON endpoint]
  OG[Dynamic Open Graph/Twitter metadata + image]
  Cron[Vercel Cron: pricing alerts]

  Browser --> Local
  Browser -->|optional description| AI
  AI --> Guard
  AI -->|reserved request| Gemini
  Gemini --> AI
  AI -->|strict response schema| Review
  Review --> Browser
  Browser --> Engine
  Engine --> Results
  Results --> Submit
  Submit -->|server recalculates| Engine
  Submit --> RPC
  RPC --> Lead
  RPC --> Report
  Submit -->|after persistence| Email
  Report --> Public
  Public --> OG
  Cron --> Lead
  Cron --> Email
```

## Data flow and privacy boundaries

1. The browser validates manual workload lines with shared Zod contracts and saves only draft line values to localStorage. Free-text descriptions, email, and company fields are not written to that draft store.
2. Optional AI intake is a server route. It checks length, trusted proxy IP, daily IP count, and a persistent Supabase spend reservation before calling Gemini. Gemini output passes a strict Zod schema and remains reviewable; missing token counts stay missing.
3. `src/lib/pricing/engine.ts` is a pure deterministic TypeScript engine. It consumes validated workloads and the versioned catalog; it does not call an LLM or network. The UI only displays typed scenarios.
4. After results, `/api/reports` revalidates the lead and workloads and reruns the same engine. One database RPC checks a hashed-IP daily limit and atomically inserts a schema-validated public report, a private lead, and an optional price-alert subscription.
5. Public report records contain generated labels and estimate inputs, not email/company/role. The 256-bit URL token is a bearer credential: anyone who obtains the URL can view its anonymous report. RLS has no anonymous table policies; server-only service-role access serves a strict projection.
6. Resend is called after persistence. Failure leaves the saved report and visible link intact. A protected Vercel cron checks for catalog version changes and sends opted-in notices.

## Stack choices

- **Next.js App Router and TypeScript:** one codebase for server routes, SSR/metadata, and typed UI; Vercel deployment is direct.
- **Tailwind and reusable components:** consistent responsive styling without adding a large design-system dependency.
- **Supabase PostgreSQL:** transactions and RPCs implement atomic spend reservations and report/lead writes; RLS restricts service data.
- **Zod:** contracts are shared at browser and API boundaries; invalid provider responses and form submissions fail closed.
- **Recharts:** incremental stage impacts are shown visually and in an accessible table.
- **Vitest:** pure pricing and schema rules have fast deterministic tests.

## Latency and LLM cost controls

Manual calculation has no provider/network latency and processes a maximum of 50 lines against an in-memory catalog. The Gemini request has a 20-second timeout, a 4,000-character description limit, a 2,048-token response ceiling, a 6-request/minute Upstash IP limit, and a $0.10 reservation per attempt under a persistent Supabase $5/day cap; Supabase also limits each IP to 10 requests/day. Report submissions have a 5-request/minute Upstash limit and a separate persistent five-submission-per-IP-per-day database limit. Upstash failures fail closed for protected routes. Unknown billing can retain the full reservation. The report API caps bodies at 100 KB and applies a persistent five-submission-per-IP-per-day limit. Resend has a 10-second timeout. These are application-side bounds, not a guarantee about a provider invoice after an ambiguous network failure.

## Scaling to 10,000 reports/day

The current implementation is a foundation, not a proven 10k/day service. At roughly 0.12 reports/second average, first load-test the transactional RPC, connection pool, token lookup, and Resend rate limits under burst traffic. Keep database writes atomic; use Supabase’s pooler and bounded connection reuse, index the unique report token and created-at access paths, and move email/price-alert delivery to a durable outbox and queue so Resend latency does not occupy the request. Add idempotency keys for client retries, backpressure and retry/dead-letter handling, and observable delivery states. Serve public reports through the existing cache headers/CDN, invalidate only when a report is created, and add an explicit retention/expiry policy before volume grows. Partition/archive older report rows by date if measured table size warrants it. Replace the per-IP limiter with a layered distributed abuse policy that handles shared NATs without removing an atomic global cap. Load-test with representative burst and failure scenarios; do not claim capacity until p95/p99 latency and database headroom meet an agreed SLO.

## Verification and deployment

Run `npm run typecheck`, `npm run lint`, `npm test -- --maxWorkers=1`, and `npm run build`. Apply migrations in order. Set server secrets in `.env.local` and Vercel project settings; never commit them. Deployment is unverified until an externally reachable URL and live database/email flow are checked.
