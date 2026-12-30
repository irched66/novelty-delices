from pathlib import Path

root = Path(__file__).resolve().parents[2]
index = (root / "index.html").read_text(encoding="utf-8")
app = (root / "app.js").read_text(encoding="utf-8")

assert 'id="adminOverlay"' not in index, "The public storefront must not contain a second embedded admin panel"
assert 'src="/admin-entry.js"' not in index, "The storefront must not load the obsolete admin entry script"
assert not (root / "admin-entry.js").exists(), "Obsolete embedded admin entry script must be removed"
assert not (root / "setup.html").exists(), "The obsolete first-admin setup page must not be shipped"
sw = (root / "sw.js").read_text(encoding="utf-8")
assert "const CACHE=" in sw and "novelty-delices-v" in sw, "Service worker cache version must be explicitly versioned and bumped after asset cleanup"
assert "admin-entry.js" not in sw, "Service worker must not precache the deleted admin entry script"
for obsolete in ("adminOpen", "adminOverlay", "adminDrawer", "loadAdmin", "productForm", "mediaUpload", "saveSettings"):
    assert obsolete not in app, f"Obsolete embedded-admin reference remains in app.js: {obsolete}"
assert "window.NOVELTY_API=api" in app, "Public forms must retain the shared API client"
for loader in ("loadPublicProducts();", "loadPublicCategories();", "loadPublicMedia();", "loadApprovedSuggestions();"):
    assert loader in app, f"Public API loader is missing: {loader}"
assert "const originalOpen=$('#adminOpen').onclick" not in app, "Do not dereference a missing adminOpen element"

print("Storefront/admin separation checks passed.")
