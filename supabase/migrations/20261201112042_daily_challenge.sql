create table private.daily_challenges (
  day date primary key, passage text not null, prompt text not null,
  options text[] not null check (cardinality(options)=4),
  correct_index integer not null check (correct_index between 0 and 3), explanation text not null
);
create table private.daily_attempts (
  user_id uuid references public.profiles(id) on delete cascade,
  day date references private.daily_challenges(day) on delete cascade,
  choice integer not null check (choice between 0 and 3), primary key(user_id, day)
);
alter table private.daily_challenges enable row level security;
alter table private.daily_attempts enable row level security;
revoke all on private.daily_challenges, private.daily_attempts from public, anon, authenticated;

create function public.today_challenge() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('day', q.day, 'passage', q.passage, 'prompt', q.prompt, 'options', q.options)
    || case when a.choice is null then '{}'::jsonb else jsonb_build_object(
      'choice',a.choice,'correctIndex',q.correct_index,'explanation',q.explanation) end
  from private.daily_challenges q left join private.daily_attempts a on q.day=a.day and a.user_id=auth.uid()
  where q.day=(now() at time zone 'UTC')::date and private.is_approved();
$$;

create function public.answer_daily_challenge(question_day date, selected integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_approved() then raise exception 'Account approval required.'; end if;
  if question_day is distinct from (now() at time zone 'UTC')::date
    then raise exception 'A new question is available. Reload the daily question.'; end if;
  if selected is null or selected not between 0 and 3 then raise exception 'Choose one answer.'; end if;
  insert into private.daily_attempts values(auth.uid(),question_day,selected) on conflict do nothing;
  return public.today_challenge();
end; $$;
revoke all on function public.today_challenge(), public.answer_daily_challenge(date,integer) from public, anon;
grant execute on function public.today_challenge(), public.answer_daily_challenge(date,integer) to authenticated;
