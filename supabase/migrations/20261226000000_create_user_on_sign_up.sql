-- When someone signs in for the first time, Supabase adds them to auth.users.
-- This adds the matching row to public.users, with their name from GitHub.
begin;

-- "security definer" lets it write to public.users, which the app itself may only read.
-- The empty search_path is a safety rule: every table must be named with its schema.
create function public.create_user_on_sign_up()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, name, email, github_username)
  values (
    new.id,
    -- The full name is optional on GitHub.
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.raw_user_meta_data ->> 'user_name'),
    new.email,
    new.raw_user_meta_data ->> 'user_name'
  );
  return new;
end;
$$;

-- Only the trigger below may run it.
revoke execute on function public.create_user_on_sign_up() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_user_on_sign_up();

commit;
