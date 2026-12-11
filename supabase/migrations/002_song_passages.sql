-- Harmonica: Timestamp-Controlled Synchronised Video Learning Schema
-- Run this in Supabase SQL Editor.

-- 1. Add admin flag to existing profiles table (no table duplication)
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- 2. Store verified passage boundaries & per-chord timings
create table if not exists public.song_passages (
  id text primary key, -- e.g. 'intervals::autumn-leaves'
  lesson_id text not null,
  song_id text not null,
  song_title text not null,
  artist text not null,
  recording_version text not null default '',
  video_source text not null default 'youtube',
  youtube_id text not null,
  passage_label text not null,
  start_time numeric not null default 0,
  end_time numeric not null default 0,
  theory_title text not null default '',
  theory_explanation text not null default '',
  verification_status text not null default 'UNVERIFIED', -- UNVERIFIED | PARTIALLY_VERIFIED | VERIFIED
  chords jsonb not null default '[]'::jsonb, -- [{ id, label, notes, startTime, endTime, verified }]
  updated_at timestamptz not null default now()
);

alter table public.song_passages enable row level security;

-- Everyone can read song passages
create policy "Read song passages"
  on public.song_passages
  for select
  using (true);

-- Only admins (profiles.is_admin = true) can insert, update, or delete timings
create policy "Admin write song passages"
  on public.song_passages
  for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );
