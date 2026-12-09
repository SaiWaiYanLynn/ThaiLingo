import rawPhrases from './phrases.json';
import rawWords from './words.json';
import type { ContentFile, Phrase, Topic, TopicId } from './types';

// The app starts with the JSON built into it. A newer copy downloaded from the backend can replace it
// at launch (see services/contentSync.ts). phrases.json holds the top-level topics and their phrases,
// and words.json holds the Words subcategories.
const files = [rawPhrases, rawWords] as ContentFile[];

const bundled: ContentFile = {
  topics: files.flatMap((f) => f.topics),
  phrases: files.flatMap((f) => f.phrases),
};

// A short fingerprint of the content built into this app version. It changes whenever the built-in
// phrases change. contentSync saves it with each download, so a download saved by an older app version
// is never used instead of newer built-in content.
export function getBundleId(): string {
  let hash = 5381;
  for (const p of bundled.phrases) {
    const text = `${p.id}|${p.thai}|${p.meaning.en}`;
    for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return `${bundled.phrases.length}-${(hash >>> 0).toString(36)}`;
}

function index(content: ContentFile, version: number | null) {
  return {
    version,
    topics: [...content.topics].sort((a, b) => a.order - b.order),
    phrases: content.phrases,
    phraseById: new Map(content.phrases.map((p) => [p.id, p])),
  };
}

let current = index(bundled, null);

// Replaces the content in memory. Call it before the screens render.
export function applyContent(content: ContentFile, version: number): void {
  current = index(content, version);
}

export function resetContent(): void {
  current = index(bundled, null);
}

// The backend version in use, or null when the app uses its built-in content.
export function getContentVersion(): number | null {
  return current.version;
}

// Top-level topics only, in display order.
export function getTopics(): Topic[] {
  return current.topics.filter((t) => !t.parentId);
}

// Subtopics of a group such as Words, in display order.
export function getSubtopics(parentId: string): Topic[] {
  return current.topics.filter((t) => t.parentId === parentId);
}

export function getTopic(id: string): Topic | undefined {
  return current.topics.find((t) => t.id === id);
}

export function getPhrasesByTopic(topicId: TopicId): Phrase[] {
  return current.phrases.filter((p) => p.topicId === topicId).sort((a, b) => a.order - b.order);
}

export function getPhrase(id: string): Phrase | undefined {
  return current.phraseById.get(id);
}

export function getAllPhrases(): Phrase[] {
  return current.topics.flatMap((t) => getPhrasesByTopic(t.id));
}

export function isKnownPhraseId(id: string): boolean {
  return current.phraseById.has(id);
}

// Emergency numbers (FR-12). From the spec; verify against an official source before release.
export const emergencyNumbers = [
  { key: 'police', number: '191' },
  { key: 'ambulance', number: '1669' },
  { key: 'touristPolice', number: '1155' },
] as const;
