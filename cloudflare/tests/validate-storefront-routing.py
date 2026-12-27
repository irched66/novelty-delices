from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

def read(name):
    path = ROOT / name
    assert path.is_file(), f"Missing required file: {name}"
    return path.read_text(encoding="utf-8")

home = read("index.html")
login = read("admin-login.html")
dashboard = read("admin.html")

assert "NOVELTY DÉLICES" in home
assert 'id="orderForm"' in home
assert 'id="publicReviewForm"' in home
assert 'id="visitorCount"' in home and 'id="downloadCount"' in home
assert 'id="installApp"' in home
assert 'id="novaWidget"' in home
assert "575261792_1797857305924870.mp4" in home
assert 'src="/app.js"' in home and 'src="/pwa-install.js"' in home
assert 'id="loginForm"' in login
assert "/admin.html" in login
assert "دخول الإدارة" in login
assert "location.replace('/admin-login.html')" in dashboard
assert 'href="/manifest.webmanifest"' in home or 'rel="manifest"' in home

print("Storefront, PWA, reviews, analytics, NOVA assistant, and admin routing checks passed.")
