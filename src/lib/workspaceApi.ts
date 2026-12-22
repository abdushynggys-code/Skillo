import { isSandboxMode } from './sandbox';
import { supabase } from './supabase';
import type { ConciseAttempt } from './summaryTypes';
import type {
  Attempt,
  Draft,
  Lesson,
  LessonProgress,
  Passage,
  Profile,
  Question,
  Word,
  WordProgress,
  Workspace,
  WritingAssignment,
} from './types';

async function readProfile(userId: string) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single<Profile>();
  if (error)
    throw new Error(
      'Could not load your workspace. Please retry. If this is a new setup, apply the Skillo database migrations.',
    );
  return data;
}

export async function loadProfile(userId: string, signupLanguage: Profile['language']) {
  const profile = await readProfile(userId);
  if (profile.language || !signupLanguage) return profile;
  const { data, error } = await supabase.from('profiles')
    .update({ language: signupLanguage })
    .eq('id', userId)
    .is('language', null)
    .select('*')
    .maybeSingle<Profile>();
  if (error) throw new Error(error.message);
  // Another tab may have set a language between the read and the update.
  return data ?? readProfile(userId);
}

export async function loadWorkspace(userId: string): Promise<Workspace> {
  if(isSandboxMode()){const {demoWorkspace}=await import('../data/workspace');return demoWorkspace();}
  const results = await Promise.all([
    supabase.from('lessons').select('*').order('week').returns<Lesson[]>(),
    supabase.from('quiz_questions').select('*').order('id').returns<Question[]>(),
    supabase.from('vocabulary').select('*').order('word').returns<Word[]>(),
    supabase.from('reading_passages').select('*, questions:reading_questions(*)').returns<Passage[]>(),
    supabase.from('writing_assignments').select('*').returns<WritingAssignment[]>(),
    supabase.from('lesson_progress').select('*').eq('user_id', userId).returns<LessonProgress[]>(),
    supabase.from('subject_progress').select('subject,lesson_id,score,total,completed_at')
      .eq('user_id', userId).order('completed_at', { ascending: false }).returns<Workspace['subjectProgress']>(),
    supabase
      .from('quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .returns<Attempt[]>(),
    supabase
      .from('reading_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .returns<Attempt[]>(),
    supabase.from('student_vocabulary').select('*').eq('user_id', userId).returns<WordProgress[]>(),
    supabase.from('writing_submissions').select('*').eq('user_id', userId).returns<Draft[]>(),
    supabase
      .from('concise_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .returns<ConciseAttempt[]>(),
  ]);
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);
  const [
    lessons,
    questions,
    vocabulary,
    passages,
    writing,
    lessonProgress,
    subjectProgress,
    quizzes,
    readings,
    wordProgress,
    drafts,
    conciseAttempts,
  ] = results;
  const visibleLessons = (lessons.data ?? []).filter((lesson) =>
    !lesson.id.startsWith('access2-') && !lesson.book_unit && !lesson.book_page);
  const visibleLessonIds = new Set(visibleLessons.map((lesson) => lesson.id));
  return {
    lessons: visibleLessons,
    questions: (questions.data ?? []).filter((question) =>
      !question.id.startsWith('access2-') && visibleLessonIds.has(question.lesson_id)),
    vocabulary: (vocabulary.data ?? []).filter((word) => !word.id.startsWith('access2-')),
    passages: (passages.data ?? []).filter((passage) =>
      !passage.id.startsWith('access2-') && !passage.level.includes('Access 2')),
    writing: (writing.data ?? []).filter((assignment) => !assignment.id.startsWith('access2-')),
    lessonProgress: lessonProgress.data ?? [],
    subjectProgress: subjectProgress.data ?? [],
    attempts: [
      ...(quizzes.data ?? []).map((a) => ({ ...a, kind: 'grammar' as const })),
      ...(readings.data ?? []).map((a) => ({ ...a, kind: 'reading' as const })),
    ].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    wordProgress: wordProgress.data ?? [],
    drafts: drafts.data ?? [],
    homework: [],
    submissions: [],
    feedback: [],
    sessions: [],
    conciseAttempts: conciseAttempts.data ?? [],
  };
}

export async function persistRow(table: string, row: object, conflict?: string) {
  const result = conflict
    ? await supabase.from(table).upsert(row, { onConflict: conflict })
    : await supabase.from(table).insert(row);
  if (result.error) throw new Error(result.error.message);
}

export async function updateProfile(id: string, settings: Pick<Profile, 'full_name' | 'goal' | 'weekly_target'>) {
  const { error } = await supabase.from('profiles').update(settings).eq('id', id);
  if (error) throw new Error(error.message);
}
