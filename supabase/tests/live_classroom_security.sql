-- Run with a database-owner connection after all migrations. Fixtures roll back.
begin;
insert into public.tutor_accounts(email) values('live-tutor-a@example.invalid'),('live-tutor-b@example.invalid');
insert into auth.users(id,email,raw_user_meta_data) values
 ('10000000-0000-4000-8000-000000000001','live-student-a@example.invalid','{}'),
 ('10000000-0000-4000-8000-000000000002','live-student-b@example.invalid','{}'),
 ('10000000-0000-4000-8000-000000000003','live-tutor-a@example.invalid','{}'),
 ('10000000-0000-4000-8000-000000000004','live-tutor-b@example.invalid','{}');
-- Keep the fixture roles explicit regardless of which profile trigger is installed.
update public.profiles set role='tutor'
where id in ('10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000004');
insert into public.tutor_students(tutor_id,user_id) values
 ('10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
do $$declare created record;begin
 select * into created from public.create_live_classroom('10000000-0000-4000-8000-000000000001','week-2');
 perform set_config('test.room_id',created.room_id::text,false);
 perform set_config('test.join_code',created.join_code,false);
 update public.classroom_rooms set activity='quiz',question_id='q1',version=2 where id=created.room_id;
 if length(created.join_code)<>8 then raise exception 'Join code length invalid';end if;
 if not exists(select 1 from public.classroom_rooms where id=created.room_id) then raise exception 'Tutor cannot read own room';end if;
 if not exists(select 1 from public.classroom_join_codes where room_id=created.room_id) then raise exception 'Tutor cannot read own join code';end if;
end $$;

select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$begin
 if public.join_live_classroom(current_setting('test.join_code')) is not null then raise exception 'Student B joined Student A room';end if;
 if exists(select 1 from public.classroom_rooms where id=current_setting('test.room_id')::uuid) then raise exception 'Student B read private room';end if;
 if exists(select 1 from public.classroom_join_codes where room_id=current_setting('test.room_id')::uuid) then raise exception 'Student B read join code';end if;
 if exists(select 1 from public.classroom_participants where room_id=current_setting('test.room_id')::uuid) then raise exception 'Student B read participants';end if;
 if private.owns_live_classroom(current_setting('test.room_id')::uuid) then raise exception 'Student B passed room ownership check';end if;
end $$;

select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$begin
 if exists(select 1 from public.classroom_rooms where id=current_setting('test.room_id')::uuid) then raise exception 'Student saw room before joining';end if;
 if public.join_live_classroom('BAD0C0DE') is not null then raise exception 'Invalid code accepted';end if;
 if public.join_live_classroom(current_setting('test.join_code'))<>current_setting('test.room_id')::uuid then raise exception 'Assigned student could not join';end if;
 if not exists(select 1 from public.classroom_rooms where id=current_setting('test.room_id')::uuid) then raise exception 'Joined student cannot read room';end if;
 if not exists(select 1 from public.classroom_participants where room_id=current_setting('test.room_id')::uuid and user_id=auth.uid()) then raise exception 'Student cannot read own membership';end if;
 if exists(select 1 from public.classroom_join_codes where room_id=current_setting('test.room_id')::uuid) then raise exception 'Student read tutor-only join code';end if;
 if public.submit_classroom_response(current_setting('test.room_id')::uuid,2,'goes','20000000-0000-4000-8000-000000000001') is not true then raise exception 'Server scoring failed';end if;
 if not exists(select 1 from public.classroom_responses where room_id=current_setting('test.room_id')::uuid and is_correct) then raise exception 'Correctness not stored';end if;
 begin
   insert into public.classroom_responses(room_id,activity_version,response) values(current_setting('test.room_id')::uuid,2,'forged');
   raise exception 'Direct response insert allowed';
 exception when insufficient_privilege then null;end;
end $$;

select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
do $$begin
 if not exists(select 1 from public.classroom_participants where room_id=current_setting('test.room_id')::uuid and user_id='10000000-0000-4000-8000-000000000001') then raise exception 'Tutor cannot read participant';end if;
 if not private.owns_live_classroom(current_setting('test.room_id')::uuid) then raise exception 'Tutor failed room ownership check';end if;
end $$;

select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
do $$begin
 if exists(select 1 from public.classroom_rooms where id=current_setting('test.room_id')::uuid) then raise exception 'Teacher B read Teacher A room';end if;
 if exists(select 1 from public.classroom_join_codes where room_id=current_setting('test.room_id')::uuid) then raise exception 'Teacher B read Teacher A code';end if;
 if exists(select 1 from public.classroom_participants where room_id=current_setting('test.room_id')::uuid) then raise exception 'Teacher B read Teacher A participants';end if;
end $$;
rollback;
