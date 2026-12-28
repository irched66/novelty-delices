# NOVELTY DÉLICES — Cloudflare API

This directory contains the Worker and additive D1 migrations for NOVELTY DÉLICES. All changes in the current repair branch are isolated from the live Pages site and live Worker until the owner approves a rollout.

## D1 database
- Binding: `DB`
- Database: `novelty-delices`
- Database ID: `05f6ea8d-6b22-425d-85f1-66dd201ba609`

Review every SQL file in `migrations/` before deployment. The migrations add price/order support, categories, analytics, password-recovery fields, media album metadata, ad campaigns and moderated visitor preparation submissions. They must be tested against a copy of the current schema first. Never run them against another ANRSH or unrelated database. No migration is applied to live D1 by work on this branch.

## Worker configuration

Required bindings and secrets for the current implementation:

- D1 binding `DB` → database `novelty-delices`.
- `SESSION_SECRET` — Worker secret, at least 32 characters.
- `IMAGEKIT_PRIVATE_KEY` — Worker secret used only server-side for new uploads.
- `IMAGEKIT_URL_ENDPOINT` — HTTPS ImageKit endpoint; current configured value is `https://ik.imagekit.io/noveltydelices`.
- `MAILER_WEBHOOK_URL` and `MAILER_WEBHOOK_KEY` — required for one-time administrator verification and password recovery through the NOVELTY DELICES MAILER webhook.

Do not put secret values in GitHub source, browser code, screenshots, or chat. Do not replace or modify the separate ANRSH ImageKit endpoint.

New binary uploads go to the NOVELTY folder `/novelty-delices/media` in ImageKit. Images are limited to 10 MB. Videos are limited to 50 MB, MP4 or MOV, and no more than 60 seconds; duration is checked on the server. New uploads do not require R2. Legacy media rows that contain old R2 object keys still require the old `MEDIA_BUCKET` binding for delivery; do not delete or rewrite those records during migration.

## Administrator access

The only authorized administrator address is `irched2521@gmail.com`. The login page checks `/api/health`; the one-time setup page is shown only when no administrator exists. After the first administrator is created, bootstrap closes and normal use is email/password login.

Passwords are required and must match their confirmation. The current Worker does not impose a minimum or maximum character count. Passwords are salted and derived with PBKDF2-HMAC-SHA256 (100,000 iterations); they are never stored as plaintext. Do not add an arbitrary length rule without the owner's approval.

Recovery uses a six-digit email code, expires after 10 minutes, and is limited to five verification attempts. Both setup and recovery need the MAILER webhook settings above. A missing mailer configuration means email recovery cannot work even if login works.

## API surface

Public:
- `GET /api/health`, `GET /api/products`, `GET /api/media`, `GET /api/settings`, `GET /api/reviews`, `GET /api/ads`, `GET /api/submissions`, `GET /api/analytics`
- `POST /api/orders`, `POST /api/reviews`, `POST /api/submissions` (multipart image upload; pending moderation)
- `POST /api/analytics/visit`, `POST /api/analytics/download`

Administrator (Bearer session required):
- `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id` (DELETE is a soft archive of the product)
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`
- `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id`
- `GET /api/admin/submissions`, `PATCH /api/admin/submissions/:id` (approve/reject visitor preparations)
- `GET/POST /api/admin/ads`, `PUT/PATCH /api/admin/ads/:id` (scheduled campaigns)
- `PUT /api/admin/settings`
- `GET/POST /api/admin/media`, `POST /api/admin/media/upload`, `POST /api/admin/uploads`

Media record deletion is intentionally disabled (HTTP 405) to protect stored files and metadata. Do not describe it as available until a safe archive/retention flow is implemented.

## Remaining verification

The branch now includes an ad-campaign manager with optional image/link and start/end scheduling, plus a visitor preparation form with photo upload and an approval queue. Visitor submissions are private by default, rate-limited to three per IP hash per hour, and become public only after administrator approval. Ads appear publicly only while active and within their configured schedule.

These features passed static regression checks and a local SQLite migration smoke test. Live ImageKit upload, mail delivery, D1 migration against a staging copy and end-to-end checkout have not been verified from this branch.

## Safe release checklist

1. Verify the Worker name, D1 binding and database ID in Cloudflare.
2. Confirm all required secrets/variables by name only; never reveal their values.
3. Back up the live D1 database and inspect existing media references.
4. Apply additive migrations to a staging copy first; verify product prices, orders, admins, reviews, settings, counters and media remain intact.
5. Test admin login, one-time setup only if no admin exists, and email recovery using the owner's mailer.
6. Test ImageKit upload/playback using non-production media.
7. Test products with each price tier, checkout, order moderation, review moderation, ad scheduling, visitor submission approval/rejection and mobile layouts.
8. Obtain explicit owner approval before any production migration, Worker deploy, Pages publish or merge.
