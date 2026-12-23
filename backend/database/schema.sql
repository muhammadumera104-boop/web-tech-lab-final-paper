-- Run this once in Supabase: SQL Editor > New query > Run.

create table if not exists public.tasks (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '',
  priority    text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  "dueDate"   date not null,
  status      text not null default 'Pending' check (status in ('Pending', 'Done')),
  created_at  timestamptz not null default now()
);

-- Close the table to the public, then allow only the backend (secret key).
alter table public.tasks enable row level security;
grant select, insert, update, delete on public.tasks to service_role;
