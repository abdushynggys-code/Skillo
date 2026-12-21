-- Independent of English placement, retakes, class badges and wallet rewards.
create table public.subject_progress (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  subject text not null check (subject in ('spanish','german','russian','arabic','cursive','javascript','cpp','csharp')),
  lesson_id text not null check (lesson_id ~ '^[a-z0-9-]{1,80}$'),
  score smallint not null,
  total smallint not null check (total > 0),
  completed_at timestamptz not null default now(),
  primary key (user_id, subject, lesson_id),
  check (score between 0 and total)
);

alter table public.subject_progress enable row level security;
revoke all on public.subject_progress from public, anon, authenticated;
grant select, insert, update on public.subject_progress to authenticated;

create policy "learners read their own subject progress" on public.subject_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "learners record their own subject progress" on public.subject_progress
  for insert to authenticated with check ((select auth.uid()) = user_id and (select private.is_approved()));
create policy "learners repeat their own subject lessons" on public.subject_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and (select private.is_approved()));
