-- TypeRush initial database blueprint.
-- Apply only after creating a dedicated Supabase project.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  xp bigint not null default 0,
  coins bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.passages (
  id bigint generated always as identity primary key,
  body text not null,
  difficulty text not null default 'beginner'
    check (difficulty in ('beginner','intermediate','advanced','expert')),
  language text not null default 'en',
  active boolean not null default true
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'waiting'
    check (status in ('waiting','countdown','running','completed','cancelled')),
  mode text not null default 'public',
  passage_id bigint references public.passages(id),
  max_players smallint not null default 2,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz
);

create table if not exists public.match_players (
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  progress integer not null default 0,
  wpm integer not null default 0,
  accuracy numeric(5,2) not null default 100,
  finished_at timestamptz,
  primary key (match_id, player_id)
);

create table if not exists public.results (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  mode text not null,
  wpm integer not null,
  accuracy numeric(5,2) not null,
  duration_seconds integer not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.passages enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.results enable row level security;

create policy "Profiles are readable by everyone"
on public.profiles for select using (true);

create policy "Players can update their own profile"
on public.profiles for update using (auth.uid() = id);

create policy "Active passages are readable"
on public.passages for select using (active = true);

create policy "Authenticated users can read matches"
on public.matches for select to authenticated using (true);

create policy "Authenticated users can read match players"
on public.match_players for select to authenticated using (true);

create policy "Players can read their own results"
on public.results for select using (auth.uid() = player_id);
