-- NOVELTY DÉLICES — additive pricing and order-item schema
-- Safe to apply to the inspected D1 database: creates only missing tables/indexes.
-- Existing products, orders, admins, media, reviews, settings and counters are untouched.
-- Do not run against another project's database.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  sku TEXT,
  name_ar TEXT NOT NULL DEFAULT '',
  name_fr TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL DEFAULT '',
  unit TEXT NOT NULL DEFAULT 'piece'
    CHECK (unit IN ('piece','kg','box','dozen','custom')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- Do not add indexes against product_variants here: production already has a
-- legacy table with different columns (no sku or is_active). The Worker does
-- not query these optional variant columns, and preserving the existing table
-- is safer than rebuilding or altering it during this rollout.

-- Start from the legacy-compatible base shape so the following ALTERs work
-- on both a fresh database and the inspected legacy database.
CREATE TABLE IF NOT EXISTS product_prices (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'piece',
  price REAL NOT NULL DEFAULT 0,
  min_quantity REAL NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  variant_id TEXT,
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'piece',
  quantity REAL NOT NULL DEFAULT 1,
  unit_price REAL NOT NULL DEFAULT 0,
  subtotal REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- Add the normalized columns expected by the Worker, retaining legacy columns.
ALTER TABLE product_prices ADD COLUMN variant_id TEXT;
ALTER TABLE product_prices ADD COLUMN price_type TEXT;
ALTER TABLE product_prices ADD COLUMN currency TEXT NOT NULL DEFAULT 'DZD';
ALTER TABLE product_prices ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE product_prices ADD COLUMN updated_at TEXT NOT NULL DEFAULT '';
UPDATE product_prices
SET price_type = CASE
  WHEN unit IN ('piece','kg','half_wholesale','wholesale') THEN unit
  ELSE 'piece' END,
    is_active = active,
    updated_at = created_at
WHERE price_type IS NULL OR price_type = '';

ALTER TABLE order_items ADD COLUMN unit_type TEXT NOT NULL DEFAULT 'piece';
ALTER TABLE order_items ADD COLUMN line_total REAL NOT NULL DEFAULT 0;
ALTER TABLE order_items ADD COLUMN notes TEXT NOT NULL DEFAULT '';
UPDATE order_items
SET unit_type = unit,
    line_total = subtotal
WHERE line_total = 0;

CREATE INDEX IF NOT EXISTS idx_product_prices_product
  ON product_prices(product_id, is_active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_prices_product_type_no_variant
  ON product_prices(product_id, price_type) WHERE variant_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_prices_variant_type
  ON product_prices(variant_id, price_type) WHERE variant_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT,
  variant_id TEXT,
  product_name TEXT NOT NULL,
  unit_type TEXT NOT NULL DEFAULT 'piece'
    CHECK (unit_type IN ('piece','kg','half_wholesale','wholesale','box','dozen','custom')),
  quantity REAL NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price REAL NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  line_total REAL NOT NULL DEFAULT 0 CHECK (line_total >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order
  ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product
  ON order_items(product_id);
