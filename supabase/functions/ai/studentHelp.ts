import { consumeStudentHelpCredit, getStudentHelpRemaining } from './requestSecurity.ts';

type Json = (body: object, status?: number) => Response;
type HelpMessage = { role: 'user' | 'model'; text: string };
type GeminiResponse = { candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }> };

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
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    signal: AbortSignal.timeout(40_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `You are Skillo Help, a patient tutor for a school-age learner. Explain clearly and step by step. Guide the learner to think instead of doing graded work for them. If asked for a direct answer to homework or a test, teach the method, give a similar example, and ask one short check question. Adapt to the learner's language and apparent level. Be encouraging but not childish. Never request personal information. Do not invent facts; say when you are unsure. Keep the response below 350 words and use readable plain text.` }] },
      contents,
      generationConfig: { temperature: 0.25, maxOutputTokens: 700 },
    }),
  });
  const data = (await response.json()) as GeminiResponse;
  if (!response.ok) {
    console.error('Student Help Gemini request failed', response.status);
    return json({ error: 'Help is busy right now. Try again shortly.', remaining }, 502);
  }
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== 'string' || !text.trim()) return json({ error: 'Help returned an empty answer.', remaining }, 502);
  return json({ text: text.trim(), remaining });
}

