-- ============================================================
-- Task App — esquema inicial
-- ============================================================

create type public.task_type as enum ('task', 'bug');
create type public.task_status as enum ('todo', 'in_progress', 'done');
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');

-- ------------------------------------------------------------
-- Perfiles
-- ------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null default '',
  display_name text not null default 'Usuario',
  created_at   timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Proyectos
-- ------------------------------------------------------------
create table public.projects (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  description text,
  color       text not null default 'blue'
              check (color in ('blue', 'violet', 'green', 'amber', 'rose')),
  archived    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Tareas
-- ------------------------------------------------------------
create table public.tasks (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  created_by   uuid not null references public.profiles (id) default auth.uid(),
  title        text not null check (char_length(title) between 1 and 200),
  description  text not null default '',
  type         public.task_type     not null default 'task',
  status       public.task_status   not null default 'todo',
  priority     public.task_priority not null default 'medium',
  position     double precision     not null default 0,
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Subtareas
-- ------------------------------------------------------------
create table public.subtasks (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 200),
  done       boolean not null default false,
  position   double precision not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Índices
-- ------------------------------------------------------------
create index projects_owner_id_idx on public.projects (owner_id);
create index tasks_board_idx on public.tasks (project_id, status, position);
create index subtasks_task_idx on public.subtasks (task_id, position);

-- ------------------------------------------------------------
-- Triggers
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      split_part(coalesce(new.email, 'usuario'), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

create or replace function public.set_task_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'done' and old.status is distinct from 'done' then
    new.completed_at = now();
  elsif new.status <> 'done' then
    new.completed_at = null;
  end if;
  return new;
end;
$$;

create trigger tasks_set_completed_at
  before update of status on public.tasks
  for each row execute function public.set_task_completed_at();

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.subtasks enable row level security;

-- Perfiles: cada usuario ve y edita únicamente el suyo.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Proyectos: CRUD del propietario.
create policy "projects_select_own"
  on public.projects for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "projects_insert_own"
  on public.projects for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "projects_update_own"
  on public.projects for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "projects_delete_own"
  on public.projects for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- Tareas: acceso derivado del propietario del proyecto.
create policy "tasks_select_own"
  on public.tasks for select
  to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "tasks_insert_own"
  on public.tasks for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
    and created_by = (select auth.uid())
  );

create policy "tasks_update_own"
  on public.tasks for update
  to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

create policy "tasks_delete_own"
  on public.tasks for delete
  to authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_id and p.owner_id = (select auth.uid())
  ));

-- Subtareas: acceso derivado de tarea → proyecto → propietario.
create policy "subtasks_select_own"
  on public.subtasks for select
  to authenticated
  using (exists (
    select 1
    from public.tasks t
    join public.projects p on p.id = t.project_id
    where t.id = task_id and p.owner_id = (select auth.uid())
  ));

create policy "subtasks_insert_own"
  on public.subtasks for insert
  to authenticated
  with check (exists (
    select 1
    from public.tasks t
    join public.projects p on p.id = t.project_id
    where t.id = task_id and p.owner_id = (select auth.uid())
  ));

create policy "subtasks_update_own"
  on public.subtasks for update
  to authenticated
  using (exists (
    select 1
    from public.tasks t
    join public.projects p on p.id = t.project_id
    where t.id = task_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1
    from public.tasks t
    join public.projects p on p.id = t.project_id
    where t.id = task_id and p.owner_id = (select auth.uid())
  ));

create policy "subtasks_delete_own"
  on public.subtasks for delete
  to authenticated
  using (exists (
    select 1
    from public.tasks t
    join public.projects p on p.id = t.project_id
    where t.id = task_id and p.owner_id = (select auth.uid())
  ));

-- ------------------------------------------------------------
-- Permisos de la Data API
-- ------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.profiles, public.projects, public.tasks, public.subtasks
  to authenticated;

revoke all
  on public.profiles, public.projects, public.tasks, public.subtasks
  from anon;
