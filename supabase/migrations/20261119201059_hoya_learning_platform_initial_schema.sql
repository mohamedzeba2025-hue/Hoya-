create table if not exists public.hoya_languages (
  id text primary key,
  name text not null,
  native_name text not null,
  flag_emoji text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.hoya_courses (
  id uuid primary key default gen_random_uuid(),
  language_id text not null references public.hoya_languages(id) on delete cascade,
  title text not null,
  description text not null default '',
  level text not null default 'A1',
  duration_days integer not null default 90 check (duration_days > 0),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.hoya_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.hoya_courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hoya_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.hoya_modules(id) on delete cascade,
  title text not null,
  content text not null default '',
  vocabulary jsonb not null default '[]'::jsonb,
  grammar_notes text not null default '',
  dialogue jsonb not null default '[]'::jsonb,
  lesson_day integer,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.hoya_exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.hoya_lessons(id) on delete cascade,
  exercise_type text not null default 'multiple_choice',
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  explanation text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hoya_user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.hoya_lessons(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  score integer check (score between 0 and 100),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);

create table if not exists public.hoya_user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  streak_days integer not null default 0 check (streak_days >= 0),
  lessons_completed integer not null default 0 check (lessons_completed >= 0),
  updated_at timestamptz not null default now()
);

alter table public.hoya_languages enable row level security;
alter table public.hoya_courses enable row level security;
alter table public.hoya_modules enable row level security;
alter table public.hoya_lessons enable row level security;
alter table public.hoya_exercises enable row level security;
alter table public.hoya_user_progress enable row level security;
alter table public.hoya_user_stats enable row level security;

drop policy if exists "hoya languages readable" on public.hoya_languages;
create policy "hoya languages readable" on public.hoya_languages for select to anon, authenticated using (is_active = true);

drop policy if exists "hoya published courses readable" on public.hoya_courses;
create policy "hoya published courses readable" on public.hoya_courses for select to anon, authenticated using (is_published = true);

drop policy if exists "hoya published modules readable" on public.hoya_modules;
create policy "hoya published modules readable" on public.hoya_modules for select to anon, authenticated using (exists (select 1 from public.hoya_courses c where c.id = course_id and c.is_published = true));

drop policy if exists "hoya published lessons readable" on public.hoya_lessons;
create policy "hoya published lessons readable" on public.hoya_lessons for select to anon, authenticated using (is_published = true and exists (select 1 from public.hoya_modules m join public.hoya_courses c on c.id = m.course_id where m.id = module_id and c.is_published = true));

drop policy if exists "hoya published exercises readable" on public.hoya_exercises;
create policy "hoya published exercises readable" on public.hoya_exercises for select to anon, authenticated using (exists (select 1 from public.hoya_lessons l join public.hoya_modules m on m.id = l.module_id join public.hoya_courses c on c.id = m.course_id where l.id = lesson_id and l.is_published = true and c.is_published = true));

drop policy if exists "users read own progress" on public.hoya_user_progress;
create policy "users read own progress" on public.hoya_user_progress for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "users insert own progress" on public.hoya_user_progress;
create policy "users insert own progress" on public.hoya_user_progress for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "users update own progress" on public.hoya_user_progress;
create policy "users update own progress" on public.hoya_user_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "users read own stats" on public.hoya_user_stats;
create policy "users read own stats" on public.hoya_user_stats for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "users insert own stats" on public.hoya_user_stats;
create policy "users insert own stats" on public.hoya_user_stats for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "users update own stats" on public.hoya_user_stats;
create policy "users update own stats" on public.hoya_user_stats for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into public.hoya_languages (id, name, native_name, flag_emoji)
values ('en','English','English','🇬🇧'), ('es','Spanish','Español','🇪🇸'), ('it','Italian','Italiano','🇮🇹')
on conflict (id) do update set name=excluded.name, native_name=excluded.native_name, flag_emoji=excluded.flag_emoji;
