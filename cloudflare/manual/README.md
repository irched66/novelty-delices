# NOVELTY DÉLICES — Manual administrator reset

**Do not run this script as part of a normal deployment.**

The SQL file `RESET_ADMIN_ONLY_AFTER_BACKUP.sql` deletes only:
- administrator accounts;
- login-attempt records;
- password-recovery codes and rate-limit records.

It does not delete products, orders, customer information, media, reviews, settings, or analytics.

## Required safeguards before any manual execution

1. Export a fresh remote D1 backup and confirm the export completed.
2. Store the backup outside this repository and verify it can be downloaded.
3. Confirm the production database name and ID against `cloudflare/wrangler.toml`.
4. Confirm that the owner can access the official mailbox `irched2521@gmail.com`.
5. Only then, if an administrator reset is still required, execute this SQL manually against the production D1 database.
6. Immediately create the first administrator account with a new password and confirmation.
7. Test login and Gmail recovery before considering the reset complete.

Normal Worker deployment uses only SQL files under `cloudflare/migrations/`. This manual script is intentionally outside that directory so `wrangler d1 migrations apply` cannot execute it.
