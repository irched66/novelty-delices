-- Add persistent product categories and moderation queues.
-- Existing media is kept visible; newly submitted media starts pending.
ALTER TABLE media ADD COLUMN status TEXT NOT NULL DEFAULT 'approved';

CREATE TABLE IF NOT EXISTS product_categories (
  id TEXT PRIMARY KEY,
  category_key TEXT NOT NULL UNIQUE,
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO product_categories(id,category_key,name_ar,name_fr,name_en,active,sort_order) VALUES
('cat-traditional','traditional','تقليدية','Traditionnel','Traditional',1,10),
('cat-modern','modern','عصرية','Moderne','Modern',1,20),
('cat-pastry','pastry','مرطبات','Pâtisserie','Pastries',1,30),
('cat-savory','savory','مالحة','Salé','Savory',1,40),
('cat-dough','dough','عجائن','Pâtes','Dough',1,50);

CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  suggestion_type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_suggestions_status_created ON suggestions(status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_status_created ON media(status,created_at DESC);
