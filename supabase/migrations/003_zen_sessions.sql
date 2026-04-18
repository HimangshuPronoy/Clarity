-- Migration 003: Clear Mind (Zen) Sessions
-- Run this after 001_core_schema.sql
-- Creates: zen_sessions table to log mindfulness/breathing sessions

-- ============================================================
-- ZEN SESSIONS
-- Tracks completed breathing & mindfulness sessions
-- Used to display streaks and stats in the Goals + Clear Mind tabs
-- ============================================================
create table if not exists zen_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete cascade not null,
  session_type text not null check (session_type in ('breathing', 'meditation', 'focus')),
  duration_seconds int not null,
  completed_at timestamptz default now()
);

alter table zen_sessions enable row level security;

create policy "Users can manage their own zen sessions"
  on zen_sessions for all
  using (auth.uid() = user_id);

-- Index to query sessions by user and date efficiently
create index if not exists zen_sessions_user_date_idx
  on zen_sessions (user_id, completed_at);
