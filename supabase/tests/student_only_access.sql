-- Run as the database owner after student-only migrations. Fixtures roll back.
begin;

insert into public.tutor_accounts (email) values ('student-only-a@example.invalid')
on conflict do nothing;
insert into auth.users (id, email, raw_user_meta_data) values
  ('50000000-0000-4000-8000-000000000001', 'student-only-a@example.invalid', '{}'),
  ('50000000-0000-4000-8000-000000000002', 'student-only-b@example.invalid', '{}');

do $$ begin
  if exists (
    select 1 from public.profiles
    where id in ('50000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002')
      and (role <> 'student' or not approved)
  ) then raise exception 'New accounts are not approved students'; end if;
  begin
    update public.profiles set role = 'tutor'
    where id = '50000000-0000-4000-8000-000000000001';
    raise exception 'Tutor role is still allowed';
  exception when check_violation then null;
  end;
end $$;

-- Even a historic tutor link cannot grant access to another student's data.
insert into public.tutor_students (tutor_id, user_id) values
  ('50000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002');
insert into public.lessons (id, user_id, week, title, description, objectives, activities, homework, duration, skill)
values ('student-only-private-lesson', '50000000-0000-4000-8000-000000000002', 1,
  'Private lesson', 'Private', array['Practice'], 'Practice', 'Practice', 25, 'Reading');
insert into public.vocabulary (id, user_id, student_id, word, translation, definition, example, theme, difficulty)
values ('student-only-private-word', '50000000-0000-4000-8000-000000000001',
  '50000000-0000-4000-8000-000000000002', 'private', 'private', 'private', 'private', 'test', 'A1');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"50000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
do $$ begin
  if not private.can_access(auth.uid()) or private.can_access('50000000-0000-4000-8000-000000000002')
    then raise exception 'Cross-account access survived'; end if;
  if private.is_tutor() then raise exception 'Tutor access survived'; end if;
  if not exists(select 1 from public.profiles where id = auth.uid())
    then raise exception 'Student cannot read own profile'; end if;
  if exists(select 1 from public.profiles where id = '50000000-0000-4000-8000-000000000002')
    then raise exception 'Student read another profile'; end if;
  if exists(select 1 from public.lessons where id = 'student-only-private-lesson')
    then raise exception 'Student read another private lesson'; end if;
  if exists(select 1 from public.vocabulary where id = 'student-only-private-word')
    then raise exception 'Former tutor read another student''s vocabulary'; end if;
  if has_table_privilege('authenticated', 'public.tutor_students', 'SELECT')
    or has_table_privilege('authenticated', 'public.learning_classes', 'SELECT')
    or has_table_privilege('authenticated', 'public.classroom_rooms', 'SELECT')
    then raise exception 'Legacy tutor or classroom table remains exposed'; end if;
  if has_function_privilege('authenticated', 'public.join_learning_class(text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.class_overview(uuid)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.join_live_classroom(text)', 'EXECUTE')
    then raise exception 'Legacy class RPC remains exposed'; end if;
end $$;

select set_config('request.jwt.claims',
  '{"sub":"50000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
do $$ begin
  if not exists(select 1 from public.lessons where id = 'student-only-private-lesson')
    then raise exception 'Student cannot read own lesson'; end if;
  if not exists(select 1 from public.vocabulary where id = 'student-only-private-word')
    then raise exception 'Student cannot read assigned vocabulary'; end if;
end $$;

rollback;
