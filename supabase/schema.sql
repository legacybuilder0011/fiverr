-- Fiverr Gig Optimizer — Supabase schema
-- Run this once in the Supabase SQL editor after creating a new project.

-- 1:1 with auth.users. Holds the encrypted Apify API key.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  encrypted_apify_key text,
  encrypted_apify_iv text,
  encrypted_apify_tag text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per keyword search a user performs.
create table public.searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  keyword text not null,
  created_at timestamptz not null default now()
);
create index searches_user_created_idx on public.searches (user_id, created_at desc);

-- Shared cache of scraped Fiverr results keyed by normalized keyword.
-- 24h TTL enforced in app code.
create table public.scraped_cache (
  keyword text primary key,
  raw_data jsonb not null,
  scraped_at timestamptz not null default now()
);
create index scraped_cache_scraped_at_idx on public.scraped_cache (scraped_at);

-- Generated gig assets, one row per generation.
create table public.generated_gigs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  search_id uuid not null references public.searches(id) on delete cascade,
  title text not null,
  tags text[] not null,
  description text not null,
  faqs jsonb not null,
  thumbnail_concept text not null,
  profile_bio text not null,
  created_at timestamptz not null default now()
);
create index generated_gigs_user_idx on public.generated_gigs (user_id, created_at desc);
create index generated_gigs_search_idx on public.generated_gigs (search_id);

-- Auto-create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles        enable row level security;
alter table public.searches        enable row level security;
alter table public.generated_gigs  enable row level security;
alter table public.scraped_cache   enable row level security;

create policy "profiles self read"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles self update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "searches self all"
  on public.searches for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "gigs self all"
  on public.generated_gigs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Authenticated users may read the shared cache; writes go through
-- the service role (server-side only) which bypasses RLS.
create policy "cache authed read"
  on public.scraped_cache for select
  using (auth.role() = 'authenticated');
