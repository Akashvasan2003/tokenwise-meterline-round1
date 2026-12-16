# Gemini intake spend guard

Apply `migrations/202612160001_ai_intake_guard.sql` to the same Supabase project used by the app. Add `GEMINI_API_KEY`, `AI_INTAKE_RATE_LIMIT_SALT` (a random secret of at least 32 characters), and the Supabase URL, anon key, and service role key to server deployment settings. The service-role key and Gemini key must never use a `NEXT_PUBLIC_` prefix. Manual workload entry and validation work without these settings.

The API reserves 100,000 micro-USD ($0.10) per request under a locked UTC-day global row before contacting Gemini. The RPC atomically limits total `settled + reserved` usage to $5.00/day and limits each salted IP hash to 10 requests/day across instances. Provider usage metadata settles actual token charges; if a request times out, usage metadata is absent, or settlement cannot be confirmed, the full reservation remains charged against the cap. The next day gets a new budget row. No raw IP or description is stored. Rate-limit rows contain only a daily hash/count and should be removed after the applicable retention period.

## Boundaries and limitations

- The hard cap is a cap on this application's accounted Gemini route usage, not a Google Cloud account-wide billing control. It cannot cap other API keys, projects, products, taxes, or unrelated charges.
- The reservation bound assumes Gemini 4 Hydrogen's published standard rates ($1.50/1M input tokens, $7.50/1M output tokens), the 4,000-character request limit, fixed prompt size, and 2,048 output-token cap. Google may change rates, tokenization, or billing rules. Recheck official pricing before deployment; keep the per-call reservation at or above a verified worst case. If that cannot be guaranteed, disable the route.
- The API conservatively leaves a full reservation for unknown provider billing. This can temporarily or permanently reduce the day's available budget after ambiguous network failures. Reconcile with Google billing and manually review stale `reserved` rows before any operational cleanup; never release uncertain reservations automatically.
- The counter uses UTC days, rather than provider billing-day boundaries. The SQL function is the cross-instance authority; missing database configuration, migration, or RPC access makes AI intake fail closed.
- IP headers are trustworthy only when the application is reached through Vercel's trusted edge (or a proxy that overwrites them). Do not expose the endpoint behind a proxy that lets clients spoof `x-vercel-forwarded-for` or `x-forwarded-for`. Hashing reduces stored exposure but is not anonymization; use a private random salt and rotate it intentionally.
- `service_role` bypasses row-level security and is restricted to server code. The budget tables have RLS enabled and no end-user policies; RPC execution is granted only to `service_role`.

Operationally monitor the provider's billing separately. Do not raise the output cap or change the model without recalculating the safe reservation.


Remove i_intake_daily_ip_counts, finalized reservations, and budget rows older than 90 days using a restricted maintenance job after confirming no pending reservations reference those dates. Do not enable automatic deletion of current-day or unresolved reservation data.