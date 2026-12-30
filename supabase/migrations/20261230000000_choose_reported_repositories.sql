-- Lets users choose which linked repositories go into reports.
-- Every repository goes in until the user leaves it out.
begin;

alter table public.projects add column in_reports boolean not null default true;

-- Users may change only this column. The policies from the first migration still decide
-- whose rows: only the user's own.
grant update (in_reports) on public.projects to authenticated;

commit;
