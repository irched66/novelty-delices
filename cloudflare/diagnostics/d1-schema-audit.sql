-- READ-ONLY D1 schema audit for NOVELTY DÉLICES.
-- Run this against a STAGING D1 database first. This query does not modify data.
-- Expected tables/columns are derived from cloudflare/worker.js.
WITH required(table_name, column_name) AS (
  VALUES
    ('admins','id'),('admins','email'),('admins','password_hash'),('admins','salt'),('admins','iterations'),
    ('auth_attempts','ip_hash'),('auth_attempts','window_started_at'),('auth_attempts','attempts'),
    ('settings','key'),('settings','value'),
    ('products','id'),('products','name_ar'),('products','name_fr'),('products','name_en'),
    ('products','description'),('products','price'),('products','image_url'),('products','active'),('products','created_at'),
    ('product_prices','id'),('product_prices','product_id'),('product_prices','unit'),('product_prices','price'),
    ('product_prices','min_quantity'),('product_prices','active'),('product_prices','created_at'),
    ('orders','id'),('orders','customer_name'),('orders','phone'),('orders','address'),('orders','wilaya'),
    ('orders','commune'),('orders','items_json'),('orders','total'),('orders','status'),('orders','created_at'),
    ('reviews','id'),('reviews','customer_name'),('reviews','email'),('reviews','rating'),('reviews','comment'),
    ('reviews','status'),('reviews','created_at'),
    ('media','id'),('media','file_key'),('media','media_type'),('media','created_at'),
    ('site_visitors','visitor_id'),('site_visitors','first_seen'),('site_visitors','last_seen')
),
actual(table_name, column_name) AS (
  SELECT 'admins', name FROM pragma_table_info('admins') UNION ALL
  SELECT 'auth_attempts', name FROM pragma_table_info('auth_attempts') UNION ALL
  SELECT 'settings', name FROM pragma_table_info('settings') UNION ALL
  SELECT 'products', name FROM pragma_table_info('products') UNION ALL
  SELECT 'product_prices', name FROM pragma_table_info('product_prices') UNION ALL
  SELECT 'orders', name FROM pragma_table_info('orders') UNION ALL
  SELECT 'reviews', name FROM pragma_table_info('reviews') UNION ALL
  SELECT 'media', name FROM pragma_table_info('media') UNION ALL
  SELECT 'site_visitors', name FROM pragma_table_info('site_visitors')
)
SELECT required.table_name, required.column_name,
       CASE WHEN actual.column_name IS NULL THEN 'MISSING' ELSE 'OK' END AS result
FROM required
LEFT JOIN actual
  ON actual.table_name=required.table_name
 AND actual.column_name=required.column_name
WHERE actual.column_name IS NULL
ORDER BY required.table_name, required.column_name;
