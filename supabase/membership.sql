-- TypeRush secure membership foundation. Apply in the dedicated Supabase project.
-- Client users can read only their own entitlement. Only this verified trial RPC
-- can grant a trial; paid entitlements must be granted by a trusted server after
-- validating the payment provider's signed webhook.

create table if not exists public.membership_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('free','trial','monthly','yearly','lifetime')),
  status text not null check (status in ('active','expired','cancelled','pending')),
  source text not null check (source in ('trial','payment','admin')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  provider_reference text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint membership_dates_valid check (ends_at is null or ends_at > starts_at),
  constraint lifetime_has_no_end check (plan <> 'lifetime' or ends_at is null)
);

create table if not exists public.membership_trial_claims (
  user_id uuid primary key references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now()
);

create table if not exists public.membership_payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('monthly','yearly','lifetime')),
  amount_paisa bigint not null check (amount_paisa > 0),
  currency text not null default 'PKR' check (currency = 'PKR'),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  provider text,
  provider_reference text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.membership_entitlements enable row level security;
alter table public.membership_trial_claims enable row level security;
alter table public.membership_payment_orders enable row level security;

drop policy if exists "Users read own membership" on public.membership_entitlements;
create policy "Users read own membership" on public.membership_entitlements
  for select to authenticated using (auth.uid() = user_id);

-- No client INSERT/UPDATE/DELETE policies for entitlements, trial claims or orders.
-- This prevents browser-side plan tampering and fake payment confirmations.

create or replace function public.claim_seven_day_trial()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_confirmed_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Sign in to claim the trial.';
  end if;

  select u.email_confirmed_at into v_confirmed_at
  from auth.users u where u.id = v_user_id;

  if v_confirmed_at is null then
    raise exception 'Confirm your email before claiming the trial.';
  end if;

  if exists (select 1 from public.membership_trial_claims t where t.user_id = v_user_id) then
    raise exception 'The free trial has already been used on this account.';
  end if;

  if exists (select 1 from public.membership_entitlements e where e.user_id = v_user_id and e.status = 'active' and (e.ends_at is null or e.ends_at > now())) then
    raise exception 'An active membership already exists.';
  end if;

  insert into public.membership_trial_claims(user_id) values (v_user_id);
  insert into public.membership_entitlements(user_id, plan, status, source, starts_at, ends_at)
  values (v_user_id, 'trial', 'active', 'trial', now(), now() + interval '7 days')
  on conflict (user_id) do update
    set plan = excluded.plan, status = excluded.status, source = excluded.source,
        starts_at = excluded.starts_at, ends_at = excluded.ends_at, updated_at = now();
end;
$$;

revoke all on function public.claim_seven_day_trial() from public;
grant execute on function public.claim_seven_day_trial() to authenticated;

-- Payment fulfillment is intentionally not exposed as an RPC to browser users.
-- A trusted server/webhook using the service role must validate provider signature,
-- amount, currency, order ownership and final paid status before upserting entitlement.
