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

# First administrator setup is verified by a one-time email code, not a hidden repository secret.
assert 'path === "/api/auth/bootstrap-request"' in worker
assert 'sha256("bootstrap:"+ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET)' in worker
assert 'name="code"' in app
assert "noveltyBootstrapSendCode" in app
assert "/api/auth/bootstrap-request" in app
assert "secret:f.get('secret')" not in app

print("Preview isolation checks passed: Pages previews are read-only and admin reset is manual.")
