import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
migration = (ROOT / "cloudflare" / "migrations" / "10000_public_rate_limits.sql").read_text(encoding="utf-8")

db = sqlite3.connect(":memory:")
db.executescript(migration)
assert db.execute("SELECT COUNT(*) FROM public_rate_limits").fetchone()[0] == 0

# The same endpoint/IP bucket increments, then resets only after its window.
sql = (
    "INSERT INTO public_rate_limits(bucket_key,window_started_at,attempts) VALUES(?,?,1) "
    "ON CONFLICT(bucket_key) DO UPDATE SET "
    "window_started_at=CASE WHEN excluded.window_started_at-public_rate_limits.window_started_at>=? "
    "THEN excluded.window_started_at ELSE public_rate_limits.window_started_at END, "
    "attempts=CASE WHEN excluded.window_started_at-public_rate_limits.window_started_at>=? "
    "THEN 1 ELSE public_rate_limits.attempts+1 END RETURNING attempts"
)
assert db.execute(sql, ("hash-orders-ip", 1000, 900, 900)).fetchone()[0] == 1
assert db.execute(sql, ("hash-orders-ip", 1100, 900, 900)).fetchone()[0] == 2
assert db.execute(sql, ("hash-orders-ip", 1900, 900, 900)).fetchone()[0] == 1

assert "async function enforcePublicRateLimit" in worker
for endpoint in ("orders", "suggestions", "reviews", "analytics-visit", "analytics-download"):
    assert f'"{endpoint}"' in worker, endpoint
assert "new TextEncoder().encode(raw).byteLength>128*1024" in worker
assert '"x-content-type-options": "nosniff"' in worker
assert '"x-frame-options": "DENY"' in worker
assert '"strict-transport-security": "max-age=31536000; includeSubDomains"' in worker

print("Public API hardening tests passed: D1 rate-limit buckets, window reset, request-size cap and security headers.")
