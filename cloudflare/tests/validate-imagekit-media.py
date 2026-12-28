from pathlib import Path
import tomllib

root = Path(__file__).resolve().parents[1]
worker = (root / "worker.js").read_text(encoding="utf-8")
admin = (root.parent / "admin.html").read_text(encoding="utf-8")
config = tomllib.loads((root / "wrangler.toml").read_text(encoding="utf-8"))
deploy_workflow = (root.parent / ".github/workflows/deploy-worker-only.yml").read_text(encoding="utf-8")

assert not config.get("r2_buckets"), "NOVELTY DÉLICES must not require a paid/absent R2 bucket"
endpoint = config.get("vars", {}).get("IMAGEKIT_URL_ENDPOINT", "")
assert endpoint == "https://ik.imagekit.io/noveltydelices", (
    "Worker must use the NOVELTY DÉLICES ImageKit delivery endpoint"
)
assert "env.IMAGEKIT_PRIVATE_KEY" in worker, "ImageKit private key must be read only from Worker secrets"
assert "https://upload.imagekit.io/api/v1/files/upload" in worker, "New uploads must use ImageKit's upload API"
assert 'form.append("folder","/novelty-delices/media")' in worker, "Uploads must be isolated in the NOVELTY DÉLICES folder"
assert 'storageRef="ikfile:"+uploaded.fileId+"|"+uploaded.url' in worker, (
    "ImageKit file IDs and URLs must be persisted without changing the D1 schema"
)
assert 'value.startsWith("ikfile:")' in worker, "ImageKit storage references must resolve to CDN URLs"
assert 'value.startsWith("https://")' in worker, "Existing external HTTPS media URLs must remain supported"
assert "env.MEDIA_BUCKET.put" not in worker, "New uploads must not write to R2"

# Enforce the one-minute limit on the API, not only in the browser.
assert "async function validateIsoBmffVideoDuration(file)" in worker
assert "if (isVideo) await validateIsoBmffVideoDuration(file);" in worker
assert 'videoTypes={"video/mp4":"mp4","video/quicktime":"mov"}' in worker
assert "Video duration must not exceed 60 seconds." in worker
assert "Video duration could not be verified; upload rejected." in worker
assert 'video/mp4,video/quicktime' in admin
assert "video/webm" not in admin
# Media deletion must not remove ImageKit files or D1 records until a safe archive flow exists.
assert 'Media deletion is disabled to protect stored files.' in worker
assert 'DELETE FROM media WHERE id=?' not in worker
assert 'data-media=' not in admin
assert "async function deleteFromImageKit" not in worker

# Production deployment must never run automatically after a push to main.
assert "push:" not in deploy_workflow
assert "workflow_dispatch:" in deploy_workflow
assert "inputs.confirm_production == 'yes'" in deploy_workflow

# Administrator video uploads must reject files longer than one minute before network upload.
assert "async function validateVideoDuration(file)" in admin
assert "if(duration>60)" in admin
assert "URL.revokeObjectURL(objectUrl)" in admin
assert "وبمدة لا تتجاوز 60 ثانية" in admin

print("ImageKit media wiring checks passed.")

# Media albums add metadata only; existing media files and rows remain intact.
assert 'album_name,caption' in worker
assert 'form.get("album_name")' in worker
assert 'form.get("caption")' in worker
assert 'ALTER TABLE media ADD COLUMN album_name TEXT NOT NULL DEFAULT' in (root / "migrations/0004_add_media_albums.sql").read_text(encoding="utf-8")
assert 'ALTER TABLE media ADD COLUMN caption TEXT' in (root / "migrations/0004_add_media_albums.sql").read_text(encoding="utf-8")
assert 'اسم الألبوم' in admin and 'وصف الصورة أو الفيديو' in admin
assert 'ألبوم: ' in admin
assert 'WEBM' not in worker, "The error message must not advertise unsupported WEBM uploads"

# Public gallery receives and safely renders album metadata.
assert 'SELECT id,file_key,media_type"+albumColumns+",created_at FROM media' in worker, "Media reads must tolerate databases before the additive album migration"
assert "album_name:x.album_name||'عام'" in (root.parent / "app.js").read_text(encoding="utf-8")
assert "detail.textContent=m.caption" in (root.parent / "app.js").read_text(encoding="utf-8")

assert 'url:mediaUrl(url.origin,x.file_key)' in worker
assert 'items:rows.results.map(x=>({id:x.id,url:mediaUrl(url.origin,x.file_key)' in worker
assert 'url:x.url||x.file_key' in (root.parent / "app.js").read_text(encoding="utf-8")

# Legacy products with only products.price still appear with a piece price in admin.
assert "piece:tiers.piece??p.price??null" in worker, "Legacy and normalized price tiers must both fall back to the base piece price"
