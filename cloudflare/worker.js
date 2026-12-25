const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const DEFAULT_ORIGIN = "https://novelty-delices.pages.dev";
const ADMIN_EMAIL = "irched2521@gmail.com";
const ALLOWED_ORIGINS = new Set([
  "https://novelty-delices.pages.dev",
  "https://novelty-delices.onrender.com",
  "https://novelty-delices-test.onrender.com"
]);
function originAllowed(origin) {
  return ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+\.novelty-delices\.pages\.dev$/i.test(origin);
}
const SESSION_TTL = 60 * 60 * 12;
const ITERATIONS = 210000;

function response(data, status = 200, origin = DEFAULT_ORIGIN, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    ...JSON_HEADERS, "access-control-allow-origin": origin,
    "access-control-allow-credentials": "true", "access-control-allow-headers": "content-type, authorization",
    "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "vary": "Origin", "cache-control": "no-store", ...extra
  }});
}
function fail(message, status = 400, origin) { return response({ error: message }, status, origin); }
function b64url(bytes) {
  let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function fromB64url(s) { return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0)); }
async function sha256(text) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); }
async function passwordHash(password, salt, iterations = ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name:"PBKDF2", hash:"SHA-256", salt:fromB64url(salt), iterations }, key, 256);
  return b64url(bits);
}
async function sign(payload, secret) {
  const head = b64url(new TextEncoder().encode(JSON.stringify({alg:"HS256",typ:"JWT"})));
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(head+"."+body));
  return head+"."+body+"."+b64url(sig);
}
async function verify(token, secret) {
  try {
    const [h,p,s] = token.split(".");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
    const ok = await crypto.subtle.verify("HMAC", key, fromB64url(s), new TextEncoder().encode(h+"."+p));
    const data = JSON.parse(new TextDecoder().decode(fromB64url(p)));
    return ok && data.exp > Math.floor(Date.now()/1000) ? data : null;
  } catch { return null; }
}
function id() { return crypto.randomUUID(); }
async function body(request) { try { return await request.json(); } catch { return null; } }
function clean(value, max=500) { return String(value ?? "").trim().slice(0,max); }
function productSelect(where) {
  return `SELECT p.*,
    (SELECT price FROM product_prices WHERE product_id=p.id AND unit='piece' AND active=1 ORDER BY created_at DESC LIMIT 1) AS price_piece,
    (SELECT price FROM product_prices WHERE product_id=p.id AND unit='kg' AND active=1 ORDER BY created_at DESC LIMIT 1) AS price_kg,
    (SELECT price FROM product_prices WHERE product_id=p.id AND unit='half_wholesale' AND active=1 ORDER BY created_at DESC LIMIT 1) AS price_half,
    (SELECT price FROM product_prices WHERE product_id=p.id AND unit='wholesale' AND active=1 ORDER BY created_at DESC LIMIT 1) AS price_wholesale
    FROM products p ${where}`;
}
function makePriceStatements(env, productId, prices={}) {
  const units = [["piece","piece"],["kg","kg"],["half","half_wholesale"],["wholesale","wholesale"]];
  return units.filter(([key]) => prices[key] !== "" && prices[key] !== null && prices[key] !== undefined)
    .map(([key,unit]) => {
      const price=Number(prices[key]);
      if (!Number.isFinite(price) || price < 0) throw new Error("Invalid "+key+" price");
      return env.DB.prepare("INSERT INTO product_prices(id,product_id,unit,price,min_quantity,active) VALUES(?,?,?,?,?,1)")
        .bind(id(),productId,unit,price,1);
    });
}
async function requireAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !env.SESSION_SECRET) return null;
  const session = await verify(token, env.SESSION_SECRET);
  if (!session || String(session.email || "").toLowerCase() !== ADMIN_EMAIL || !session.sub) return null;
  const current = await env.DB.prepare("SELECT session_version FROM admins WHERE id=? AND email=?").bind(session.sub,ADMIN_EMAIL).first();
  if (!current || Number(session.sv||0) !== Number(current.session_version||0)) return null;
  return session;
}
async function route(request, env, origin) {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/,"") || "/";
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "access-control-allow-origin":origin,"access-control-allow-credentials":"true",
    "access-control-allow-headers":"content-type, authorization","access-control-allow-methods":"GET, POST, PUT, PATCH, DELETE, OPTIONS","vary":"Origin"
  }});
  if (!env.DB) return fail("D1 binding DB is missing",500,origin);

  if (path === "/api/health" && request.method === "GET") {
    const r = await env.DB.prepare("SELECT COUNT(*) AS admins FROM admins").first();
    return response({ok:true,service:"NOVELTY DÉLICES API",adminCount:r.admins},200,origin);
  }
  if (path === "/api/auth/bootstrap" && request.method === "POST") {
    const input = await body(request);
    if (!input || !env.BOOTSTRAP_SECRET) return fail("Bootstrap is not configured",503,origin);
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM admins").first();
    if (count.n !== 0) return fail("Initial setup is already closed",409,origin);
    if (clean(input.secret,300) !== env.BOOTSTRAP_SECRET) return fail("Invalid setup secret",403,origin);
    const email = clean(input.email,254).toLowerCase(), password = String(input.password || "");
    if (email !== ADMIN_EMAIL) return fail("Only the authorized NOVELTY administrator can be registered",403,origin);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200)
      return fail("Use a valid email and a password of at least 12 characters",400,origin);
    const salt = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await passwordHash(password,salt);
    await env.DB.prepare("INSERT INTO admins (id,email,password_hash,salt,iterations) VALUES (?,?,?,?,?)")
      .bind(id(),email,hash,salt,ITERATIONS).run();
    return response({ok:true,message:"Admin created. Sign in now."},201,origin);
  }
  if (path === "/api/auth/login" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = b64url(await sha256(ip));
    const now = Math.floor(Date.now()/1000), window = 900;
    const attempt = await env.DB.prepare("SELECT window_started_at, attempts FROM auth_attempts WHERE ip_hash=?").bind(ipHash).first();
    if (attempt && now-attempt.window_started_at < window && attempt.attempts >= 8) return fail("Too many attempts. Try again later.",429,origin);
    if (!attempt || now-attempt.window_started_at >= window) {
      await env.DB.prepare("INSERT INTO auth_attempts(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
    } else {
      await env.DB.prepare("UPDATE auth_attempts SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
    }
    const email = clean(input.email,254).toLowerCase();
    if (email !== ADMIN_EMAIL) return fail("Email or password is incorrect",401,origin);
    const admin = await env.DB.prepare("SELECT id,email,password_hash,salt,iterations,session_version FROM admins WHERE email=?").bind(ADMIN_EMAIL).first();
    if (!admin || await passwordHash(String(input.password||""),admin.salt,admin.iterations) !== admin.password_hash)
      return fail("Email or password is incorrect",401,origin);
    await env.DB.prepare("DELETE FROM auth_attempts WHERE ip_hash=?").bind(ipHash).run();
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return fail("Session secret is not configured",503,origin);
    const token = await sign({sub:admin.id,email:admin.email,sv:Number(admin.session_version||0),exp:now+SESSION_TTL},env.SESSION_SECRET);
    return response({ok:true,token,expiresIn:SESSION_TTL,admin:{email:admin.email}},200,origin);
  }
  if (path === "/api/auth/forgot-password" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const email = clean(input.email,254).toLowerCase();
    if (email !== ADMIN_EMAIL) return response({ok:true,message:"If the administrator account exists, a verification code will be sent."},202,origin);
    if (!env.MAILER_WEBHOOK_URL || !env.MAILER_WEBHOOK_KEY || !env.SESSION_SECRET) return fail("Email recovery is not configured on the server",503,origin);
    const now = Math.floor(Date.now()/1000);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = b64url(await sha256("recovery:"+ip));
    const rate = await env.DB.prepare("SELECT window_started_at,attempts FROM auth_recovery_limits WHERE ip_hash=?").bind(ipHash).first();
    if (rate && now-rate.window_started_at < 3600 && rate.attempts >= 3) return fail("Too many recovery requests. Try again later.",429,origin);
    if (!rate || now-rate.window_started_at >= 3600) {
      await env.DB.prepare("INSERT INTO auth_recovery_limits(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
    } else {
      await env.DB.prepare("UPDATE auth_recovery_limits SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
    }
    const admin = await env.DB.prepare("SELECT id FROM admins WHERE email=?").bind(ADMIN_EMAIL).first();
    if (!admin) return response({ok:true,message:"If the administrator account exists, a verification code will be sent."},202,origin);
    const previous = await env.DB.prepare("SELECT created_at FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).first();
    if (previous && now-previous.created_at < 60) return fail("Please wait before requesting another code.",429,origin);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6,"0");
    const codeHash = b64url(await sha256(ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET));
    await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
    await env.DB.prepare("INSERT INTO auth_recovery_codes(email,code_hash,expires_at,attempts,created_at) VALUES(?,?,?,0,?)").bind(ADMIN_EMAIL,codeHash,now+600,now).run();
    const mailUrl = new URL(env.MAILER_WEBHOOK_URL);
    mailUrl.searchParams.set("key",env.MAILER_WEBHOOK_KEY);
    const mail = await fetch(mailUrl.toString(),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
      subject:"NOVELTY DÉLICES — رمز استعادة كلمة المرور",
      text:"رمز التحقق لاستعادة كلمة مرور مشرف NOVELTY DÉLICES هو: "+code+"\nصلاحية الرمز 10 دقائق ويُستخدم مرة واحدة. إذا لم تطلب الاستعادة فتجاهل هذه الرسالة.",
      html:"<div dir=\\"rtl\\" style=\\"font-family:Arial,sans-serif\\"><h2>NOVELTY DÉLICES</h2><p>رمز التحقق لاستعادة كلمة مرور المشرف:</p><p style=\\"font-size:30px;font-weight:bold;letter-spacing:8px\\">"+code+"</p><p>صلاحية الرمز 10 دقائق ويُستخدم مرة واحدة.</p></div>"
    })});
    const mailResult = await mail.json().catch(()=>null);
    if (!mail.ok || mailResult?.ok !== true) {
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("The verification email could not be sent. Check Gmail mailer settings.",502,origin);
    }
    return response({ok:true,message:"A verification code has been sent."},202,origin);
  }
  if (path === "/api/auth/reset-password" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const email = clean(input.email,254).toLowerCase(), code = clean(input.code,6);
    const password = String(input.password||""), confirmation = String(input.confirmPassword||"");
    if (email !== ADMIN_EMAIL || !/^\\d{6}$/.test(code)) return fail("Invalid or expired verification code",400,origin);
    if (password.length < 12 || password.length > 200) return fail("Password must be between 12 and 200 characters",400,origin);
    if (password !== confirmation) return fail("Password confirmation does not match",400,origin);
    const recovery = await env.DB.prepare("SELECT code_hash,expires_at,attempts FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).first();
    const now = Math.floor(Date.now()/1000);
    if (!recovery || recovery.expires_at < now || recovery.attempts >= 5) {
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Invalid or expired verification code",400,origin);
    }
    const candidate = b64url(await sha256(ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET));
    if (candidate !== recovery.code_hash) {
      await env.DB.prepare("UPDATE auth_recovery_codes SET attempts=attempts+1 WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Invalid or expired verification code",400,origin);
    }
    const salt = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await passwordHash(password,salt);
    await env.DB.batch([
      env.DB.prepare("UPDATE admins SET password_hash=?,salt=?,iterations=?,session_version=session_version+1 WHERE email=?").bind(hash,salt,ITERATIONS,ADMIN_EMAIL),
      env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL)
    ]);
    return response({ok:true,message:"Password reset successfully. Sign in with your new password."},200,origin);
  }

  const admin = await requireAdmin(request,env);
  const isAdmin = !!admin;
  if (path.startsWith("/api/admin/") && !isAdmin) return fail("Authentication required",401,origin);

  if (path === "/api/stats" && request.method === "GET") {
    const visitors = await env.DB.prepare("SELECT COUNT(*) AS total FROM site_visitors").first();
    const installs = await env.DB.prepare("SELECT value FROM settings WHERE key='site_installs'").first();
    return response({visitors:Number(visitors?.total||0),installs:Number(installs?.value||0)},200,origin);
  }
  if (path === "/api/stats/visit" && request.method === "POST") {
    const x=await body(request), visitorId=clean(x?.visitorId,80);
    if (!/^[a-zA-Z0-9-]{12,80}$/.test(visitorId)) return fail("Invalid visitor identifier",400,origin);
    await env.DB.prepare("INSERT INTO site_visitors(visitor_id) VALUES(?) ON CONFLICT(visitor_id) DO UPDATE SET last_seen=CURRENT_TIMESTAMP").bind(visitorId).run();
    const visitors=await env.DB.prepare("SELECT COUNT(*) AS total FROM site_visitors").first();
    const installs=await env.DB.prepare("SELECT value FROM settings WHERE key='site_installs'").first();
    return response({ok:true,visitors:Number(visitors?.total||0),installs:Number(installs?.value||0)},200,origin);
  }
  if (path === "/api/stats/install" && request.method === "POST") {
    await env.DB.prepare("INSERT INTO settings(key,value) VALUES('site_installs','1') ON CONFLICT(key) DO UPDATE SET value=CAST(CAST(value AS INTEGER)+1 AS TEXT)").run();
    const installs=await env.DB.prepare("SELECT value FROM settings WHERE key='site_installs'").first();
    const visitors=await env.DB.prepare("SELECT COUNT(*) AS total FROM site_visitors").first();
    return response({ok:true,visitors:Number(visitors?.total||0),installs:Number(installs?.value||0)},200,origin);
  }

  if (path === "/api/products" && request.method === "GET") {
    const rows = await env.DB.prepare(productSelect("WHERE p.active=1 ORDER BY p.created_at DESC LIMIT 500")).all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "GET") {
    const rows = await env.DB.prepare(productSelect("ORDER BY p.created_at DESC LIMIT 500")).all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "POST") {
    const x = await body(request); if (!x) return fail("Invalid product",400,origin);
    const name = clean(x.name_ar,180), prices=x.prices||{};
    const values=["piece","kg","half","wholesale"].map(k=>prices[k]).filter(v=>v!==""&&v!==null&&v!==undefined);
    const price=values.length?Number(values[0]):Number(x.price??0);
    if (!name || !Number.isFinite(price) || price < 0) return fail("Arabic name and valid price are required",400,origin);
    const productId=id();
    const insertProduct=env.DB.prepare("INSERT INTO products(id,name_ar,name_fr,name_en,description,price,image_url,active) VALUES(?,?,?,?,?,?,?,?)")
      .bind(productId,name,clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),price,clean(x.image_url,2000)||null,x.active===false?0:1);
    const priceStatements=makePriceStatements(env,productId,prices);
    await env.DB.batch([insertProduct,...priceStatements]);
    return response({ok:true,id:productId},201,origin);
  }
  const productMatch = path.match(/^\/api\/admin\/products\/([\w-]+)$/);
  if (productMatch && request.method === "PUT") {
    const x=await body(request); if (!x) return fail("Invalid product",400,origin);
    const prices=x.prices||{}, values=["piece","kg","half","wholesale"].map(k=>prices[k]).filter(v=>v!==""&&v!==null&&v!==undefined);
    const price=values.length?Number(values[0]):Number(x.price??0);
    if (!clean(x.name_ar,180)||!Number.isFinite(price)||price<0) return fail("Invalid product fields",400,origin);
    const update=env.DB.prepare("UPDATE products SET name_ar=?,name_fr=?,name_en=?,description=?,price=?,image_url=?,active=? WHERE id=?")
      .bind(clean(x.name_ar,180),clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),price,clean(x.image_url,2000)||null,x.active===false?0:1,productMatch[1]);
    const result=await env.DB.batch([update,env.DB.prepare("DELETE FROM product_prices WHERE product_id=?").bind(productMatch[1]),...makePriceStatements(env,productMatch[1],prices)]);
    return response({ok:true,changes:result[0]?.meta?.changes??0},200,origin);
  }
  if (productMatch && request.method === "DELETE") {
    const result=await env.DB.batch([
      env.DB.prepare("DELETE FROM product_prices WHERE product_id=?").bind(productMatch[1]),
      env.DB.prepare("DELETE FROM products WHERE id=?").bind(productMatch[1])
    ]);
    return response({ok:true,changes:result[1]?.meta?.changes??0},200,origin);
  }

  if (path === "/api/orders" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid order",400,origin);
    const name=clean(x.customer_name,160), phone=clean(x.phone,40);
    const requested=Array.isArray(x.items)?x.items.slice(0,100):[];
    if (!name || !phone || !requested.length) return fail("Name, phone and order items are required",400,origin);
    const orderItems=[]; let total=0;
    for (const item of requested) {
      const productId=clean(item?.product_id,80), priceKey=clean(item?.price_key,30);
      if (priceKey==="custom") {
        const title=clean(item?.title,180), notes=clean(item?.notes,2000);
        if (title || notes) orderItems.push({product_id:null,title:title||"تفاصيل إضافية",price_key:"custom",quantity:1,unit_price:0,line_total:0,notes});
        continue;
      }
      const units={piece:"piece",kg:"kg",half_wholesale:"half_wholesale",wholesale:"wholesale"};
      const unit=units[priceKey], quantity=Number(item?.quantity);
      if (!productId || !unit || !Number.isInteger(quantity) || quantity<1 || quantity>100) return fail("Invalid product or quantity in order",400,origin);
      const product=await env.DB.prepare("SELECT p.id,p.name_ar,pp.price FROM products p JOIN product_prices pp ON pp.product_id=p.id WHERE p.id=? AND p.active=1 AND pp.unit=? AND pp.active=1 ORDER BY pp.created_at DESC LIMIT 1").bind(productId,unit).first();
      if (!product || !Number.isFinite(Number(product.price)) || Number(product.price)<0) return fail("A selected product or price is no longer available. Refresh the catalogue.",409,origin);
      const unitPrice=Number(product.price), lineTotal=Math.round(unitPrice*quantity*100)/100;
      total+=lineTotal;
      orderItems.push({product_id:product.id,title:clean(product.name_ar,180),price_key:priceKey,quantity,unit_price:unitPrice,line_total:lineTotal,notes:clean(item?.notes,500)});
    }
    if (!orderItems.length) return fail("No valid order items were provided",400,origin);
    total=Math.round(total*100)/100;
    const orderId=id(), items=JSON.stringify(orderItems);
    await env.DB.prepare("INSERT INTO orders(id,customer_name,phone,address,wilaya,commune,items_json,total,status) VALUES(?,?,?,?,?,?,?,?, 'pending')")
      .bind(orderId,name,phone,clean(x.address,1000),clean(x.wilaya,100),clean(x.commune,120),items,total).run();
    return response({ok:true,id:orderId,status:"pending",total,items:orderItems},201,origin);
  }
  if (path === "/api/admin/orders" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  const orderMatch=path.match(/^\/api\/admin\/orders\/([\w-]+)$/);
  if (orderMatch && request.method === "PATCH") {
    const x=await body(request), status=clean(x?.status,30);
    if (!["pending","confirmed","preparing","completed","cancelled"].includes(status)) return fail("Invalid status",400,origin);
    const r=await env.DB.prepare("UPDATE orders SET status=? WHERE id=?").bind(status,orderMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }

  if (path === "/api/reviews" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid review",400,origin);
    const name=clean(x.customer_name,160), comment=clean(x.comment,3000), rating=Number(x.rating);
    if (!name||!comment||!Number.isInteger(rating)||rating<1||rating>5) return fail("Name, comment and rating from 1 to 5 are required",400,origin);
    const reviewId=id();
    await env.DB.prepare("INSERT INTO reviews(id,customer_name,email,rating,comment,status) VALUES(?,?,?,?,?,'pending')")
      .bind(reviewId,name,clean(x.email,254)||null,rating,comment).run();
    return response({ok:true,id:reviewId,status:"pending"},201,origin);
  }
  if (path === "/api/reviews" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,customer_name,rating,comment,created_at FROM reviews WHERE status='approved' ORDER BY created_at DESC LIMIT 100").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/reviews" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  const reviewMatch=path.match(/^\/api\/admin\/reviews\/([\w-]+)$/);
  if (reviewMatch && request.method === "PATCH") {
    const x=await body(request), status=clean(x?.status,30);
    if (!["pending","approved","rejected"].includes(status)) return fail("Invalid review status",400,origin);
    const r=await env.DB.prepare("UPDATE reviews SET status=? WHERE id=?").bind(status,reviewMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }

  if (path === "/api/settings" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT key,value FROM settings").all();
    return response({settings:Object.fromEntries(rows.results.map(x=>[x.key,x.value]))},200,origin);
  }
  if (path === "/api/admin/settings" && request.method === "PUT") {
    const x=await body(request); if (!x || typeof x!=="object" || Array.isArray(x)) return fail("Invalid settings",400,origin);
    const allowed=["whatsapp","email","delivery_fee","business_address"];
    const statements=Object.entries(x).filter(([k,v])=>allowed.includes(k)&&["string","number"].includes(typeof v))
      .map(([k,v])=>env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k,String(v).slice(0,1000)));
    if (statements.length) await env.DB.batch(statements);
    return response({ok:true,saved:statements.length},200,origin);
  }

  if (path === "/api/admin/media/auth" && request.method === "POST") {
    if (!env.IMAGEKIT_PRIVATE_KEY || !env.IMAGEKIT_PUBLIC_KEY || !env.IMAGEKIT_URL_ENDPOINT)
      return fail("ImageKit storage is not configured on the Worker",503,origin);
    const token=id(), expire=Math.floor(Date.now()/1000)+300;
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.IMAGEKIT_PRIVATE_KEY),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
    const signature=Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(token+expire))),b=>b.toString(16).padStart(2,"0")).join("");
    return response({token,expire,signature,publicKey:env.IMAGEKIT_PUBLIC_KEY,urlEndpoint:env.IMAGEKIT_URL_ENDPOINT,uploadUrl:"https://upload.imagekit.io/api/v1/files/upload"},200,origin);
  }
  if (path === "/api/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,file_key,media_type,created_at FROM media ORDER BY created_at DESC LIMIT 200").all();
    const items=rows.results.map(row=>{let meta={};try{meta=JSON.parse(row.file_key)}catch{}return {id:row.id,name:meta.name||"NOVELTY media",type:row.media_type,url:meta.url||"",created_at:row.created_at};}).filter(x=>x.url);
    return response({items},200,origin);
  }
  if (path === "/api/admin/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM media ORDER BY created_at DESC LIMIT 300").all();
    const items=rows.results.map(row=>{let meta={};try{meta=JSON.parse(row.file_key)}catch{}return {...row,name:meta.name||"NOVELTY media",url:meta.url||"",file_id:meta.file_id||""};});
    return response({items},200,origin);
  }
  if (path === "/api/admin/media" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid media metadata",400,origin);
    const fileId=clean(x.file_id,200), mediaUrl=clean(x.url,2000), name=clean(x.name,240), type=clean(x.media_type,30);
    if (!fileId||!mediaUrl||!["image","video"].includes(type)) return fail("file_id, URL and media_type image/video are required",400,origin);
    let parsed, endpoint;
    try { parsed=new URL(mediaUrl); endpoint=new URL(env.IMAGEKIT_URL_ENDPOINT); } catch { return fail("Invalid ImageKit URL",400,origin); }
    if (parsed.protocol!=="https:"||parsed.hostname!==endpoint.hostname) return fail("Media URL does not match the configured ImageKit endpoint",400,origin);
    const mediaId=id(), key=JSON.stringify({file_id:fileId,url:mediaUrl,name});
    await env.DB.prepare("INSERT INTO media(id,file_key,media_type) VALUES(?,?,?)").bind(mediaId,key,type).run();
    return response({ok:true,id:mediaId,url:mediaUrl,name,type},201,origin);
  }
  const mediaMatch=path.match(/^\/api\/admin\/media\/([\w-]+)$/);
  if (mediaMatch && request.method === "DELETE") {
    const row=await env.DB.prepare("SELECT file_key FROM media WHERE id=?").bind(mediaMatch[1]).first();
    if(!row) return fail("Media not found",404,origin);
    let meta={};try{meta=JSON.parse(row.file_key)}catch{}
    if(meta.file_id&&env.IMAGEKIT_PRIVATE_KEY){
      const auth=btoa(env.IMAGEKIT_PRIVATE_KEY+":");
      const remote=await fetch("https://api.imagekit.io/v1/files/"+encodeURIComponent(meta.file_id),{method:"DELETE",headers:{authorization:"Basic "+auth}});
      if(!remote.ok&&remote.status!==404) return fail("ImageKit could not delete this file",502,origin);
    }
    const r=await env.DB.prepare("DELETE FROM media WHERE id=?").bind(mediaMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }
  return fail("Not found",404,origin);
}
export default {
  async fetch(request,env) {
    const requestOrigin=request.headers.get("origin") || "";
    if (requestOrigin && !originAllowed(requestOrigin)) return new Response("Origin not allowed",{status:403});
    const origin=requestOrigin || DEFAULT_ORIGIN;
    try { return await route(request,env,origin); }
    catch (e) { return response({error:"Server error",detail:env.ENVIRONMENT==="development"?String(e):undefined},500,origin); }
  }
};