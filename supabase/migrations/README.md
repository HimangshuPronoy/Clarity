# Supabase Migrations

This folder contains all database migrations for the Clarity app.
Run them **in order** by copying each file's contents into the
[Supabase SQL Editor](https://supabase.com/dashboard/project/pfzsahqoqchfyecsjosw/sql/new).

---

## Migration Order

| File | Description | Run? |
|---|---|---|
| `001_core_schema.sql` | Profiles, Strategies, Milestones, Daily Tasks + RLS + triggers | ⬜ |
| `002_planner.sql` | Planner events / calendar entries | ⬜ |
| `003_zen_sessions.sql` | Clear Mind breathing & meditation session logs | ⬜ |
| `004_google_oauth_setup.sql` | **Read-only** — instructions for enabling Google OAuth | ⬜ |
| `005_clarity_feature.sql` | Raw Thoughts vault, Clarified Ideas, daily_tasks enhancements | ⬜ |

---

## Schema Diagram

auth.users (managed by Supabase)
    │
    └─► profiles          (1:1 with auth.users)
            │
            ├─► strategies          (1 active strategy per user)
            │       │
            │       ├─► milestones    (3–5 rows per strategy)
            │       └─► daily_tasks   (5+ rows per strategy)
            │
            ├─► planner_events       (many per user)
            ├─► zen_sessions         (many per user)
            ├─► raw_thoughts         (daily vault entries)
            └─► clarified_ideas      (weekly/instant AI concepts)
```

---

## Row Level Security (RLS)

All tables have RLS enabled. Every policy uses `auth.uid()` to ensure
users can only ever read and write their own data.

---

## Google OAuth Notes

See `004_google_oauth_setup.sql` for step-by-step setup instructions.
Google OAuth requires a **development build** — it does not work with Expo Go.
