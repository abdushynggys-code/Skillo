import { FunctionsHttpError } from '@supabase/supabase-js';
import { encodeCourseImage } from './courseImages';
import { supabase } from './supabase';

export type StudentScanQuestion = { question: string; hint: string; answer: string };
export type StudentScanWord = { word: string; meaning: string; example: string };
export type StudentScan = {
  id?: string;
  title: string;
  extracted_text: string;
  summary: string;
  questions: StudentScanQuestion[];
  vocabulary: StudentScanWord[];
  created_at?: string;
};

type ScanResponse = {
  scan?: StudentScan;
  remaining?: number;
  error?: string;
  rejected?: boolean;
  reason?: string;
};

async function errorMessage(error: unknown, fallback: string) {
  if (error instanceof FunctionsHttpError) {
    try {
      const payload = await error.context.json() as ScanResponse;
      if (typeof payload.error === 'string') return payload.error;
    } catch { /* The gateway can return an empty response. */ }
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

export async function generateStudentScan(files: File[]) {
  if (files.length < 1 || files.length > 6) throw new Error('Choose 1 to 6 photos.');
  const images = await Promise.all(files.map((file) => encodeCourseImage(file, 'material')));
  const { data, error } = await supabase.functions.invoke<ScanResponse>('ai', {
    body: { mode: 'student_scan', images },
    headers: { 'x-ai-mode': 'student_scan' },
  });
  if (error) throw new Error(await errorMessage(error, 'Could not scan these photos.'));
  if (data?.rejected) throw new Error(data.reason || 'These photos did not contain readable study material.');
  if (typeof data?.error === 'string') throw new Error(data.error);
  if (!data?.scan || typeof data.remaining !== 'number') throw new Error('The scanner returned an incomplete result.');
  return { scan: data.scan, remaining: data.remaining };
}

export async function getStudentScanRemaining() {
  const { data, error } = await supabase.functions.invoke<ScanResponse>('ai', {
    body: { mode: 'student_scan_status' },
  });
  if (error) throw new Error(await errorMessage(error, 'Could not load today\'s scan allowance.'));
  if (typeof data?.remaining !== 'number') throw new Error(data?.error || 'Could not load today\'s scan allowance.');
  return data.remaining;
}

export async function listStudentScans(): Promise<StudentScan[]> {
  const { data, error } = await supabase.from('student_scans')
    .select('id,title,extracted_text,summary,questions,vocabulary,created_at')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw new Error('Could not load your earlier scans.');
  return (data ?? []) as StudentScan[];
}

export async function saveStudentScan(scan: StudentScan): Promise<StudentScan> {
  const { data, error } = await supabase.from('student_scans')
    .insert({
      title: scan.title,
      extracted_text: scan.extracted_text,
      summary: scan.summary,
      questions: scan.questions,
      vocabulary: scan.vocabulary,
    })
    .select('id,title,extracted_text,summary,questions,vocabulary,created_at')
    .single();
  if (error || !data) throw new Error('Your scan was created, but could not be saved to your history.');
  return data as StudentScan;
}

export async function deleteStudentScan(id: string) {
  const { error } = await supabase.from('student_scans').delete().eq('id', id);
  if (error) throw new Error('Could not delete this scan.');
}
