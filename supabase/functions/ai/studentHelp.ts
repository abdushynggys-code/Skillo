import { consumeStudentHelpCredit, getStudentHelpRemaining, refundStudentHelpCredit } from './requestSecurity.ts';
import { callGemini, firstText } from './gemini.ts';

type Json = (body: object, status?: number) => Response;
type HelpMessage = { role: 'user' | 'model'; text: string };

function validHistory(value: unknown): HelpMessage[] | null {
  if (!Array.isArray(value) || value.length > 8) return null;
  const messages: HelpMessage[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') return null;
    const message = item as { role?: unknown; text?: unknown };
    if (!['user', 'model'].includes(String(message.role)) || typeof message.text !== 'string') return null;
    const text = message.text.trim();
    if (!text || text.length > 1600) return null;
    messages.push({ role: message.role as HelpMessage['role'], text });
  }
  return messages;
}

export async function handleStudentHelpStatus(request: Request, json: Json) {
  const remaining = await getStudentHelpRemaining(request);
  if (remaining === 'forbidden') return json({ error: 'Student access is required.' }, 403);
  if (remaining === 'unavailable') return json({ error: 'Help credits are temporarily unavailable.' }, 503);
  return json({ remaining });
}

export async function handleStudentHelp(
  request: Request,
  body: Record<string, unknown>,
  apiKey: string,
  model: string,
  json: Json,
) {
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const language = typeof body.language === 'string' && ['en', 'nl', 'de', 'ru', 'kk'].includes(body.language) ? body.language : 'en';
  const languageName = { en: 'English', nl: 'Dutch', de: 'German', ru: 'Russian', kk: 'Kazakh' }[language];
  const history = validHistory(body.history ?? []);
  if (!question || question.length > 1200 || !history) {
    return json({ error: 'Ask one question under 1,200 characters.' }, 400);
  }

  const remaining = await consumeStudentHelpCredit(request);
  if (remaining === 'unavailable') return json({ error: 'Help credits are temporarily unavailable.' }, 503);
  if (remaining === 'forbidden') return json({ error: 'Student access is required.' }, 403);
  if (remaining === 'limited') return json({ error: 'You have used today’s 10 Help questions.', remaining: 0 }, 429);

  const contents = [...history, { role: 'user' as const, text: question }].map((message) => ({
    role: message.role,
    parts: [{ text: message.text }],
  }));
  let text: string | undefined;
  try {
    const result = await callGemini(apiKey, model, {
      systemInstruction: { parts: [{ text: `You are Skillo Help, a patient tutor for a school-age learner. Respond in ${languageName}. Explain clearly and step by step. Guide the learner to think instead of doing graded work for them. If asked for a direct answer to homework or a test, teach the method, give a similar example, and ask one short check question. Be encouraging but not childish. Never request personal information. Do not invent facts; say when you are unsure. Keep the response below 350 words and use readable plain text.` }] },
      contents,
      generationConfig: { temperature: 0.25, maxOutputTokens: 700 },
    }, 40_000);
    if (!result.ok) console.error('Student Help Gemini request failed', result.status);
    else text = firstText(result.data)?.trim();
  } catch (error) {
    console.error('Student Help Gemini request failed', error instanceof Error ? error.name : 'unknown');
  }
  if (text) return json({ text, remaining });
  // No answer means the learner should not lose a daily credit.
  const refunded = await refundStudentHelpCredit(request);
  return json({ error: 'Help is busy right now. Try again shortly.', remaining: refunded ?? remaining }, 502);
}

