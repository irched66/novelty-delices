-- READ-ONLY inspection of NOVELTY DÉLICES production D1.
-- Run ONLY in the production database console to read schema metadata.
-- This does not read customer rows or change data/schema.
SELECT 'products' AS table_name, cid, name, type, "notnull" AS is_required, dflt_value, pk
FROM pragma_table_info('products')
UNION ALL SELECT 'product_prices', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('product_prices')
UNION ALL SELECT 'product_variants', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('product_variants')
UNION ALL SELECT 'orders', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('orders')
UNION ALL SELECT 'order_items', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('order_items')
UNION ALL SELECT 'admins', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('admins')
UNION ALL SELECT 'auth_attempts', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('auth_attempts')
UNION ALL SELECT 'reviews', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('reviews')
UNION ALL SELECT 'settings', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('settings')
UNION ALL SELECT 'media', cid, name, type, "notnull", dflt_value, pk FROM pragma_table_info('media')
ORDER BY table_name, cid;

SELECT type, name, tbl_name, sql
FROM sqlite_master
WHERE type IN ('table', 'index')
  AND name NOT LIKE 'sqlite_%'
ORDER BY type, tbl_name, name;
