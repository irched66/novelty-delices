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

The latest pre-album workflow run passed the Worker/storefront syntax checks, local SQLite migration smoke test, admin-reset data-preservation checks, preview isolation, ImageKit wiring checks and server-side video-duration tests. The album changes triggered a new run; consult the Actions page for its final conclusion before treating that run as complete.

These tests are local/automated checks. They do not prove that Cloudflare secrets, the live D1 schema, the ImageKit account, the mailer webhook or live checkout work.

## Gaps found during the current review

- The admin panel has no complete advertising/campaign manager.
- Visitors cannot yet submit preparation proposals with photo/video attachments for moderator approval.
- Album metadata is stored and grouped in the admin panel, but public gallery album browsing needs a complete visitor-facing presentation.
- Live upload, mail delivery, D1 migration and full checkout have not been verified against staging services.
- Old R2-key media records require the legacy `MEDIA_BUCKET` binding for delivery; new uploads use ImageKit.
- The deployment/readme documentation had stale instructions and has been corrected to match the current Worker configuration and security behavior.

## Data protection

No production D1 migration, live Worker deployment, Pages publish, main-branch merge, media deletion or data reset was performed. Existing records and files must remain untouched during the remaining work.
