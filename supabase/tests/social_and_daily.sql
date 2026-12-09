-- Local database-owner regression test. Disposable accounts and attempts roll back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
 ('30000000-0000-4000-8000-000000000001','social-a@example.invalid','{}'),
 ('30000000-0000-4000-8000-000000000002','social-b@example.invalid','{}');
update public.profiles set approved=true where id in ('30000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000002');
insert into private.daily_challenges values ((now() at time zone 'utc')::date,
 'Fixture passage','Fixture question',array['one','two','three','four'],2,'Fixture explanation')
 on conflict(day) do update set correct_index=2;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select public.set_social_handle('first_handle', true);
do $$ begin
 assert not exists(select 1 from public.social_lookup('second_handle'));
 assert not (public.today_challenge() ? 'correctIndex');
 assert not (public.today_challenge() ? 'explanation');
 assert (public.answer_daily_challenge((now() at time zone 'utc')::date,2)->>'choice')='2';
 assert (public.answer_daily_challenge((now() at time zone 'utc')::date,0)->>'choice')='2', 'First answer must be final';
 assert public.today_challenge() ? 'explanation';
 begin
   perform correct_index from private.daily_challenges;
   raise exception 'Direct answer key read allowed';
 exception when insufficient_privilege then null; end;
 begin
   perform * from private.social_handles;
   raise exception 'Direct handle directory read allowed';
 exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select public.set_social_handle('second_handle', false);
do $$ begin
 assert not (public.today_challenge() ? 'explanation');
 assert public.today_challenge()->>'day'=(now() at time zone 'utc')::date::text;
 assert exists(select 1 from public.social_lookup('FIRST_HANDLE'));
end $$;
select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ begin
 assert not exists(select 1 from public.social_lookup('second_handle')), 'Opt-out must hide handle';
end $$;
select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select public.set_social_handle('second_handle', true);
select public.social_action('30000000-0000-4000-8000-000000000001','request');
do $$ begin
 assert public.social_overview()->'people'->0->>'state'='outgoing';
 begin
   perform public.social_action('30000000-0000-4000-8000-000000000001','accept');
   raise exception 'Sender accepted own request';
 exception when raise_exception then if sqlerrm <> 'Request is no longer available.' then raise; end if; end;
end $$;
select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ begin
 assert public.social_overview()->'people'->0->>'state'='incoming';
 perform public.social_action('30000000-0000-4000-8000-000000000002','accept');
 assert public.social_overview()->'people'->0->>'state'='friend';
 perform public.social_action('30000000-0000-4000-8000-000000000002','remove');
 assert jsonb_array_length(public.social_overview()->'people')=0;
 assert exists(select 1 from public.social_lookup('second_handle'));
 perform public.social_action('30000000-0000-4000-8000-000000000002','block');
 assert public.social_overview()->'people'->0->>'state'='blocked';
end $$;
select set_config('request.jwt.claims','{"sub":"30000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$ begin
 assert not exists(select 1 from public.social_lookup('first_handle'));
 assert jsonb_array_length(public.social_overview()->'people')=0;
 begin
   perform public.social_action('30000000-0000-4000-8000-000000000001','request');
   raise exception 'Blocked request accepted';
 exception when raise_exception then if sqlerrm <> 'This handle is unavailable.' then raise; end if; end;
end $$;
set local role anon;
do $$ begin
 begin
   perform public.social_overview();
   raise exception 'Anonymous workspace read allowed';
 exception when insufficient_privilege then null; end;
end $$;
rollback;
