-- Admin dashboard schema. Already applied to the club's Supabase project (ayantech-cricket).
-- Run it in the Supabase SQL editor only when setting up a fresh project.

-- Dashboard users and roles
create table public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null check (role in ('admin','manager','owner')),
  created_at timestamptz not null default now()
);

create or replace function public.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.staff where user_id = (select auth.uid())
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()))
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()) and role = 'admin')
$$;
revoke execute on function public.staff_role(), public.is_staff(), public.is_admin() from anon, public;
grant execute on function public.staff_role(), public.is_staff(), public.is_admin() to authenticated;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- Content
create table public.players (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  role text not null check (role in ('Batter','Bowler','All-rounder','Wicketkeeper')),
  jersey_number int check (jersey_number between 0 and 999),
  photo_path text, photo_width int, photo_height int,
  batting_style text, bowling_style text,
  bio text,
  stats jsonb not null default '[]'::jsonb,
  stats_label text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  opponent_name text not null,
  opponent_abbr text,
  starts_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','completed','postponed','cancelled','abandoned')),
  format text, competition text, venue text,
  status_note text,
  balls_per_over int not null default 6 check (balls_per_over between 4 and 8),
  summary text,
  result text,
  innings jsonb not null default '[]'::jsonb,
  report_slug text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  season text not null default '',
  status text not null default 'upcoming' check (status in ('upcoming','ongoing','completed')),
  starts_on date, ends_on date,
  venue text,
  details text,
  finish text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('match','story')),
  title text not null,
  caption text,
  taken_on date,
  path text not null,
  width int not null,
  height int not null,
  alt text not null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create trigger players_touch before update on public.players for each row execute function public.touch_updated_at();
create trigger matches_touch before update on public.matches for each row execute function public.touch_updated_at();
create trigger tournaments_touch before update on public.tournaments for each row execute function public.touch_updated_at();

create index matches_starts_at_idx on public.matches (starts_at);
create index media_created_idx on public.media (created_at desc);
create index media_created_by_idx on public.media (created_by);

-- Row level security: everyone can read content; only dashboard staff can change it.
alter table public.staff enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.tournaments enable row level security;
alter table public.media enable row level security;

do $$
declare t text;
begin
  foreach t in array array['players','matches','tournaments','media'] loop
    execute format('create policy "Public can read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "Staff can insert" on public.%I for insert to authenticated with check ((select public.is_staff()))', t);
    execute format('create policy "Staff can update" on public.%I for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))', t);
    execute format('create policy "Staff can delete" on public.%I for delete to authenticated using ((select public.is_staff()))', t);
  end loop;
end $$;

create policy "Staff read own row, admins read all" on public.staff for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Admins update staff" on public.staff for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete staff" on public.staff for delete to authenticated
  using ((select public.is_admin()));
-- Inserts happen server-side with the secret key only.

-- Photo storage (public read through the CDN; staff-only writes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif']);

create policy "Staff upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_staff()));
create policy "Staff update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_staff()));
create policy "Staff delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_staff()));
