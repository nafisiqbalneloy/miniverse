-- =====================================================================
-- MiniVerse database schema
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------- Enums ----------------------------------------------------
do $$ begin
  create type public.minifig_status as enum ('owned', 'wishlist', 'duplicate');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.minifig_condition as enum ('sealed', 'loose', 'complete');
exception when duplicate_object then null; end $$;

-- ---------- Tables ---------------------------------------------------

-- One profile per user. Created automatically on sign-up (trigger below).
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_-]{3,30}$'),
  display_name text check (char_length(display_name) <= 60),
  bio          text check (char_length(bio) <= 280),
  is_public    boolean not null default false,
  created_at   timestamptz not null default now()
);

-- A series is a set the user is collecting, e.g. "Space Patrol", 12 figures.
create table if not exists public.series (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  total_count int  not null check (total_count between 1 and 500),
  year        int  check (year between 1900 and 2100),
  created_at  timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.minifigs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  series_id   uuid references public.series (id) on delete set null,
  name        text not null check (char_length(name) between 1 and 120),
  theme       text check (char_length(theme) <= 80),
  year        int  check (year between 1900 and 2100),
  status      public.minifig_status    not null default 'owned',
  condition   public.minifig_condition not null default 'loose',
  price_paid  numeric(10, 2) check (price_paid >= 0),
  notes       text check (char_length(notes) <= 2000),
  photo_path  text,               -- path inside the "minifig-photos" bucket
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists minifigs_user_created_idx on public.minifigs (user_id, created_at desc);
create index if not exists minifigs_user_series_idx  on public.minifigs (user_id, series_id);
create index if not exists minifigs_user_status_idx  on public.minifigs (user_id, status);
create index if not exists series_user_idx           on public.series   (user_id);

-- ---------- updated_at trigger --------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists minifigs_set_updated_at on public.minifigs;
create trigger minifigs_set_updated_at
  before update on public.minifigs
  for each row execute function public.set_updated_at();

-- ---------- Auto-create a profile on sign-up ------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
begin
  base := lower(regexp_replace(split_part(coalesce(new.email, 'collector'), '@', 1), '[^a-zA-Z0-9]', '', 'g'));
  if char_length(base) < 3 then base := 'collector'; end if;
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    left(base, 20) || '-' || substr(replace(new.id::text, '-', ''), 1, 5),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- API access ----------------------------------------------
-- New Supabase projects don't expose new tables to the API automatically,
-- so we grant it explicitly. Row-level security below still limits every
-- user to their own rows.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.series, public.minifigs to authenticated;
grant select, update on public.profiles to authenticated;

-- ---------- Row-level security --------------------------------------
-- Every table is locked down: a signed-in user can only touch their own rows.

alter table public.profiles enable row level security;
alter table public.series   enable row level security;
alter table public.minifigs enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: read own"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "series: own rows" on public.series;
create policy "series: own rows" on public.series for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "minifigs: own rows" on public.minifigs;
create policy "minifigs: own rows" on public.minifigs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    -- a figure can only point at one of the user's own series
    and (series_id is null or exists (
      select 1 from public.series s
      where s.id = series_id and s.user_id = (select auth.uid())
    ))
  );

-- ---------- Public profile (read-only, safe columns only) -----------
-- Visitors (not signed in) never read the tables directly. They call these
-- two functions, which only return data when the owner turned sharing on,
-- and never return price or notes.

create or replace function public.get_public_profile(p_username text)
returns table (username text, display_name text, bio text)
language sql stable security definer set search_path = public as $$
  select p.username, p.display_name, p.bio
  from public.profiles p
  where p.username = lower(p_username) and p.is_public;
$$;

create or replace function public.get_public_figures(p_username text)
returns table (
  id uuid, name text, series_name text, year int,
  status public.minifig_status, condition public.minifig_condition,
  photo_path text, created_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select m.id, m.name, s.name, m.year, m.status, m.condition, m.photo_path, m.created_at
  from public.minifigs m
  join public.profiles p on p.id = m.user_id
  left join public.series s on s.id = m.series_id
  where p.username = lower(p_username) and p.is_public
  order by m.created_at desc;
$$;

grant execute on function public.get_public_profile(text) to anon, authenticated;
grant execute on function public.get_public_figures(text) to anon, authenticated;

-- ---------- Photo storage -------------------------------------------
-- Private bucket. Files live at  <user id>/<file name>.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('minifig-photos', 'minifig-photos', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "photos: read own or public" on storage.objects;
drop policy if exists "photos: upload own"         on storage.objects;
drop policy if exists "photos: update own"         on storage.objects;
drop policy if exists "photos: delete own"         on storage.objects;

create policy "photos: read own or public" on storage.objects for select
  using (
    bucket_id = 'minifig-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.profiles p
        where p.id::text = (storage.foldername(name))[1] and p.is_public
      )
    )
  );

create policy "photos: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'minifig-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "photos: update own" on storage.objects for update to authenticated
  using (bucket_id = 'minifig-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "photos: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'minifig-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
