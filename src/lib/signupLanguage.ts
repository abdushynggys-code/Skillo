import type { User } from '@supabase/supabase-js';
import { isLanguage } from './preferences';
import type { Language } from './preferences';

const googleSignupKey = 'skillo-google-signup';
// Capture the return before the auth client removes credentials from the URL.
const authReturnAt = window.location.pathname === '/sign-in' && (
  new URLSearchParams(window.location.hash.slice(1)).has('access_token') ||
  new URLSearchParams(window.location.search).has('code')
) ? Date.now() : null;

export function rememberGoogleSignup(language: Language) {
  try {
    sessionStorage.setItem(googleSignupKey, JSON.stringify({ language, startedAt: Date.now() }));
  } catch { /* Google sign-in is still available without tab storage. */ }
}

export function clearGoogleSignup() {
  try { sessionStorage.removeItem(googleSignupKey); } catch { /* Tab storage may be unavailable. */ }
}

export function signupLanguage(user: User): Language | null {
  const emailChoice: unknown = user.user_metadata.signup_language;
  if (isLanguage(emailChoice)) return emailChoice;
  if (user.app_metadata.provider !== 'google') return null;
  try {
    const attempt: unknown = JSON.parse(sessionStorage.getItem(googleSignupKey) ?? 'null');
    if (!attempt || typeof attempt !== 'object' || !('language' in attempt) || !isLanguage(attempt.language)) return null;
    if ('userId' in attempt) return attempt.userId === user.id ? attempt.language : null;
    if (!authReturnAt || !('startedAt' in attempt) || typeof attempt.startedAt !== 'number') return null;
    // Compare durations so the device and auth server can use different clocks.
    const accountAgeAtLogin = Date.parse(user.last_sign_in_at ?? '') - Date.parse(user.created_at);
    const timeAway = authReturnAt - attempt.startedAt;
    if (!(accountAgeAtLogin >= 0 && accountAgeAtLogin <= timeAway)) return null;
    sessionStorage.setItem(googleSignupKey, JSON.stringify({ language: attempt.language, userId: user.id }));
    return attempt.language;
  } catch {
    return null;
  }
}
