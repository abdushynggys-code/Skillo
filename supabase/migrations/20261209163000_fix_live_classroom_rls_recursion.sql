-- A room's SELECT policy reads participants. Check room ownership outside RLS
-- so the participants policy does not read rooms and recursively invoke itself.
create function private.owns_live_classroom(room_uuid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.classroom_rooms
    where id = room_uuid and tutor_id = auth.uid()
  );
$$;

revoke all on function private.owns_live_classroom(uuid) from public;
grant execute on function private.owns_live_classroom(uuid) to authenticated;

drop policy if exists "participants read membership" on public.classroom_participants;
create policy "participants read membership"
on public.classroom_participants for select to authenticated
using (user_id = auth.uid() or private.owns_live_classroom(room_id));
