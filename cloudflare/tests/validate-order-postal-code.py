from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
admin = (ROOT / "admin.html").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")
index = (ROOT / "index.html").read_text(encoding="utf-8")

# The storefront requires a five-digit postal code and submits it to the API.
assert 'maxlength="5" pattern="[0-9]{5}"' in index
assert "postal_code:String(f.get('postalCode')||'')" in app

# The server independently validates the submitted value before storing it.
assert ("if (!/^" + chr(92) + "d{5}$/.test(postalCode))") in worker
assert "clean(x.district,120),postalCode)" in worker

# Administrators can see the postal code on every stored order.
assert "الرمز البريدي: " in admin
assert "o.postal_code||'—'" in admin

print("Order postal-code validation checks passed.")
