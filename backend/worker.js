const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const CATEGORIES = new Set(["traditional", "modern", "pastry", "savory", "dough"]);
const ORDER_STATUSES = new Set(["new", "contacted", "confirmed", "completed", "cancelled"]);
const MAX_JSON_BYTES = 32_000;
const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const ADMIN_EMAIL = "irched2521@gmail.com";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });
}
function fail(message, status = 400) { return json({ error: message }, status); }
function b64url(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function sha256(value) { return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))); }
async function derivePassword(password, salt, iterations) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256);
  return b64url(new Uint8Array(bits));
}
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function issueToken(env) {
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ sub: ADMIN_EMAIL, iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000) + 8*60*60 }));
  const unsigned = head + "." + body;
  return unsigned + "." + b64url(await hmac(env.ADMIN_JWT_SECRET, unsigned));
}
async function verifyToken(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const parts = token.split(".");
  if (parts.length !== 3 || !env.ADMIN_JWT_SECRET) return false;
  const unsigned = parts[0] + "." + parts[1];
  const expected = await hmac(env.ADMIN_JWT_SECRET, unsigned);
  const supplied = fromB64url(parts[2]);
  if (expected.length !== supplied.length) return false;
  let diff = 0;
  for (let i=0;i<expected.length;i++) diff |= expected[i] ^ supplied[i];
  if (diff !== 0) return false;
  try {
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
    return payload.sub === ADMIN_EMAIL && payload.exp > Math.floor(Date.now()/1000);
  } catch { return false; }
}
function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  return allowed.includes(origin) ? origin : "";
}
function corsHeaders(request, env) {
  const origin = allowedOrigin(request, env);
  return origin ? { "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS", "access-control-allow-headers": "Content-Type,Authorization", "vary": "Origin" } : {};
}
async function readJson(request, limit = MAX_JSON_BYTES) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > limit) throw new Error("Request body too large");
  const text = await request.text();
  if (new TextEncoder().encode(text).length > limit) throw new Error("Request body too large");
  return JSON.parse(text || "{}");
}
function clean(value, max = 500) { return String(value ?? "").trim().slice(0, max); }
function safeEqual(a, b) { if (a.length !== b.length) return false; let diff = 0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return diff === 0; }
function id() { return crypto.randomUUID(); }
function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

async function handle(request, env) {
  if (!env.DB || !env.MEDIA) return fail("Service configuration is incomplete", 503);
  const url = new URL(request.url), path = url.pathname, method = request.method;
  if (method === "OPTIONS") {
    const origin = allowedOrigin(request, env);
    return new Response(null, { status: origin ? 204 : 403, headers: corsHeaders(request, env) });
  }
  if (path === "/health" && method === "GET") return json({ ok: true, service: "NOVELTY DÉLICES API" });

  if (path.startsWith("/media/") && method === "GET") {
    const key = decodeURIComponent(path.slice(7));
    if (!key || key.includes("..")) return fail("Invalid media key", 400);
    const object = await env.MEDIA.get(key);
    if (!object) return fail("Media not found", 404);
    const headers = new Headers({ "content-type": object.httpMetadata?.contentType || "application/octet-stream", "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" });
    if (object.httpMetadata?.contentDisposition) headers.set("content-disposition", object.httpMetadata.contentDisposition);
    const cors = corsHeaders(request, env); Object.entries(cors).forEach(([k,v])=>headers.set(k,v));
    return new Response(object.body, { headers });
  }

  if (path === "/api/products" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,description_ar,description_fr,description_en,category,price_piece,price_kg,price_half_wholesale,price_wholesale,image_key FROM products WHERE active=1 ORDER BY created_at DESC").all();
    return json({ products: results.map(p => ({ ...p, image_url: p.image_key ? new URL("/media/"+encodeURIComponent(p.image_key), url.origin).toString() : null })) });
  }
  if (path === "/api/reviews" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT id,full_name,rating,comment,created_at FROM reviews WHERE approved=1 ORDER BY created_at DESC LIMIT 50").all();
    return json({ reviews: results });
  }
  if (path === "/api/orders" && method === "POST") {
    let body; try { body = await readJson(request); } catch { return fail("Invalid or oversized request", 413); }
    const name=clean(body.name,100), phone=clean(body.phone,30), wilaya=clean(body.wilaya,100), daira=clean(body.daira,100), commune=clean(body.commune,100), postal=clean(body.postal_code,5), details=clean(body.details,3000), gps=clean(body.gps_coordinates,80);
    if (!name || !phone || !wilaya || !daira || !commune || !/^\d{5}$/.test(postal) || !details) return fail("Please complete all required order fields");
    const cart = Array.isArray(body.cart) ? body.cart.slice(0,30).map(x=>({ id:clean(x.id,80), title:clean(x.title,120), quantity:Math.max(1,Math.min(99,Number(x.quantity)||1)) })) : [];
    const orderId=id();
    await env.DB.prepare("INSERT INTO orders (id,customer_name,phone,wilaya,daira,commune,postal_code,gps_coordinates,details,cart_json) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(orderId,name,phone,wilaya,daira,commune,postal,gps,details,JSON.stringify(cart)).run();
    return json({ ok:true, order_id:orderId, message:"Your inquiry has been received. The shop will contact you to confirm availability and price." },201);
  }
  if (path === "/api/reviews" && method === "POST") {
    let body; try { body=await readJson(request); } catch { return fail("Invalid or oversized request",413); }
    const name=clean(body.full_name,100), email=clean(body.email,254).toLowerCase(), comment=clean(body.comment,1200), rating=Number(body.rating);
    if (!name || !validEmail(email) || !comment || !Number.isInteger(rating) || rating<1 || rating>5 || body.consent!==true) return fail("Name, valid email, rating, comment and consent are required");
    await env.DB.prepare("INSERT INTO reviews (id,full_name,email,rating,comment,approved) VALUES (?,?,?,?,?,0)").bind(id(),name,email,rating,comment).run();
    return json({ ok:true, message:"Thank you. Your review will appear after moderation." },201);
  }

  if ((path === "/api/admin/setup" || path === "/api/admin/login") && method === "POST") {
    if (!env.ADMIN_JWT_SECRET || env.ADMIN_JWT_SECRET.length < 32) return fail("Admin authentication is not configured",503);
    let body; try { body=await readJson(request,4096); } catch { return fail("Invalid request",400); }
    const email=clean(body.email,254).toLowerCase();
    if (email !== ADMIN_EMAIL) return fail("This email is not authorized",403);
    const ip=request.headers.get("CF-Connecting-IP") || "unknown";
    const ipHash=b64url(await sha256(ip + env.ADMIN_JWT_SECRET));
    const now=Math.floor(Date.now()/1000), windowStart=now-900;
    await env.DB.prepare("INSERT INTO auth_attempts (ip_hash,window_started_at,attempts) VALUES (?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN auth_attempts.window_started_at < ? THEN 1 ELSE auth_attempts.attempts+1 END,window_started_at=CASE WHEN auth_attempts.window_started_at < ? THEN excluded.window_started_at ELSE auth_attempts.window_started_at END").bind(ipHash,now,windowStart,windowStart).run();
    const attempts=await env.DB.prepare("SELECT attempts FROM auth_attempts WHERE ip_hash=?").bind(ipHash).first();
    if ((attempts?.attempts||0)>8) return fail("Too many attempts. Try again in 15 minutes.",429);

    if (path === "/api/admin/setup") {
      const password=String(body.password||"");
      if (password.length<12 || password.length>128 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) return fail("Use 12–128 characters with uppercase, lowercase, a number and a symbol.");
      const existing=await env.DB.prepare("SELECT email FROM admins LIMIT 1").first();
      if (existing) return fail("Admin setup has already been completed",409);
      const salt=crypto.getRandomValues(new Uint8Array(16));
      const iterations=600000;
      const passwordHash=await derivePassword(password,salt,iterations);
      const result=await env.DB.prepare("INSERT INTO admins (id,email,password_hash,salt,iterations) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM admins)").bind(id(),ADMIN_EMAIL,passwordHash,b64url(salt),iterations).run();
      if (!result.meta || result.meta.changes!==1) return fail("Admin setup has already been completed",409);
      await env.DB.prepare("UPDATE auth_attempts SET attempts=0 WHERE ip_hash=?").bind(ipHash).run();
      return json({ ok:true, token:await issueToken(env), expires_in:28800 },201);
    }

    const password=String(body.password||"");
    const admin=await env.DB.prepare("SELECT email,password_hash,salt,iterations FROM admins WHERE email=?").bind(ADMIN_EMAIL).first();
    if (!admin || password.length>128) return fail("Invalid email or password",401);
    const candidate=await derivePassword(password,fromB64url(admin.salt),admin.iterations);
    if (!safeEqual(candidate,admin.password_hash)) return fail("Invalid email or password",401);
    await env.DB.prepare("UPDATE auth_attempts SET attempts=0 WHERE ip_hash=?").bind(ipHash).run();
    return json({ token:await issueToken(env), expires_in:28800 });
  }

  if (path.startsWith("/api/admin/")) {
    if (!(await verifyToken(request,env))) return fail("Authentication required",401);
    if (path === "/api/admin/settings" && method === "GET") {
      const { results }=await env.DB.prepare("SELECT key,value,updated_at FROM settings ORDER BY key").all();
      return json({ settings:results });
    }
    if (path === "/api/admin/settings" && method === "PUT") {
      let b; try { b=await readJson(request,8192); } catch { return fail("Invalid request",400); }
      const allowed = new Set(["whatsapp","business_email","delivery_fee","delivery_note"]);
      const entries = Object.entries(b.settings || {}).filter(([k,v])=>allowed.has(k) && typeof v === "string").slice(0,10);
      for (const [key,value] of entries) await env.DB.prepare("INSERT INTO settings (key,value,updated_at) VALUES (?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(key,clean(value,500)).run();
      return json({ ok:true, saved:entries.length });
    }
    if (path === "/api/admin/orders" && method === "GET") {
      const { results }=await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200").all();
      return json({ orders:results.map(o=>({...o,cart:JSON.parse(o.cart_json||"[]")})) });
    }
    const orderMatch=path.match(/^\/api\/admin\/orders\/([\w-]+)$/);
    if (orderMatch && method === "PATCH") {
      let body; try { body=await readJson(request,4096); } catch { return fail("Invalid request",400); }
      if (!ORDER_STATUSES.has(body.status)) return fail("Invalid order status");
      const result=await env.DB.prepare("UPDATE orders SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(body.status,orderMatch[1]).run();
      return json({ ok:result.meta.changes>0 });
    }
    if (path === "/api/admin/products" && method === "POST") {
      let b; try { b=await readJson(request); } catch { return fail("Invalid or oversized request",413); }
      const titleAr=clean(b.title_ar,120), category=clean(b.category,30);
      if (!titleAr || !CATEGORIES.has(category)) return fail("Arabic product name and valid category are required");
      const productId=id();
      await env.DB.prepare("INSERT INTO products (id,title_ar,title_fr,title_en,description_ar,description_fr,description_en,category,price_piece,price_kg,price_half_wholesale,price_wholesale,image_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(productId,titleAr,clean(b.title_fr,120),clean(b.title_en,120),clean(b.description_ar,1000),clean(b.description_fr,1000),clean(b.description_en,1000),category,positiveOrNull(b.price_piece),positiveOrNull(b.price_kg),positiveOrNull(b.price_half_wholesale),positiveOrNull(b.price_wholesale),clean(b.image_key,200)||null).run();
      return json({ ok:true,id:productId },201);
    }
    const productMatch=path.match(/^\/api\/admin\/products\/([\w-]+)$/);
    if (productMatch && method === "DELETE") {
      await env.DB.prepare("UPDATE products SET active=0,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(productMatch[1]).run();
      return json({ ok:true });
    }
    if (path === "/api/admin/reviews" && method === "GET") {
      const { results }=await env.DB.prepare("SELECT id,full_name,email,rating,comment,approved,created_at FROM reviews ORDER BY created_at DESC LIMIT 200").all();
      return json({ reviews:results });
    }
    const reviewMatch=path.match(/^\/api\/admin\/reviews\/([\w-]+)$/);
    if (reviewMatch && method === "PATCH") {
      let b; try { b=await readJson(request,4096); } catch { return fail("Invalid request",400); }
      if (![true,false].includes(b.approved)) return fail("approved must be true or false");
      await env.DB.prepare("UPDATE reviews SET approved=? WHERE id=?").bind(b.approved?1:0,reviewMatch[1]).run();
      return json({ ok:true });
    }
    if (path === "/api/admin/media" && method === "POST") {
      const contentLength=Number(request.headers.get("content-length") || 0);
      if (contentLength > MAX_MEDIA_BYTES + 1024*1024) return fail("Upload exceeds the 8 MB limit",413);
      const file=await request.formData().then(f=>f.get("file")).catch(()=>null);
      if (!(file instanceof File) || !file.size || file.size>MAX_MEDIA_BYTES || !/^(image\/(jpeg|png|webp|gif)|video\/mp4|video\/webm)$/.test(file.type)) return fail("Upload an image or MP4/WebM video up to 8 MB");
      const key=id()+safeExtension(file.type);
      await env.MEDIA.put(key,file.stream(),{ httpMetadata:{contentType:file.type,cacheControl:"public, max-age=86400"} });
      await env.DB.prepare("INSERT INTO media (id,object_key,file_name,content_type,size_bytes) VALUES (?,?,?,?,?)").bind(id(),key,clean(file.name,180),file.type,file.size).run();
      return json({ ok:true,key,url:new URL("/media/"+encodeURIComponent(key),url.origin).toString() },201);
    }
    if (path === "/api/admin/media" && method === "GET") {
      const { results }=await env.DB.prepare("SELECT id,object_key,file_name,content_type,size_bytes,created_at FROM media ORDER BY created_at DESC LIMIT 200").all();
      return json({ media:results });
    }
    const mediaMatch=path.match(/^\/api\/admin\/media\/([\w.-]+)$/);
    if (mediaMatch && method === "DELETE") {
      const row=await env.DB.prepare("SELECT object_key FROM media WHERE id=?").bind(mediaMatch[1]).first();
      if (!row) return fail("Media not found",404);
      await env.MEDIA.delete(row.object_key);
      await env.DB.prepare("DELETE FROM media WHERE id=?").bind(mediaMatch[1]).run();
      return json({ ok:true });
    }
  }
  return fail("Not found",404);
}
function positiveOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n=Number(value); return Number.isSafeInteger(n) && n>=0 ? n : null;
}
function safeExtension(type) { return ({ "image/jpeg":".jpg","image/png":".png","image/webp":".webp","image/gif":".gif","video/mp4":".mp4","video/webm":".webm" })[type] || ""; }

export default {
  async fetch(request, env) {
    const origin=request.headers.get("Origin");
    if (origin && !allowedOrigin(request,env)) return fail("Origin not allowed",403);
    try {
      const response=await handle(request,env);
      const headers=new Headers(response.headers);
      Object.entries(corsHeaders(request,env)).forEach(([k,v])=>headers.set(k,v));
      headers.set("x-content-type-options","nosniff");
      headers.set("referrer-policy","strict-origin-when-cross-origin");
      return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
    } catch (error) {
      return json({error:"Internal service error" },500,corsHeaders(request,env));
    }
  }
};
