# NOVELTY DÉLICES Cloudflare API

This folder contains the first backend implementation for the existing D1 database. It does not modify the Render static site until the frontend is explicitly switched to the API.

## Existing D1 binding
- Binding: `DB`
- Database: `novelty-delices`
- Database ID: `05f6ea8d-6b22-425d-85f1-66dd201ba609`

## Database migration (additive)

Before deploying the updated Worker, review `migrations/0001_add_prices_variants_order_items.sql`. It creates only the missing pricing, variant, and order-line tables/indexes; it does not drop or rewrite existing product/order records. Apply it to the verified `novelty-delices` D1 database from this folder with `npx wrangler d1 migrations apply novelty-delices --remote`. Confirm the database name and ID in Cloudflare before applying. Never apply this migration to another ANRSH or unrelated database.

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
- Public: `GET /api/health`, `GET /api/products`, `GET /api/settings`, `GET /api/reviews`
- Public writes: `POST /api/orders`, `POST /api/reviews` (reviews remain pending)
- Admin bearer token: `POST /api/auth/login`
- Admin products: `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id`
- Admin orders: `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`
- Admin reviews: `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`
- Admin settings: `PUT /api/admin/settings`
- Admin media metadata: `GET/POST /api/admin/media`, `DELETE /api/admin/media/:id`

Media endpoints store metadata only. Shared image/video upload is intentionally disabled until a reliable no-cost object-storage option is approved. Do not upload image/video bytes to D1 or claim a browser-local file is shared.

## Important
- Current public website remains a static Render site. This API is not yet connected to the frontend.
- Do not change or delete any existing D1 tables.
- Do not put either secret in GitHub, frontend JavaScript, or chat.
- Restrict the Worker CORS origin to the exact production site before launch.
