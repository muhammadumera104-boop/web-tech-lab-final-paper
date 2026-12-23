-- Run this in Supabase: SQL Editor > New query > Run.
-- It is safe to run again: it only adds what is missing.

create table if not exists public.tasks (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '',
  priority    text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  "dueDate"   date not null,
  status      text not null default 'Pending' check (status in ('Pending', 'Done')),
  created_at  timestamptz not null default now()
);

-- Columns for categories, tags, the Kanban board and analytics.
alter table public.tasks
  add column if not exists category text not null default 'Other'
    check (category in ('Assignment', 'Quiz', 'Project', 'Exam', 'Other')),
  add column if not exists tags text[] not null default '{}',
  add column if not exists in_progress boolean not null default false,
  add column if not exists completed_at timestamptz;

-- Close the table to the public, then allow only the backend (secret key).
alter table public.tasks enable row level security;
grant select, insert, update, delete on public.tasks to service_role;
