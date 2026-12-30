from pathlib import Path
import tomllib

root = Path(__file__).resolve().parents[1]
worker = (root / "worker.js").read_text(encoding="utf-8")
config = tomllib.loads((root / "wrangler.toml").read_text(encoding="utf-8"))

assert not config.get("r2_buckets"), "NOVELTY DÉLICES must not require a paid/absent R2 bucket"
endpoint = config.get("vars", {}).get("IMAGEKIT_URL_ENDPOINT", "")
assert endpoint == "https://ik.imagekit.io/noveltydelices", (
    "Worker must use the NOVELTY DÉLICES ImageKit delivery endpoint"
)
assert "env.IMAGEKIT_PRIVATE_KEY" in worker, "ImageKit private key must be read only from Worker secrets"
assert "https://upload.imagekit.io/api/v1/files/upload" in worker, "New uploads must use ImageKit's upload API"
assert 'form.append("folder","/novelty-delices/media")' in worker, "Uploads must be isolated in the NOVELTY DÉLICES folder"
assert "https://api.imagekit.io/v1/files/" in worker, "Deletion must target a specific ImageKit file ID"
assert 'storageRef="ikfile:"+uploaded.fileId+"|"+uploaded.url' in worker, (
    "ImageKit file IDs and URLs must be persisted without changing the D1 schema"
)
assert 'value.startsWith("ikfile:")' in worker, "ImageKit storage references must resolve to CDN URLs"
assert 'value.startsWith("https://")' in worker, "Existing external HTTPS media URLs must remain supported"
assert "env.MEDIA_BUCKET.put" not in worker, "New uploads must not write to R2"
assert "env.MEDIA_BUCKET.delete(item.file_key)" in worker, "Legacy R2 references must only be deleted if their binding is present"

assert 'async function imageKitUploadAuth(env)' in worker, "Admin uploads must use short-lived signed ImageKit credentials"
assert 'hash:"SHA-1"' in worker, "ImageKit upload signatures must use HMAC-SHA1"
assert 'path === "/api/admin/imagekit/upload-auth"' in worker, "Signed upload credentials must require the authenticated admin API"
assert 'path === "/api/admin/media/register-upload"' in worker, "Uploaded media must be registered server-side after ImageKit confirms success"
admin = (root.parent / "admin.html").read_text(encoding="utf-8")
assert "async function uploadImageKitFile(file,folder)" in admin, "Admin browser must upload directly to ImageKit using short-lived signatures"
assert "https://upload.imagekit.io/api/v1/files/upload" in admin, "Browser upload must target the ImageKit upload API"
assert "IMAGEKIT_PRIVATE_KEY" not in admin, "Private ImageKit key must never be exposed to the browser"

print("ImageKit media wiring checks passed.")

observability = config.get("observability", {})
assert observability.get("enabled") is True, "Worker observability must be enabled in source control"
logs = observability.get("logs", {})
assert logs.get("enabled") is True and logs.get("invocation_logs") is True and logs.get("persist") is True, (
    "Worker invocation logs must be enabled and persisted for diagnostics"
)
