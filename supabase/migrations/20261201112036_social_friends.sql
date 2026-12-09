-- Private storage. Only narrowly scoped RPCs expose handles to approved learners.
create table private.social_handles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z][a-z0-9_]{2,23}$'),
  discoverable boolean not null default false
);
create table private.social_pairs (
  lo uuid references private.social_handles(user_id) on delete cascade,
  hi uuid references private.social_handles(user_id) on delete cascade,
  requested_by uuid not null,
  accepted boolean not null default false,
  primary key(lo, hi), check (lo < hi and requested_by in (lo, hi))
);
create index social_pairs_hi on private.social_pairs(hi);
create table private.social_blocks (
  owner_id uuid references private.social_handles(user_id) on delete cascade,
  other_id uuid references private.social_handles(user_id) on delete cascade,
  primary key(owner_id, other_id), check (owner_id <> other_id)
);
alter table private.social_handles enable row level security;
alter table private.social_pairs enable row level security;
alter table private.social_blocks enable row level security;
revoke all on private.social_handles, private.social_pairs, private.social_blocks from public, anon, authenticated;

create function public.set_social_handle(wanted text, searchable boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_approved() then raise exception 'Account approval required.'; end if;
  if wanted is null or lower(trim(wanted)) !~ '^[a-z][a-z0-9_]{2,23}$' then
    raise exception 'Use 3–24 letters, digits or underscores, starting with a letter.';
  end if;
  insert into private.social_handles values (auth.uid(), lower(trim(wanted)), coalesce(searchable,false))
  on conflict(user_id) do update set handle = excluded.handle, discoverable = excluded.discoverable;
exception when unique_violation then raise exception 'This handle is unavailable.';
end; $$;

create function public.social_lookup(wanted text) returns table(id uuid, handle text)
language sql stable security definer set search_path = '' as $$
  select h.user_id, h.handle from private.social_handles h
  where private.is_approved() and exists(select 1 from private.social_handles where user_id=auth.uid())
    and h.handle = lower(trim(wanted)) and h.discoverable and h.user_id <> auth.uid()
    and exists(select 1 from public.profiles p where p.id=h.user_id and p.approved)
    and not exists(select 1 from private.social_pairs
      where lo=least(h.user_id, auth.uid()) and hi=greatest(h.user_id, auth.uid()))
    and not exists(select 1 from private.social_blocks where
      (owner_id=auth.uid() and other_id=h.user_id) or (owner_id=h.user_id and other_id=auth.uid()));
$$;

create function public.social_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'profile', (select jsonb_build_object('handle',handle,'discoverable',discoverable)
      from private.social_handles where user_id=auth.uid()),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id',h.user_id,'handle',h.handle,'state',r.state)
      order by h.handle) from (
        select case when lo=auth.uid() then hi else lo end as peer,
          case when accepted then 'friend' when requested_by=auth.uid() then 'outgoing' else 'incoming' end as state
        from private.social_pairs where auth.uid() in (lo,hi)
        union all select other_id, 'blocked' from private.social_blocks where owner_id=auth.uid()
      ) r join private.social_handles h on r.peer=h.user_id), '[]'::jsonb)
  ) where private.is_approved();
$$;

create function public.social_action(peer uuid, action text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  first_id uuid := least(me,peer);
  second_id uuid := greatest(me,peer);
begin
  if not private.is_approved() or peer is null or peer=me
    or not exists(select 1 from private.social_handles where user_id=me) then
    raise exception 'Choose your own social handle first.';
  end if;
  -- Serialize changes to this pair, including removing a request while blocking.
  perform pg_advisory_xact_lock(hashtextextended(first_id::text || second_id::text, 0));
  if action='request' then
    if not exists(select 1 from private.social_handles h join public.profiles p on p.id=h.user_id
      where h.user_id=peer and h.discoverable and p.approved) or exists(select 1 from private.social_blocks
      where (owner_id=me and other_id=peer) or (owner_id=peer and other_id=me)) then
      raise exception 'This handle is unavailable.';
    end if;
    insert into private.social_pairs(lo,hi,requested_by) values(first_id,second_id,me) on conflict do nothing;
  elsif action='accept' then
    update private.social_pairs set accepted=true where lo=first_id and hi=second_id and requested_by=peer;
    if not found then raise exception 'Request is no longer available.'; end if;
  elsif action='remove' then
    delete from private.social_pairs where lo=first_id and hi=second_id;
  elsif action='block' then
    if not exists(select 1 from private.social_pairs where lo=first_id and hi=second_id)
      and not exists(select 1 from public.social_lookup((select handle from private.social_handles where user_id=peer)) where id=peer)
      and not exists(select 1 from private.social_blocks where owner_id=me and other_id=peer)
      then raise exception 'This handle is unavailable.'; end if;
    insert into private.social_blocks values(me,peer) on conflict do nothing;
    delete from private.social_pairs where lo=first_id and hi=second_id;
  elsif action='unblock' then
    delete from private.social_blocks where owner_id=me and other_id=peer;
  else raise exception 'Unknown friend action.';
  end if;
end; $$;

revoke all on function public.set_social_handle(text,boolean), public.social_lookup(text),
  public.social_overview(), public.social_action(uuid,text) from public, anon;
grant execute on function public.set_social_handle(text,boolean), public.social_lookup(text),
  public.social_overview(), public.social_action(uuid,text) to authenticated;
