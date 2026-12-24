# D1 staging verification

## Isolated staging resources
- Staging D1: `novelty-delices-staging`
- Staging D1 ID: `83664584-7c8e-4ec3-b541-09d3600e1920`
- Staging Worker config: `cloudflare/wrangler.staging.toml` (Worker name: `novelty-delices-api-staging`)
- Production D1: `novelty-delices` (ID `05f6ea8d-6b22-425d-85f1-66dd201ba609`), still referenced only by `cloudflare/wrangler.toml`.

The staging config is isolated and points only to the new staging D1. It does not change production. Do not deploy the production config during staging verification.

## Staging deployment

A dedicated workflow at `.github/workflows/deploy-cloudflare-staging.yml` deploys ONLY the staging Worker and staging D1 when commits are pushed to `feat/storefront-completion`. It requires the repository Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. If either is missing, the workflow stops before any Cloudflare change. It applies only the clean staging bootstrap migration, deploys Worker `novelty-delices-api-staging`, then checks health, public products/media, and unauthenticated admin rejection. It never reads or writes production D1.

After deployment, configure staging Worker secrets `BOOTSTRAP_SECRET` and `SESSION_SECRET` separately in Cloudflare before testing administrator setup/login. ImageKit upload testing also needs the ImageKit private key configured on the staging Worker.

## Optional production schema inspection, read-only
The staging database is isolated and starts empty. Its clean bootstrap schema is in `cloudflare/migrations-staging/0001_staging_bootstrap.sql`, selected only by the `migrations_dir = "migrations-staging"` setting inside the staging D1 binding in `wrangler.staging.toml`. This bootstrap is for the new staging database only; never apply it to production.

In Cloudflare Dashboard:
1. Open the existing production D1 database `novelty-delices`.
2. Open its **Console**.
3. Copy and run the SQL in `cloudflare/diagnostics/production-schema-inspection.sql`.
4. This query reads only schema metadata (table columns and indexes); it does not read customer records and does not modify the database.
5. Send the returned output so the exact legacy schema can be reproduced safely in staging.

Do not run INSERT, UPDATE, ALTER, DROP, or migration SQL on production.

## Staging compatibility audit
After a reviewed baseline schema is installed on staging, run `cloudflare/diagnostics/d1-schema-audit.sql` in the staging console. Zero rows means the required Worker columns are present. The audit is read-only.

## Staging runtime verification
Only after the reviewed schema is installed on staging:
- Deploy with `wrangler deploy --config cloudflare/wrangler.staging.toml` from the repository root.
- Configure staging-only `SESSION_SECRET`, `BOOTSTRAP_SECRET`, and ImageKit test credentials in Cloudflare. Never commit secrets.
- Test one disposable product and order, confirm server-calculated price/total and admin inbox/status updates, then remove only the disposable staging records.

## Current gate
Staging D1 and isolated Wrangler config exist. Staging schema installation and Worker deployment have NOT been performed. Runtime tests are **BLOCKED / NOT RUN** pending the read-only production schema output and a reviewed staging bootstrap. Production data, production Worker, and PR merge remain untouched.
