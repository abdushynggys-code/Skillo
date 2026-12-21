import { supabase } from './supabase';

export type SocialState = 'friend' | 'incoming' | 'outgoing' | 'blocked';
export type FriendAction = 'request' | 'accept' | 'remove' | 'block' | 'unblock';
export type Handle = { id: string; handle: string };
export type Contact = Handle & {
  state: SocialState;
  xp?: number | null;
  lessons_completed?: number | null;
  last_active?: string | null;
};
export type DirectoryProfile = { handle: string; discoverable: boolean };
export type FriendList = { profile: DirectoryProfile | null; people: Contact[] };
export type DailyQuestion = {
  day: string; passage: string; prompt: string; options: string[];
  choice?: number; correctIndex?: number; explanation?: string;
};

async function rpc<T>(name: string, args: Record<string, unknown> = {}, readOnly = false): Promise<T> {
  const { data, error } = await supabase.rpc(name, args, { get: readOnly });
  if (error) throw new Error(error.message);
  return data as T;
}

export const getFriends = () => rpc<FriendList>('social_overview', {}, true);
export const lookupHandle = (wanted: string) => rpc<Handle[]>('social_lookup', { wanted }, true);
export const saveHandle = (wanted: string, searchable: boolean) => rpc<void>('set_social_handle', { wanted, searchable });
export const changeFriend = (peer: string, action: FriendAction) => rpc<void>('social_action', { peer, action });
const readToday = () => rpc<DailyQuestion | null>('today_challenge', {}, true);
export const answerToday = (day: string, selected: number) => rpc<DailyQuestion>('answer_daily_challenge', { question_day: day, selected });

export async function getToday(signal: AbortSignal) {
  const existing = await readToday();
  if (existing) return existing;
  signal.throwIfAborted();
  const { data, error } = await supabase.functions.invoke('ai', { body: { mode: 'daily_challenge' }, signal });
  if (error || data?.error) throw new Error('The daily question is temporarily unavailable.');
  for (let attempt = 0; attempt < 12; attempt++) {
    signal.throwIfAborted();
    const question = await readToday();
    if (question) return question;
    await new Promise(resolve => setTimeout(resolve, 2200));
  }
  throw new Error('The question is still being prepared. Try again in a moment.');
}
