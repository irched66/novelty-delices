import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE admins (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL
);
CREATE TABLE auth_attempts (
 ip_hash TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0
);
INSERT INTO admins(id,email,password_hash,salt,iterations)
VALUES('admin-1','irched2521@gmail.com','hash','salt',210000);
CREATE TABLE products(id TEXT PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE orders(id TEXT PRIMARY KEY, customer_name TEXT NOT NULL);
INSERT INTO products VALUES('p1','منتج');
INSERT INTO orders VALUES('o1','زبون');
""")
migration = ROOT / "cloudflare" / "migrations-staging" / "0003_admin_email_recovery.sql"
db.executescript(migration.read_text(encoding="utf-8"))
assert db.execute("SELECT session_version FROM admins WHERE id='admin-1'").fetchone()[0] == 0
for table in ("auth_recovery_codes", "auth_recovery_limits"):
    assert db.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name=?", (table,)).fetchone()[0] == 1
# Migration must not alter business data.
assert db.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 1
assert db.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 1
print("Recovery migration test passed; admin preserved and shop data unchanged.")
