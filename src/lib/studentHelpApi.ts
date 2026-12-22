import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Language } from './preferences';

export type HelpMessage = { role: 'user' | 'model'; text: string };
type HelpResponse = { text?: unknown; remaining?: unknown; error?: unknown };

export async function askStudentHelp(question: string, history: HelpMessage[], language: Language) {
  const { data, error } = await supabase.functions.invoke<HelpResponse>('ai', {
    body: { mode: 'student_help', question, history: history.slice(-8), language },
  });
  if (typeof data?.error === 'string') throw new Error(data.error);
  if (error instanceof FunctionsHttpError) {
    const payload = await error.context.json() as HelpResponse;
    if (typeof payload.error === 'string') throw new Error(payload.error);
  }
  if (error) throw new Error(error.message);
  if (typeof data?.text !== 'string' || !data.text.trim() || typeof data.remaining !== 'number') {
    throw new Error('Help returned an incomplete answer.');
  }
  return { text: data.text.trim(), remaining: data.remaining };
}

export async function getStudentHelpRemaining() {
  const { data, error } = await supabase.functions.invoke<HelpResponse>('ai', {
    body: { mode: 'student_help_status' },
  });
  if (error || typeof data?.remaining !== 'number') throw new Error('Could not load Help credits.');
  return data.remaining;
}

