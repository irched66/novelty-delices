# NOVELTY DÉLICES Cloudflare API

This folder contains the shared Cloudflare Worker backend and the NOVELTY DÉLICES storefront integration on the `release/integrated-backend-2026-12-22` branch. The public `main` branch and production deployment remain unchanged until the reviewed pull request is merged and the guarded deployment workflow is approved.

## Existing D1 binding
- Binding: `DB`
- Database: `novelty-delices`
- Database ID: `05f6ea8d-6b22-425d-85f1-66dd201ba609`

## Database migrations (additive)

Review all files in `migrations/` before deployment. They create price tiers, product variants, order line items, the product category, and isolated analytics tables. The analytics tables deliberately use the new names `novelty_analytics_visits` and `novelty_analytics_downloads`; the legacy `site_visits_daily` and `site_downloads` tables are preserved untouched. No migration drops existing products, orders, admins, media, reviews, settings, or legacy counters. Apply only to the verified `novelty-delices` D1 database with `npx wrangler d1 migrations apply novelty-delices --remote`. Confirm the database name and ID in Cloudflare before applying. Never apply these migrations to another ANRSH or unrelated database.

## Deploy
1. In Cloudflare Dashboard, open **Workers & Pages** → **Create** → **Worker**.
2. Name it `novelty-delices-api`.
3. Deploy once, then open **Edit code** and paste `worker.js` (or connect this repository with the Worker build configuration using this folder).
4. In Worker **Settings → Bindings**, add D1 database binding:
   - Variable name: `DB`
   - Database: `novelty-delices`
5. In **Settings → Variables and Secrets**, add secrets:
   - `BOOTSTRAP_SECRET`: a long one-time setup secret; keep it private.
   - `SESSION_SECRET`: a different random secret of at least 32 characters.
6. Deploy again. Test `/api/health`; it should return `ok: true` and `adminCount: 0`.
7. Only after health passes, initialize the first admin via `POST /api/auth/bootstrap` with JSON `{ "secret":"...", "email":"...", "password":"..." }`. Use a unique password of at least 12 characters. Never send secrets in chat.
8. After the first admin is created, bootstrap automatically closes.

## API
- Public: `GET /api/health`, `GET /api/products`, `GET /api/settings`, `GET /api/reviews`, `GET /api/analytics`
- Privacy-preserving analytics: `POST /api/analytics/visit` stores a random browser UUID and Algeria-local date; `POST /api/analytics/download` records only confirmed PWA installation events.
- Public writes: `POST /api/orders`, `POST /api/reviews` (reviews remain pending)
- Admin bearer token: `POST /api/auth/login`
- Admin products: `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id` (the storefront admin supports create, edit, and soft-archive)
- Admin orders: `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`
- Admin reviews: `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`
- Admin settings: `PUT /api/admin/settings`
- Admin media: `GET/POST /api/admin/media`, `POST /api/admin/media/upload`, `POST /api/admin/uploads`, `DELETE /api/admin/media/:id`
- Shared media delivery: `GET/HEAD /media/:key`

Shared uploads use Cloudflare R2 bucket `novelty-delices-media` through Worker binding `MEDIA_BUCKET`. D1 stores the R2 object key and media metadata; the public API returns a Worker `/media/` URL. Admins can upload JPG/PNG/WEBP/GIF images up to 10 MB and MP4/WEBM/MOV videos up to 50 MB. Files are delivered directly by the Worker from the private R2 bucket; public bucket access is not required. Per-file caps do not impose a monthly spend cap; monitor R2 usage and any account-specific free allowance.

## Important
- The integrated frontend on this branch uses the Worker for shared products, orders, settings, media metadata, and analytics. The live production website remains on `main` until the PR is merged and deployment is explicitly approved.
- Do not change or delete any existing D1 tables.
- Do not put either secret in GitHub, frontend JavaScript, or chat.
- Restrict the Worker CORS origin to the exact production site before launch.


## R2 setup (one-time)
1. In Cloudflare Dashboard, open **R2 Object Storage** and create bucket `novelty-delices-media` in the same account as the Worker.
2. Open **Workers & Pages → novelty-delices-api → Settings → Bindings → Add → R2 bucket**.
3. Set variable name `MEDIA_BUCKET` and select `novelty-delices-media`.
4. Do not enable public bucket access. The Worker serves stored files.
5. Monitor R2 usage; per-file limits are not a monthly spend cap.
