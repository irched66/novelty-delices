-- NOVELTY DÉLICES: persistent, privacy-preserving aggregate counters.
CREATE TABLE IF NOT EXISTS site_visitors (
  visitor_id TEXT PRIMARY KEY,
  first_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_visitors_last_seen ON site_visitors(last_seen);
INSERT INTO settings(key,value) VALUES('site_installs','0') ON CONFLICT(key) DO NOTHING;
