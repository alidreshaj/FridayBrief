-- Lets users delete a client, or remove a repository from one.
-- The policies from the first migration still decide whose rows: only the user's own.
-- What belongs to a deleted row goes with it ("on delete cascade"): a client takes its
-- repositories, commits and reports along, a repository only its commits.
grant delete on public.clients, public.projects to authenticated;
