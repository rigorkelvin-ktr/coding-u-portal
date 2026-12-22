-- Newer Supabase projects don't grant table access to API roles by default.
-- RLS policies still decide which rows each user sees.
grant usage on schema public to authenticated, service_role;
grant select on public.profiles, public.cohorts, public.enrollments, public.lesson_progress, public.attempts, public.retakes to authenticated;
grant insert on public.lesson_progress to authenticated;
grant select, insert, update, delete on public.drafts to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
