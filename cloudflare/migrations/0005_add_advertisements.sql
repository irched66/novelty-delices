CREATE TABLE IF NOT EXISTS advertisements (
  id TEXT PRIMARY KEY,
  title_ar TEXT NOT NULL,
  title_fr TEXT,
  title_en TEXT,
  body_ar TEXT,
  body_fr TEXT,
  body_en TEXT,
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK(media_type IN ('image','video')),
  target_url TEXT,
  placement TEXT NOT NULL DEFAULT 'top' CHECK(placement IN ('top','between')),
  starts_at TEXT,
  ends_at TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_advertisements_public
  ON advertisements(active, sort_order, created_at);
