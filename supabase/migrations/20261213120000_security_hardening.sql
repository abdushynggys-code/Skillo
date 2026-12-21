-- Security and cost hardening found in the December 2026 code review.

-- 1. Rewards: one reward per path position (not per interest) and a daily cap.
--    Retaking placement with a new interest no longer re-earns the same lessons,
--    and scripted lesson spam stops paying after 25 rewarded lessons per 24 hours.
create or replace function private.reward_learning() returns trigger language plpgsql security definer set search_path='' as $$
declare streak integer:=0; earned_coins integer; bonus integer; awarded integer; marker date:=current_date; exists_day boolean;
  path_pattern text:='^(A1|A2|B1|B2|C1|C2)-(everyday|travel|stories|school)-(unit[1-4]-day[1-7])$';
  reward_key text:=new.lesson_id;
begin
 if not new.passed or (tg_op='UPDATE' and old.passed) then return new; end if;
 perform pg_advisory_xact_lock(hashtext(new.user_id::text));
 if new.lesson_id ~ path_pattern then
  reward_key:=regexp_replace(new.lesson_id,path_pattern,'\1-path-\3');
  -- Older rewards were stored with the interest in the key; treat them as the same lesson.
  if exists(select 1 from public.reward_ledger where user_id=new.user_id
    and (event_key=reward_key or (event_key ~ path_pattern and regexp_replace(event_key,path_pattern,'\1-path-\3')=reward_key))) then
   return new;
  end if;
 end if;
 if (select count(*) from public.reward_ledger where user_id=new.user_id and created_at>now()-interval '24 hours')>=25 then return new; end if;
 marker:=(now() at time zone new.learner_timezone)::date;
 if not exists(select 1 from public.reward_ledger where user_id=new.user_id and (created_at at time zone new.learner_timezone)::date=marker) then marker:=marker-1;streak:=1;end if;
 loop
 select exists(select 1 from public.reward_ledger where user_id=new.user_id and (created_at at time zone new.learner_timezone)::date=marker) into exists_day;
 exit when not exists_day or streak>=20;
 streak:=streak+1;marker:=marker-1;
 end loop;
 bonus:=least(20,streak*2)+case when new.total>0 and new.score=new.total then 20 else 0 end;
 if exists(select 1 from public.lesson_runs where user_id=new.user_id and lesson_id=new.lesson_id and finished and started_at between now()-interval '3 minutes' and now()-interval '45 seconds') then bonus:=bonus+10;end if;
 awarded:=new.xp+bonus;earned_coins:=greatest(1,awarded/10)+least(5,streak/3);
 insert into public.reward_ledger(user_id,event_key,xp,coins) values(new.user_id,reward_key,awarded,earned_coins) on conflict do nothing;
 if not found then return new;end if;
 insert into public.learning_wallets(user_id,xp,coins) values(new.user_id,awarded,earned_coins) on conflict(user_id) do update set xp=public.learning_wallets.xp+excluded.xp,coins=public.learning_wallets.coins+excluded.coins,updated_at=now();
 return new;
end $$;

create index if not exists reward_ledger_user_created_idx on public.reward_ledger(user_id, created_at);

-- 2. Class overview: classmates still see name, XP, level and work counts (the leaderboard),
--    but only the tutor and the learner themself see skill levels, interest and the AI summary.
create or replace function public.class_overview(class_uuid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare room public.learning_classes; members jsonb; work jsonb;
begin
  select * into room from public.learning_classes
  where id = class_uuid and (user_id = auth.uid() or private.in_class(id));
  if room.id is null then raise exception 'Class not found or access denied'; end if;

  select coalesce(jsonb_agg(to_jsonb(roster) order by roster.xp desc, roster.name, roster.user_id), '[]'::jsonb)
  into members from (
    select p.id as user_id, coalesce(nullif(trim(p.full_name), ''), 'Learner') as name,
      coalesce(w.xp, 0) as xp, coalesce(cp.placement->>'level', '') as course_level,
      case when room.user_id = auth.uid() or p.id = auth.uid() then cp.placement->'skill_levels' end as skill_levels,
      case when room.user_id = auth.uid() or p.id = auth.uid() then cp.placement#>>'{settings,interest}' end as course_interest,
      case when room.user_id = auth.uid() or p.id = auth.uid() then cp.placement#>>'{personalization,summary}' end as personalization_summary,
      (select count(*) from public.homework_assignments h where h.class_id = room.id and h.user_id = p.id
        and exists(select 1 from public.homework_submissions s where s.homework_id = h.id and s.user_id = p.id)) as completed,
      (select count(*) from public.homework_assignments h where h.class_id = room.id and h.user_id = p.id
        and not exists(select 1 from public.homework_submissions s where s.homework_id = h.id and s.user_id = p.id)) as pending
    from public.class_members m
    join public.profiles p on p.id = m.user_id
    left join public.learning_wallets w on w.user_id = p.id
    left join public.course_profiles cp on cp.user_id = p.id
    where m.class_id = room.id
  ) roster;

  select coalesce(jsonb_agg(to_jsonb(tasks) order by tasks.due_at, tasks.title, tasks.name), '[]'::jsonb)
  into work from (
    select h.id, h.user_id, coalesce(nullif(trim(p.full_name), ''), 'Learner') as name,
      h.title, h.instructions, h.practice_path, h.due_at, s.submitted_at,
      case when s.id is not null then 'submitted' when h.due_at < current_date then 'overdue' else 'pending' end as status
    from public.homework_assignments h
    join public.profiles p on p.id = h.user_id
    left join public.homework_submissions s on s.homework_id = h.id and s.user_id = h.user_id
    where h.class_id = room.id and (room.user_id = auth.uid() or h.user_id = auth.uid())
  ) tasks;
  return jsonb_build_object('members', members, 'work', work);
end $$;

-- 3. AI cost guard: keep 12 requests per minute and add 150 requests per UTC day per account.
alter table public.ai_request_windows
  add column if not exists usage_date date not null default (timezone('utc', now()))::date,
  add column if not exists day_count integer not null default 0 check (day_count >= 0);

create or replace function public.consume_ai_request()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  today date := (timezone('utc', now()))::date;
  accepted boolean := false;
begin
  if current_user_id is null then
    return false;
  end if;

  insert into public.ai_request_windows as limits (user_id, window_started_at, request_count, usage_date, day_count)
  values (current_user_id, clock_timestamp(), 1, today, 1)
  on conflict (user_id) do update
    set window_started_at = case
          when limits.window_started_at <= clock_timestamp() - interval '1 minute' then clock_timestamp()
          else limits.window_started_at
        end,
        request_count = case
          when limits.window_started_at <= clock_timestamp() - interval '1 minute' then 1
          else limits.request_count + 1
        end,
        usage_date = today,
        day_count = case when limits.usage_date <> today then 1 else limits.day_count + 1 end
    where (limits.window_started_at <= clock_timestamp() - interval '1 minute' or limits.request_count < 12)
      and (limits.usage_date <> today or limits.day_count < 150)
  returning true into accepted;

  return coalesce(accepted, false);
end;
$$;

revoke all on function public.consume_ai_request() from public, anon;
grant execute on function public.consume_ai_request() to authenticated;

-- 4. Give a Student Help credit back when Gemini fails to answer.
create or replace function public.refund_student_help_credit()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  remaining integer;
begin
  update public.student_help_usage
  set request_count = request_count - 1, updated_at = now()
  where user_id = auth.uid()
    and usage_date = (timezone('utc', now()))::date
    and request_count > 0
  returning 10 - request_count into remaining;
  return coalesce(remaining, -1);
end;
$$;

revoke all on function public.refund_student_help_credit() from public, anon;
grant execute on function public.refund_student_help_credit() to authenticated;

-- 5. Daily challenge: a short claim row so only one isolate generates per day and
--    failures back off for five minutes instead of retrying on every page load.
create table if not exists private.daily_challenge_claims (
  day date primary key,
  claimed_at timestamptz not null default now()
);
revoke all on table private.daily_challenge_claims from public, anon, authenticated;

-- 6. Faster class roster lookups.
create index if not exists class_members_class_id_idx on public.class_members(class_id);

-- 7. The keep-awake ping reads public.entries with the anon key; RLS still returns no rows.
grant select on public.entries to anon, authenticated;
