import { supabase } from './supabase';

export type FollowHandle = { id: string; handle: string };
export type FollowOverview = {
  profile: { handle: string; discoverable: boolean } | null;
  following: FollowHandle[];
  followers: FollowHandle[];
};

export async function getFollowOverview(): Promise<FollowOverview> {
  const { data, error } = await supabase.rpc('follow_overview', {}, { get: true });
  if (error || !data) throw new Error('Could not load following and followers.');
  return data as FollowOverview;
}

export async function lookupFollow(wanted: string): Promise<FollowHandle[]> {
  const { data, error } = await supabase.rpc('follow_lookup', { wanted }, { get: true });
  if (error) throw new Error('Could not search for that handle.');
  return (data ?? []) as FollowHandle[];
}

export async function changeFollow(peer: string, action: 'follow' | 'unfollow') {
  const { error } = await supabase.rpc('follow_action', { peer, action });
  if (error) throw new Error(error.message);
}
