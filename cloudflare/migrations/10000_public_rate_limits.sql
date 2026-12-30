-- Additive abuse-prevention counters for public write endpoints.
-- Keys are one-way hashes of endpoint + client IP; raw IP addresses are not stored.
CREATE TABLE IF NOT EXISTS public_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_public_rate_limits_window
  ON public_rate_limits(window_started_at);
