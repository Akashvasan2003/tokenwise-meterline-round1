# TokenWise

TokenWise is an LLM cost-visibility and optimization SaaS foundation for developers and engineering teams. It includes a responsive marketing site, workload intake, deterministic pricing analysis, private lead storage, and anonymized shareable reports.

## Requirements
- Node.js 20.9 or newer
- npm
- Supabase project for database-backed features (optional to view the current UI)

## Run locally (PowerShell)
```powershell
cd D:\Meterline-Project
Copy-Item .env.example .env.local
npm run dev
```
Open http://localhost:3000. The landing page works without Supabase credentials. Set the required server values below before using AI extraction, saving reports, email, or the price-alert cron. Manual workload entry and deterministic analysis work without provider API keys.

For this machine, keep npm cache and temporary paths on D:
```powershell
$env:npm_config_cache='D:\npm-cache'
$env:TEMP='D:\Temp'
$env:TMP='D:\Temp'
npm install
npm run dev
```

## Scripts
- `npm run dev` - development server
- `npm run build` - production build
- `npm run start` - production server
- `npm run lint` - ESLint
- `npm test` - Vitest
- `npm run typecheck` - TypeScript check

## Structure
- `src/app` - App Router, landing page, dashboard shell, styles
- `src/components/ui` - shared UI primitives (shadcn/ui conventions)
- `src/lib` - environment validation and Supabase clients
- `src/services` - integrations and business operations
- `src/types` - shared/database types
- `src/tests`, `tests` - Vitest tests and test documentation

## Environment and deployment
See `.env.example`. The Supabase URL and anon key are public client configuration. `SUPABASE_SERVICE_ROLE_KEY` is server-only and guarded by `server-only`; never expose it in a client bundle or commit `.env.local`. Deploy via Vercel and set environment values in project settings. Apply all migrations in `supabase/migrations` to the Supabase project before enabling AI intake or report saving.

## Workload intake

Open `/app/workloads/new` to add and validate workload inputs. Draft lines are saved in browser localStorage; the free-text AI description is never persisted. Manual entry does not require Gemini or Supabase credentials. Gemini extraction requires `GEMINI_API_KEY`, the Supabase service-role environment variables, `AI_INTAKE_RATE_LIMIT_SALT`, and the SQL migration in `supabase/migrations`. If the spend guard is unavailable, AI extraction fails closed and manual entry remains available. See `PROMPTS.md`, `MODEL_CATALOG.md`, and `supabase/README.md` for prompt, pricing-source, and cap details.
## Results, reports, and lead capture

After validating workload lines, TokenWise runs the TypeScript cost engine in `src/lib/pricing/engine.ts`; it does not use an LLM for prices or arithmetic. The results panel reports the exact engine scenarios and sends the workload inputs to the server for a fresh deterministic calculation before saving a report. Lead fields are validated by Zod on the server. Private lead data is stored in `tokenwise_leads`; strict schema-validated report JSON is stored separately in `tokenwise_public_reports`. Public access uses a random 256-bit bearer URL, and public report records contain generated workload names instead of user-entered labels. Anyone with that URL can see the anonymized models, volumes, and savings.

Apply `supabase/migrations/202612160002_reports_leads.sql` after the AI intake guard migration. Set `APP_URL`, `REPORT_RATE_LIMIT_SALT`, `RESEND_API_KEY`, and a verified `RESEND_FROM_EMAIL` to save reports and email links. Reports are persisted before email delivery is attempted; a mail failure leaves the report link available in the results page. Set `SALES_NOTIFICATION_EMAIL` if sales-call requests should notify your team, and `METERLINE_BOOKING_URL` to show a booking link for high-savings results. `CRON_SECRET` protects the daily pricing-alert job in `vercel.json`; configure it in Vercel along with the other server-only variables. The job sends opt-in alerts when `PRICING_VERSION` changes.

The report endpoint requires a trusted client IP from the Vercel proxy headers and applies a persistent five-submission-per-IP-per-day cap. Do not deploy behind an untrusted proxy that lets clients set those headers. The existing AI intake route retains its persistent atomic $5/day cap: the database reserves budget before the Gemini call and settles actual usage afterward. This is fail-closed when Supabase or the reservation RPC is unavailable. As with external provider billing, a vendor-side charge can still differ from estimated usage or occur even if the response is lost; the cap limits authorized reservations, it cannot reverse external charges.

### Manual configuration checklist

1. Copy `.env.example` to `.env.local` and set Supabase URL, anon key, and service-role key.
2. Apply migrations in order with Supabase CLI or SQL editor.
3. Set Gemini key and `AI_INTAKE_RATE_LIMIT_SALT` only if AI intake is enabled.
4. Set `APP_URL`, `REPORT_RATE_LIMIT_SALT`, Resend API key, and a sender domain verified by Resend for report email.
5. Set `CRON_SECRET` in Vercel so the scheduled price-alert route can authenticate; configure cron support for the deployment plan.
6. Optionally set `SALES_NOTIFICATION_EMAIL` and `METERLINE_BOOKING_URL`.
