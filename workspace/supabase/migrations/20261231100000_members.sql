-- BrandOn Studio: one login per person, step 1. Links each Supabase login to a person on the team.
-- The app can only read its own row. Rows are written by the "accounts" function and by hand in the SQL Editor,
-- so nobody can give themselves a role here, unlike the "people" records in docs.
-- Nothing else changes: the shared studio login and the rules on docs stay as they are until step 4.
create table if not exists public.members (
  person_id   text        primary key,                 -- same id as docs col='people'
  user_id     uuid        unique references auth.users(id) on delete set null,
  email       text        unique check (email = lower(email)),
  role        text        not null check (role in ('pm','designer','video','exec')),
  admin       boolean     not null default false,      -- only ever set by hand, never by the app
  must_change boolean     not null default true,       -- signed in with a temporary password: choose your own first
  created_at  timestamptz not null default now()
);
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update, delete on public.members to service_role;
drop policy if exists "own row" on public.members;
create policy "own row" on public.members for select to authenticated using (user_id = (select auth.uid()));
