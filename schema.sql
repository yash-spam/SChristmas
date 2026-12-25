-- ============================================================
--  Sakshi's Christmas surprise — Supabase schema
--  Run this once in Supabase → SQL Editor → New query.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
--  submissions — one row per completed journey
-- ------------------------------------------------------------
create table if not exists public.submissions (
  id                      uuid primary key default gen_random_uuid(),
  session_id              uuid not null unique,
  created_at              timestamptz not null default now(),
  started_at              timestamptz,
  completed_at            timestamptz,
  status                  text not null default 'completed'
                            check (status in ('completed', 'incomplete')),
  meetup_response         text,
  disclosure_acknowledged boolean not null default false,
  user_agent              text
);

create index if not exists submissions_created_at_idx on public.submissions (created_at desc);
create index if not exists submissions_status_idx     on public.submissions (status);

-- ------------------------------------------------------------
--  question_answers — one row per question (incl. dating_apps)
-- ------------------------------------------------------------
create table if not exists public.question_answers (
  id                uuid primary key default gen_random_uuid(),
  submission_id     uuid not null references public.submissions (id) on delete cascade,
  question_key      text not null,
  selected_options  jsonb not null default '[]'::jsonb,
  written_answer    text,
  additional_comment text,
  created_at        timestamptz not null default now(),
  unique (submission_id, question_key)
);

create index if not exists question_answers_submission_idx on public.question_answers (submission_id);

-- ------------------------------------------------------------
--  section_feedback — one row per feedback section
-- ------------------------------------------------------------
create table if not exists public.section_feedback (
  id                uuid primary key default gen_random_uuid(),
  submission_id     uuid not null references public.submissions (id) on delete cascade,
  section_key       text not null,
  selected_feedback jsonb not null default '[]'::jsonb,
  written_feedback  text,
  created_at        timestamptz not null default now(),
  unique (submission_id, section_key)
);

create index if not exists section_feedback_submission_idx on public.section_feedback (submission_id);

-- ------------------------------------------------------------
--  game_activity — gifts opened + hidden stars discovered
-- ------------------------------------------------------------
create table if not exists public.game_activity (
  id            uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  game_key      text not null,
  activity_data jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  unique (submission_id, game_key)
);

create index if not exists game_activity_submission_idx on public.game_activity (submission_id);

-- ------------------------------------------------------------
--  Security
--
--  All reads and writes go through Next.js server routes using the
--  service-role key, which bypasses RLS. RLS is enabled with NO public
--  policies, so the anon/publishable key cannot read or write anything.
--
--  The REVOKE statements below also remove table privileges from the
--  public (anon) and authenticated roles, so this stays locked even if
--  the dashboard's "grant API access" / "enable RLS" defaults are off.
--  service_role is untouched and keeps full access for the server.
-- ------------------------------------------------------------
alter table public.submissions      enable row level security;
alter table public.question_answers enable row level security;
alter table public.section_feedback enable row level security;
alter table public.game_activity    enable row level security;

revoke all on public.submissions      from anon, authenticated;
revoke all on public.question_answers from anon, authenticated;
revoke all on public.section_feedback from anon, authenticated;
revoke all on public.game_activity    from anon, authenticated;
