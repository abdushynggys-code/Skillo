import { assertLiveMutation } from './sandbox';
import { supabase } from './supabase';
import { siteOrigin } from './siteUrl';
import type { Language } from './preferences';
import { clearGoogleSignup, rememberGoogleSignup } from './signupLanguage';

export function signInWithGoogle(language: Language) {
  rememberGoogleSignup(language);
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${siteOrigin()}/sign-in` },
  });
}

export function signInWithEmail(email: string, password: string) {
  clearGoogleSignup();
  return supabase.auth.signInWithPassword({ email, password });
}

export function signUpWithEmail(email: string, password: string, language: Language) {
  clearGoogleSignup();
  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteOrigin()}/sign-in`,
      data: { signup_language: language },
    },
  });
}

export function signOut() {
  assertLiveMutation();
  return supabase.auth.signOut();
}
