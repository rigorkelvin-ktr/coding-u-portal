-- Run after 0001_init.sql. Creates the first cohort.
insert into public.cohorts (name, program_id, starts_on)
values ('January 2027', 'profee-sds', '2026-12-28');

-- After you sign in once with your own email, make yourself admin:
-- update public.profiles set role = 'admin', full_name = 'Kelvin Rigor' where email = 'YOUR-EMAIL';
