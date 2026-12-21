# NOVELTY DÉLICES — Production Readiness Gate

This branch is an isolated staging track. Production `main` and the live Render site are unchanged.

## Verified blockers (2026-12-21)
- The public storefront currently displays an empty product catalogue.
- The admin UI is explicitly a local prototype; browser localStorage is not shared across devices.
- Product/media uploads are browser-local data URLs; the Worker media endpoints store metadata only, not file bytes.
- The inquiry form is not yet a durable order workflow.
- The public page exposes a local prototype admin entry point; this must be replaced with authenticated server-side administration before launch.
- The live page's rendered form appears older/simpler than the repository's current address form; verify the deployed asset/commit before making further UI assumptions.
- Worker/D1 production connectivity, schema state, backups, and secret bindings have not been verified in this pass.

## Required implementation sequence
1. Verify Worker deployment, D1 binding, migration history, table schema, backup/export and secrets without displaying secret values.
2. Build and test server-side admin authentication and authorization; never ship bootstrap secrets to the browser.
3. Implement durable product, pricing, settings, order and review APIs and connect the storefront/admin UI.
4. Add actual object storage with safe upload constraints, MIME/size validation and public delivery URLs.
5. Add order status workflow, spam/rate limits, privacy/retention controls and review moderation.
6. Add install UX, offline behavior, live clock/date, and clearly defined analytics counters (avoid counting refreshes as unique visitors).
7. Run automated checks and mobile acceptance tests in Arabic, French and English.
8. Deploy only after staging acceptance and a verified rollback/backup path.

## Acceptance criteria
- Product created on one device appears on another after reload.
- Uploaded product image remains available after logout, cache clear and device change.
- Customer order is persisted exactly once and visible only to authorized admins.
- Review is pending until approved; verified-member badge is never self-asserted.
- Admin routes reject anonymous and unauthorized requests.
- PWA install prompt appears only when supported; iPhone instructions are accurate.
- Analytics definitions are documented and do not expose personal data.
- No ANRSH repositories, services, databases or media are in scope.
