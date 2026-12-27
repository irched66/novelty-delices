from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")
login = (ROOT / "admin-login.html").read_text(encoding="utf-8")

# The Worker classifies branch previews and rejects all non-public reads
# before reaching any database-backed route.
assert "function isPreviewOrigin(origin)" in worker
guard = worker.index('if (isPreviewOrigin(origin) && env.NOVELTY_TEST_ENVIRONMENT !== "true")')
database_access = worker.index('if (!env.DB) return fail("D1 binding DB is missing",500,origin);', worker.index("async function route"))
assert guard < database_access, "Preview guard must run before any database-backed route"
assert 'request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews","/api/community/submissions","/api/ads"].includes(path)' in worker
assert 'if (!publicRead && !mediaRead) return fail(' in worker

# The storefront also hides admin tools and blocks all writes in branch previews.
assert "const PREVIEW_HOST=location.hostname.toLowerCase().endsWith('.novelty-delices.pages.dev')" in app
assert "const API_BASE=PREVIEW_HOST?'https://novelty-delices-api-test.irched2521.workers.dev':'https://novelty-delices-api.irched2521.workers.dev'" in app
assert "const analyticsApi=PREVIEW_HOST?'https://novelty-delices-api-test.irched2521.workers.dev':'https://novelty-delices-api.irched2521.workers.dev'" in app
assert "if(PREVIEW_HOST && (method!=='GET'||!['/api/products','/api/media','/api/settings','/api/reviews','/api/community/submissions','/api/ads'].includes(path)))" not in app
assert "if(adminDrawer){" in app
assert "if(adminDrawer && !PREVIEW_HOST)" not in app
assert "updateAlgeriaClock();setInterval(updateAlgeriaClock,1000);refreshAnalytics();recordVisit();" in app
assert "هذه معاينة للقراءة فقط." not in app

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
assert "if(Number(health.adminCount)===0)" in login
assert 'value="irched2521@gmail.com" readonly' in login
assert "post('forgot-password'" in login and "post('reset-password'" in login
assert "result.notificationSent" in login
assert "secret:f.get('secret')" not in login

config = (ROOT / "cloudflare" / "wrangler.test.toml").read_text(encoding="utf-8")
assert 'name = "novelty-delices-api-test"' in config
assert 'database_name = "novelty-delices-test"' in config
assert 'database_id = "382ef70a-0770-4667-a89c-ff14f06f181d"' in config
assert 'NOVELTY_TEST_ENVIRONMENT = "true"' in config

print("Preview isolation checks passed: production previews stay read-only; test previews use the isolated test Worker and D1.")
