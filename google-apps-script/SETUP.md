# NOVELTY DÉLICES — Gmail password recovery setup

The recovery API sends a six-digit, single-use code to the only administrator address: `irched2521@gmail.com`. Codes expire after 10 minutes and allow at most five verification attempts. Requests are rate-limited. Password reset increments the administrator session version, invalidating previous sessions.

## Google Apps Script

1. Open https://script.google.com/ and create a project.
2. Paste `novelty-delices-gmail-mailer.gs` into `Code.gs`.
3. In **Project Settings → Script Properties**, add `WEBHOOK_KEY` with a strong random secret of at least 32 characters.
4. Deploy as **Web app**; execute as **Me**, access **Anyone**. Copy the deployed `/exec` URL.

## GitHub Actions secrets

In repository **Settings → Secrets and variables → Actions**, configure:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_MAILER_WEBHOOK_URL` — the Apps Script `/exec` URL.
- `CLOUDFLARE_MAILER_WEBHOOK_KEY` — exactly the same value as Script Property `WEBHOOK_KEY`.

Do not commit or share secret values in source code or chat.

## Deployment scope

The staging workflow requires the existing staging Worker `SESSION_SECRET` to remain configured, then applies migrations only to `novelty-delices-staging` and deploys only `wrangler.staging.toml`. It does not deploy the production Worker or modify the production D1 database.

## Test

After deployment, open the Pages preview, choose **إدارة الموقع → نسيت كلمة المرور؟**, enter the official email, and request a code. Confirm that the message arrives, then use the six-digit code with a new password and confirmation. Do not consider recovery ready until the email is received and the new password successfully signs in.
