// AI-функция на бесплатном ключе Google Gemini.
// Вызов с фронта: supabase.functions.invoke('ai', { body: { prompt, system } })
//
// Запуск (один раз):
//   1) Добавь GEMINI_API_KEY в локальный .env
//   2) Загрузи секрет:  npm run ai:secret
//   3) Задеплой:        npm run ai:deploy

import { buildCoursePrompt } from './coursePrompt.ts';
import { verifiedUser } from './verifiedUser.ts';
import { speakingTurn, speakingVoice } from './speaking.ts';
import { handleDailyChallenge } from './dailyChallenge.ts';
import { consumeAiRequest, LARGE_BODY_BYTES, readJsonObject, SMALL_BODY_BYTES } from './requestSecurity.ts';
import { callGemini, firstText } from './gemini.ts';
import { handleStudentHelp, handleStudentHelpStatus } from './studentHelp.ts';
import { handleStudentScan, handleStudentScanStatus } from './studentScan.ts';
import type { AssessmentKind, CourseImage, GeneratedCourse } from './coursePrompt.ts';
import { buildPersonalizationPrompt } from './personalizedPrompt.ts';
import type { GeneratedPersonalization, StudentContext } from './personalizedPrompt.ts';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
const MODEL = 'gemini-3.5-flash-lite';

const defaultOrigins = [
  'https://skillo-learn.vercel.app',
  'https://english-boost-delta.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];
const allowedOrigins = new Set((Deno.env.get('AI_ALLOWED_ORIGINS')?.split(',') ?? defaultOrigins).map((origin) => origin.trim()));

type Json = (body: object, status?: number) => Response;

type CourseRequest = {
  mode: 'course_from_images';
  bookName?: unknown;
  bookIdentity?: unknown;
  assessmentKind?: unknown;
  questionCount?: unknown;
  images?: unknown;
};

type PersonalizationRequest = {
  mode: 'personalize_student_course';
  student?: unknown;
  images?: unknown;
};

function jsonForRequest(request: Request): Json {
  const origin = request.headers.get('origin');
  const cors = {
    ...(origin && allowedOrigins.has(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-ai-mode',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };
  return (body, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

function jwtSubject(authorization: string) {
  try {
    const token = authorization.replace(/^Bearer\s+/i, '');
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=');
    return (JSON.parse(atob(payload)) as { sub?: unknown }).sub;
  } catch {
    return undefined;
  }
}

async function hasTutorAccess(req: Request) {
  const authorization = req.headers.get('authorization') ?? '';
  const subject = jwtSubject(authorization);
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (typeof subject !== 'string' || !supabaseUrl || !anonKey) return false;
  const response = await fetch(
    `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(subject)}&select=role,approved`,
    { headers: { authorization, apikey: anonKey }, signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) return false;
  const profiles = (await response.json()) as Array<{ role?: unknown; approved?: unknown }>;
  return profiles[0]?.role === 'tutor' && profiles[0]?.approved === true;
}

async function hasStudentAccess(req: Request, userId: string) {
  const authorization = req.headers.get('authorization') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization || !supabaseUrl || !anonKey) return false;
  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=role,approved`,
      { headers: { authorization, apikey: anonKey }, signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok) return false;
    const profiles = (await response.json()) as Array<{ role?: unknown; approved?: unknown }>;
    return profiles[0]?.role === 'student' && profiles[0]?.approved === true;
  } catch {
    return false;
  }
}

function validImage(value: unknown): value is CourseImage {
  if (!value || typeof value !== 'object') return false;
  const image = value as Partial<CourseImage>;
  return ['front_cover', 'back_cover', 'material'].includes(image.role ?? '')
    && ['image/jpeg', 'image/png', 'image/webp'].includes(image.mimeType ?? '')
    && typeof image.data === 'string' && /^[a-zA-Z0-9+/]+={0,2}$/.test(image.data);
}

function parseCourse(text: string, questionCount: number): GeneratedCourse | null {
  try {
    const value = JSON.parse(text.replace(/^```json\s*|\s*```$/g, '')) as GeneratedCourse;
    if (typeof value.accepted !== 'boolean' || typeof value.reason !== 'string') return null;
    if (!value.accepted) return value;
    const lesson = value.lesson;
    if (!lesson || !Array.isArray(lesson.questions) || lesson.questions.length !== questionCount) return null;
    if (typeof value.book_identity !== 'string' || value.book_identity.length < 10) return null;
    if (!['Beginner', 'Intermediate'].includes(lesson.difficulty)) return null;
    if (!['Grammar', 'Vocabulary', 'Reading', 'Writing', 'Speaking'].includes(lesson.skill)) return null;
    if (!Array.isArray(lesson.objectives) || !lesson.objectives.length) return null;
    if (typeof value.extracted_text !== 'string' || value.extracted_text.length < 10) return null;
    const validQuestions = lesson.questions.every((question) =>
      question && typeof question.prompt === 'string' && typeof question.answer === 'string'
      && typeof question.explanation === 'string' && Array.isArray(question.options)
      && ['choice', 'blank', 'correction', 'boolean'].includes(question.type)
      && (!['choice', 'boolean'].includes(question.type) || (question.options.length >= 2 && question.options.includes(question.answer)))
    );
    return validQuestions ? value : null;
  } catch {
    return null;
  }
}

async function generateCourse(body: CourseRequest, json: Json) {
  const bookName = typeof body.bookName === 'string' ? body.bookName.trim() : '';
  const bookIdentity = typeof body.bookIdentity === 'string' ? body.bookIdentity.trim() : '';
  const assessmentKind = body.assessmentKind as AssessmentKind;
  const questionCount = Number(body.questionCount);
  const images = Array.isArray(body.images) && body.images.every(validImage) ? body.images : [];
  const isNewBook = !bookIdentity;
  const roles = images.map((image) => image.role);
  const totalBytes = images.reduce((sum, image) => sum + image.data.length, 0);
  if (!bookName || bookName.length > 160) return json({ error: 'Add a valid book name.' }, 400);
  if (!['quiz', 'easy_test', 'hard_test'].includes(assessmentKind)) return json({ error: 'Choose an assessment type.' }, 400);
  if (![5, 10, 15, 20].includes(questionCount)) return json({ error: 'Invalid question count.' }, 400);
  if (!images.length || !roles.includes('material')) return json({ error: 'Add at least one material image.' }, 400);
  if (isNewBook && (!roles.includes('front_cover') || !roles.includes('back_cover'))) {
    return json({ error: 'A new book needs clear front and back cover images.' }, 400);
  }
  if (images.length > 8 || totalBytes > 15_000_000) return json({ error: 'Use at most 8 compressed images under 15 MB total.' }, 400);

  const prompt = buildCoursePrompt({ bookName, bookIdentity, assessmentKind, questionCount, isNewBook });
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [{ text: prompt }];
  for (const image of images) {
    parts.push({ text: `IMAGE ROLE: ${image.role.toUpperCase()}` });
    parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
  }
  const result = await callGemini(GEMINI_API_KEY!, MODEL, {
    contents: [{ parts }],
    generationConfig: { temperature: 0.15, maxOutputTokens: 16_000, responseMimeType: 'application/json' },
  }, 45_000);
  if (!result.ok) {
    console.error('Gemini course request failed', result.status, result.data);
    return json({ error: 'AI could not read these images. Try clearer, smaller photos.' }, 502);
  }
  const text = firstText(result.data);
  const course = typeof text === 'string' ? parseCourse(text, questionCount) : null;
  if (!course) return json({ error: 'AI returned an incomplete course. Try clearer images.' }, 502);
  return course.accepted ? json({ course }) : json({ rejected: true, reason: course.reason });
}

function validStudent(value: unknown): value is StudentContext {
  if (!value || typeof value !== 'object') return false;
  const student = value as Partial<StudentContext>;
  return typeof student.name === 'string' && student.name.length <= 100
    && (student.currentLevel === null || ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(student.currentLevel ?? ''))
    && (student.currentSkills === null || (typeof student.currentSkills === 'object' && student.currentSkills !== null))
    && (student.currentInterest === null || typeof student.currentInterest === 'string')
    && (student.personalizationSummary === null || typeof student.personalizationSummary === 'string')
    && Number.isInteger(student.xp) && (student.xp ?? -1) >= 0
    && Number.isInteger(student.completedAssignments) && Number.isInteger(student.pendingAssignments);
}

function parsePersonalization(text: string, currentLevel: string | null): GeneratedPersonalization | null {
  try {
    const value = JSON.parse(text.replace(/^```json\s*|\s*```$/g, '')) as GeneratedPersonalization;
    if (typeof value.accepted !== 'boolean' || typeof value.reason !== 'string') return null;
    if (!value.accepted) return value;
    const plan = value.plan;
    const lesson = value.lesson;
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const skills = ['grammar', 'vocabulary', 'reading', 'listening'] as const;
    if (!plan || !lesson || !levels.includes(plan.level) || !['everyday', 'travel', 'stories', 'school'].includes(plan.interest)) return null;
    if (currentLevel && Math.abs(levels.indexOf(plan.level) - levels.indexOf(currentLevel)) > 1) return null;
    if (!plan.skill_levels || !skills.every((skill) => Object.hasOwn(plan.skill_levels, skill)
      && (plan.skill_levels[skill] === null || levels.includes(plan.skill_levels[skill]!)))) return null;
    if (typeof plan.summary !== 'string' || plan.summary.length < 20 || !Array.isArray(plan.focus_modules)
      || plan.focus_modules.length < 2 || plan.focus_modules.length > 4) return null;
    if (!Array.isArray(value.vocabulary) || value.vocabulary.length < 6 || value.vocabulary.length > 12
      || !value.vocabulary.every((item) => item && typeof item.word === 'string' && item.word.length <= 80
        && typeof item.translation_de === 'string' && typeof item.translation_ru === 'string' && typeof item.translation_kk === 'string'
        && typeof item.definition === 'string' && typeof item.example === 'string' && ['extracted', 'support'].includes(item.source))) return null;
    if (!Array.isArray(lesson.objectives) || !lesson.objectives.length || !Array.isArray(lesson.questions) || lesson.questions.length !== 10) return null;
    if (typeof lesson.title !== 'string' || typeof lesson.description !== 'string' || typeof lesson.activities !== 'string'
      || typeof lesson.homework !== 'string' || typeof lesson.book_unit !== 'string' || typeof lesson.book_page !== 'string'
      || typeof lesson.duration !== 'number' || lesson.duration < 5 || lesson.duration > 180) return null;
    if (!['Grammar', 'Vocabulary', 'Reading', 'Writing', 'Speaking'].includes(lesson.skill)
      || !['Beginner', 'Intermediate'].includes(lesson.difficulty)) return null;
    const validQuestions = lesson.questions.every((question) => question && typeof question.prompt === 'string'
      && typeof question.answer === 'string' && typeof question.explanation === 'string' && Array.isArray(question.options)
      && ['choice', 'blank', 'correction', 'boolean'].includes(question.type)
      && (!['choice', 'boolean'].includes(question.type) || (question.options.length >= 2 && question.options.includes(question.answer))));
    return validQuestions ? value : null;
  } catch {
    return null;
  }
}

async function generatePersonalization(body: PersonalizationRequest, json: Json) {
  const student = validStudent(body.student) ? body.student : null;
  const images = Array.isArray(body.images) && body.images.every(validImage) ? body.images : [];
  const totalBytes = images.reduce((sum, image) => sum + image.data.length, 0);
  if (!student) return json({ error: 'Choose a valid learner.' }, 400);
  if (!images.length || images.some((image) => image.role !== 'material')) return json({ error: 'Add at least one assignment photo.' }, 400);
  if (images.length > 6 || totalBytes > 15_000_000) return json({ error: 'Use at most 6 compressed images under 15 MB total.' }, 400);
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [{ text: buildPersonalizationPrompt(student) }];
  for (const image of images) parts.push({ text: 'IMAGE ROLE: MATERIAL' }, { inlineData: { mimeType: image.mimeType, data: image.data } });
  const result = await callGemini(GEMINI_API_KEY!, MODEL, {
    contents: [{ parts }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 16_000, responseMimeType: 'application/json' },
  }, 45_000);
  if (!result.ok) return json({ error: 'AI could not read these photos. Try clearer, smaller images.' }, 502);
  const text = firstText(result.data);
  const personalization = typeof text === 'string' ? parsePersonalization(text, student.currentLevel) : null;
  if (!personalization) return json({ error: 'AI returned an incomplete learning plan. Try clearer photos.' }, 502);
  return personalization.accepted ? json({ personalization }) : json({ rejected: true, reason: personalization.reason });
}

Deno.serve(async (req) => {
  const json = jsonForRequest(req);
  if (req.method === 'OPTIONS') return json({ ok: true });
  if (req.method !== 'POST') return json({ error: 'Используй POST-запрос' }, 405);

  try {
    if (!GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not configured');
      return json({ error: 'AI пока не настроен. Попроси наставника проверить секрет.' }, 503);
    }

    const userId = await verifiedUser(req);
    if (!userId) return json({ error: 'Sign in to continue.' }, 401);

    // A large student photo request needs an authenticated, approved learner and the dedicated scan header.
    const studentScanHeader = req.headers.get('x-ai-mode') === 'student_scan';
    if (studentScanHeader && !await hasStudentAccess(req, userId)) {
      return json({ error: 'Approved student access is required.' }, 403);
    }
    const declaredLength = Number(req.headers.get('content-length') ?? 0);
    const bodyLimit = studentScanHeader || (declaredLength > SMALL_BODY_BYTES && await hasTutorAccess(req))
      ? LARGE_BODY_BYTES : SMALL_BODY_BYTES;
    let body: Record<string, unknown> | null;
    try {
      body = await readJsonObject(req, bodyLimit);
    } catch (error) {
      if (error instanceof SyntaxError) return json({ error: 'Send valid JSON.' }, 400);
      throw error;
    }
    if (!body) return json({ error: 'Expected a JSON object.' }, 400);
    if (studentScanHeader && body.mode !== 'student_scan') {
      return json({ error: 'The scan header can only be used for a student scan.' }, 400);
    }
    if (body.mode === 'student_scan' && !studentScanHeader) {
      return json({ error: 'The student scan header is required.' }, 400);
    }
    // Checking remaining Help credits does not call Gemini, so it does not use up the AI rate limit.
    if (body.mode === 'student_help_status') return await handleStudentHelpStatus(req, json);
    if (body.mode === 'student_scan_status') return await handleStudentScanStatus(req, json);

    const rateLimit = await consumeAiRequest(req);
    if (rateLimit === 'limited') return json({ error: 'Too many AI requests. Wait a minute and try again.' }, 429);
    if (rateLimit === 'unavailable') return json({ error: 'AI safety check is temporarily unavailable. Try again shortly.' }, 503);
    if (body.mode === 'student_help') {
      return await handleStudentHelp(req, body, GEMINI_API_KEY, MODEL, json);
    }
    if (body.mode === 'student_scan') {
      return await handleStudentScan(req, body, GEMINI_API_KEY, MODEL, json);
    }
    if (body.mode === 'speaking_turn' || body.mode === 'speaking_voice' || body.mode === 'daily_challenge') {
      if (body.mode === 'daily_challenge') {
        const daily = await handleDailyChallenge(userId);
        return daily.forbidden ? json({ ready: false, error: 'Account approval required.' }, 403) : json(daily);
      }
      return body.mode === 'speaking_turn'
        ? await speakingTurn(body, GEMINI_API_KEY, MODEL, json)
        : await speakingVoice(body, GEMINI_API_KEY, json);
    }
    if ('mode' in body && body.mode === 'course_from_images') {
      if (!await hasTutorAccess(req)) return json({ error: 'Approved tutor access is required.' }, 403);
      return await generateCourse({ ...body, mode: 'course_from_images' }, json);
    }
    if ('mode' in body && body.mode === 'personalize_student_course') {
      if (!await hasTutorAccess(req)) return json({ error: 'Approved tutor access is required.' }, 403);
      return await generatePersonalization({ ...body, mode: 'personalize_student_course' }, json);
    }
    if (!await hasTutorAccess(req)) return json({ error: 'Approved tutor access is required.' }, 403);
    const textBody = body as { prompt?: unknown; system?: unknown };
    const prompt = typeof textBody.prompt === 'string' ? textBody.prompt.trim() : '';
    const system = typeof textBody.system === 'string' ? textBody.system.trim() : '';

    if (!prompt) return json({ error: 'Напиши запрос для AI.' }, 400);
    if (prompt.length > 10_000 || system.length > 5_000) {
      return json({ error: 'Запрос слишком длинный. Сделай его короче.' }, 400);
    }

    const result = await callGemini(GEMINI_API_KEY, MODEL, {
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 4_000 },
    }, 40_000);
    if (!result.ok) {
      console.error('Gemini request failed', result.status, result.data);
      return json({ error: 'AI сейчас не ответил. Попробуй ещё раз чуть позже.' }, 502);
    }

    const text = firstText(result.data);
    if (typeof text !== 'string' || !text.trim()) {
      console.error('Gemini returned an empty response', result.data);
      return json({ error: 'AI вернул пустой ответ. Попробуй переформулировать запрос.' }, 502);
    }

    return json({ text });
  } catch (error) {
    if (error instanceof RangeError) return json({ error: 'Request body is too large.' }, 413);
    if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      return json({ error: 'AI took too long to answer. Try again.' }, 504);
    }
    console.error('AI function failed', error);
    return json({ error: 'Не получилось обратиться к AI. Попробуй ещё раз.' }, 500);
  }
});
