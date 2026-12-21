-- RISEUP Pro authorization and private owner/admin access.
-- Run after membership.sql in the Supabase SQL Editor.
-- To grant owner access, insert the owner's auth.users UUID manually from the
-- Supabase dashboard. Never put a service-role key or admin secret in the app.

create table if not exists public.riseup_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.riseup_admins enable row level security;
-- Intentionally no client policies: the table is private to trusted SQL/service role.

create or replace function public.has_pro_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    auth.uid() is not null
    and (
      exists (select 1 from public.riseup_admins a where a.user_id = auth.uid())
      or exists (
        select 1
        from public.membership_entitlements e
        where e.user_id = auth.uid()
          and e.status = 'active'
          and (e.plan = 'lifetime' or e.ends_at is null or e.ends_at > now())
      )
    );
$$;

revoke all on function public.has_pro_access() from public;
grant execute on function public.has_pro_access() to authenticated;

-- OWNER SETUP (replace UUID with the verified owner's auth.users.id):
-- insert into public.riseup_admins(user_id) values ('00000000-0000-0000-0000-000000000000');
