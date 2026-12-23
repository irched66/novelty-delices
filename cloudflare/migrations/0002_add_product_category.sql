-- NOVELTY DÉLICES — persist the existing storefront product categories.
-- Exact inspected production schema had no category column; this is additive.
ALTER TABLE products ADD COLUMN category TEXT NOT NULL DEFAULT 'traditional';
