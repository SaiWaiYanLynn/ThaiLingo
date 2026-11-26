import rawPhrases from './phrases.json';
import rawWords from './words.json';
import type { ContentFile, Phrase, Topic, TopicId } from './types';

// The JSON is imported once at build time; every helper reads from memory.
// phrases.json holds the top-level topics and their phrases. words.json holds the Words subcategories.
const files = [rawPhrases, rawWords] as ContentFile[];

const allTopics: Topic[] = files.flatMap((f) => f.topics).sort((a, b) => a.order - b.order);
const phrases: Phrase[] = files.flatMap((f) => f.phrases);
const phraseById = new Map(phrases.map((p) => [p.id, p]));

// Top-level topics only, in display order.
export function getTopics(): Topic[] {
  return allTopics.filter((t) => !t.parentId);
}

// Subtopics of a group such as Words, in display order.
export function getSubtopics(parentId: string): Topic[] {
  return allTopics.filter((t) => t.parentId === parentId);
}

export function getTopic(id: string): Topic | undefined {
  return allTopics.find((t) => t.id === id);
}

export function getPhrasesByTopic(topicId: TopicId): Phrase[] {
  return phrases.filter((p) => p.topicId === topicId).sort((a, b) => a.order - b.order);
}

export function getPhrase(id: string): Phrase | undefined {
  return phraseById.get(id);
}

export function getAllPhrases(): Phrase[] {
  return allTopics.flatMap((t) => getPhrasesByTopic(t.id));
}

export function isKnownPhraseId(id: string): boolean {
  return phraseById.has(id);
}

// Emergency numbers (FR-12). From the spec; verify against an official source before release.
export const emergencyNumbers = [
  { label: 'Police', number: '191' },
  { label: 'Ambulance', number: '1669' },
  { label: 'Tourist Police', number: '1155' },
] as const;
