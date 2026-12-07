// Turns database rows into the same JSON shape the app already reads from its bundled files.
export interface TopicRow {
  id: string;
  name: string;
  icon: string | null;
  parent_id: string | null;
  sort_order: number;
}

export interface PhraseRow {
  id: string;
  topic_id: string;
  thai: string;
  romanization: string;
  literal: string | null;
  meaning_en: string;
  sort_order: number;
}

export function toContent(version: number, topics: TopicRow[], phrases: PhraseRow[]) {
  return {
    version,
    topics: topics.map((t) => ({
      id: t.id,
      name: t.name,
      ...(t.icon ? { icon: t.icon } : {}),
      ...(t.parent_id ? { parentId: t.parent_id } : {}),
      order: t.sort_order,
    })),
    phrases: phrases.map((p) => ({
      id: p.id,
      topicId: p.topic_id,
      thai: p.thai,
      romanization: p.romanization,
      ...(p.literal ? { literal: p.literal } : {}),
      meaning: { en: p.meaning_en },
      order: p.sort_order,
    })),
  };
}
