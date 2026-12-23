-- Student Task Tracker — Supabase (PostgreSQL) schema
-- Applied to the Supabase project "student-task-tracker-finals" as migration "create_tasks_table".

create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(trim(title)) between 1 and 150),
  description text not null default '' check (char_length(description) <= 1000),
  priority    text not null default 'Medium' check (priority in ('Low','Medium','High')),
  due_date    date not null,
  status      text not null default 'Pending' check (status in ('Pending','Done')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists tasks_status_idx   on public.tasks (status);
create index if not exists tasks_due_date_idx on public.tasks (due_date);

-- keep updated_at current on every UPDATE
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

-- Row Level Security
-- The Express backend is the ONLY client of the database. It connects with the project's
-- publishable (anon) key, which lives only in the backend's environment variables and is never
-- shipped to the browser. These policies allow that backend role to perform CRUD on tasks.
alter table public.tasks enable row level security;

create policy "backend can read tasks"   on public.tasks for select to anon using (true);
create policy "backend can insert tasks" on public.tasks for insert to anon with check (true);
create policy "backend can update tasks" on public.tasks for update to anon using (true) with check (true);
create policy "backend can delete tasks" on public.tasks for delete to anon using (true);

grant select, insert, update, delete on public.tasks to anon;
