# NOVELTY DÉLICES — Backend integration audit

Branch: `fix/backend-integration-2026-12-21`

## Confirmed from the repository (not a live D1 inspection)

- The production front end is a static Render site at `https://novelty-delices.onrender.com`.
- The Worker source is `cloudflare/worker.js`; its CORS allow-list matches that exact site origin.
- The Worker exposes health, one-time bootstrap, login, products, orders, reviews, settings, and media-metadata routes.
- The current front end in `app.js` reads/writes products, cart, media, and settings only through `localStorage`.
- The current admin drawer in `index.html` has no authentication form. Its own warning says administration is device-local.
- The front end has four price fields (piece, kg, half-wholesale, wholesale); the current Worker product routes accept only one `price`.
- The Worker order route stores an `items_json` snapshot in `orders`; it does not write rows to `order_items`.
- The Worker media routes store metadata only. They do not upload binary files. Existing image/video assets in the repository must be preserved.
- `cloudflare/wrangler.toml` identifies D1 database name `novelty-delices` and a database ID. This must be matched against the actual Cloudflare binding before deployment.

## Safety gates before implementation

1. Run `diagnose-schema.sql` in the intended Cloudflare D1 database and save the output.
2. Compare actual tables and columns against every SQL statement in `worker.js`. Do not infer the live schema from this repository.
3. Confirm the Worker deployment is bound to the intended D1 database and has `BOOTSTRAP_SECRET` and `SESSION_SECRET` configured. Never put either secret in GitHub or chat.
4. Implement a backward-compatible migration for the four price tiers and normalized order items only after the schema output is reviewed. Preserve existing rows.
5. Add a real admin login UI and API-backed CRUD. Migrate any existing local-only data only if the owner explicitly exports/imports it; do not silently discard browser data.
6. Keep image/video uploads disabled until an actually available free storage target and upload flow are confirmed. Do not store file bytes in D1.
7. Run syntax checks and API tests against a staging Worker/D1 first. Only then deploy and verify the public Render site.

## Immediate finding

Do not initialize the first admin yet. The current front end cannot sign in to the Worker, and the four-tier pricing contract is not implemented end-to-end. Creating the account before these are fixed would leave the admin without a usable dashboard.

## Read-only diagnostic

See `cloudflare/diagnose-schema.sql`. It only reads SQLite metadata and does not create, alter, or delete anything.
