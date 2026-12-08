import translations from '@/data/translations.json';
import { getPhrase, getTopic, getTopics, getSubtopics, getAllPhrases } from '@/data/content';
import { createTranslator, LANGUAGES } from '@/i18n';
import { ar, en, my, zh } from '@/i18n/ui';
import { searchPhrases } from '@/utils/search';

const OTHERS = ['zh', 'ar', 'my'] as const;

describe('languages', () => {
  it('offers English, Chinese, Arabic and Myanmar', () => {
    expect(LANGUAGES.map((l) => l.value)).toEqual(['en', 'zh', 'ar', 'my']);
  });

  it('keeps the same {placeholders} in every menu text', () => {
    const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    [zh, ar, my].forEach((ui) => {
      (Object.keys(en) as (keyof typeof en)[]).forEach((k) => expect(slots(ui[k])).toEqual(slots(en[k])));
    });
  });

  it('translates every phrase, word and topic name', () => {
    const topics = [...getTopics(), ...getSubtopics('words')];
    const phrases = getAllPhrases();
    OTHERS.forEach((l) => {
      const table = translations[l] as { topics: Record<string, string>; phrases: Record<string, string> };
      topics.forEach((t) => expect(table.topics[t.id]).toBeTruthy());
      phrases.forEach((p) => expect(table.phrases[p.id]).toBeTruthy());
    });
  });

  it('translates, fills placeholders, and falls back to English', () => {
    const chinese = createTranslator('zh');
    expect(chinese.t('phrasesCount', { n: 5 })).toBe('5 条短语');
    expect(chinese.meaning(getPhrase('greet_hello')!)).toBe('你好');
    expect(chinese.topicName(getTopic('food')!)).toBe('餐饮');
    expect(chinese.meaning(getPhrase('w_verbs1_01')!)).toBe('去');
    // Content added online later has no translation yet.
    expect(chinese.meaning({ ...getPhrase('w_verbs1_01')!, id: 'new_online' })).toBe('go');
  });

  it('finds a phrase by its translated meaning', () => {
    const found = searchPhrases(getAllPhrases(), '你好吗', createTranslator('zh').meaning);
    expect(found.map((p) => p.id)).toEqual(['greet_how_are_you']);
  });
});
