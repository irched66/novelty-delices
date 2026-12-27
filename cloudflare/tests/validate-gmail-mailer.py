from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
mailer = (ROOT / "google-apps-script" / "novelty-delices-gmail-mailer.gs").read_text(encoding="utf-8")
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
setup = (ROOT / "google-apps-script" / "SETUP.md").read_text(encoding="utf-8")

# The mailer is dedicated to the NOVELTY administrator and keeps its key out of source.
assert "const ADMIN_EMAIL = 'irched2521@gmail.com';" in mailer
assert "PropertiesService.getScriptProperties().getProperty('WEBHOOK_KEY')" in mailer
assert "const WEBHOOK_KEY" not in mailer
assert "supplied !== expected" in mailer

# Reject unauthenticated requests before parsing or sending any email.
auth_check = mailer.index("if (!expected || supplied !== expected)")
parse_body = mailer.index("JSON.parse(")
send_mail = mailer.index("GmailApp.sendEmail(")
assert auth_check < parse_body < send_mail

# The caller cannot select a recipient; all mail is sent to the fixed admin address.
assert "GmailApp.sendEmail(ADMIN_EMAIL," in mailer
assert "data.to" not in mailer and "data.email" not in mailer
assert "if (!textBody) return output_({ ok: false, error: 'Missing email body' });" in mailer
assert "return output_({ ok: false, error: 'Mail delivery failed' });" in mailer

# Worker and Apps Script agree on the shared-key query parameter and JSON success contract.
assert 'mailerUrl.searchParams.set("key", env.MAILER_WEBHOOK_KEY)' in worker
assert "mailResult?.ok !== true" in worker
assert "NOVELTY DELICES MAILER" in setup
assert "ANRSH MAGAZINE MAILER" in setup
assert "لا تستخدم مشروع ANRSH MAGAZINE MAILER" in setup

print("Gmail mailer contract passed: fixed recipient, Script Properties key, authenticated POST, and Worker response handling.")
