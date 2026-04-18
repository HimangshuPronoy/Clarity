-- Migration 005: Clarity Feature + Daily Tasks Enhancement
-- Run this after 004_google_oauth_setup.sql
-- Creates: raw_thoughts, clarified_ideas tables for the Clarity feature
-- Alters: daily_tasks to add estimated_minutes, energy_level, time_block columns

-- ============================================================
-- DAILY TASKS ENHANCEMENT
-- Add columns the app already uses but aren't in the schema
-- ============================================================
alter table daily_tasks
  add column if not exists estimated_minutes int default 25,
  add column if not exists energy_level text default 'Medium' check (energy_level in ('Low', 'Medium', 'High')),
  add column if not exists time_block text default null check (time_block in ('Morning', 'Afternoon', 'Evening'));


-- ============================================================
-- RAW THOUGHTS
-- Daily chaotic thoughts logged by the user into "The Vault"
-- These accumulate over the week and get synthesized
-- ============================================================
create table if not exists raw_thoughts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete cascade not null,
  content     text not null,
  created_at  timestamptz default now()
);

alter table raw_thoughts enable row level security;

create policy "Users can manage their own raw thoughts"
  on raw_thoughts for all
  using (auth.uid() = user_id);

-- Index to efficiently query recent thoughts for weekly synthesis
create index if not exists raw_thoughts_user_date_idx
  on raw_thoughts (user_id, created_at desc);


-- ============================================================
-- CLARIFIED IDEAS
-- AI-synthesized concepts (from weekly synthesis or instant clarify)
-- ============================================================
create table if not exists clarified_ideas (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references profiles(id) on delete cascade not null,
  source_type     text not null default 'instant' check (source_type in ('instant', 'weekly')),
  raw_input       text, -- original text for instant, NULL for weekly
  core_concept    text not null,
  actionable_steps jsonb default '[]',
  potential_pitfalls jsonb default '[]',
  created_at      timestamptz default now()
);

alter table clarified_ideas enable row level security;

create policy "Users can manage their own clarified ideas"
  on clarified_ideas for all
  using (auth.uid() = user_id);

create index if not exists clarified_ideas_user_date_idx
  on clarified_ideas (user_id, created_at desc);
