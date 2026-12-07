-- Threadora onboarding: profiles table, RLS, avatar storage
-- Run once in Supabase → SQL Editor (or `supabase db push`).

-- 1. Profiles: one row per signed-in sales staff
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  phone         text,
  full_name     text,
  photo_url     text,
  first_task    text check (first_task in ('orders','stock','payments','catalogue')),
  categories    text[] not null default '{}',
  role          text not null default 'Sales staff',   -- set by the office
  area          text,                                  -- set by the office
  status        text not null default 'draft'
                check (status in ('draft','submitted','approved','rejected')),
  submitted_at  timestamptz,
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. Keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();

-- 3. Create a profile row automatically when a user signs up (email OTP)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, phone) values (new.id, new.email, new.phone)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Let the app (signed-in users) reach the table through the Data API; RLS below still limits rows
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

-- 4. Row Level Security: staff can only see / edit their own row
alter table public.profiles enable row level security;

drop policy if exists "own profile read"   on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;

create policy "own profile read" on public.profiles
  for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles
  for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Staff must not approve themselves or change office fields
create or replace function public.guard_office_fields()
returns trigger language plpgsql as $$
begin
  if auth.role() = 'authenticated' then
    new.role        := old.role;
    new.area        := old.area;
    new.approved_at := old.approved_at;
    if new.status not in ('draft','submitted') then new.status := old.status; end if;
  end if;
  return new;
end $$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
for each row execute function public.guard_office_fields();

-- 5. Storage bucket for profile photos: avatars/<user id>/...
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatar read"   on storage.objects;
drop policy if exists "avatar write"  on storage.objects;
drop policy if exists "avatar update" on storage.objects;
drop policy if exists "avatar delete" on storage.objects;

create policy "avatar read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatar write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar update" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
