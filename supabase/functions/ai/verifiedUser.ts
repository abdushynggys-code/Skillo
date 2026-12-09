export async function verifiedUser(request: Request) {
  const authorization = request.headers.get('authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!authorization?.startsWith('Bearer ') || !url || !key) return null;
  const response = await fetch(url + '/auth/v1/user', {
    headers: { authorization, apikey: key },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const user = await response.json();
  return typeof user.id === 'string' && user.is_anonymous !== true ? user.id as string : null;
}
