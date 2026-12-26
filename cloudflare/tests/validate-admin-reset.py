import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB = sqlite3.connect(":memory:")
DB.executescript("""
CREATE TABLE admins (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 password_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE auth_attempts (
 ip_hash TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE auth_recovery_codes (
 email TEXT PRIMARY KEY COLLATE NOCASE, code_hash TEXT NOT NULL,
 expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE auth_recovery_limits (
 ip_hash TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE products (id TEXT PRIMARY KEY, name_ar TEXT NOT NULL);
CREATE TABLE orders (id TEXT PRIMARY KEY, customer_name TEXT NOT NULL);
CREATE TABLE media (id TEXT PRIMARY KEY, file_key TEXT NOT NULL);
CREATE TABLE reviews (id TEXT PRIMARY KEY, customer_name TEXT NOT NULL);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE novelty_analytics_visits (visitor_id TEXT, visit_date TEXT);
CREATE TABLE novelty_analytics_downloads (id TEXT PRIMARY KEY, resource TEXT NOT NULL);
INSERT INTO admins(id,email,password_hash,salt,iterations) VALUES
 ('legacy-admin','irched2521@gmail.com','old-hash','old-salt',210000);
INSERT INTO auth_attempts VALUES ('ip-hash',1,7);
INSERT INTO auth_recovery_codes VALUES ('irched2521@gmail.com','old-code-hash',9999999999,2,1);
INSERT INTO auth_recovery_limits VALUES ('recovery-ip',1,2);
INSERT INTO products VALUES ('product-1','حلوى');
INSERT INTO orders VALUES ('order-1','زبون تجريبي');
INSERT INTO media VALUES ('media-1','image-key');
INSERT INTO reviews VALUES ('review-1','زبون');
INSERT INTO settings VALUES ('whatsapp','213000000000');
INSERT INTO novelty_analytics_visits VALUES ('visitor-1','2026-12-25');
INSERT INTO novelty_analytics_downloads VALUES ('download-1','pwa-install');
""")

migration = ROOT / "cloudflare" / "manual" / "RESET_ADMIN_ONLY_AFTER_BACKUP.sql"
assert migration.exists(), "Manual admin reset script is missing"
assert not (ROOT / "cloudflare" / "migrations" / "zzzz_reset_legacy_admin_account.sql").exists(), (
    "Destructive admin reset must never run as an automatic D1 migration"
)
DB.executescript(migration.read_text(encoding="utf-8"))

for table in ("admins", "auth_attempts", "auth_recovery_codes", "auth_recovery_limits"):
    assert DB.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] == 0, table

# Business and public-site data must survive the authentication reset.
for table in ("products", "orders", "media", "reviews", "settings",
              "novelty_analytics_visits", "novelty_analytics_downloads"):
    assert DB.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] == 1, table


# Verify the live Worker/UI/Gmail mailer agree on one protected recovery flow.
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")
assert 'const ADMIN_EMAIL = "irched2521@gmail.com"' in worker
assert "const adminEmail='irched2521@gmail.com'" in app
assert "value=\"irched2521@gmail.com\" readonly" in app
assert 'path === "/api/auth/forgot-password"' in worker
assert 'path === "/api/auth/reset-password"' in worker
assert "new URL(env.MAILER_WEBHOOK_URL)" in worker
assert 'mailerUrl.searchParams.set("key", env.MAILER_WEBHOOK_KEY)' in worker
assert 'mailResult?.ok !== true' in worker, "Worker must reject unsuccessful mailer responses"
assert 'String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6,"0")' in worker
assert 'now+600' in worker, "Recovery codes must expire after 10 minutes"
assert 'recovery.attempts >= 5' in worker, "Recovery code attempts must be limited"
assert 'session_version=session_version+1' in worker, "Password reset must invalidate existing sessions"
assert 'DELETE FROM auth_recovery_codes WHERE email=?' in worker, "Recovery code must be single-use"
assert "noveltyAdminForgot" in app and "noveltyAdminReset" in app
assert 'pattern="[0-9]{6}"' in app
assert "/api/auth/forgot-password" in app and "/api/auth/reset-password" in app

# Password length is deliberately user-chosen: require a non-empty value and
# matching confirmation, but do not impose an application-level min/max.
assert worker.count('if (!password) return fail("Password is required",400,origin);') >= 3, (
    "Setup, recovery, and password-change paths must reject an empty password"
)
assert worker.count('if (password !== confirmation) return fail("Password confirmation does not match",400,origin);') >= 3, (
    "Setup, recovery, and password-change paths must verify password confirmation"
)
assert "password.length <" not in worker and "password.length >" not in worker
assert "Password must be between 18 and 20 characters" not in worker
assert 'minlength="18"' not in app and 'maxlength="20"' not in app
assert 'name="password" type="password"' in app and 'name="confirmPassword" type="password"' in app

print("Admin reset test passed: authentication records cleared; all shop data preserved; password length is user-chosen with required confirmation.")
