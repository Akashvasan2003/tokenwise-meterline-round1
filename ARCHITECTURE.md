# Architecture

## Application shape
Next.js App Router pages and route handlers live in `src/app`; reusable UI lives in `src/components`; domain integrations and persistence live in `src/services`; shared validation and pure business logic live in `src/lib`; database contracts live in `src/types`.

## Rendering boundaries
Server Components render the marketing site, dashboard shell, and shareable report. Client Components own interactive workload entry and results presentation. Keep API secrets and privileged Supabase operations in server-only modules. `METERLINE_BOOKING_URL` is deliberately used only as a link destination.

## Workload intake and deterministic analysis
Manual drafts are browser-local and validated with shared Zod schemas. AI intake is optional, server-side Gemini and runs only after a persistent atomic budget reservation and IP check. Extracted fields are reviewed before analysis, and missing token counts require user input. `src/lib/pricing/engine.ts` owns all price selection, eligibility, scenario ordering, and arithmetic. It is pure TypeScript; React only renders its typed outputs.

## Results, reports, and leads
The results UI appears after successful manual validation and displays the cost engine output. Report submission revalidates inputs, recalculates through the same engine, then invokes one database transaction to persist an anonymized public report and private lead under a persistent IP limit. Public reports use an unguessable bearer token and a strict schema that excludes lead fields and submitted workload names. Anyone with the link can see the contained workload models, volumes, and estimates.

RLS is enabled on report, lead, alert-subscription, and IP-count tables with no anonymous policies. Supabase service-role access is limited to server-only services. Resend is called after report persistence, so mail failure does not discard a saved report. A `CRON_SECRET`-protected Vercel cron delivers opt-in catalog-change alerts.

## Secrets and budget limits
`src/lib/env.ts` validates configuration. Only Supabase URL and anon key are public. Service-role, Gemini, Resend, rate-limit salts, and cron secrets are server-only. The existing AI intake route is the only LLM spend boundary and retains a persistent atomic $5/day reservation cap. It fails closed if reservation or accounting fails. The application cap constrains authorized reservations but cannot reverse a provider charge or guarantee the exact eventual invoice after an ambiguous network failure.

## Verification and deployment
Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. Apply migrations in order from `supabase/migrations`. Set the environment in `.env.local` for development and Vercel project settings for deployment. See `README.md` and `supabase/README.md` for email, report, cron, and database setup.
