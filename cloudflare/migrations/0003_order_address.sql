-- NOVELTY DÉLICES: extend customer delivery address fields without changing existing orders.
ALTER TABLE orders ADD COLUMN district TEXT;
ALTER TABLE orders ADD COLUMN postal_code TEXT;
