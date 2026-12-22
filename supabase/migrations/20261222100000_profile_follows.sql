-- Following is separate from mutual friendship. Handles are the only public identity.
create table public.profile_follows (
  follower_id uuid not null references private.social_handles(user_id) on delete cascade,
  followed_id uuid not null references private.social_handles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);
create index profile_follows_followed_idx on public.profile_follows (followed_id, created_at desc);
alter table public.profile_follows enable row level security;
revoke all on public.profile_follows from public, anon, authenticated;
grant select on public.profile_follows to authenticated;
create policy "read own follows" on public.profile_follows for select to authenticated
  using (follower_id = (select auth.uid()) or followed_id = (select auth.uid()));

create function public.follow_lookup(wanted text) returns table(id uuid, handle text)
language sql stable security definer set search_path = '' as $$
  select h.user_id, h.handle from private.social_handles h
  where private.is_approved()
    and exists (select 1 from private.social_handles where user_id = auth.uid())
    and wanted ~ '^[a-zA-Z][a-zA-Z0-9_]{2,23}$'
    and h.handle = lower(wanted) and h.discoverable and h.user_id <> auth.uid()
    and exists (select 1 from public.profiles p where p.id = h.user_id and p.approved)
    and not exists (select 1 from private.social_blocks b
      where (b.owner_id = auth.uid() and b.other_id = h.user_id)
         or (b.owner_id = h.user_id and b.other_id = auth.uid()));
$$;

create function public.follow_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'profile', (select jsonb_build_object('handle', handle, 'discoverable', discoverable)
      from private.social_handles where user_id = auth.uid()),
    'following', coalesce((select jsonb_agg(jsonb_build_object('id', h.user_id, 'handle', h.handle) order by h.handle)
      from public.profile_follows f join private.social_handles h on h.user_id = f.followed_id
      where f.follower_id = auth.uid()
        and not exists (select 1 from private.social_blocks b
          where (b.owner_id = f.follower_id and b.other_id = f.followed_id)
             or (b.owner_id = f.followed_id and b.other_id = f.follower_id))), '[]'::jsonb),
    'followers', coalesce((select jsonb_agg(jsonb_build_object('id', h.user_id, 'handle', h.handle) order by h.handle)
      from public.profile_follows f join private.social_handles h on h.user_id = f.follower_id
      where f.followed_id = auth.uid()
        and not exists (select 1 from private.social_blocks b
          where (b.owner_id = f.follower_id and b.other_id = f.followed_id)
             or (b.owner_id = f.followed_id and b.other_id = f.follower_id))), '[]'::jsonb)
  ) where private.is_approved();
$$;

create function public.follow_action(peer uuid, action text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not private.is_approved() or peer is null or peer = me
    or not exists (select 1 from private.social_handles where user_id = me) then
    raise exception 'Choose your own social handle first.';
  end if;
  if action = 'follow' then
    if not exists (select 1 from private.social_handles h
      join public.profiles p on p.id = h.user_id
      where h.user_id = peer and h.discoverable and p.approved)
      or exists (select 1 from private.social_blocks b
        where (b.owner_id = me and b.other_id = peer)
           or (b.owner_id = peer and b.other_id = me)) then
      raise exception 'This handle is unavailable.';
    end if;
    insert into public.profile_follows (follower_id, followed_id)
    values (me, peer) on conflict do nothing;
  elsif action = 'unfollow' then
    delete from public.profile_follows where follower_id = me and followed_id = peer;
  else
    raise exception 'Choose follow or unfollow.';
  end if;
end;
$$;

-- Blocking a handle severs both directions so the connection cannot reappear later.
create function private.remove_follows_on_block() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.profile_follows
  where (follower_id = new.owner_id and followed_id = new.other_id)
     or (follower_id = new.other_id and followed_id = new.owner_id);
  return new;
end;
$$;
create trigger remove_follows_on_block after insert on private.social_blocks
  for each row execute function private.remove_follows_on_block();

revoke all on function public.follow_lookup(text), public.follow_overview(),
  public.follow_action(uuid, text) from public, anon;
grant execute on function public.follow_lookup(text), public.follow_overview(),
  public.follow_action(uuid, text) to authenticated;
