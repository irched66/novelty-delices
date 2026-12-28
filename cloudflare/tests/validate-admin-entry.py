from pathlib import Path

root = Path(__file__).resolve().parents[2]
index = (root / "index.html").read_text(encoding="utf-8")
app = (root / "app.js").read_text(encoding="utf-8")
login = (root / "admin-login.html").read_text(encoding="utf-8")
setup = (root / "setup.html").read_text(encoding="utf-8")
worker = (root / "cloudflare/worker.js").read_text(encoding="utf-8")

# Public site must route the owner to the dedicated login/reset flow.
assert 'href="/admin-login.html" id="adminOpen"' in index
assert 'id="adminOverlay"' not in index
assert 'noveltyAdminBootstrap' not in app
assert 'رمز الإعداد السري من Cloudflare' not in app
assert "12 حرفاً على الأقل" not in app

# The only setup flow is the one-time email-code page; normal login supports recovery.
assert "forgot-password" in login and "reset-password" in login
assert "bootstrap-request" in setup and "confirmPassword" in setup
assert 'const ADMIN_EMAIL="irched2521@gmail.com"' in worker or 'const ADMIN_EMAIL = "irched2521@gmail.com"' in worker
assert 'passwordHash(password,salt)' in worker
assert 'if (!password) return fail("Password is required"' in worker
assert "password.length <" not in worker and "password.length >" not in worker

print("Secure admin entry checks passed.")

# No deleted legacy admin DOM controls may be accessed during storefront startup.
assert "$('#adminOpen').onclick" not in app
assert "$('#adminOverlay')" not in app
assert "$('#productForm')" not in app
assert "$('#mediaUpload')" not in app
assert "$('#saveSettings')" not in app
assert "$('#whatsappSetting')" not in app
assert "loadAdmin()" not in app
assert 'href="/admin-login.html" id="adminOpen"' in index
