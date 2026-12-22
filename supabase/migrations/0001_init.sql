-- Coding U portal: initial schema
-- Run in Supabase: SQL editor > New query > paste > Run.

create type public.user_role as enum ('learner', 'instructor', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.user_role not null default 'learner',
  created_at timestamptz not null default now()
);

create table public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  program_id text not null,
  starts_on date,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  user_id uuid not null references public.profiles (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, cohort_id)
);

-- One row per finished lesson
create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, program_id, lesson_id)
);

-- One row per graded try. Written only by the server (service role).
create table public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id text not null,
  item_id text not null,
  score_pct int not null check (score_pct between 0 and 100),
  passed boolean not null,
  answers jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index attempts_user_item on public.attempts (user_id, program_id, item_id, created_at desc);

-- Extra tries granted by an instructor
create table public.retakes (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id text not null,
  item_id text not null,
  granted_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- Unsent work on a case (worksheet drafts)
create table public.drafts (
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id text not null,
  item_id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, program_id, item_id)
);

-- Helper: is the signed-in user staff?
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('instructor', 'admin'));
$$;

-- New auth users get a profile. Role comes from the invite's metadata.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'learner')
  );
  if new.raw_user_meta_data ? 'cohort_id' then
    insert into public.enrollments (user_id, cohort_id)
    values (new.id, (new.raw_user_meta_data ->> 'cohort_id')::uuid)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row-level security: learners see only their own rows; staff see all.
alter table public.profiles enable row level security;
alter table public.cohorts enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.attempts enable row level security;
alter table public.retakes enable row level security;
alter table public.drafts enable row level security;

create policy "read own profile or staff" on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy "read cohorts" on public.cohorts for select using (auth.uid() is not null);
create policy "read own enrollment or staff" on public.enrollments for select using (user_id = auth.uid() or public.is_staff());
create policy "read own progress or staff" on public.lesson_progress for select using (user_id = auth.uid() or public.is_staff());
create policy "mark own lesson" on public.lesson_progress for insert with check (user_id = auth.uid());
create policy "read own attempts or staff" on public.attempts for select using (user_id = auth.uid() or public.is_staff());
create policy "read own retakes or staff" on public.retakes for select using (user_id = auth.uid() or public.is_staff());
create policy "own drafts" on public.drafts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
-- attempts, retakes, cohorts and enrollments are written by the server with the service role key.

-- The trigger function is never called directly; is_staff only by signed-in users (inside policies).
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;
