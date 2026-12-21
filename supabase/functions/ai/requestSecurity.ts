// Speaking audio (up to 2 MB, base64-encoded) fits in the small limit; tutor photo sets need the large one.
export const SMALL_BODY_BYTES = 3_500_000;
export const LARGE_BODY_BYTES = 17_000_000;

type JsonObject = Record<string, unknown>;

export async function readJsonObject(request: Request, maxBytes = SMALL_BODY_BYTES): Promise<JsonObject | null> {
  const MAX_BODY_BYTES = maxBytes;
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) throw new RangeError('Request body is too large.');

  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError('Request body is too large.');
    }
    chunks.push(value);
  }

  const body = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const value: unknown = JSON.parse(new TextDecoder().decode(body));
  return value && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : null;
}

export async function consumeAiRequest(request: Request): Promise<'allowed' | 'limited' | 'unavailable'> {
  const authorization = request.headers.get('authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization || !url || !key) return 'unavailable';
  try {
    const response = await fetch(`${url}/rest/v1/rpc/consume_ai_request`, {
      method: 'POST',
      headers: { authorization, apikey: key, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return 'unavailable';
    return await response.json() === true ? 'allowed' : 'limited';
  } catch {
    return 'unavailable';
  }
}

export async function consumeStudentHelpCredit(
  request: Request,
): Promise<number | 'limited' | 'forbidden' | 'unavailable'> {
  const authorization = request.headers.get('authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization || !url || !key) return 'unavailable';
  try {
    const response = await fetch(`${url}/rest/v1/rpc/consume_student_help_credit`, {
      method: 'POST',
      headers: { authorization, apikey: key, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return 'unavailable';
    const remaining = await response.json();
    if (remaining === -2) return 'forbidden';
    if (remaining === -1) return 'limited';
    return typeof remaining === 'number' && remaining >= 0 ? remaining : 'unavailable';
  } catch {
    return 'unavailable';
  }
}

// Give the credit back when Gemini did not answer. Returns the new remaining count, or null.
export async function refundStudentHelpCredit(request: Request): Promise<number | null> {
  const authorization = request.headers.get('authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization || !url || !key) return null;
  try {
    const response = await fetch(`${url}/rest/v1/rpc/refund_student_help_credit`, {
      method: 'POST',
      headers: { authorization, apikey: key, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const remaining = await response.json();
    return typeof remaining === 'number' && remaining >= 0 ? remaining : null;
  } catch {
    return null;
  }
}

export async function getStudentHelpRemaining(
  request: Request,
): Promise<number | 'forbidden' | 'unavailable'> {
  const authorization = request.headers.get('authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization || !url || !key) return 'unavailable';
  try {
    const response = await fetch(`${url}/rest/v1/rpc/get_student_help_remaining`, {
      method: 'POST',
      headers: { authorization, apikey: key, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return 'unavailable';
    const remaining = await response.json();
    if (remaining === -2) return 'forbidden';
    return typeof remaining === 'number' && remaining >= 0 ? remaining : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
