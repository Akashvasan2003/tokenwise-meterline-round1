create table if not exists public.tokenwise_public_reports (
  id uuid primary key default gen_random_uuid(),
  public_token text not null unique check (public_token ~ '^[A-Za-z0-9_-]{43}$'),
  report_data jsonb not null check (jsonb_typeof(report_data) = 'object'),
  created_at timestamptz not null default now()
);

create table if not exists public.tokenwise_leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null unique references public.tokenwise_public_reports(id) on delete cascade,
  email text not null check (length(email) between 3 and 254 and email = lower(email)),
  company_name text check (company_name is null or length(company_name) <= 120),
  role text check (role is null or length(role) <= 80),
  monthly_spend_band text check (monthly_spend_band is null or monthly_spend_band in ('under_1k','1k_10k','10k_50k','50k_250k','250k_plus','not_sure')),
  request_sales_call boolean not null default false,
  price_alert_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.tokenwise_price_alert_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(email) between 3 and 254 and email = lower(email)),
  last_notified_pricing_version text not null check (last_notified_pricing_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tokenwise_report_daily_ip_counts (
  budget_date date not null,
  ip_hash text not null check (ip_hash ~ '^[a-f0-9]{64}$'),
  request_count integer not null default 0 check (request_count >= 0),
  primary key (budget_date, ip_hash)
);

alter table public.tokenwise_public_reports enable row level security;
alter table public.tokenwise_leads enable row level security;
alter table public.tokenwise_price_alert_subscriptions enable row level security;
alter table public.tokenwise_report_daily_ip_counts enable row level security;

-- No anon/authenticated policies: report lookups and lead access stay server-only.
revoke all on public.tokenwise_public_reports, public.tokenwise_leads, public.tokenwise_price_alert_subscriptions, public.tokenwise_report_daily_ip_counts from anon, authenticated;
grant all on public.tokenwise_public_reports, public.tokenwise_leads, public.tokenwise_price_alert_subscriptions, public.tokenwise_report_daily_ip_counts to service_role;

create or replace function public.create_tokenwise_report_submission(
  p_report_id uuid,
  p_public_token text,
  p_report_data jsonb,
  p_email text,
  p_company_name text,
  p_role text,
  p_monthly_spend_band text,
  p_request_sales_call boolean,
  p_price_alert_opt_in boolean,
  p_catalog_version text,
  p_ip_hash text,
  p_daily_ip_limit integer
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_day date := (now() at time zone 'utc')::date;
  v_count integer;
begin
  if p_daily_ip_limit <= 0 or p_email is null or length(p_email) > 254 or p_email <> lower(p_email) then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_submission');
  end if;

  insert into public.tokenwise_report_daily_ip_counts (budget_date, ip_hash, request_count)
  values (v_day, p_ip_hash, 1)
  on conflict (budget_date, ip_hash) do update
    set request_count = public.tokenwise_report_daily_ip_counts.request_count + 1
    where public.tokenwise_report_daily_ip_counts.request_count < p_daily_ip_limit
  returning request_count into v_count;

  if v_count is null then return jsonb_build_object('allowed', false, 'reason', 'ip_limit'); end if;

  insert into public.tokenwise_public_reports (id, public_token, report_data)
  values (p_report_id, p_public_token, p_report_data);
  insert into public.tokenwise_leads (report_id, email, company_name, role, monthly_spend_band, request_sales_call, price_alert_opt_in)
  values (p_report_id, p_email, p_company_name, p_role, p_monthly_spend_band, p_request_sales_call, p_price_alert_opt_in);

  if p_price_alert_opt_in then
    insert into public.tokenwise_price_alert_subscriptions (email, last_notified_pricing_version)
    values (p_email, p_catalog_version)
    on conflict (email) do update set active = true, last_notified_pricing_version = excluded.last_notified_pricing_version, updated_at = now();
  end if;

  return jsonb_build_object('allowed', true, 'report_id', p_report_id);
end $$;

create or replace function public.list_tokenwise_price_alert_subscriptions(p_catalog_version text, p_limit integer default 500)
returns setof public.tokenwise_price_alert_subscriptions language sql security definer set search_path = '' as $$
  select * from public.tokenwise_price_alert_subscriptions
  where active and last_notified_pricing_version <> p_catalog_version
  order by created_at
  limit least(greatest(p_limit, 1), 1000)
$$;

create or replace function public.mark_tokenwise_price_alert_sent(p_subscription_id uuid, p_catalog_version text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  update public.tokenwise_price_alert_subscriptions
  set last_notified_pricing_version = p_catalog_version, updated_at = now()
  where id = p_subscription_id and active and last_notified_pricing_version <> p_catalog_version;
  get diagnostics v_count = row_count;
  return v_count = 1;
end $$;

revoke all on function public.create_tokenwise_report_submission(uuid,text,jsonb,text,text,text,text,boolean,boolean,text,text,integer) from public, anon, authenticated;
revoke all on function public.list_tokenwise_price_alert_subscriptions(text,integer) from public, anon, authenticated;
revoke all on function public.mark_tokenwise_price_alert_sent(uuid,text) from public, anon, authenticated;
grant execute on function public.create_tokenwise_report_submission(uuid,text,jsonb,text,text,text,text,boolean,boolean,text,text,integer) to service_role;
grant execute on function public.list_tokenwise_price_alert_subscriptions(text,integer) to service_role;
grant execute on function public.mark_tokenwise_price_alert_sent(uuid,text) to service_role;

