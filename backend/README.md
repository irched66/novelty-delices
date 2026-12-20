# NOVELTY DÉLICES API (Cloudflare Worker + D1 + R2)

This backend is a separate, opt-in foundation. It does not alter the current Render storefront or its browser-local data.

## Included
- D1 tables for products, customer inquiries, moderated reviews, media metadata and settings.
- R2 object storage for product photos and approved video formats.
- Public endpoints: `GET /health`, `GET /api/products`, `GET /api/reviews`, `POST /api/orders`, `POST /api/reviews`.
- Protected admin endpoints for login, product creation/deactivation, order listing/status updates, review moderation and media upload/deletion.
- Admin token expires after 8 hours. No credentials are committed to Git.

## Required Cloudflare resources
1. Create a D1 database named `novelty-delices`.
2. Create an R2 bucket named `novelty-delices-media`.
3. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.toml` with the real D1 ID.
4. From this folder, run `npx wrangler d1 execute novelty-delices --remote --file=schema.sql`.
5. Apply migrations with `npx wrangler d1 migrations apply novelty-delices --remote`.
6. Set only the JWT signing secret: `npx wrangler secret put ADMIN_JWT_SECRET` (at least 32 random characters). Do not set an admin password in Cloudflare or Git.
7. Open the admin setup screen, enter the allowlisted email `irched2521@gmail.com`, and choose a strong password there. Setup is one-time; the password is stored as a salted PBKDF2-SHA-256 hash (600,000 iterations). Login attempts are throttled per IP in D1.
8. Deploy with `npx wrangler deploy`.
9. Add the final Worker URL to the storefront configuration and add the exact storefront origin to `ALLOWED_ORIGINS`. Do not use a wildcard origin.

## Important limits and launch gates
- This backend is not live until the D1/R2 resources, secrets and Worker deployment are configured in the owner's Cloudflare account.
- The existing storefront is intentionally not switched to this API in this commit. Its current localStorage data remains untouched and must be exported/migrated before any cutover.
- The frontend admin UI must be connected to the login and protected endpoints before the admin panel is used for real operations.
- Customer reviews are private and unapproved by default. Only the customer's name, rating and comment are returned publicly after moderation; email is never exposed in the public API.
- Order GPS coordinates are optional. Request them only after the visitor explicitly taps the location button.
- File uploads are limited to 8 MB and allowlisted image/MP4/WebM MIME types. For larger campaign videos, use a dedicated video host and store only the approved URL.
- Add Cloudflare rate limiting/WAF rules before public launch, configure backups/exports for D1 and R2, and publish a privacy notice with retention/contact details.
- Test all endpoints and mobile flows on the live staging URL before changing the production storefront.

## Rollback
The current Render static site remains unchanged. To roll back, keep the API unused and continue serving the existing Render deployment. Never delete the existing browser data until it has been exported and verified.
