// Builds seed/content.sql from the app's JSON files, so the database starts with the same content as the app.
// Run: npm run seed:local  or  npm run seed:remote
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`../../src/data/${name}`, import.meta.url), 'utf8'));
const files = [read('phrases.json'), read('words.json')];

const q = (v) => (v === undefined || v === null ? 'NULL' : `'${String(v).replaceAll("'", "''")}'`);
const lines = ['DELETE FROM phrases;', 'DELETE FROM topics;'];

for (const f of files) {
  for (const t of f.topics) {
    lines.push(
      `INSERT INTO topics (id, name, icon, parent_id, sort_order) VALUES (${q(t.id)}, ${q(t.name)}, ${q(t.icon)}, ${q(t.parentId)}, ${t.order});`,
    );
  }
  for (const p of f.phrases) {
    lines.push(
      `INSERT INTO phrases (id, topic_id, thai, romanization, literal, meaning_en, sort_order) VALUES (${q(p.id)}, ${q(p.topicId)}, ${q(p.thai)}, ${q(p.romanization)}, ${q(p.literal)}, ${q(p.meaning.en)}, ${p.order});`,
    );
  }
}
lines.push("UPDATE meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'content_version';");

mkdirSync(new URL('../seed/', import.meta.url), { recursive: true });
writeFileSync(new URL('../seed/content.sql', import.meta.url), lines.join('\n') + '\n');
console.log(`Wrote seed/content.sql with ${lines.length - 3} rows`);
