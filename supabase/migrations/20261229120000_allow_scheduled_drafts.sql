-- What the scheduled job may do. It works for every user, while nobody is signed in,
-- so it connects with the secret key: the role "service_role". Row Level Security does
-- not apply to that role, so it only gets the few rights the job needs.
begin;

revoke all on public.users, public.clients, public.projects, public.commits, public.reports, public.schedules
  from service_role;

grant select on public.users, public.clients, public.projects, public.commits, public.reports, public.schedules
  to service_role;
-- It adds commits and drafts. It can never change or delete anything.
grant insert on public.commits, public.reports to service_role;

commit;
