# NOVELTY DÉLICES — Backend integration audit

Branch: `fix/backend-integration-2026-12-21`

## Production context verified from repository and prior D1 inspection

- Public storefront: `https://novelty-delices.onrender.com`.
- Worker: `cloudflare/worker.js`; CORS allow-list matches the exact storefront origin.
- D1: `novelty-delices`, ID `05f6ea8d-6b22-425d-85f1-66dd201ba609`, binding `DB`.
- Inspected original schema contains `products`, `orders`, `admins`, `auth_attempts`, `media`, `reviews`, `settings`, `site_downloads`, `site_visits_daily`, and `_cf_KV`. Original `products` had one `price` field and no `category`; original `orders` already had `district` and `postal_code`.
- Last recorded row-count inspection showed 0 admins, products, media, orders, reviews and settings. Recheck counts after deployment; do not assume they remain zero.

## Additional regression fixes validated on 2026-12-21

- Fixed the product admin ID route matcher so UUIDs containing digits and hyphens are accepted by PUT/archive requests.
- Removed localStorage-backed product and media catalogs from the storefront runtime; the public catalog and gallery now use the shared API only, while the cart remains local until checkout.
- Preserved the built-in Constantine photo/editorial gallery when the shared media list is empty or unavailable.
- Included the customer's order details in each saved order item note so the request text is not lost when a cart is submitted.
- JavaScript syntax, service-worker syntax, PWA manifest parsing, UUID route matching and the GitHub Actions D1 migration smoke test passed on the latest branch commit.

## Implemented on this isolated branch

- Public product catalog reads shared products and four price tiers from the Worker API.
- Product create/archive operations are authenticated; archive is a soft deactivation, not a destructive delete.
- Product categories and Arabic/French/English product names are supported.
- Four DZD price tiers: piece, kilogram, half-wholesale and wholesale.
- Checkout persists order headers plus normalized `order_items`; district and postal code are stored.
- The Worker recalculates each catalog line from the database price. It does not trust client-supplied prices or totals.
- Existing one-price products retain a legacy piece-price checkout fallback.
- Admin login and one-time first-admin setup UI use the existing Worker auth endpoints. Tokens stay in session storage.
- Admin can inspect orders, update order statuses, moderate reviews, save shared settings, and add/remove media entries.
- Public gallery reads media URLs returned by the Worker; R2 object keys remain private in D1 metadata.
- New binary image/video uploads use the existing ImageKit account through server-side API authentication. Assets are placed under `/novelty-delices/media`; the private key remains a Worker secret. ImageKit file IDs are stored alongside URLs inside the existing `media.file_key` field, so no D1 migration is required.
- Public delivery uses the ImageKit CDN URL. Deletion calls ImageKit by file ID before removing the corresponding D1 media row. External URL records are removed from D1 only; the external asset is not deleted.
- Legacy R2-key records remain in D1 and are not deleted. Their delivery still requires the old R2 binding if such records exist.
- Two additive D1 migrations create pricing/variant/order-line tables and the product category column.
- A GitHub Actions workflow was added for JavaScript syntax checks and migration smoke tests.

## Additional integration work on the isolated branch

- Added trilingual PWA installation control, manifest scope/icons, and service-worker cache entry for the install helper.
- Added Algeria-local clock and public visitor/install counters. Analytics uses separate new tables so the legacy `site_visits_daily(day,total)` and `site_downloads(id)` schema is not changed.
- Added product editing in the shared admin panel through the authenticated `PUT /api/admin/products/:id` route; archive remains a soft deactivation.
- Added a regression test asserting that legacy analytics tables remain unchanged while the new analytics tables accept events.

## Known limitations / not yet verified

- ImageKit upload and deletion require `IMAGEKIT_PRIVATE_KEY` as a Cloudflare Worker secret and `IMAGEKIT_URL_ENDPOINT` as a Worker variable. The deploy workflow checks for the private-key secret by name only; it never reads or prints its value.
- ImageKit integration must be runtime-tested with a non-production image and video before enabling production uploads.
- The R2-backed upload, delivery, and delete routes require live verification against a test bucket before production rollout.
- SQL migration smoke tests were exercised locally against SQLite tables shaped from the inspected D1 schema. The live Cloudflare D1 database and live Worker have not yet been migrated or tested.
- Production Render and Cloudflare Worker deployments have not been changed.

## One-click Cloudflare deployment workflow

The repository now includes `.github/workflows/deploy-cloudflare-worker.yml`. It is manual-only and requires the operator to select `yes` before it applies production D1 migrations and deploys the Worker. Configure these GitHub Actions repository secrets first:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with permission to deploy Workers and manage the named D1 database.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID containing the Worker and D1 database.

After this workflow file is merged to the repository's default branch, it can be started from GitHub Actions. The workflow then applies the migrations in order, deploys the Worker, checks health/public API endpoints, and verifies that unauthenticated admin access is rejected. The configured R2 bucket `novelty-delices-media` must already exist in the same Cloudflare account and be bound as `MEDIA_BUCKET`. Existing Worker secrets `BOOTSTRAP_SECRET` and `SESSION_SECRET` must remain configured in Cloudflare; their values are never stored in GitHub or this repository.

## Safe rollout sequence

1. Confirm the Cloudflare Worker still uses D1 `novelty-delices` (ID above) with binding `DB`.
2. Apply migrations from `cloudflare/` using `npx wrangler d1 migrations apply novelty-delices --remote`.
3. Deploy the Worker with the existing `BOOTSTRAP_SECRET` and `SESSION_SECRET` secrets. Never put secrets in GitHub or chat.
4. Check `/api/health` and the public API routes. Only then use the first-admin setup form once.
5. Publish the frontend after API checks pass, then verify a product with each price tier, checkout, order status, review moderation, settings and shared media URLs on mobile and desktop.
6. Confirm `IMAGEKIT_PRIVATE_KEY` exists in the NOVELTY DÉLICES Worker secrets, then test a non-production image and video upload, CDN playback, and deletion. Do not delete any legacy media records during the transition.

## Read-only diagnostic

See `cloudflare/diagnose-schema.sql`. It reads SQLite metadata only; it does not modify data or schema.
