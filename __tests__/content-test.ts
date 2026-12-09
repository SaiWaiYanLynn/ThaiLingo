import rawPhrases from '@/data/phrases.json';
import rawWords from '@/data/words.json';
import {
  getAllPhrases,
  getPhrase,
  getPhrasesByTopic,
  getSubtopics,
  getTopic,
  getTopics,
} from '@/data/content';
import type { ContentFile } from '@/data/types';
import { validateContent } from '@/data/validate';

const merged: ContentFile = {
  topics: [...(rawPhrases as ContentFile).topics, ...(rawWords as ContentFile).topics],
  phrases: [...(rawPhrases as ContentFile).phrases, ...(rawWords as ContentFile).phrases],
};

describe('content data', () => {
  it('passes validation: unique ids, known topics, no empty fields', () => {
    expect(validateContent(merged)).toEqual([]);
  });

  it('reports problems in broken content', () => {
    const broken: ContentFile = { topics: merged.topics, phrases: [...merged.phrases, { ...merged.phrases[0] }] };
    expect(validateContent(broken).some((e) => e.includes('Duplicate'))).toBe(true);
  });

  it('returns the top-level topics in display order, with Words included', () => {
    expect(getTopics().map((t) => t.id)).toEqual([
      'greetings', 'everyday', 'immigration', 'registration', 'university', 'food', 'taxi', 'directions', 'market', 'services', 'massage', 'sweet', 'words', 'emergency',
    ]);
  });

  it('renames the old topics', () => {
    expect(getTopic('taxi')?.name).toBe('Talking to Taxi');
    expect(getTopic('market')?.name).toBe('Shopping');
    expect(getTopic('directions')?.name).toBe('Going somewhere');
  });

  it('has 50 Words subcategories that each hold words', () => {
    const subtopics = getSubtopics('words');
    expect(subtopics).toHaveLength(50);
    subtopics.forEach((s) => expect(getPhrasesByTopic(s.id).length).toBeGreaterThanOrEqual(10));
  });

  it("returns a topic's phrases in order", () => {
    const taxi = getPhrasesByTopic('taxi');
    expect(taxi[1].id).toBe('taxi_meter');
    expect(taxi.map((p) => p.order)).toEqual([...taxi.map((p) => p.order)].sort((a, b) => a - b));
  });

  it('finds a phrase by id and returns undefined for unknown ids', () => {
    expect(getPhrase('taxi_meter')?.meaning.en).toBe('Please use the meter');
    expect(getPhrase('nope')).toBeUndefined();
  });

  it('gives every phrase outside Words a word-by-word literal gloss', () => {
    getAllPhrases()
      .filter((p) => !p.topicId.startsWith('w_'))
      .forEach((p) => expect(p.literal?.trim()).toBeTruthy());
  });

  it('lists every phrase and word once', () => {
    expect(getAllPhrases()).toHaveLength(merged.phrases.length);
  });
});
