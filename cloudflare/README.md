# NOVELTY DÉLICES Cloudflare API

This folder contains the first backend implementation for the existing D1 database. It does not modify the Render static site until the frontend is explicitly switched to the API.

## Existing D1 binding
- Binding: `DB`
- Database: `novelty-delices`
- Database ID: `05f6ea8d-6b22-425d-85f1-66dd201ba609`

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

Media endpoints store metadata only. A real file-storage binding (for example R2) and signed upload/download flow must be added before enabling media uploads. Do not upload image/video bytes to D1.

## Important
- Current public website remains a static Render site. This API is not yet connected to the frontend.
- Do not change or delete any existing D1 tables.
- Do not put either secret in GitHub, frontend JavaScript, or chat.
- Restrict the Worker CORS origin to the exact production site before launch.


## Media storage (ImageKit Forever Free)
- Use a separate ImageKit account / media endpoint for NOVELTY DÉLICES; do not reuse another project's media endpoint.
- Start with ImageKit's Forever Free plan: 3 GB media storage, 20 GB monthly bandwidth and 500 video processing units. On the free plan, functionality stops when free limits are exceeded; it does not automatically switch to paid overage. See https://imagekit.io/plans/ and https://imagekit.io/docs/how-pricing-works.
- Worker variables: `IMAGEKIT_PUBLIC_KEY` and `IMAGEKIT_URL_ENDPOINT`.
- Worker secret: `IMAGEKIT_PRIVATE_KEY`. Never put the private key in GitHub or website JavaScript.
- The admin panel requests short-lived upload signatures from the Worker and uploads files directly to ImageKit. The private key never reaches the browser.
- Existing `product_prices` is used with `unit` values `piece`, `kg`, `half_wholesale`, and `wholesale`. No D1 schema migration is needed.

## Storefront counters migration
The live clock and Hijri date are client-side. Visitor and accepted-install totals use D1.
Before deploying the Worker version that exposes `/api/stats`, apply the additive migration from this folder:

```sh
cd cloudflare
npx wrangler d1 migrations apply novelty-delices --remote
```

This migration creates only `site_visitors` and initializes the `site_installs` setting; it does not delete or rewrite existing product, order, media, or review data. Then deploy the Worker using the repository's **Deploy NOVELTY DÉLICES Worker (no database migration)** workflow. Do not deploy the Worker before the migration, or the stats routes will return an error.

The assistant currently answers from the public product catalogue and fixed contact/order guidance in Arabic, French and English. It is not connected to a generative-AI provider and must not be presented as an AI model or as an order-status system.