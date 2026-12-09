create table if not exists public.student_help_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  usage_date date not null default (timezone('utc', now()))::date,
  request_count integer not null default 0 check (request_count between 0 and 10),
  updated_at timestamptz not null default now()
);

alter table public.student_help_usage enable row level security;
revoke all on table public.student_help_usage from anon, authenticated;

create or replace function public.consume_student_help_credit()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  today date := (timezone('utc', now()))::date;
  remaining integer;
begin
  if current_user_id is null or not exists (
    select 1 from public.profiles
    where id = current_user_id and role = 'student' and approved = true
  ) then
    return -2;
  end if;

  insert into public.student_help_usage (user_id, usage_date, request_count, updated_at)
  values (current_user_id, today, 1, now())
  on conflict (user_id) do update
  set usage_date = excluded.usage_date,
      request_count = case
        when public.student_help_usage.usage_date <> today then 1
        else public.student_help_usage.request_count + 1
      end,
      updated_at = now()
  where public.student_help_usage.usage_date <> today
     or public.student_help_usage.request_count < 10
  returning 10 - request_count into remaining;

  return coalesce(remaining, -1);
end;
$$;

revoke all on function public.consume_student_help_credit() from public, anon;
grant execute on function public.consume_student_help_credit() to authenticated;

create or replace function public.get_student_help_remaining()
returns integer
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  today date := (timezone('utc', now()))::date;
  remaining integer;
begin
  if current_user_id is null or not exists (
    select 1 from public.profiles
    where id = current_user_id and role = 'student' and approved = true
  ) then
    return -2;
  end if;

  select case when usage_date = today then 10 - request_count else 10 end
  into remaining
  from public.student_help_usage
  where user_id = current_user_id;
  return coalesce(remaining, 10);
end;
$$;

revoke all on function public.get_student_help_remaining() from public, anon;
grant execute on function public.get_student_help_remaining() to authenticated;

