# Architecture

## Application shape
Next.js App Router routes live in `src/app`; shared UI in `src/components`; integrations in `src/services`; platform helpers in `src/lib`; contracts in `src/types`.

## Rendering boundaries
The landing page and initial dashboard are server-rendered components. Use Client Components for controls that require browser state. Keep provider access and business rules out of presentation components.

## Data and secrets
Supabase PostgreSQL is the planned system of record. `src/lib/supabase/client.ts` uses the anon key; `server.ts` provides a cookie-aware server client; `admin.ts` is server-only and reads the service role key. Validate configuration in `src/lib/env.ts`. Use migrations, generated types, and row-level security for tenant-scoped data. Never rely on UI filters for access control.

## Part 1 boundary
The dashboard is a navigation and empty-state shell. It contains no fabricated usage, cost, savings, provider state, or calculation logic. The landing preview is illustrative product artwork and does not feed dashboard data.

## Future request flow
1. A route authenticates through the server Supabase client.
2. A service validates input with Zod and applies domain rules.
3. The service accesses typed Supabase data under database RLS.
4. The UI renders permission-scoped results or explicit empty/loading/error states.

## Quality and deployment
Use TypeScript strict mode, ESLint, Vitest, and Recharts only with real time-series data. Vercel hosts Next.js; Supabase provides PostgreSQL and authentication. Configure secrets in deployment settings, never source control.
