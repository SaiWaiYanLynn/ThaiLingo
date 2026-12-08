export type TopicId = string;

export interface Topic {
  id: TopicId;
  name: string;
  icon?: string; // SF Symbol name, set on top-level topics
  parentId?: string; // set on subtopics, for example the Words subcategories
  order: number;
}

export interface Phrase {
  id: string; // unique, for example 'taxi_meter'
  topicId: TopicId;
  thai: string;
  romanization: string;
  literal?: string; // word-by-word English gloss, words separated by ' · '
  meaning: { en: string }; // keyed by language so more can be added later
  order: number;
}

export type TextSize = 'small' | 'normal' | 'large';

export type ThemeChoice = 'system' | 'light' | 'dark';

export type SpeechSpeed = 'slow' | 'medium' | 'fast';

export type Language = 'en' | 'zh' | 'ar' | 'my';

export interface Settings {
  language: Language;
  showRomanization: boolean;
  textSize: TextSize;
  theme: ThemeChoice;
  speechSpeed: SpeechSpeed;
}

export interface ContentFile {
  topics: Topic[];
  phrases: Phrase[];
}
