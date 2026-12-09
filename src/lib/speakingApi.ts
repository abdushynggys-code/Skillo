import { supabase } from './supabase';
import type { SpeakingExchange, SpeakingFeedback } from '../../supabase/functions/_shared/speaking';

export type SpeakingAnswer = { answer: string } | { audio: { mimeType: string; data: string } };

async function request<T>(body: Record<string, unknown>, signal?: AbortSignal) {
  const { data, error } = await supabase.functions.invoke<T>('ai', { body, signal });
  if (error) {
    let message = 'Connection failed. Check your connection and try again.';
    if (error.context instanceof Response) {
      const detail = await error.context.json().catch(() => null);
      if (typeof detail?.error === 'string') message = detail.error;
    }
    throw new Error(message);
  }
  if (!data) throw new Error('No response came back. Please try again.');
  return data;
}

export async function sendSpeakingTurn(scene: string, question: string, history: SpeakingExchange[], answer: SpeakingAnswer, signal: AbortSignal) {
  const result = await request<SpeakingFeedback>({ mode: 'speaking_turn', scene, question, history, ...answer }, signal);
  if (![result.transcript, result.tip, result.reply].every((value) => typeof value === 'string' && value.trim())) {
    throw new Error('Feedback was unavailable. Please try again.');
  }
  return result;
}

export async function loadSpeakingVoice(text: string, signal: AbortSignal) {
  const { data, mimeType } = await request<{ data: string; mimeType: string }>({ mode: 'speaking_voice', text }, signal);
  if (!data || !mimeType?.startsWith('audio/')) throw new Error('Voice unavailable. The question is written below.');
  return URL.createObjectURL(new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: mimeType }));
}

export async function recordingAnswer(blob: Blob): Promise<SpeakingAnswer> {
  const mime = blob.type.split(';')[0].toLowerCase();
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read the recording. Please record again.'));
    reader.readAsDataURL(blob);
  });
  return { audio: { mimeType: mime === 'audio/mp4' ? 'audio/m4a' : mime, data } };
}
