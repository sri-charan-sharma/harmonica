-- Harmonica: Per-user Real Songs Progress Persistence
-- Run this in Supabase SQL Editor. Preserves all existing tables & user data.

create table if not exists public.song_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  submodule_id text not null,
  song_id text not null,
  song_played boolean not null default false,
  chords_explored boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, submodule_id, song_id)
);

alter table public.song_progress enable row level security;

create policy "Users manage own song progress"
  on public.song_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
