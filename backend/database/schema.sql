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

-- Login accounts. Only the bcrypt hash of a password is stored, never the password.
create table if not exists public.users (
  id            bigint generated always as identity primary key,
  name          text not null check (char_length(trim(name)) between 1 and 60),
  email         text not null unique check (email = lower(email)),
  role          text not null check (role in ('admin', 'teacher', 'student')),
  subject       text,
  password_hash text not null,
  created_at    timestamptz not null default now(),
  check ((role = 'teacher') = (subject is not null)) -- only teachers have a subject
);

-- Every task belongs to a subject. A teacher manages the tasks of their own subject.
alter table public.tasks
  add column if not exists subject text not null default 'General',
  add column if not exists created_by bigint references public.users (id) on delete set null;

-- Until when a task can be handed in, and if the teacher accepts it after that.
-- A student who is not done when a task closes gets "Missed" (worked out by the API, not saved).
alter table public.tasks
  add column if not exists "dueTime" time not null default '23:59',
  add column if not exists allow_late boolean not null default false;

-- Each student has their own status for a task, so one student cannot change another's.
create table if not exists public.task_progress (
  task_id      bigint not null references public.tasks (id) on delete cascade,
  student_id   bigint not null references public.users (id) on delete cascade,
  status       text not null default 'Pending' check (status in ('Pending', 'Done')),
  in_progress  boolean not null default false,
  completed_at timestamptz,
  primary key (task_id, student_id)
);

alter table public.users enable row level security;
alter table public.task_progress enable row level security;
grant select, insert, update, delete on public.users, public.task_progress to service_role;
