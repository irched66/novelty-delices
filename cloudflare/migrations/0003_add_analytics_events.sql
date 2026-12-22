-- NOVELTY DÉLICES analytics events. New names deliberately preserve legacy counter tables.
CREATE TABLE IF NOT EXISTS novelty_analytics_visits (
  visitor_id TEXT NOT NULL,
  visit_date TEXT NOT NULL,
  PRIMARY KEY (visitor_id, visit_date)
);
CREATE INDEX IF NOT EXISTS idx_novelty_analytics_visits_date
  ON novelty_analytics_visits(visit_date);
CREATE TABLE IF NOT EXISTS novelty_analytics_downloads (
  id TEXT PRIMARY KEY,
  resource TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_novelty_analytics_downloads_resource
  ON novelty_analytics_downloads(resource);
