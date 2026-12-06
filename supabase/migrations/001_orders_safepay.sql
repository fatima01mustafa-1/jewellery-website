-- jhumK Safepay Sandbox orders schema
-- Run in Supabase SQL editor. Catalog remains local (TypeScript).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  idempotency_key text not null unique,
  request_fingerprint text not null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  postcode text not null,
  country text not null default 'Pakistan',
  currency text not null default 'PKR' check (currency = 'PKR'),
  amount_paisa bigint not null check (amount_paisa > 0),
  amount_pkr numeric(12, 2) not null check (amount_pkr > 0),
  refunded_amount_paisa bigint not null default 0
    check (refunded_amount_paisa >= 0 and refunded_amount_paisa <= amount_paisa),
  payment_status text not null default 'pending'
    check (payment_status in (
      'pending', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded'
    )),
  safepay_tracker text unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_payment_status_idx on public.orders (payment_status);
create index if not exists orders_email_idx on public.orders (email);
create index if not exists orders_safepay_tracker_idx on public.orders (safepay_tracker);

-- ---------------------------------------------------------------------------
-- order_items (immutable snapshots)
-- ---------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  product_slug text not null,
  name text not null,
  unit_price_pkr numeric(12, 2) not null,
  quantity integer not null check (quantity > 0),
  line_total_pkr numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- payment_attempts
-- ---------------------------------------------------------------------------
create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  tracker text not null unique,
  attempt_status text not null default 'open'
    check (attempt_status in ('open', 'succeeded', 'failed', 'expired', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payment_attempts_order_id_idx on public.payment_attempts (order_id);

-- ---------------------------------------------------------------------------
-- payment_events (durable webhook inbox)
-- ---------------------------------------------------------------------------
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  event_token text not null unique,
  event_type text not null,
  event_version text not null default '2.0.0',
  tracker text,
  payload jsonb not null,
  processing_status text not null default 'received'
    check (processing_status in ('received', 'processed', 'failed')),
  attempt_count integer not null default 0,
  next_retry_at timestamptz,
  locked_at timestamptz,
  last_error text,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists payment_events_status_retry_idx
  on public.payment_events (processing_status, next_retry_at);

-- ---------------------------------------------------------------------------
-- Atomic claim for cron workers
-- ---------------------------------------------------------------------------
create or replace function public.claim_payment_events(batch_size integer default 10)
returns setof public.payment_events
language plpgsql
security definer
as $$
begin
  return query
  with cte as (
    select e.id
    from public.payment_events e
    where e.processing_status in ('received', 'failed')
      and (e.next_retry_at is null or e.next_retry_at <= now())
      and (e.locked_at is null or e.locked_at < now() - interval '2 minutes')
    order by e.created_at asc
    for update skip locked
    limit greatest(batch_size, 1)
  )
  update public.payment_events e
  set
    locked_at = now(),
    attempt_count = e.attempt_count + 1
  from cte
  where e.id = cte.id
  returning e.*;
end;
$$;

revoke all on function public.claim_payment_events(integer) from public;
grant execute on function public.claim_payment_events(integer) to service_role;

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists payment_attempts_set_updated_at on public.payment_attempts;
create trigger payment_attempts_set_updated_at
  before update on public.payment_attempts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS — service role only (no anon policies)
-- ---------------------------------------------------------------------------
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_attempts enable row level security;
alter table public.payment_events enable row level security;

revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
revoke all on public.payment_attempts from anon, authenticated;
revoke all on public.payment_events from anon, authenticated;
