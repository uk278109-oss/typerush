-- RISEUP monetization foundation (safe to apply after schema.sql and membership.sql).
-- This migration stores approved ad placements, licensed arcade catalog entries,
-- and provider-reported revenue. It does NOT activate ad tags or payments.
-- Only trusted server/admin tooling should create or change these records.

create table if not exists public.monetization_ad_placements (
  id uuid primary key default gen_random_uuid(),
  placement_key text not null unique,
  page_area text not null check (page_area in ('dashboard','learning','results','arcade')),
  provider text not null check (provider in ('adsense','adsterra','monetag','infolinks')),
  enabled boolean not null default false,
  contextual_only boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.arcade_provider_games (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('gamedistribution','playgama','gamepix','gamemonetize')),
  provider_game_id text not null,
  title text not null,
  category text not null check (category in ('racing','fighting','shooting','adventure','sports','puzzle','arcade')),
  embed_url text not null,
  thumbnail_url text,
  access_tier text not null default 'free' check (access_tier in ('free','pro')),
  commercial_embedding_approved boolean not null default false,
  published boolean not null default false,
  age_rating text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(provider, provider_game_id)
);

create table if not exists public.provider_revenue_reports (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('adsense','adsterra','monetag','infolinks','gamedistribution','playgama','gamepix','gamemonetize','jazzcash','easypaisa')),
  revenue_type text not null check (revenue_type in ('ads','arcade_share','membership')),
  period_start date not null,
  period_end date not null,
  amount_minor bigint not null default 0 check (amount_minor >= 0),
  currency text not null default 'USD' check (currency in ('USD','PKR')),
  report_reference text,
  imported_at timestamptz not null default now(),
  check (period_end >= period_start)
);

alter table public.monetization_ad_placements enable row level security;
alter table public.arcade_provider_games enable row level security;
alter table public.provider_revenue_reports enable row level security;

-- Public visitors can read only enabled placements and commercially approved,
-- published game records. No client write policies are intentionally provided.
drop policy if exists "Public read enabled ad placements" on public.monetization_ad_placements;
create policy "Public read enabled ad placements"
  on public.monetization_ad_placements for select to anon, authenticated
  using (enabled = true);

drop policy if exists "Public read approved arcade games" on public.arcade_provider_games;
create policy "Public read approved arcade games"
  on public.arcade_provider_games for select to anon, authenticated
  using (published = true and commercial_embedding_approved = true);

-- Revenue reports remain private: no anon/authenticated policies.
-- Service-role Edge Functions or trusted admin tooling perform writes.
revoke all on public.provider_revenue_reports from anon, authenticated;
revoke insert, update, delete on public.monetization_ad_placements from anon, authenticated;
revoke insert, update, delete on public.arcade_provider_games from anon, authenticated;

create index if not exists arcade_provider_games_catalog_idx
  on public.arcade_provider_games (published, commercial_embedding_approved, category, sort_order);
create index if not exists provider_revenue_reports_period_idx
  on public.provider_revenue_reports (period_start, period_end, provider);

-- Seed disabled placement slots only. No third-party scripts are loaded by this migration.
insert into public.monetization_ad_placements (placement_key, page_area, provider, enabled, contextual_only, notes)
values
  ('dashboard_banner', 'dashboard', 'adsense', false, true, 'Optional non-intrusive banner; activate only after network approval.'),
  ('learning_inline', 'learning', 'adsense', false, true, 'Contextual placement between learning content; never inside active lessons.'),
  ('results_reward', 'results', 'monetag', false, true, 'Only consider opt-in rewarded format if provider and platform terms allow it.'),
  ('arcade_lobby', 'arcade', 'adsterra', false, true, 'Lobby-only placement; never overlay gameplay or trigger deceptive redirects.')
on conflict (placement_key) do nothing;
