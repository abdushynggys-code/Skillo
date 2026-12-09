import postgres from 'npm:postgres@3.4.7';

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
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    signal: AbortSignal.timeout(24000),
    body: JSON.stringify({ contents: [{ parts: [{ text: instruction }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 5000 } }),
  });
  if (!response.ok) throw new Error('Daily generation unavailable.');
  const body = await response.json();
  const parts = body?.candidates?.[0]?.content?.parts as { text?: string; thought?: boolean }[] | undefined;
  const output = JSON.parse(parts?.filter(part => !part.thought).map(part => part.text ?? '').join('') ?? '');
  if (!validQuestion(output)) throw new Error('Invalid daily challenge.');
  return output;
}

export async function handleDailyChallenge(userId: string) {
  const url = Deno.env.get('SUPABASE_DB_URL');
  if (!url) throw new Error('Daily storage unavailable.');
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 5 });
  try {
    return await sql.begin(async tx => {
      const users = await tx`select id from public.profiles where id=${userId}::uuid and approved`;
      if (!users.length) throw new Error('Account approval required.');
      const [{ day }] = await tx`select (now() at time zone 'UTC')::date::text as day`;
      // One generator per UTC day across all Edge isolates. Other callers poll the read RPC.
      const [{ acquired }] = await tx`select pg_try_advisory_xact_lock(hashtextextended(${'daily:' + day}, 0)) as acquired`;
      if (!acquired) return { ready: false };
      const present = await tx`select 1 from private.daily_challenges where day=${day}`;
      if (!present.length) {
        const question = await generate(day);
        await tx`insert into private.daily_challenges(day,passage,prompt,options,correct_index,explanation)
          values(${day},${question.passage},${question.prompt},${tx.array(question.options)}::text[],${question.correctIndex},${question.explanation})
          on conflict (day) do nothing`;
      }
      return { ready: true };
    });
  } finally {
    await sql.end({ timeout: 1 });
  }
}
