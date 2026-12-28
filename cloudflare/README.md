# NOVELTY DÉLICES Cloudflare API

This folder contains the shared Cloudflare Worker backend and D1 migrations used by the NOVELTY DÉLICES storefront on `main`. Storefront changes publish through the Pages connection; Worker and D1 production changes remain gated by the guarded deployment workflow and explicit approval.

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
   - `BOOTSTRAP_SECRET`: a one-time setup secret of at least 20 characters; keep it private.
   - `SESSION_SECRET`: a different random secret of at least 32 characters.
6. Deploy again. Test `/api/health`; it should return `ok: true` and `adminCount: 0` on a fresh database.
7. In the website admin drawer, create the first account using the one-time setup secret, the password, and its confirmation. The only permitted administrator email is `irched2521@gmail.com`; use a password of 12–128 characters.
8. For email recovery, create a Resend account and verify a sender domain/address. Add GitHub Actions repository secrets `CLOUDFLARE_RESEND_API_KEY` and `CLOUDFLARE_RESEND_FROM_EMAIL` (the latter must be a sender approved by Resend, for example `NOVELTY DÉLICES <security@your-verified-domain>`). Re-run the guarded Worker deployment to install them as Worker secrets. Until these are configured, password recovery intentionally reports that email delivery is not configured; login and authenticated password change remain available.
9. After the first admin is created, bootstrap automatically closes.

## API
- Public: `GET /api/health`, `GET /api/products`, `GET /api/settings`, `GET /api/reviews`, `GET /api/analytics`
- Privacy-preserving analytics: `POST /api/analytics/visit` stores a random browser UUID and Algeria-local date; `POST /api/analytics/download` records only confirmed PWA installation events.
- Public writes: `POST /api/orders`, `POST /api/reviews` (reviews remain pending)
- Admin setup: `POST /api/auth/bootstrap` is one-time only, accepts only `irched2521@gmail.com`, and requires matching password + confirmation (12–128 characters).
- Admin bearer token: `POST /api/auth/login`; password change: `POST /api/auth/change-password` (current password + matching new password confirmation).
- Password recovery: `POST /api/auth/forgot-password` and `POST /api/auth/reset-password`; a 6-digit code expires after 10 minutes, is single-use, and is limited to five attempts.
- Admin products: `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id` (the storefront admin supports create, edit, and soft-archive)
- Admin orders: `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`
- Admin reviews: `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`
- Admin settings: `PUT /api/admin/settings`
- Admin media: `GET/POST /api/admin/media`, `POST /api/admin/media/upload`, `POST /api/admin/uploads`, `DELETE /api/admin/media/:id`
- Shared media delivery: `GET/HEAD /media/:key`

New shared uploads use the existing ImageKit account via the Worker-side `IMAGEKIT_PRIVATE_KEY` secret and the `IMAGEKIT_URL_ENDPOINT` variable. Files are placed only in `/novelty-delices/media`, keeping this project separate from other folders in the shared ImageKit account. D1 stores the ImageKit file ID and URL inside the existing `media.file_key` field; no D1 schema migration is needed. Admins can upload JPG/PNG/WEBP/GIF images up to 10 MB and MP4/WEBM/MOV videos up to 50 MB. ImageKit serves the CDN URLs; deletion removes the exact uploaded file by its ImageKit file ID. External URLs are never deleted from their original hosts. Legacy R2 keys are retained and are not silently removed.

## Important
- The integrated frontend on this branch uses the Worker for shared products, orders, settings, media metadata, and analytics. The live production website remains on `main` until the PR is merged and deployment is explicitly approved.
- Do not change or delete any existing D1 tables.
- Do not put either secret in GitHub, frontend JavaScript, or chat.
- Restrict the Worker CORS origin to the exact production site before launch.



## Visitor-content moderation and saved categories (migration 0004)

- Existing media rows remain approved by the additive status column default, so current gallery content is preserved.
- New media uploads and externally linked media are inserted as pending; the public GET /api/media endpoint returns only approved rows.
- The administrator reviews media in the الصور والفيديو panel and changes state through PATCH /api/admin/media/:id/status.
- Public suggestions are inserted as pending; they appear publicly only after approval. The admin queue supports approval, rejection and archiving.
- Product categories live in product_categories. The original five categories are seeded, and new keys/names are stored in D1. Product create/update accepts only an active saved category.
- Apply migration 0004_moderation_and_saved_categories.sql with the existing protected production migration workflow before deploying the updated Worker. Do not run a production migration from a Pages preview.
