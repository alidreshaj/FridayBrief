-- When FridayBrief writes the drafts by itself: one schedule per user.
-- Everything runs as one step: if a line fails, nothing is created.
begin;

create table public.schedules (
  user_id uuid primary key references public.users (id) on delete cascade,
  enabled boolean not null,
  -- 5 is Friday, 7 is Sunday. A report covers the week from Monday, so an earlier
  -- day would leave out the rest of the week.
  day smallint not null check (day between 5 and 7),
  -- A full hour in the user's own time zone, for example 17 in "Europe/Berlin".
  hour smallint not null check (hour between 0 and 23),
  time_zone text not null check (length(time_zone) between 1 and 64)
);

-- Visitors get nothing. Users read and save only their own schedule.
revoke all on public.schedules from anon, authenticated;
grant select, insert, update on public.schedules to authenticated;

alter table public.schedules enable row level security;

create policy "Users manage their own schedule" on public.schedules
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
