# Supabase database notes

Apply migrations in order using the Supabase CLI or SQL editor. `202612160001_ai_intake_guard.sql` provides the existing atomic $5/day Gemini spend reservation. `202612160002_reports_leads.sql` adds report, lead, and price-alert tables plus server-only RPCs.

The `tokenwise_public_reports` table contains only schema-validated public report JSON. `tokenwise_leads` and `tokenwise_price_alert_subscriptions` hold private email and company data separately. RLS is enabled on every new table and there are no anon/authenticated policies. Public sharing is mediated by the Next.js server using a cryptographically random 256-bit URL token and a strict public-data schema; private rows are never selected into the public report response.

`create_tokenwise_report_submission` atomically applies a daily hashed-IP limit and inserts the report, lead, and optional alert subscription. Upstash Redis adds a short-window per-IP limit before route work; those routes fail closed when Upstash is unavailable. The service-role key is required server-side. Never expose it to the client.
