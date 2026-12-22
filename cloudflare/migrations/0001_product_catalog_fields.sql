-- Add product fields needed by the existing NOVELTY catalogue without deleting or rewriting data.
ALTER TABLE products ADD COLUMN category TEXT NOT NULL DEFAULT 'traditional';
ALTER TABLE products ADD COLUMN price_piece REAL NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN price_kg REAL NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN price_half REAL NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN price_wholesale REAL NOT NULL DEFAULT 0;
UPDATE products SET price_piece = price WHERE price_piece = 0 AND price > 0;
