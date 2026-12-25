-- Tables from the diagram in docs/, and who may read or change their rows.
-- Everything runs as one step: if a line fails, nothing is created.
begin;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

-- The developer. Supabase keeps the sign-in itself in auth.users; the id is the same.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  github_username text not null unique,
  created_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  language text not null,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  repo_name text not null,
  created_at timestamptz not null default now()
);

create table public.commits (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  sha text not null,
  message text not null,
  committed_at timestamptz not null,
  -- Reading GitHub twice must not save the same commit twice.
  unique (project_id, sha)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  -- Always a Monday.
  week_start date not null check (extract(isodow from week_start) = 1),
  content jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'sent')),
  share_token text unique,
  expires_at timestamptz,
  -- One report per client and week.
  unique (client_id, week_start),
  -- A draft never has a link; an approved or sent report always has one that expires.
  check ((status = 'draft') = (share_token is null)),
  check ((share_token is null) = (expires_at is null))
);

-- The unique rules above already make commits and reports quick to look up by their parent.
create index on public.clients (user_id);
create index on public.projects (client_id);

-- ---------------------------------------------------------------------------
-- 2. What the app may do at all
-- ---------------------------------------------------------------------------
-- "anon" is a visitor who is not signed in, "authenticated" is a signed-in user.
-- Visitors get nothing. Nobody can delete, because the app has no delete button.

revoke all on public.users, public.clients, public.projects, public.commits, public.reports
  from anon, authenticated;

grant select on public.users to authenticated;
grant select, insert on public.clients, public.projects, public.commits to authenticated;
grant select, insert, update on public.reports to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Row Level Security: which rows
-- ---------------------------------------------------------------------------
-- auth.uid() is the id of the signed-in user. A row is only visible, and can only
-- be saved, when it leads back to that user.

alter table public.users enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.commits enable row level security;
alter table public.reports enable row level security;

create policy "Users see themselves" on public.users
  for select to authenticated
  using (id = (select auth.uid()));

create policy "Users manage their own clients" on public.clients
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users manage projects of their clients" on public.projects
  for all to authenticated
  using (client_id in (select id from public.clients where user_id = (select auth.uid())))
  with check (client_id in (select id from public.clients where user_id = (select auth.uid())));

create policy "Users manage reports of their clients" on public.reports
  for all to authenticated
  using (client_id in (select id from public.clients where user_id = (select auth.uid())))
  with check (client_id in (select id from public.clients where user_id = (select auth.uid())));

create policy "Users manage commits of their projects" on public.commits
  for all to authenticated
  using (
    project_id in (
      select projects.id
      from public.projects
      join public.clients on clients.id = projects.client_id
      where clients.user_id = (select auth.uid())
    )
  )
  with check (
    project_id in (
      select projects.id
      from public.projects
      join public.clients on clients.id = projects.client_id
      where clients.user_id = (select auth.uid())
    )
  );

commit;
