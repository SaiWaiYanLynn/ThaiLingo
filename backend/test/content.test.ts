import { describe, expect, it } from 'vitest';

import { toContent } from '../src/content';
import { parsePhrasePatch } from '../src/validate';

describe('toContent', () => {
  it('maps rows to the shape the app reads and drops empty optional fields', () => {
    const result = toContent(
      3,
      [{ id: 'words', name: 'Words', icon: 'textformat.abc', parent_id: null, sort_order: 10 },
       { id: 'w_verbs1', name: 'Verbs', icon: null, parent_id: 'words', sort_order: 1 }],
      [{ id: 'w_verbs1_01', topic_id: 'w_verbs1', thai: 'ไป', romanization: 'pai', literal: null, meaning_en: 'go', sort_order: 1 }],
    );
    expect(result).toEqual({
      version: 3,
      topics: [
        { id: 'words', name: 'Words', icon: 'textformat.abc', order: 10 },
        { id: 'w_verbs1', name: 'Verbs', parentId: 'words', order: 1 },
      ],
      phrases: [{ id: 'w_verbs1_01', topicId: 'w_verbs1', thai: 'ไป', romanization: 'pai', meaning: { en: 'go' }, order: 1 }],
    });
  });
});

describe('parsePhrasePatch', () => {
  it('accepts a partial edit and trims it', () => {
    expect(parsePhrasePatch({ thai: ' ขอบคุณ ', meaningEn: 'Thank you' })).toEqual({
      ok: true,
      value: { thai: 'ขอบคุณ', meaningEn: 'Thank you' },
    });
  });

  it.each([
    [{}],
    [null],
    [{ thai: '' }],
    [{ thai: 5 }],
    [{ romanization: 'Khop Khun!' }],
    [{ meaningEn: 'x'.repeat(201) }],
  ])('rejects %j', (input) => {
    expect(parsePhrasePatch(input).ok).toBe(false);
  });
});
