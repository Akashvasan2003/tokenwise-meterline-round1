# TokenWise

TokenWise estimates monthly LLM token costs from workloads entered by a developer or team. It compares a versioned public-price catalog using a deterministic TypeScript cost engine, with every caching, batch, routing, and capacity assumption visible in results. It does not ingest provider bills or change production traffic.

**Deployment:** Publicly deployed at [https://tokenwise-meterline-round1.vercel.app](https://tokenwise-meterline-round1.vercel.app). Its production URL returned HTTP 200 without authentication. Manual workload entry and deterministic cost analysis are available. Supabase, Gemini, Upstash, and Resend credentials are not configured in this deployment, so AI intake, report persistence/email, and price alerts require service setup.

## Screenshots

These are real captures from the local application, at a 390px mobile viewport:

![TokenWise landing page](public/screenshots/01-landing-mobile.png)

![TokenWise workload input](public/screenshots/02-workload-input-mobile.png)

![TokenWise calculated results](public/screenshots/03-cost-results-mobile.png)

If the calculated-results image is absent, that step is still pending; do not substitute a mock screenshot.

**Demo video:** Pending recording. No video URL is available yet.

**Deployed URL:** https://tokenwise-meterline-round1.vercel.app

## Run locally

Requirements: Node.js 20.9+ and npm. In PowerShell:

```powershell
Set-Location D:\Meterline-Project
$env:npm_config_cache = 'D:\npm-cache'
$env:TEMP = 'D:\Temp'
$env:TMP = 'D:\Temp'
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The manual workload and cost-estimate flow works without a provider key. Optional server-backed features need the environment and migrations below.

## Environment variables

Copy `.env.example` to `.env.local`; use real values only in the local file or deployment secret store.

| Variable | Required for | Visibility |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase features | Public URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase browser/server clients | Public/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side AI guard, lead/report persistence, alert cron | Server secret |
| `GEMINI_API_KEY` | Optional AI workload draft | Server secret |
| `AI_INTAKE_RATE_LIMIT_SALT` | AI intake abuse protection | Server secret, 32+ characters |
| `REPORT_RATE_LIMIT_SALT` | Report abuse protection | Server secret, 32+ characters |
| `APP_URL` | Absolute public report URLs | Server config |
| `RESEND_API_KEY` | Report and alert emails | Server secret |
| `RESEND_FROM_EMAIL` | Verified sender for Resend | Server config |
| `SALES_NOTIFICATION_EMAIL` | Optional sales-call notifications | Server config |
| `METERLINE_BOOKING_URL` | Optional booking link | Server config, rendered as a link only |
| `CRON_SECRET` | Scheduled pricing-alert route | Server secret, 32+ characters |
| `UPSTASH_REDIS_REST_URL` | Short-window AI and report IP rate limits | Server-only HTTPS URL |
| `UPSTASH_REDIS_REST_TOKEN` | Short-window AI and report IP rate limits | Server secret |

Never prefix a secret with `NEXT_PUBLIC_`. Apply `supabase/migrations` in filename order before enabling Gemini intake or report saving. See `supabase/README.md` for the atomic $5/day AI reservation and RLS details.

## Tests and build

```powershell
npm run typecheck
npm run lint
npm test -- --maxWorkers=1
npm run build
```

See [TESTS.md](TESTS.md) for the current case inventory and CI workflow. The production build and real 390px landing ? workload ? calculated-results journey passed with no browser console errors or horizontal overflow. Lighthouse scores remain pending because the temporary CLI download could not complete in the network-restricted environment.

## Deployment

1. The public repository is [Akashvasan2003/tokenwise-meterline-round1](https://github.com/Akashvasan2003/tokenwise-meterline-round1).
2. The `main` branch is pushed to `origin`; subsequent pushes trigger Vercel deployments.
3. Create a Supabase project, apply migrations in order, and configure the environment variables above.
4. Create an Upstash Redis database and add its REST URL and token to the server environment. AI and report routes fail closed if this rate-limit service is missing or unavailable.
5. Verify a sending domain in Resend; configure `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.
6. The GitHub repository is connected to the Vercel project `tokenwise-meterline-round1`; add production environment variables and configure Vercel Cron for `vercel.json`.
7. Recheck landing, workload, AI/manual review, report persistence, transactional email, public-link privacy, social metadata/image, mobile layout, and Lighthouse after configuring services.

## Engineering trade-offs

1. Workload drafts are localStorage-first; accounts, multi-user ownership, and provider billing ingestion are not implemented.
2. Prices are a reviewed static snapshot. It is reproducible, but needs human version bumps as providers change rates.
3. Quality tiers are subjective interpretations of public evidence, not measured quality equivalence on a team�s data.
4. Cache hits, the 70% easy-request split, and Meterline�s 20% capacity discount are planning assumptions. Results are not vendor quotes.
5. Report storage and lead persistence are transactional, while email is sent afterward. A mail failure preserves the report but delivery is not guaranteed.

## Application routes

- `/` landing page
- `/app/dashboard` honest workspace overview
- `/app/workloads/new` workload entry, review, calculation, and results
- `/app/models` model and price catalog
- `/app/optimizations` deterministic pipeline guide
- `/faq` product FAQ
- `/privacy` current data-handling information
- `/r/[token]` anonymous shareable report

## Root submission documents

See `ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, and `METRICS.md`.
