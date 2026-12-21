// One place to call Gemini: the key travels in a header (never in the URL, so it cannot
// leak into error logs), every call has a timeout, and non-JSON replies are handled.

export type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: unknown; thought?: boolean }> } }>;
};

export type GeminiResult = { ok: boolean; status: number; data: GeminiResponse | null };

export async function callGemini(
  apiKey: string,
  model: string,
  payload: object,
  timeoutMs: number,
): Promise<GeminiResult> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify(payload),
    },
  );
  const raw = await response.text();
  let data: GeminiResponse | null = null;
  try {
    data = JSON.parse(raw) as GeminiResponse;
  } catch {
    console.error('Gemini returned non-JSON', response.status, raw.slice(0, 300));
  }
  return { ok: response.ok && data !== null, status: response.status, data };
}

export function firstText(data: GeminiResponse | null): string | undefined {
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof text === 'string' ? text : undefined;
}
