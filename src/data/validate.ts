import type { ContentFile } from './types';

// Returns a list of problems. An empty list means the content is valid (spec section 7.4).
// The content is spread over several files, so this checks the merged result.
export function validateContent(content: ContentFile): string[] {
  const errors: string[] = [];

  const topicIds = new Set<string>();
  content.topics.forEach((t) => {
    if (topicIds.has(t.id)) errors.push(`Duplicate topic id ${t.id}`);
    topicIds.add(t.id);
    if (!t.name.trim()) errors.push(`Topic ${t.id} has an empty name`);
  });
  content.topics.forEach((t) => {
    if (t.parentId && !topicIds.has(t.parentId)) errors.push(`Topic ${t.id} has unknown parent ${t.parentId}`);
  });
  if (!topicIds.has('emergency')) errors.push('Missing topic emergency');

  const seen = new Set<string>();
  const usedTopics = new Set<string>();
  content.phrases.forEach((p) => {
    if (seen.has(p.id)) errors.push(`Duplicate phrase id ${p.id}`);
    seen.add(p.id);
    if (!topicIds.has(p.topicId)) errors.push(`Phrase ${p.id} has unknown topic ${p.topicId}`);
    usedTopics.add(p.topicId);
    if (!p.thai.trim() || !p.romanization.trim() || !p.meaning.en.trim()) {
      errors.push(`Phrase ${p.id} has an empty field`);
    }
  });

  // A topic must hold phrases, or hold subtopics (a group such as Words).
  const parents = new Set(content.topics.map((t) => t.parentId).filter(Boolean));
  content.topics.forEach((t) => {
    if (!usedTopics.has(t.id) && !parents.has(t.id)) errors.push(`Topic ${t.id} has no phrases`);
  });
  return errors;
}
