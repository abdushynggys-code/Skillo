import { createContext, useContext } from "react";
import type { Preferences } from "./preferences";
import { translationCatalog } from "./i18nCatalog";

export type PhraseMap = Record<string, readonly [string, string]>;
type PolishedPhraseMap = Record<string, readonly string[]>;
export type TranslationCatalog = { phrases: PhraseMap; polished: PolishedPhraseMap; kazakh: Record<string, string>; dutch: Record<string, string> };

const catalog: TranslationCatalog = translationCatalog;

export function loadTranslations() {
  return Promise.resolve();
}
const languageIndex = { en: 0, de: 1, ru: 2, kk: 3 } as const;
const missingTranslations = new Set<string>();
const missingLabels = { en: 'Translation missing', nl: 'Vertaling ontbreekt', de: 'Übersetzung fehlt', ru: 'Нет перевода', kk: 'Аударма жоқ' } as const;
export type Translator = (text: string, values?: Record<string, string | number>) => string;
export type LanguageContextValue = {
  preferences: Preferences;
  onboarded: boolean;
  t: Translator;
  save: (value: Preferences) => Promise<boolean>;
};
export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useI18n() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider is missing");
  return value;
}

export function translate(language: Preferences["language"], text: string, values: Record<string, string | number> = {}) {
  const key = text.toLowerCase();
  const translated = language === 'nl' ? catalog.dutch[key] : catalog.polished[key]?.[languageIndex[language]] ??
    (language === "en" ? text : language === "kk" ? catalog.kazakh[key] : catalog.phrases[key]?.[language === "de" ? 0 : 1]);
  let result = translated?.trim() || (language === "en" ? text : `⟦${missingLabels[language]}⟧`);
  if (catalog && !translated?.trim() && language !== "en" && !missingTranslations.has(`${language}:${key}`)) {
    missingTranslations.add(`${language}:${key}`);
    console.warn(`Missing ${language} translation: ${text}`);
  }
  for (const [key, value] of Object.entries(values)) result = result.split(`{${key}}`).join(String(value));
  return result;
}
