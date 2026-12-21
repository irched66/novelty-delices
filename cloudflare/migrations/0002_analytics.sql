-- NOVELTY DÉLICES analytics counters. Apply once to the novelty-delices D1 database.
CREATE TABLE IF NOT EXISTS site_visits_daily (
  visitor_id TEXT NOT NULL,
  visit_date TEXT NOT NULL,
  PRIMARY KEY (visitor_id, visit_date)
);
CREATE INDEX IF NOT EXISTS idx_site_visits_daily_date ON site_visits_daily(visit_date);
CREATE TABLE IF NOT EXISTS site_downloads (
  id TEXT PRIMARY KEY,
  resource TEXT NOT NULL,
  downloaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_downloads_resource ON site_downloads(resource);
