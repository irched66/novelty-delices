from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")

# The Worker must classify branch previews and reject all non-public reads
# before reaching any database-backed route.
assert "function isPreviewOrigin(origin)" in worker
guard = worker.index("if (isPreviewOrigin(origin))")
database_access = worker.index('if (!env.DB) return fail("D1 binding DB is missing",500,origin);', worker.index("async function route"))
assert guard < database_access, "Preview guard must run before any database-backed route"
assert 'request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews"].includes(path)' in worker
assert 'if (!publicRead && !mediaRead) return fail(' in worker

# The storefront must not expose admin controls, submit orders/reviews, or write analytics in previews.
assert "const PREVIEW_HOST=location.hostname.toLowerCase().endsWith('.novelty-delices.pages.dev')" in app
assert "if(PREVIEW_HOST && (method!=='GET'||!['/api/products','/api/media','/api/settings','/api/reviews'].includes(path)))" in app
assert "if(adminDrawer && !PREVIEW_HOST)" in app
assert "if(!PREVIEW_HOST){refreshAnalytics();recordVisit();}" in app
assert "id==='orderForm'||id==='publicReviewForm'" in app

# Destructive administrator reset must remain outside automatic D1 migrations.
manual_reset = ROOT / "cloudflare" / "manual" / "RESET_ADMIN_ONLY_AFTER_BACKUP.sql"
assert manual_reset.exists(), "Manual reset instructions/script are missing"
assert not (ROOT / "cloudflare" / "migrations" / "zzzz_reset_legacy_admin_account.sql").exists(), (
    "Administrator reset must not run automatically during normal deployment"
)

# There is exactly one fixed administrator account. First-admin bootstrap
# is deliberately absent; password recovery is the only email-code path.
assert 'const ADMIN_EMAIL = "irched2521@gmail.com"' in worker
assert "/api/auth/bootstrap-request" not in worker
assert 'path === "/api/auth/forgot-password"' in worker
assert 'path === "/api/auth/reset-password"' in worker
assert "notificationSent" in worker
assert "تم تغيير كلمة مرور المشرف" in worker
assert "noveltyAdminBootstrap" not in app
assert "noveltyBootstrapSendCode" not in app
assert "value=\"irched2521@gmail.com\" readonly" in app
assert "/api/auth/forgot-password" in app
assert "result.notificationSent" in app
assert "secret:f.get('secret')" not in app

print("Preview isolation checks passed: Pages previews are read-only and admin reset is manual.")
