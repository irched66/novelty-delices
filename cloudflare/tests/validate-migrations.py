import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB = sqlite3.connect(":memory:")
DB.execute("PRAGMA foreign_keys=ON")

# Exact relevant production D1 shape captured in the schema audit.
DB.executescript("""
CREATE TABLE products (
 id TEXT PRIMARY KEY, name_ar TEXT NOT NULL, name_fr TEXT, name_en TEXT,
 description TEXT, price REAL NOT NULL DEFAULT 0, image_url TEXT,
 active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Production already contains this legacy table; deliberately omit sku and is_active.
CREATE TABLE product_variants (
 id TEXT PRIMARY KEY, product_id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '',
 FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);
CREATE TABLE product_prices (
 id TEXT PRIMARY KEY, product_id TEXT NOT NULL, unit TEXT NOT NULL,
 price REAL NOT NULL, min_quantity REAL NOT NULL DEFAULT 1,
 active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE order_items (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL, product_id TEXT NOT NULL,
 variant_id TEXT, product_name TEXT NOT NULL, unit TEXT NOT NULL,
 quantity REAL NOT NULL, unit_price REAL NOT NULL, subtotal REAL NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE orders (
 id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
 address TEXT, wilaya TEXT, commune TEXT, items_json TEXT NOT NULL,
 total REAL NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, district TEXT, postal_code TEXT
);
CREATE TABLE admins (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 password_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE auth_attempts (
 ip_hash TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE media (
 id TEXT PRIMARY KEY, file_key TEXT NOT NULL, media_type TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE reviews (
 id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, email TEXT,
 rating INTEGER NOT NULL, comment TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE site_downloads (id TEXT PRIMARY KEY);
CREATE TABLE site_visits_daily (day TEXT PRIMARY KEY, total INTEGER NOT NULL DEFAULT 0);
CREATE TABLE _cf_KV (key TEXT PRIMARY KEY, value BLOB) WITHOUT ROWID;
""")

for migration in sorted((ROOT / "cloudflare" / "migrations").glob("*.sql")):
    DB.executescript(migration.read_text(encoding="utf-8"))

# The legacy variants table must remain intact; the failed production migration
# previously tried to create an index on a non-existent sku column.
variant_columns = {row[1] for row in DB.execute("PRAGMA table_info(product_variants)")}
assert variant_columns == {"id", "product_id", "name"}
assert not DB.execute(
    "SELECT 1 FROM sqlite_master WHERE type='index' AND tbl_name='product_variants' AND sql LIKE '%sku%'"
).fetchone()

# Product/category and all four pricing tiers.
DB.execute(
    "INSERT INTO products(id,name_ar,name_fr,name_en,description,category,price,image_url,active) VALUES(?,?,?,?,?,?,?,?,1)",
    ("p1", "حلوى", "Pâtisserie", "Pastry", "test", "pastry", 120, None),
)
for price_type, amount in [("piece", 120), ("kg", 900), ("half_wholesale", 800), ("wholesale", 700)]:
    DB.execute(
        """INSERT INTO product_prices(id,product_id,unit,price,active,variant_id,price_type,currency,is_active,updated_at)
           VALUES(?,?,?, ?,1,NULL,?,'DZD',1,CURRENT_TIMESTAMP)
           ON CONFLICT(product_id,price_type) WHERE variant_id IS NULL
           DO UPDATE SET price=excluded.price,is_active=1,updated_at=CURRENT_TIMESTAMP""",
        ("price-" + price_type, "p1", price_type, amount, price_type),
    )

# Order header and normalized lines, including district/postal code.
DB.execute(
    """INSERT INTO orders(id,customer_name,phone,address,wilaya,commune,items_json,total,status,district,postal_code)
       VALUES(?,?,?,?,?,?,?,?, 'pending',?,?)""",
    ("o1", "Test", "0550000000", "address", "Constantine", "El Khroub", "[]", 240, "El Khroub", "25000"),
)
DB.execute(
    """INSERT INTO order_items(id,order_id,product_id,variant_id,product_name,unit,quantity,unit_price,subtotal,unit_type,line_total,notes)
       VALUES(?,?,?,NULL,?,?,?,?,?,?,?,?)""",
    ("oi1", "o1", "p1", "حلوى", "piece", 2, 120, 240, "piece", 240, ""),
)
assert DB.execute("SELECT COUNT(*) FROM product_prices").fetchone()[0] == 4
assert DB.execute("SELECT category FROM products WHERE id='p1'").fetchone()[0] == "pastry"
assert DB.execute("SELECT total FROM orders WHERE id='o1'").fetchone()[0] == 240
assert DB.execute("SELECT COUNT(*) FROM order_items WHERE order_id='o1'").fetchone()[0] == 1
assert DB.execute("SELECT district,postal_code FROM orders WHERE id='o1'").fetchone() == ("El Khroub", "25000")

# Analytics uses new tables; legacy site_visits_daily/site_downloads stay untouched.
DB.execute("INSERT OR IGNORE INTO novelty_analytics_visits(visitor_id,visit_date) VALUES(?,?)", ("00000000-0000-4000-8000-000000000001", "2026-12-21"))
DB.execute("INSERT INTO novelty_analytics_downloads(id,resource) VALUES(?,?)", ("d1", "pwa-install"))
assert DB.execute("SELECT COUNT(DISTINCT visitor_id) FROM novelty_analytics_visits").fetchone()[0] == 1
assert DB.execute("SELECT COUNT(*) FROM novelty_analytics_downloads").fetchone()[0] == 1
assert DB.execute("PRAGMA table_info(site_visits_daily)").fetchall()[1][1] == "total"
assert DB.execute("PRAGMA table_info(site_downloads)").fetchall() == [(0, "id", "TEXT", 0, None, 1)]

# Admin recovery is additive and does not alter existing administrator credentials.
admin_columns = {row[1] for row in DB.execute("PRAGMA table_info(admins)")}
assert {"password_hash", "salt", "iterations", "session_version"}.issubset(admin_columns)
assert DB.execute("SELECT COUNT(*) FROM auth_recovery_codes").fetchone()[0] == 0
assert DB.execute("SELECT COUNT(*) FROM auth_recovery_limits").fetchone()[0] == 0
# New moderation and saved-category structures are additive; existing media stays approved.
assert "status" in {row[1] for row in DB.execute("PRAGMA table_info(media)")}
assert DB.execute("SELECT COUNT(*) FROM media WHERE status='approved'").fetchone()[0] == 0
assert DB.execute("SELECT COUNT(*) FROM product_categories WHERE active=1").fetchone()[0] == 5
assert DB.execute("SELECT category_key FROM product_categories WHERE category_key='traditional'").fetchone()[0] == "traditional"
assert DB.execute("SELECT COUNT(*) FROM suggestions").fetchone()[0] == 0
suggestion_columns = {row[1] for row in DB.execute("PRAGMA table_info(suggestions)")}
assert "attachments_json" in suggestion_columns
assert DB.execute("SELECT attachments_json FROM suggestions LIMIT 1").fetchone() is None
assert DB.execute("SELECT COUNT(*) FROM suggestion_upload_limits").fetchone()[0] == 0
assert DB.execute("SELECT COUNT(*) FROM advertisements").fetchone()[0] == 0
ad_columns = {row[1] for row in DB.execute("PRAGMA table_info(advertisements)")}
assert {"title_ar","title_fr","title_en","body_ar","body_fr","body_en","media_url","media_type","target_url","placement","starts_at","ends_at","active","sort_order"}.issubset(ad_columns)
DB.execute("INSERT INTO advertisements(id,title_ar,media_url,media_type,active) VALUES('ad1','عرض تجريبي','https://res.cloudinary.com/demo/image/upload/sample.jpg','image',1)")
assert DB.execute("SELECT active FROM advertisements WHERE id='ad1'").fetchone()[0] == 1

assert DB.execute(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='auth_recovery_codes'"
).fetchone()[0].find("code_hash") >= 0

print("D1 migration smoke test passed.")
