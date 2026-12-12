-- Harmonica: Personalised Learner Onboarding & Preferences
-- Extends public.profiles with self-reported experience, instruments, goals,
-- onboarding completion state, and a modular adaptive_profile hook.

alter table public.profiles
  add column if not exists skill_level text check (skill_level in ('beginner', 'intermediate', 'expert')),
  add column if not exists instruments text[] not null default '{}',
  add column if not exists learning_goals text[] not null default '{}',
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists adaptive_profile jsonb not null default '{}'::jsonb;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
