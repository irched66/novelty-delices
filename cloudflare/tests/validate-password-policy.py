from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
worker = (ROOT / "cloudflare" / "worker.js").read_text(encoding="utf-8")
app = (ROOT / "app.js").read_text(encoding="utf-8")

# Passwords are passed directly to PBKDF2 with a fresh random salt.
assert "async function passwordHash(password, salt, iterations = ITERATIONS)" in worker
assert 'new TextEncoder().encode(password), "PBKDF2"' in worker
assert "const ITERATIONS = 210000;" in worker
assert "crypto.getRandomValues(new Uint8Array(16))" in worker

# Bootstrap, recovery, and authenticated password changes reject only empty values
# and mismatched confirmation; they do not impose a password length policy.
for route in (
    'path === "/api/auth/bootstrap"',
    'path === "/api/auth/reset-password"',
    'path === "/api/auth/change-password"',
):
    start = worker.find(route)
    assert start >= 0, f"Missing auth route: {route}"
    chunk = worker[start:start + 5000]
    assert 'if (!password) return fail("Password is required"' in chunk
    assert "password !== confirmation" in chunk
    assert not re.search(r"password\.length\s*[<>]=?|[<>]=?\s*\d+\s*\).*password", chunk)

# Session signing secret requirements are separate from user-selected passwords.
assert 'env.SESSION_SECRET.length < 32' in worker
assert 'if (!password) return fail("Password is required"' in worker

# Password fields must not acquire browser-side minlength/maxlength constraints.
fields = re.findall(r'<input[^>]*name="(?:password|confirmPassword)"[^>]*>', app)
assert len(fields) >= 4, f"Expected login/setup/recovery password fields, found {len(fields)}"
for field in fields:
    assert "minlength=" not in field.lower(), field
    assert "maxlength=" not in field.lower(), field

print("Password policy contract passed: no imposed minimum/maximum; PBKDF2-SHA256 with random 16-byte salt and 210000 iterations.")
