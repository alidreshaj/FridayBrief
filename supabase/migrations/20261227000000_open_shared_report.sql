-- Lets a client open one report with the code from their link, without an account.
-- The tables stay closed to visitors: this function is the only way in.
begin;

-- "security definer" lets it read the tables that a visitor may not read.
-- The empty search_path is a safety rule: every table must be named with its schema.
create function public.get_shared_report(token text)
returns table (
  language text,
  author_name text,
  expires_at timestamptz,
  -- Null once the link has expired, so an old link never gives out the text.
  client_name text,
  week_start date,
  content jsonb
)
language sql
stable
security definer set search_path = ''
as $$
  select
    clients.language,
    users.name,
    reports.expires_at,
    case when reports.expires_at > now() then clients.name end,
    case when reports.expires_at > now() then reports.week_start end,
    case when reports.expires_at > now() then reports.content end
  from public.reports
  join public.clients on clients.id = reports.client_id
  join public.users on users.id = clients.user_id
  where reports.share_token = get_shared_report.token
    and reports.status <> 'draft';
$$;

revoke execute on function public.get_shared_report(text) from public;
grant execute on function public.get_shared_report(text) to anon, authenticated;

commit;
