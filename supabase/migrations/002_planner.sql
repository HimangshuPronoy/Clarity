-- Migration 002: Planner & Calendar
-- Run this after 001_core_schema.sql
-- Creates: planner_events table for the Planner tab's calendar view

-- ============================================================
-- PLANNER EVENTS
-- User-created calendar events and scheduled task blocks
-- ============================================================
create table if not exists planner_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete cascade not null,
  title       text not null,
  description text,
  start_time  timestamptz not null,
  end_time    timestamptz,
  all_day     boolean default false,
  color       text default '#0077E6', -- defaults to Ocean primary
  -- Optional link back to a daily task
  task_id     uuid references daily_tasks(id) on delete set null,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table planner_events enable row level security;

create policy "Users can manage their own planner events"
  on planner_events for all
  using (auth.uid() = user_id);

create trigger update_planner_events_updated_at
  before update on planner_events
  for each row execute function public.update_updated_at();

-- Useful index to query events by date range efficiently
create index if not exists planner_events_user_start_idx
  on planner_events (user_id, start_time);
