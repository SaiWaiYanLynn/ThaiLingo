-- Phrase and word content, so the app can load fixes without a new release.
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  parent_id TEXT,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS phrases (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  thai TEXT NOT NULL,
  romanization TEXT NOT NULL,
  literal TEXT,
  meaning_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_phrases_topic ON phrases (topic_id, sort_order);

-- One counter that goes up on every content change. The app uses it to know when to download again.
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT OR IGNORE INTO meta (key, value) VALUES ('content_version', '1');
