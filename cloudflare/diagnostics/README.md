# D1 staging verification (read-only first)

## Important
No staging D1 database ID or staging binding is currently configured in this repository. The production database is named `novelty-delices` in `cloudflare/wrangler.toml`. Do not run migration or write commands against that database as part of this verification.

## 1. Create or select a separate staging D1 database
In Cloudflare Dashboard, open Workers & Pages → D1 SQL Database and create a separate database named `novelty-delices-staging`. Do not select the production `novelty-delices` database. Keep the staging database empty until its schema is deliberately prepared.

## 2. Inspect the existing production schema without changing it
Open the production D1 database's SQL Console and run the existing read-only inspection file `cloudflare/diagnose-schema.sql` from the repository. This only reads table and index metadata. Save/export the result for comparison; do not paste any INSERT, UPDATE, ALTER, DROP or migration SQL there.

## 3. Check compatibility on staging
Open the staging database's SQL Console and run `cloudflare/diagnostics/d1-schema-audit.sql`. Expected result: zero rows. Each returned row is a missing table/column required by the current Worker. The audit is read-only.

The audit is a compatibility check, not a schema installer. Do not invent missing columns or run the production migration workflow to make the audit pass. First compare the actual production schema and the migration history, then prepare and review a staging-only migration plan.

## 4. Verify order flow on staging
Only after a reviewed schema has been installed on staging:
- Deploy the Worker to a separately configured staging Worker, not the production Worker.
- Configure staging-only D1 binding, session/bootstrap secrets and ImageKit test credentials in Cloudflare.
- Create one disposable test product with a known active price.
- Submit one test order from the storefront; confirm the API returns the D1 price and calculated total.
- Confirm the order appears in the admin inbox with the same item, unit price, total and status.
- Change its status and confirm the new status is returned after reload.
- Delete only the disposable test records through the staging admin interface.

## Current gate
The repository currently has no verified staging database ID, no staging Worker URL, and no evidence that the live D1 schema has been inspected in this session. Therefore staging runtime tests are **BLOCKED / NOT RUN**. Production migrations, production Worker deployment, and PR merge remain intentionally untouched.
