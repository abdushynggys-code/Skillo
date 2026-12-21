-- Each scan belongs to one learner. Photos are processed by AI and are never stored.
create table public.student_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  extracted_text text not null check (char_length(extracted_text) <= 6000),
  summary text not null check (char_length(summary) between 1 and 1200),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 2 and 5 and pg_column_size(questions) <= 12000),
  vocabulary jsonb not null default '[]'::jsonb check (jsonb_typeof(vocabulary) = 'array' and jsonb_array_length(vocabulary) <= 10 and pg_column_size(vocabulary) <= 8000),
  created_at timestamptz not null default now()
);

create index student_scans_user_recent_idx on public.student_scans (user_id, created_at desc);
alter table public.student_scans enable row level security;

create policy student_scans_read_own on public.student_scans
  for select to authenticated using (user_id = (select auth.uid()));
create policy student_scans_insert_own on public.student_scans
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'student' and approved = true)
  );
create policy student_scans_delete_own on public.student_scans
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.student_scans from anon, authenticated;
grant select, insert, delete on public.student_scans to authenticated;

create table public.student_scan_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  usage_date date not null default (timezone('utc', now()))::date,
  request_count integer not null default 0 check (request_count between 0 and 10),
  updated_at timestamptz not null default now()
);

alter table public.student_scan_usage enable row level security;
revoke all on public.student_scan_usage from anon, authenticated;

create or replace function public.consume_student_scan_credit()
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

  insert into public.student_scan_usage (user_id, usage_date, request_count, updated_at)
  values (current_user_id, today, 1, now())
  on conflict (user_id) do update
  set usage_date = excluded.usage_date,
      request_count = case
        when public.student_scan_usage.usage_date <> today then 1
        else public.student_scan_usage.request_count + 1
      end,
      updated_at = now()
  where public.student_scan_usage.usage_date <> today
     or public.student_scan_usage.request_count < 10
  returning 10 - request_count into remaining;

  return coalesce(remaining, -1);
end;
$$;

create or replace function public.get_student_scan_remaining()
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
  from public.student_scan_usage
  where user_id = current_user_id;
  return coalesce(remaining, 10);
end;
$$;

revoke all on function public.consume_student_scan_credit() from public, anon;
revoke all on function public.get_student_scan_remaining() from public, anon;
grant execute on function public.consume_student_scan_credit() to authenticated;
grant execute on function public.get_student_scan_remaining() to authenticated;
