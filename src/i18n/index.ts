import { createContext, useContext, useMemo } from 'react';

import translations from '@/data/translations.json';
import type { Language, Phrase, Topic } from '@/data/types';

import { ar, en, my, zh, type UiKey } from './ui';

export type { UiKey };

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
  { value: 'ar', label: 'العربية' },
  { value: 'my', label: 'မြန်မာ' },
];

const UI: Record<Language, Record<UiKey, string>> = { en, zh, ar, my };

type Table = { topics: Record<string, string>; phrases: Record<string, string> };
const CONTENT = translations as Record<Exclude<Language, 'en'>, Table>;

// Anything without a translation (for example content added online later) falls back to English.
export function createTranslator(language: Language) {
  const table = language === 'en' ? undefined : CONTENT[language];
  return {
    language,
    t(key: UiKey, vars: Record<string, string | number> = {}): string {
      return UI[language][key].replace(/\{(\w+)\}/g, (match, name) => String(vars[name] ?? match));
    },
    meaning: (phrase: Phrase): string => table?.phrases[phrase.id] ?? phrase.meaning.en,
    topicName: (topic: Topic): string => table?.topics[topic.id] ?? topic.name,
  };
}

// Defaults to English, so components work without a provider (for example in tests).
export const LanguageContext = createContext<Language>('en');

export function useI18n() {
  const language = useContext(LanguageContext);
  return useMemo(() => createTranslator(language), [language]);
}
