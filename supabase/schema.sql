-- Chibii Meals: Supabase schema.
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Then run setup/private-seed.sql (git-ignored), which adds your two emails and Chibii's health notes.

-- 1) Who is allowed in (only these emails can read or write any data)
create table if not exists public.household_members (
  email text primary key
);

-- 2) One flexible table for everything: settings, meals, batches, weights, health, custom recipes
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('settings', 'meal', 'batch', 'weight', 'health', 'recipe', 'plan')),
  day date,
  data jsonb not null default '{}'::jsonb,
  created_by text default (auth.jwt() ->> 'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- (upgrade for databases created before the meal plan existed)
alter table public.records drop constraint if exists records_kind_check;
alter table public.records add constraint records_kind_check
  check (kind in ('settings', 'meal', 'batch', 'weight', 'health', 'recipe', 'plan'));
create index if not exists records_kind_day_idx on public.records (kind, day desc);

-- 3) Row-level security: only household members, only when signed in
alter table public.records enable row level security;
alter table public.household_members enable row level security;

create or replace function public.is_household()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.household_members
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;
revoke all on function public.is_household() from public;
grant execute on function public.is_household() to authenticated;

drop policy if exists "household select" on public.records;
drop policy if exists "household insert" on public.records;
drop policy if exists "household update" on public.records;
drop policy if exists "household delete" on public.records;
create policy "household select" on public.records for select to authenticated using (public.is_household());
create policy "household insert" on public.records for insert to authenticated with check (public.is_household());
create policy "household update" on public.records for update to authenticated using (public.is_household()) with check (public.is_household());
create policy "household delete" on public.records for delete to authenticated using (public.is_household());

drop policy if exists "see own membership" on public.household_members;
create policy "see own membership" on public.household_members for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- 4) Live updates between your two phones
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'records'
  ) then
    alter publication supabase_realtime add table public.records;
  end if;
end $$;

-- 5) Private photo storage for the stool log (never public; the app uses 1-hour signed links)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('stool-photos', 'stool-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "household read photos" on storage.objects;
drop policy if exists "household upload photos" on storage.objects;
drop policy if exists "household delete photos" on storage.objects;
create policy "household read photos" on storage.objects for select to authenticated
  using (bucket_id = 'stool-photos' and public.is_household());
create policy "household upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'stool-photos' and public.is_household());
create policy "household delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'stool-photos' and public.is_household());

-- 6) Add the two of you. Kept out of this public file: run something like this
--    (with your real emails) in the SQL Editor, or put it in setup/private-seed.sql.
-- insert into public.household_members (email) values
--   ('you@example.com'),
--   ('partner@example.com')
-- on conflict do nothing;
