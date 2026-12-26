-- Test data for trying the app before it reads GitHub and writes drafts itself.
-- Adds one client with two repositories, this week's commits and two reports.
-- Run it by hand in the SQL Editor, after signing in to the app once.
-- remove.sql takes it away again.
do $$
declare
  owner_id uuid;
  test_client uuid := '00000000-0000-4000-8000-000000000001';
  shop uuid := gen_random_uuid();
  admin uuid := gen_random_uuid();
  -- The app counts weeks from Monday 00:00 UTC.
  this_week date := date_trunc('week', now() at time zone 'utc')::date;
  monday timestamptz := this_week::timestamp at time zone 'utc';
begin
  select id into owner_id from public.users where github_username = 'alidreshaj';
  if owner_id is null then
    raise exception 'No user with this GitHub username. Sign in to the app once, then run this again.';
  end if;

  insert into public.clients (id, user_id, name, language)
  values (test_client, owner_id, 'Acme GmbH (test)', 'de');

  insert into public.projects (id, client_id, repo_name)
  values (shop, test_client, 'acme-shop'), (admin, test_client, 'acme-admin');

  -- Some messages are deliberately vague, like real commit history.
  insert into public.commits (project_id, sha, message, committed_at)
  values
    (shop, 'a1f9c2e', 'fix payment timeout', monday + interval '9 hours'),
    (shop, '7bd04a1', 'add order confirmation email', monday + interval '8 hours'),
    (shop, 'c3e8812', 'wip', monday + interval '7 hours'),
    (admin, 'f02a9bd', 'export orders to CSV', monday + interval '6 hours');

  insert into public.reports (client_id, week_start, status, share_token, expires_at, content)
  values
    (test_client, this_week, 'draft', null, null, '{
      "summary": "Diese Woche haben wir den Bezahlvorgang stabiler gemacht und die Verwaltung erweitert.",
      "sections": [
        {
          "title": "acme-shop",
          "items": [
            "Wir haben das Problem behoben, bei dem die Zahlung abgebrochen wurde.",
            "Kunden erhalten jetzt eine Bestellbestätigung per E-Mail."
          ]
        },
        { "title": "acme-admin", "items": ["Bestellungen können jetzt als CSV-Datei exportiert werden."] }
      ]
    }'),
    (test_client, this_week - 7, 'approved', gen_random_uuid()::text, now() + interval '30 days', '{
      "summary": "Letzte Woche haben wir die Anmeldung verbessert.",
      "sections": [
        { "title": "acme-shop", "items": ["Sie können Ihr Passwort jetzt selbst zurücksetzen."] }
      ]
    }');
end $$;
