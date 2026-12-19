-- BiryaniVerse: one row of saved data per user.
-- Run all of this in Supabase → SQL Editor → New query → Run. Safe to run again.

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Newer Supabase projects give the app no access to new tables until this is said.
-- The rules below still limit everyone to their own row.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.user_data to authenticated;

-- Row Level Security: each person can only see and change their own row.
alter table public.user_data enable row level security;

drop policy if exists "Read own data" on public.user_data;
create policy "Read own data" on public.user_data
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Insert own data" on public.user_data;
create policy "Insert own data" on public.user_data
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Update own data" on public.user_data;
create policy "Update own data" on public.user_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Delete own data" on public.user_data;
create policy "Delete own data" on public.user_data
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Phone notifications about new videos. Safe to run again.
-- No policies on purpose: only the server (with the secret key) may use these.

create table if not exists public.push_subscriptions (
  endpoint   text primary key,
  p256dh     text not null,
  auth       text not null,
  chefs      boolean not null default true,
  popular    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;

-- Videos people have been told about, so nobody hears about one twice
create table if not exists public.announced_videos (
  video_id     text primary key,
  announced_at timestamptz not null default now()
);
alter table public.announced_videos enable row level security;

grant select, insert, update, delete on public.push_subscriptions, public.announced_videos to service_role;
