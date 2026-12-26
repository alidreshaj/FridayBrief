-- Removes the test client from add.sql. Its repositories, commits and reports go with it.
delete from public.clients where id = '00000000-0000-4000-8000-000000000001';
