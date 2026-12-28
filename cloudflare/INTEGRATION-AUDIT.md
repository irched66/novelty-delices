# NOVELTY DÉLICES — Integration audit

Audit target: `fix/media-video-duration-limit`

## Implemented in the current branch

- Shared storefront catalog and price tiers: piece, kilogram, half-wholesale and wholesale.
- Admin create/edit/soft-archive product operations.
- Order submission stores normalized order lines and recalculates catalog prices server-side rather than trusting client totals.
- Order status management and review moderation.
- Shared settings for WhatsApp, email, delivery fee and address.
- ImageKit uploads in the isolated `/novelty-delices/media` folder; Worker secret stays server-side.
- Server-side MP4/MOV duration enforcement (maximum 60 seconds); upload limit 50 MB for video and 10 MB for images.
- Media album name and caption metadata; existing media rows receive the default album after migration 0004.
- Public ad campaign manager with optional image/link and start/end scheduling; only active in-window ads are public.
- Visitor preparation submission form with image upload, hashed-IP rate limiting, pending moderation and approved-only public display.
- Media deletion disabled to avoid accidental loss.
- Admin session verification and one-time email-code setup/recovery; only `irched2521@gmail.com` is accepted.
- Read-only Pages previews; preview deployments cannot write orders, reviews, analytics or admin data.
- Manual-only guarded Worker deployment workflow; no production deployment was performed as part of this audit.

## Verified in CI

The latest completed validation run passed Worker/storefront syntax checks, additive D1 migration smoke tests (including migration 0005), admin-reset data-preservation checks, preview isolation, ImageKit wiring checks, ad/submission regression checks and server-side video-duration tests.

These tests are local/automated checks. They do not prove that Cloudflare secrets, the live D1 schema, the ImageKit account, the mailer webhook or live checkout work.

## Remaining verification

- Live ImageKit upload/playback, email delivery, applying migrations 0004/0005 to a staging D1 copy, and full checkout still require owner-side staging credentials and tests.
- Existing legacy R2-key media records require the legacy `MEDIA_BUCKET` binding for delivery; newly uploaded media uses ImageKit.
- Public gallery album navigation remains a separate presentation enhancement; admin upload and album grouping are implemented.

## Data protection

No production D1 migration, live Worker deployment, Pages publish, main-branch merge, media deletion or data reset was performed. Existing records and files must remain untouched during the remaining work.
