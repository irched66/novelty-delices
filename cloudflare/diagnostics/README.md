# D1 staging verification (read-only first)

## Isolated staging resources
- Staging D1: `novelty-delices-staging`
- Staging D1 ID: `83664584-7c8e-4ec3-b541-09d3600e1920`
- Staging Worker name/config: `novelty-delices-api-staging` / `cloudflare/wrangler.staging.toml`
- Production D1 remains `novelty-delices` (ID `05f6ea8d-6b22-425d-85f1-66dd201ba609`).
- Production Worker config remains `cloudflare/wrangler.toml`.

The staging config is isolated and points only to the new staging D1. It does not change the production Worker or production D1. Do not deploy the production config as part of staging verification.

## 1. Inspect the existing production schema without changing it
Open the production D1 database's SQL Console and run the existing read-only inspection SQL from the repository's main branch, if available. This only reads table and index metadata. Save/export the result for comparison; do not paste any INSERT, UPDATE, ALTER, DROP or migration SQL into production.

## 2. Check compatibility on staging
Open the staging database's SQL Console and run `cloudflare/diagnostics/d1-schema-audit.sql`. On a newly created empty database it is expected to report missing tables/columns. This is a read-only compatibility check, not a schema installer.

Do not invent missing columns or run a production migration workflow to make the audit pass. First compare the actual production schema and the complete migration history, then prepare and review a staging-only schema installation plan.

## 3. Staging runtime verification gate
Only after a reviewed schema has been installed on staging:
- Deploy using `wrangler deploy --config cloudflare/wrangler.staging.toml` from the repository root.
- Configure staging-only `SESSION_SECRET`, `BOOTSTRAP_SECRET`, and ImageKit test credentials in Cloudflare. Never copy production secrets into source control.
- Create one disposable test product with a known active price.
- Submit one test order from the storefront; confirm the API returns the D1 price and calculated total.
- Confirm the order appears in the admin inbox with the same item, unit price, total and status.
- Change its status and confirm the new status is returned after reload.
- Delete only the disposable test records through the staging admin interface.

## Current gate
The staging database and isolated Wrangler config now exist. The staging schema has not yet been installed or inspected, and no staging Worker has been deployed. Runtime tests remain **BLOCKED / NOT RUN**. Production migrations, production Worker deployment, and PR merge remain intentionally untouched.
