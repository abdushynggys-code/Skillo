create or replace function public.social_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
  with relationships as (
    select case when lo=auth.uid() then hi else lo end as peer,
      case when accepted then 'friend' when requested_by=auth.uid() then 'outgoing' else 'incoming' end as state
    from private.social_pairs where auth.uid() in (lo,hi)
    union all
    select other_id, 'blocked' from private.social_blocks where owner_id=auth.uid()
  ), people as (
    select h.user_id as id, h.handle, r.state,
      case when r.state='friend' then coalesce(w.xp,0) end as xp,
      case when r.state='friend' then coalesce(activity.lessons_completed,0) end as lessons_completed,
      case when r.state='friend' then activity.last_active end as last_active
    from relationships r
    join private.social_handles h on r.peer=h.user_id
    left join public.learning_wallets w on r.peer=w.user_id
    left join lateral (
      select count(*) filter(where c.passed and c.lesson_id not like 'review:%' and c.lesson_id not like 'challenge:%')::integer as lessons_completed,
        max(c.completed_at) filter(where c.passed) as last_active
      from public.course_completions c where c.user_id=r.peer
    ) activity on r.state='friend'
  )
  select jsonb_build_object(
    'profile', (select jsonb_build_object('handle',handle,'discoverable',discoverable)
      from private.social_handles where user_id=auth.uid()),
    'people', coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'handle',handle,'state',state,'xp',xp,
      'lessons_completed',lessons_completed,'last_active',last_active
    ) order by handle) from people), '[]'::jsonb)
  ) where private.is_approved();
$$;

revoke all on function public.social_overview() from public, anon;
grant execute on function public.social_overview() to authenticated;
