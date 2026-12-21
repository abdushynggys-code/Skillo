-- Keep learning records while removing tutor access from every account.
update public.profiles
set role = 'student', approved = true
where role <> 'student' or not approved;

alter table public.profiles alter column approved set default true;
alter table public.profiles add constraint profiles_student_only check (role = 'student');

-- New accounts no longer inherit a tutor role from the legacy email allowlist.
create or replace function private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role, approved)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'student',
    true
  );
  return new;
end;
$$;

-- Historic tutor links must never grant access to another learner's records.
create or replace function private.can_access(student_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select auth.uid() = student_id $$;

create or replace function private.is_tutor()
returns boolean language sql stable security definer set search_path = ''
as $$ select false $$;

-- Old invitations and tutor links remain stored, but cannot be read or extended.
revoke all on public.tutor_students, public.student_invitations from authenticated;
revoke execute on function public.approve_student(text), public.tutor_course_reports() from authenticated;

-- Learning content is now public course content or the learner's own material.
do $$
declare content_table text;
begin
  foreach content_table in array array[
    'lessons', 'quiz_questions', 'reading_passages', 'reading_questions', 'writing_assignments'
  ] loop
    execute format('drop policy if exists "read learning content" on public.%I', content_table);
    execute format(
      'create policy "read own or shared learning content" on public.%I for select to authenticated using (private.is_approved() and (user_id is null or user_id = auth.uid()))',
      content_table
    );
  end loop;
end $$;

drop policy if exists "read scoped vocabulary" on public.vocabulary;
create policy "read own or shared vocabulary" on public.vocabulary
for select to authenticated
using (
  private.is_approved()
  and (
    student_id = auth.uid()
    or (student_id is null and class_id is null and (user_id is null or user_id = auth.uid()))
  )
);

-- Classrooms and classes are paused. Keep their records for a future design,
-- but block direct table queries and security-definer RPCs from student accounts.
revoke all on public.learning_classes, public.class_members, public.class_monthly_badges,
  public.classroom_rooms, public.classroom_responses, public.classroom_join_codes,
  public.classroom_participants, public.classroom_join_attempts from authenticated;
revoke all on public.ai_source_books, public.ai_course_imports from authenticated;

revoke execute on function
  public.join_learning_class(text),
  public.assign_class_work(uuid,text,text,date,text),
  public.assign_group_work(uuid,uuid[],text,text,date,text),
  public.class_overview(uuid),
  public.delete_learning_class(uuid),
  public.update_class_work(uuid,text,text,date),
  public.monthly_badge_candidates(uuid,date),
  public.award_monthly_class_badge(uuid,uuid,date),
  public.create_live_classroom(uuid,text),
  public.join_live_classroom(text),
  public.submit_classroom_response(uuid,integer,text,uuid),
  public.personalize_student_course(uuid,uuid,jsonb,text,text,date,text),
  public.personalize_student_course_v2(uuid,uuid,jsonb,jsonb,text,text,date,text)
from authenticated;
