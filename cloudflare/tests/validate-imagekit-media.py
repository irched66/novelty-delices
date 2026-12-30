from pathlib import Path
import tomllib

root = Path(__file__).resolve().parents[1]
worker = (root / "worker.js").read_text(encoding="utf-8")
admin = (root.parent / "admin.html").read_text(encoding="utf-8")
config = tomllib.loads((root / "wrangler.toml").read_text(encoding="utf-8"))

assert not config.get("r2_buckets"), "NOVELTY DÉLICES must not require a paid/absent R2 bucket"
assert "async function cloudinaryUploadAuth(env, resourceType, folder)" in worker
assert "async function cloudinarySignature(params, secret)" in worker
assert 'path === "/api/admin/cloudinary/upload-auth"' in worker
assert 'path === "/api/admin/cloudinary/config-check"' in worker
assert 'path === "/api/admin/media/register-upload"' in worker
assert 'storageRef="cldfile:"+resourceType+":"+publicId+"|"+parsed.href' in worker
assert 'value.startsWith("ikfile:") || value.startsWith("cldfile:")' in worker
assert "async function deleteFromCloudinary(resourceType, publicId, env)" in worker
assert "async function deleteFromImageKit(fileId, env)" in worker, "Legacy ImageKit media must remain deletable"
assert "async function uploadCloudinaryFile(file,folder)" in admin
assert "https://api.cloudinary.com/v1_1/" in admin
assert "CLOUDINARY_API_SECRET" not in admin, "Cloudinary API secret must never be exposed to the browser"
assert "IMAGEKIT_PRIVATE_KEY" not in admin, "Legacy ImageKit private key must never be exposed to the browser"
assert "env.MEDIA_BUCKET.put" not in worker, "New uploads must not write to R2"
assert "env.MEDIA_BUCKET.delete(item.file_key)" in worker, "Legacy R2 references must only be deleted if their binding is present"

print("Cloudinary upload wiring and legacy media compatibility checks passed.")

observability = config.get("observability", {})
assert observability.get("enabled") is True, "Worker observability must be enabled in source control"
logs = observability.get("logs", {})
assert logs.get("enabled") is True and logs.get("invocation_logs") is True and logs.get("persist") is True, (
    "Worker invocation logs must be enabled and persisted for diagnostics"
)
