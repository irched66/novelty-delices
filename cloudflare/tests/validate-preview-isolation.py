from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")
login = (ROOT / "admin-login.html").read_text(encoding="utf-8")

# The Worker classifies branch previews and rejects all non-public reads
# before reaching any database-backed route.
assert "function isPreviewOrigin(origin)" in worker
guard = worker.index("if (isPreviewOrigin(origin))")
database_access = worker.index('if (!env.DB) return fail("D1 binding DB is missing",500,origin);', worker.index("async function route"))
assert guard < database_access, "Preview guard must run before any database-backed route"
assert 'request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews","/api/categories","/api/suggestions","/api/ads"].includes(path)' in worker
assert 'if (!publicRead && !mediaRead) return fail(' in worker
assert 'path === "/api/suggestions" && request.method === "GET"' in worker
assert 'path === "/api/suggestions" && request.method === "POST"' in worker
assert 'path === "/api/suggestions/upload-auth" && request.method === "GET"' in worker
assert 'novelty-delices/suggestions' in worker
assert "suggestion_upload_limits" in worker
assert "suggestions/upload-auth" not in '["/api/products","/api/media","/api/settings","/api/reviews","/api/categories","/api/suggestions","/api/ads"]'
assert "WHERE status='approved' ORDER BY created_at DESC LIMIT 100" in worker
assert "INSERT INTO media(id,file_key,media_type,status) VALUES(?,?,?,'pending')" in worker
assert "UPDATE media SET status=? WHERE id=?" in worker
assert "UPDATE suggestions SET status=? WHERE id=?" in worker
assert "UPDATE product_categories SET active=? WHERE id=?" in worker


# The storefront also hides admin tools and blocks all writes in branch previews.
assert "const PREVIEW_HOST=host!=='novelty-delices.pages.dev' && host.endsWith('.novelty-delices.pages.dev')" in app
assert "if(PREVIEW_HOST && (method!=='GET'||!['/api/products','/api/media','/api/settings','/api/reviews','/api/categories','/api/suggestions','/api/ads'].includes(path)))" in app
assert "adminDrawer" not in app, "The public storefront must not contain an embedded administrator runtime"
assert "if(!PREVIEW_HOST){refreshAnalytics();recordVisit();}" in app
assert "id==='orderForm'||id==='publicReviewForm'||id==='publicSuggestionForm'" in app

# Destructive administrator reset remains outside automatic D1 migrations.
manual_reset = ROOT / "cloudflare" / "manual" / "RESET_ADMIN_ONLY_AFTER_BACKUP.sql"
assert manual_reset.exists(), "Manual reset instructions/script are missing"
assert not (ROOT / "cloudflare" / "migrations" / "zzzz_reset_legacy_admin_account.sql").exists(), (
    "Administrator reset must not run automatically during normal deployment"
)

# First-admin setup remains one-time; ordinary authentication and recovery use the dedicated page.
assert 'const ADMIN_EMAIL = "irched2521@gmail.com"' in worker
assert 'path === "/api/auth/bootstrap-request"' in worker
assert 'path === "/api/auth/bootstrap"' in worker
assert 'if (count.n !== 0) return fail("Initial setup is already closed",409,origin)' in worker
assert 'sha256("bootstrap:"+ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET)' in worker
assert 'path === "/api/auth/forgot-password"' in worker
assert 'path === "/api/auth/reset-password"' in worker
assert "notificationSent" in worker
assert "تم تغيير كلمة مرور المشرف" in worker
assert "if(Number(health.adminCount)===0){message('حساب المشرف غير مهيأ على الخادم." in login
assert "location.replace('/setup.html')" not in login
assert not (ROOT / "setup.html").exists(), "The obsolete first-admin setup page must not be shipped"
assert 'value="irched2521@gmail.com" readonly' in login
assert "post('forgot-password'" in login and "post('reset-password'" in login
assert "result.notificationSent" in login
assert "secret:f.get('secret')" not in login

print("Preview isolation checks passed: previews are read-only; admin reset is manual; secure admin login is separated.")
