create table if not exists public.ai_request_windows (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default clock_timestamp(),
  request_count integer not null default 1 check (request_count > 0)
);

alter table public.ai_request_windows enable row level security;
revoke all on table public.ai_request_windows from anon, authenticated;

create or replace function public.consume_ai_request()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  accepted boolean := false;
begin
  if current_user_id is null then
    return false;
  end if;

  insert into public.ai_request_windows as limits (user_id, window_started_at, request_count)
  values (current_user_id, clock_timestamp(), 1)
  on conflict (user_id) do update
    set window_started_at = case
          when limits.window_started_at <= clock_timestamp() - interval '1 minute' then clock_timestamp()
          else limits.window_started_at
        end,
        request_count = case
          when limits.window_started_at <= clock_timestamp() - interval '1 minute' then 1
          else limits.request_count + 1
        end
    where limits.window_started_at <= clock_timestamp() - interval '1 minute'
       or limits.request_count < 12
  returning true into accepted;

  return coalesce(accepted, false);
end;
$$;

revoke all on function public.consume_ai_request() from public, anon;
grant execute on function public.consume_ai_request() to authenticated;
