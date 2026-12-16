create table if not exists public.ai_intake_daily_budget (
  budget_date date primary key,
  reserved_micro_usd bigint not null default 0 check (reserved_micro_usd >= 0),
  settled_micro_usd bigint not null default 0 check (settled_micro_usd >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_intake_daily_ip_counts (
  budget_date date not null,
  ip_hash text not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (budget_date, ip_hash)
);

create table if not exists public.ai_intake_reservations (
  reservation_id uuid primary key,
  budget_date date not null,
  reserved_micro_usd bigint not null check (reserved_micro_usd > 0),
  actual_micro_usd bigint,
  status text not null default 'reserved' check (status in ('reserved', 'finalized')),
  created_at timestamptz not null default now(),
  finalized_at timestamptz
);

alter table public.ai_intake_daily_budget enable row level security;
alter table public.ai_intake_daily_ip_counts enable row level security;
alter table public.ai_intake_reservations enable row level security;

create or replace function public.reserve_ai_intake_spend(p_ip_hash text, p_reservation_id uuid, p_reserve_micro_usd bigint, p_daily_ip_limit integer, p_daily_cap_micro_usd bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'utc')::date; v_count integer; v_budget public.ai_intake_daily_budget%rowtype;
begin
  if p_reserve_micro_usd <= 0 or p_reserve_micro_usd > p_daily_cap_micro_usd or p_daily_ip_limit <= 0 then return jsonb_build_object('allowed', false, 'reason', 'invalid_guard_parameters'); end if;
  insert into public.ai_intake_daily_budget (budget_date) values (v_day) on conflict do nothing;
  select * into v_budget from public.ai_intake_daily_budget where budget_date = v_day for update;
  if v_budget.reserved_micro_usd + v_budget.settled_micro_usd + p_reserve_micro_usd > p_daily_cap_micro_usd then return jsonb_build_object('allowed', false, 'reason', 'daily_spend_cap'); end if;
  insert into public.ai_intake_daily_ip_counts (budget_date, ip_hash, request_count) values (v_day, p_ip_hash, 1)
  on conflict (budget_date, ip_hash) do update set request_count = public.ai_intake_daily_ip_counts.request_count + 1
  where public.ai_intake_daily_ip_counts.request_count < p_daily_ip_limit returning request_count into v_count;
  if v_count is null then return jsonb_build_object('allowed', false, 'reason', 'ip_limit'); end if;
  insert into public.ai_intake_reservations (reservation_id, budget_date, reserved_micro_usd) values (p_reservation_id, v_day, p_reserve_micro_usd);
  update public.ai_intake_daily_budget set reserved_micro_usd = reserved_micro_usd + p_reserve_micro_usd, updated_at = now() where budget_date = v_day;
  return jsonb_build_object('allowed', true, 'reason', 'reserved');
end $$;

create or replace function public.finalize_ai_intake_spend(p_reservation_id uuid, p_actual_micro_usd bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_res public.ai_intake_reservations%rowtype;
begin
  select * into v_res from public.ai_intake_reservations where reservation_id = p_reservation_id for update;
  if not found then return false; end if;
  if v_res.status = 'finalized' then return true; end if;
  if p_actual_micro_usd < 0 or p_actual_micro_usd > v_res.reserved_micro_usd then return false; end if;
  update public.ai_intake_reservations set status = 'finalized', actual_micro_usd = p_actual_micro_usd, finalized_at = now() where reservation_id = p_reservation_id;
  update public.ai_intake_daily_budget set reserved_micro_usd = greatest(0, reserved_micro_usd - v_res.reserved_micro_usd), settled_micro_usd = settled_micro_usd + p_actual_micro_usd, updated_at = now() where budget_date = v_res.budget_date;
  return true;
end $$;

revoke all on function public.reserve_ai_intake_spend(text, uuid, bigint, integer, bigint) from public, anon, authenticated;
revoke all on function public.finalize_ai_intake_spend(uuid, bigint) from public, anon, authenticated;
grant execute on function public.reserve_ai_intake_spend(text, uuid, bigint, integer, bigint) to service_role;
grant execute on function public.finalize_ai_intake_spend(uuid, bigint) to service_role;
