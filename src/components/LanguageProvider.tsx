import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LanguageContext, loadTranslations, translate } from '../lib/i18n';
import { cachePreferences, defaultPreferences, isLanguage, readPreferences, savePreferences } from '../lib/preferences';
import type { Preferences } from '../lib/preferences';
import { useLearning } from '../lib/learningContext';
import { useClickSound } from '../lib/useClickSound';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { profile, session, demo, preview, setProfile, setNotice } = useLearning();
  const [preferences, setPreferences] = useState(() => readPreferences() ?? defaultPreferences);
  const [onboarded, setOnboarded] = useState(() => !!readPreferences());
  const [catalogVersion, setCatalogVersion] = useState(0);
  const languageReady = useRef(false);
  useClickSound(preferences.sound_effects);
  useEffect(() => {
    let active = true;
    void loadTranslations().then(() => {
      if (active) setCatalogVersion(1);
    }).catch(() => {
      // Keep the source text visible if the optional catalog cannot be fetched.
    });
    return () => {
      active = false;
    };
  }, []);
  const save = useCallback(
    async (value: Preferences) => {
      try {
        if (session && profile && !demo) await savePreferences(session.user.id, value);
        if(!preview)cachePreferences(value);
        setPreferences(value);
        setOnboarded(true);
        if (profile) setProfile((current) => current && { ...current, ...value });
        return true;
      } catch {
        setNotice(translate(value.language, 'Could not save your language. Please try again.'));
        return false;
      }
    },
    [session, profile, demo, preview, setProfile, setNotice],
  );

  const { id, language, learning_track, learning_level, sound_effects } = profile ?? {};
  useEffect(() => {
    if (demo || !id || id !== session?.user.id) return;
    const value: Preferences = {
      language: isLanguage(language) ? language : defaultPreferences.language,
      learning_track: learning_track ?? defaultPreferences.learning_track,
      learning_level: learning_level ?? defaultPreferences.learning_level,
      sound_effects: sound_effects ?? defaultPreferences.sound_effects,
    };
    setPreferences(value);
    setOnboarded(!!language);
    cachePreferences(value);
  }, [demo, session?.user.id, id, language, learning_track, learning_level, sound_effects]);
  useEffect(() => {
    document.documentElement.lang = preferences.language;
    if (!languageReady.current) {
      languageReady.current = true;
      return;
    }
    const root = document.documentElement;
    root.classList.remove('language-changing');
    void root.offsetWidth;
    root.classList.add('language-changing');
    const timer = window.setTimeout(() => root.classList.remove('language-changing'), 700);
    return () => {
      window.clearTimeout(timer);
      root.classList.remove('language-changing');
    };
  }, [preferences.language]);
  const t = useCallback(
    (text: string, values?: Record<string, string | number>) => translate(preferences.language, text, values),
    [preferences.language, catalogVersion],
  );
  const value = useMemo(() => ({ preferences, onboarded, save, t }), [preferences, onboarded, save, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
