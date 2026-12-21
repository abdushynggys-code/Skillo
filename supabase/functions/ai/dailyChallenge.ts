import postgres from 'npm:postgres@3.4.7';
import { callGemini } from './gemini.ts';

interface Challenge {
  passage: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function validText(value: unknown, min: number, max: number): value is string {
  return typeof value === 'string' && value.trim().length >= min && value.length <= max;
}

function validQuestion(value: Partial<Challenge> | null): value is Challenge {
  return !!value && validText(value.passage, 80, 1800) && validText(value.prompt, 12, 400)
    && validText(value.explanation, 35, 1200) && Array.isArray(value.options)
    && value.options.length === 4 && value.options.every(o => validText(o, 4, 350))
    && new Set(value.options.map(o => o.trim().toLowerCase())).size === 4
    && Number.isInteger(value.correctIndex) && value.correctIndex! >= 0 && value.correctIndex! < 4;
}

async function generate(day: string): Promise<Challenge> {
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) throw new Error('Gemini is not configured.');
  const model = Deno.env.get('GEMINI_DAILY_MODEL') || 'gemini-3.5-flash-lite';
  const contexts = ['an arts grant appeal', 'a delayed rail connection', 'two contrasting book reviews',
    'a city planning consultation', 'a research abstract and press headline', 'an editorial exchange', 'a team negotiation'];
  const skills = ['infer understated disagreement', 'resolve a reference ambiguity',
    'identify a hidden assumption', 'distinguish evidence from speculation', 'infer the strongest justified conclusion'];
  const index = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  const instruction = `Write an original, teen-appropriate C1/C2 English reading challenge for ${day}.
Use ${contexts[index % contexts.length]} and test whether a learner can ${skills[index % skills.length]}.
Write a compact passage containing at least two clues that must be combined. Ask one interpretive question,
with four plausible standalone answers of comparable length. Exactly one follows from the passage.
Use fictional details, no outside knowledge. Do not reveal the answer in the passage, prompt or choices.
Explain the decisive wording and why the nearest distractor fails.
Return JSON with passage, prompt, options (array of four strings), correctIndex (zero-based integer), explanation.`;
  const result = await callGemini(key, model, {
    contents: [{ parts: [{ text: instruction }] }],
    generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 5000 },
  }, 24_000);
  if (!result.ok) throw new Error('Daily generation unavailable.');
  const parts = result.data?.candidates?.[0]?.content?.parts;
  const output = JSON.parse(parts?.filter(part => !part.thought).map(part => typeof part.text === 'string' ? part.text : '').join('') ?? '');
  if (!validQuestion(output)) throw new Error('Invalid daily challenge.');
  return output;
}

export type DailyChallengeResult = { ready: boolean; forbidden?: true };

export async function handleDailyChallenge(userId: string): Promise<DailyChallengeResult> {
  const url = Deno.env.get('SUPABASE_DB_URL');
  if (!url) throw new Error('Daily storage unavailable.');
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 5 });
  try {
    // Short transaction: check approval and claim today's generation. No Gemini call in here,
    // so no connection or lock is held while the model is thinking.
    type Claim = { forbidden: true } | { ready: boolean } | { day: string };
    const claim = await sql.begin(async (tx): Promise<Claim> => {
      const users = await tx`select id from public.profiles where id=${userId}::uuid and approved`;
      if (!users.length) return { forbidden: true };
      const [{ day }] = await tx`select (now() at time zone 'UTC')::date::text as day`;
      const present = await tx`select 1 from private.daily_challenges where day=${day}`;
      if (present.length) return { ready: true };
      // One generator per day; after a failure the next attempt waits five minutes.
      const claimed = await tx`insert into private.daily_challenge_claims(day) values(${day})
        on conflict (day) do update set claimed_at = now()
        where private.daily_challenge_claims.claimed_at < now() - interval '5 minutes'
        returning day`;
      return claimed.length ? { day: day as string } : { ready: false };
    });
    if ('forbidden' in claim) return { ready: false, forbidden: true };
    if (!('day' in claim)) return claim;
    let question: Challenge;
    try {
      question = await generate(claim.day);
    } catch (error) {
      console.error('Daily challenge generation failed', error instanceof Error ? error.message : 'unknown');
      return { ready: false };
    }
    await sql`insert into private.daily_challenges(day,passage,prompt,options,correct_index,explanation)
      values(${claim.day},${question.passage},${question.prompt},${sql.array(question.options)}::text[],${question.correctIndex},${question.explanation})
      on conflict (day) do nothing`;
    return { ready: true };
  } finally {
    await sql.end({ timeout: 1 });
  }
}
