from pathlib import Path

root = Path(__file__).resolve().parents[2]
worker = (root / "cloudflare/worker.js").read_text(encoding="utf-8")
admin = (root / "admin.html").read_text(encoding="utf-8")
index = (root / "index.html").read_text(encoding="utf-8")
app = (root / "app.js").read_text(encoding="utf-8")
migration = (root / "cloudflare/migrations/0005_ads_and_visitor_submissions.sql").read_text(encoding="utf-8")

# Ads can only be published when active and within the configured schedule.
assert 'path === "/api/ads" && request.method === "GET"' in worker
assert "FROM ads WHERE active=1 AND (starts_at IS NULL OR starts_at<=?) AND (ends_at IS NULL OR ends_at>=?)" in worker
assert 'path === "/api/admin/ads" && request.method === "GET"' in worker
assert 'path === "/api/admin/ads" && request.method === "POST"' in worker
assert 'const adMatch=path.match(/^\\/api\\/admin\\/ads\\/([\\w-]+)$/)' in worker
assert "UPDATE ads SET title_ar=" in worker
assert "data-tab=\"ads\"" in admin and 'id="adForm"' in admin and 'id="adList"' in admin
assert 'id="adImageFile"' in admin and 'id="ad_starts_at"' in admin and 'id="ad_ends_at"' in admin
assert 'id="adShowcase"' in index and 'id="publicAdList"' in index
assert "api.request('/api/ads')" in app

# Public preparations are held for approval, image uploads are restricted and rate-limited.
assert 'path === "/api/submissions" && request.method === "POST"' in worker
assert 'status) VALUES(?,?,?,?,?,?,?,\'pending\')' in worker
assert 'UPDATE visitor_submissions SET status=' in worker
assert "visitor_submission_limits" in worker and "attempts>=3" in worker
assert 'data-tab="submissions"' in admin and 'id="submissionList"' in admin
assert 'id="communityForm"' in index and 'name="image" type="file"' in index
assert "api.request('/api/submissions'" in app
assert "CREATE TABLE IF NOT EXISTS visitor_submissions" in migration
assert "CREATE TABLE IF NOT EXISTS ads" in migration
assert "CREATE TABLE IF NOT EXISTS visitor_submission_limits" in migration

# Public form data must be rendered as text, not injected HTML.
assert "title.textContent=item.title" in app and "desc.textContent=item.description" in app
print("Ad campaigns and moderated visitor submission checks passed.")
