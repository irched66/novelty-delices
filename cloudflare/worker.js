const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const DEFAULT_ORIGIN = "https://novelty-delices.onrender.com";
const ALLOWED_ORIGINS = new Set([
  "https://novelty-delices.pages.dev",
  "https://novelty-delices.onrender.com",
  "https://novelty-delices-test.onrender.com"
]);
// Permit only Cloudflare Pages preview deployments for this exact project.
function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+\.novelty-delices\.pages\.dev$/i.test(origin);
}
function isPreviewOrigin(origin) {
  return /^https:\/\/[a-z0-9-]+\.novelty-delices\.pages\.dev$/i.test(origin) && !ALLOWED_ORIGINS.has(origin);
}
const SESSION_TTL = 60 * 60 * 12;
// Cloudflare Workers WebCrypto supports at most 100,000 PBKDF2 iterations per deriveBits call.
const ITERATIONS = 100000;
const ADMIN_EMAIL = "irched2521@gmail.com";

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
function mediaUrl(origin, fileKey) {
  const value=String(fileKey||"");
  if (value.startsWith("ikfile:")) {
    const split=value.indexOf("|");
    if (split>7) return value.slice(split+1);
  }
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return origin + "/media/" + value.split("/").map(encodeURIComponent).join("/");
}
function imageKitAuth(env) {
  if (!env.IMAGEKIT_PRIVATE_KEY) throw new Error("ImageKit is not configured: add IMAGEKIT_PRIVATE_KEY to Worker secrets");
  return "Basic "+btoa(env.IMAGEKIT_PRIVATE_KEY+":");
}
function imageKitError(data, status) {
  const message=clean(data?.message||data?.help||("ImageKit upload failed (HTTP "+status+")"),300);
  return message;
}
async function uploadToImageKit(file, env) {
  if (!env.IMAGEKIT_PRIVATE_KEY || !env.IMAGEKIT_URL_ENDPOINT)
    throw new Error("ImageKit is not configured: add IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT to Worker secrets");
  let endpoint;
  try { endpoint=new URL(env.IMAGEKIT_URL_ENDPOINT); } catch { throw new Error("IMAGEKIT_URL_ENDPOINT is invalid"); }
  if (endpoint.protocol!=="https:" || !/^ik\.imagekit\.io$/i.test(endpoint.hostname))
    throw new Error("IMAGEKIT_URL_ENDPOINT must be an HTTPS ImageKit URL endpoint");
  const form=new FormData();
  const safeName=clean(file.name||"upload",150).replace(/[^a-zA-Z0-9._-]/g,"_")||"upload";
  form.append("file",file,safeName);
  form.append("fileName",safeName);
  form.append("folder","/novelty-delices/media");
  form.append("useUniqueFileName","true");
  const result=await fetch("https://upload.imagekit.io/api/v1/files/upload",{
    method:"POST",headers:{authorization:imageKitAuth(env)},body:form
  });
  const data=await result.json().catch(()=>null);
  if(!result.ok || !data?.fileId || !data?.url) throw new Error(imageKitError(data,result.status));
  return {fileId:String(data.fileId),url:String(data.url)};
}
async function deleteFromImageKit(fileId, env) {
  const result=await fetch("https://api.imagekit.io/v1/files/"+encodeURIComponent(fileId),{
    method:"DELETE",headers:{authorization:imageKitAuth(env)}
  });
  if(result.status===404) return true;
  if(!result.ok) {
    const data=await result.json().catch(()=>null);
    throw new Error(clean(data?.message||("ImageKit delete failed (HTTP "+result.status+")"),300));
  }
  return true;
}
async function requireAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !env.SESSION_SECRET) return null;
  const session = await verify(token, env.SESSION_SECRET);
  if (!session?.sub) return null;
  const current = await env.DB.prepare("SELECT id,email,session_version FROM admins WHERE id=?").bind(session.sub).first();
  if (!current || current.email.toLowerCase() !== ADMIN_EMAIL || Number(session.sv ?? 0) !== Number(current.session_version ?? 0)) return null;
  return session;
}
async function route(request, env, origin) {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/,"") || "/";
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "access-control-allow-origin":origin,"access-control-allow-credentials":"true",
    "access-control-allow-headers":"content-type, authorization","access-control-allow-methods":"GET, POST, PUT, PATCH, DELETE, OPTIONS","vary":"Origin"
  }});
  // Branch previews share the production API only for public, read-only content.
  // Authentication, orders, review submissions, analytics and every mutation are denied.
  if (isPreviewOrigin(origin) && env.NOVELTY_TEST_ENVIRONMENT !== "true") {
    const publicRead = request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews","/api/community/submissions","/api/ads"].includes(path);
    const mediaRead = path.startsWith("/media/") && (request.method === "GET" || request.method === "HEAD");
    if (!publicRead && !mediaRead) return fail("This deployment is a read-only preview. Administration and writes are disabled.",403,origin);
  }
  if (!env.DB) return fail("D1 binding DB is missing",500,origin);

  if (path.startsWith("/media/") && (request.method === "GET" || request.method === "HEAD")) {
    if (!env.MEDIA_BUCKET) return fail("Media storage is not configured; R2 binding MEDIA_BUCKET is missing",503,origin);
    let key;
    try { key=decodeURIComponent(path.slice("/media/".length)); }
    catch { return fail("Invalid media path",400,origin); }
    if (!key || key.split("/").some(part=>!part||part==="."||part==="..") || key.includes("\\"))
      return fail("Invalid media path",400,origin);
    let object;
    if (request.method==="HEAD") {
      object=await env.MEDIA_BUCKET.head(key);
    } else {
      const rangeHeaders=request.headers.has("If-Range")?undefined:request.headers;
      try {
        object=await env.MEDIA_BUCKET.get(key,{range:rangeHeaders});
      } catch (error) {
        if (error instanceof Error && error.message.endsWith("(10039)")) {
          const head=await env.MEDIA_BUCKET.head(key);
          if (!head) return fail("Media file not found",404,origin);
          return new Response("Range Not Satisfiable",{status:416,headers:{
            "content-range":`bytes */${head.size}`,"access-control-allow-origin":"*","cross-origin-resource-policy":"cross-origin"
          }});
        }
        throw error;
      }
    }
    if (!object) return fail("Media file not found",404,origin);
    const headers=new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag",object.httpEtag);
    headers.set("cache-control",object.httpMetadata?.cacheControl || "public, max-age=3600");
    headers.set("accept-ranges","bytes");
    headers.set("access-control-allow-origin","*");
    headers.set("cross-origin-resource-policy","cross-origin");
    headers.set("x-content-type-options","nosniff");
    if (!headers.has("content-length")) headers.set("content-length",String(object.size));
    const range=object.range;
    if (range && typeof range.offset==="number" && typeof range.length==="number" && range.length>0 && range.length<object.size) {
      const end=range.offset+range.length-1;
      headers.set("content-range",`bytes ${range.offset}-${end}/${object.size}`);
      headers.set("content-length",String(range.length));
      return new Response(object.body,{status:206,headers});
    }
    return new Response(request.method==="HEAD"?null:object.body,{status:200,headers});
  }
  if (path === "/api/health" && request.method === "GET") {
    const r = await env.DB.prepare("SELECT COUNT(*) AS admins FROM admins").first();
    return response({ok:true,service:"NOVELTY DÉLICES API",adminCount:r.admins},200,origin);
  }
  if (path === "/api/auth/bootstrap-request" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM admins").first();
    if (count.n !== 0) return fail("Initial setup is already closed",409,origin);
    if (!env.MAILER_WEBHOOK_URL || !env.MAILER_WEBHOOK_KEY || !env.SESSION_SECRET) return fail("Email verification is not configured",503,origin);
    const email = clean(input.email,254).toLowerCase();
    if (email !== ADMIN_EMAIL) return response({ok:true,message:"If the official administrator address is used, a verification code will be sent."},202,origin);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = b64url(await sha256("bootstrap:"+ip));
    const now = Math.floor(Date.now()/1000);
    const rate = await env.DB.prepare("SELECT window_started_at,attempts FROM auth_recovery_limits WHERE ip_hash=?").bind(ipHash).first();
    if (rate && now-rate.window_started_at < 3600 && rate.attempts >= 3) return fail("Too many setup-code requests. Try again later.",429,origin);
    if (!rate || now-rate.window_started_at >= 3600) {
      await env.DB.prepare("INSERT INTO auth_recovery_limits(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
    } else await env.DB.prepare("UPDATE auth_recovery_limits SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
    const previousCode = await env.DB.prepare("SELECT created_at FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).first();
    if (previousCode && now-previousCode.created_at < 60) return fail("Please wait before requesting another code.",429,origin);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6,"0");
    const codeHash = b64url(await sha256("bootstrap:"+ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET));
    await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
    await env.DB.prepare("INSERT INTO auth_recovery_codes(email,code_hash,expires_at,attempts,created_at) VALUES(?,?,?,0,?)").bind(ADMIN_EMAIL,codeHash,now+600,now).run();
    let mail;
    let mailResult = null;
    try {
      const mailerUrl = new URL(env.MAILER_WEBHOOK_URL);
      if (mailerUrl.protocol !== "https:") throw new Error("Mailer URL must use HTTPS");
      mailerUrl.searchParams.set("key",env.MAILER_WEBHOOK_KEY);
      mail = await fetch(mailerUrl.toString(),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
        subject:"NOVELTY DÉLICES — رمز إنشاء حساب المشرف الأول",
        text:"رمز التحقق لإنشاء حساب المشرف الأول في NOVELTY DÉLICES هو: "+code+"\nصلاحية الرمز 10 دقائق ويُستخدم مرة واحدة. إذا لم تطلب إنشاء الحساب فتجاهل هذه الرسالة.",
        html:"<div dir=\"rtl\" style=\"font-family:Arial,sans-serif\"><h2>NOVELTY DÉLICES</h2><p>رمز التحقق لإنشاء حساب المشرف الأول:</p><p style=\"font-size:30px;font-weight:bold;letter-spacing:8px\">"+code+"</p><p>صلاحية الرمز 10 دقائق ويُستخدم مرة واحدة.</p></div>"
      })});
      mailResult = await mail.json().catch(()=>null);
    } catch (mailerError) {
      console.error("NOVELTY mailer request failed", {reason:String(mailerError?.message || mailerError)});
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Mailer connection failed. Check that the NOVELTY mailer URL is the active NOVELTY DELICES MAILER Web App URL ending in /exec.",502,origin);
    }
    if (!mail.ok || mailResult?.ok !== true) {
      console.error("NOVELTY mailer rejected request", {status:mail.status, responseOk:mailResult?.ok === true});
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Mailer did not confirm delivery. Verify the NOVELTY DELICES MAILER deployment and webhook key.",502,origin);
    }
    return response({ok:true,message:"A verification code has been sent to the administrator email."},202,origin);
  }
  if (path === "/api/auth/bootstrap" && request.method === "POST") {
    const input = await body(request);
    if (!input || !env.SESSION_SECRET) return fail("Bootstrap verification is not configured",503,origin);
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM admins").first();
    if (count.n !== 0) return fail("Initial setup is already closed",409,origin);
    const email = clean(input.email,254).toLowerCase(), code = clean(input.code,6);
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return fail("Password recovery is not configured correctly",503,origin);
    const password = String(input.password || ""), confirmation = String(input.confirmPassword || "");
    if (email !== ADMIN_EMAIL) return fail("Only the approved administrator email can be used",400,origin);
    if (!/^\d{6}$/.test(code)) return fail("Invalid or expired verification code",400,origin);
    if (!password) return fail("Password is required",400,origin);
    if (password !== confirmation) return fail("Password confirmation does not match",400,origin);
    const recovery = await env.DB.prepare("SELECT code_hash,expires_at,attempts FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).first();
    const now = Math.floor(Date.now()/1000);
    if (!recovery || recovery.expires_at < now || recovery.attempts >= 5) {
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Invalid or expired verification code",400,origin);
    }
    const candidate = b64url(await sha256("bootstrap:"+ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET));
    if (candidate !== recovery.code_hash) {
      await env.DB.prepare("UPDATE auth_recovery_codes SET attempts=attempts+1 WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Invalid or expired verification code",400,origin);
    }
    const salt = b64url(crypto.getRandomValues(new Uint8Array(16))), hash = await passwordHash(password,salt);
    const results = await env.DB.batch([
      env.DB.prepare("INSERT INTO admins (id,email,password_hash,salt,iterations) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM admins)").bind(id(),ADMIN_EMAIL,hash,salt,ITERATIONS),
      env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL)
    ]);
    if (!results[0]?.meta?.changes) return fail("Initial setup is already closed",409,origin);
    return response({ok:true,message:"Admin created. Sign in now."},201,origin);
  }
  if (path === "/api/auth/forgot-password" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const email = clean(input.email,254).toLowerCase();
    if (email !== ADMIN_EMAIL) return response({ok:true,message:"If the administrator account exists, a verification code will be sent."},202,origin);
    if (!env.MAILER_WEBHOOK_URL || !env.MAILER_WEBHOOK_KEY) return fail("Email recovery is not configured: add MAILER_WEBHOOK_URL and MAILER_WEBHOOK_KEY to Worker secrets",503,origin);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = b64url(await sha256("recovery:"+ip));
    const now = Math.floor(Date.now()/1000);
    const rate = await env.DB.prepare("SELECT window_started_at,attempts FROM auth_recovery_limits WHERE ip_hash=?").bind(ipHash).first();
    if (rate && now-rate.window_started_at < 3600 && rate.attempts >= 3) return fail("Too many recovery requests. Try again later.",429,origin);
    if (!rate || now-rate.window_started_at >= 3600) {
      await env.DB.prepare("INSERT INTO auth_recovery_limits(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
    } else {
      await env.DB.prepare("UPDATE auth_recovery_limits SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
    }
    const admin = await env.DB.prepare("SELECT id FROM admins WHERE email=?").bind(ADMIN_EMAIL).first();
    if (!admin) return response({ok:true,message:"If the administrator account exists, a verification code will be sent."},202,origin);
    const previousCode = await env.DB.prepare("SELECT created_at FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).first();
    if (previousCode && now-previousCode.created_at < 60) return fail("Please wait before requesting another code.",429,origin);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6,"0");
    const codeHash = b64url(await sha256(ADMIN_EMAIL+":"+code+":"+env.SESSION_SECRET));
    await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
    await env.DB.prepare("INSERT INTO auth_recovery_codes(email,code_hash,expires_at,attempts,created_at) VALUES(?,?,?,0,?)")
      .bind(ADMIN_EMAIL,codeHash,now+600,now).run();
    if (!env.MAILER_WEBHOOK_KEY) {
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("Email recovery is not configured: add MAILER_WEBHOOK_KEY to Worker secrets",503,origin);
    }
    const mailerUrl = new URL(env.MAILER_WEBHOOK_URL);
    mailerUrl.searchParams.set("key", env.MAILER_WEBHOOK_KEY);
    const mail = await fetch(mailerUrl.toString(),{
      method:"POST",
      headers:{"content-type":"application/json"},
      body:JSON.stringify({
        subject:"NOVELTY DÉLICES — رمز استعادة كلمة مرور المشرف",
        text:"رمز التحقق لاستعادة كلمة مرور حساب NOVELTY DÉLICES هو: "+code+"\nصلاحية الرمز 10 دقائق ويُستخدم مرة واحدة. إذا لم تطلب الاستعادة فتجاهل هذه الرسالة.",
        html:"<div dir=\"rtl\" style=\"font-family:Arial,sans-serif\"><h2>NOVELTY DÉLICES</h2><p>رمز التحقق لاستعادة كلمة مرور المشرف:</p><p style=\"font-size:30px;font-weight:bold;letter-spacing:8px\">"+code+"</p><p>صلاحية الرمز 10 دقائق ويُستخدم مرة واحدة. إذا لم تطلب الاستعادة فتجاهل هذه الرسالة.</p></div>"
      })
    });
    const mailResult = await mail.json().catch(()=>null);
    if (!mail.ok || mailResult?.ok !== true) {
      await env.DB.prepare("DELETE FROM auth_recovery_codes WHERE email=?").bind(ADMIN_EMAIL).run();
      return fail("The verification email could not be sent. Check the Gmail mailer webhook configuration.",502,origin);
    }
    return response({ok:true,message:"A verification code has been sent to the administrator email."},202,origin);
  }
  if (path === "/api/auth/reset-password" && request.method === "POST") {
    const input = await body(request);
    if (!input) return fail("Invalid request",400,origin);
    const email = clean(input.email,254).toLowerCase(), code = clean(input.code,6);
    const password = String(input.password||""), confirmation = String(input.confirmPassword||"");
    if (email !== ADMIN_EMAIL) return fail("Invalid or expired verification code",400,origin);
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return fail("Password recovery is not configured correctly",503,origin);
    if (!password) return fail("Password is required",400,origin);
    if (password !== confirmation) return fail("Password confirmation does not match",400,origin);
    if (!/^\d{6}$/.test(code)) return fail("Invalid or expired verification code",400,origin);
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
    let notificationSent=false;
    if (env.MAILER_WEBHOOK_URL && env.MAILER_WEBHOOK_KEY) {
      try {
        const mailerUrl=new URL(env.MAILER_WEBHOOK_URL);
        mailerUrl.searchParams.set("key",env.MAILER_WEBHOOK_KEY);
        const mail=await fetch(mailerUrl.toString(),{
          method:"POST",
          headers:{"content-type":"application/json"},
          body:JSON.stringify({
            subject:"NOVELTY DÉLICES — تم تغيير كلمة مرور المشرف",
            text:"تم تغيير كلمة مرور حساب المشرف الرسمي في NOVELTY DÉLICES بنجاح. إذا لم تقم بهذا التغيير، يرجى التواصل فوراً مع مسؤول المنصة.",
            html:"<div dir=\"rtl\" style=\"font-family:Arial,sans-serif\"><h2>NOVELTY DÉLICES</h2><p>تم تغيير كلمة مرور حساب المشرف الرسمي بنجاح.</p><p>إذا لم تقم بهذا التغيير، يرجى التواصل فوراً مع مسؤول المنصة.</p></div>"
          })
        });
        const mailResult=await mail.json().catch(()=>null);
        notificationSent=mail.ok && mailResult?.ok===true;
      } catch (_) { notificationSent=false; }
    }
    return response({ok:true,notificationSent,message:"Password reset successfully. Sign in with your new password."},200,origin);
  }
  if (path === "/api/auth/change-password" && request.method === "POST") {
    const input = await body(request);
    const session = await requireAdmin(request,env);
    if (!input || !session) return fail("Authentication required",401,origin);
    const current = await env.DB.prepare("SELECT id,email,password_hash,salt,iterations FROM admins WHERE id=? AND email=?").bind(session.sub,ADMIN_EMAIL).first();
    if (!current || await passwordHash(String(input.currentPassword||""),current.salt,current.iterations) !== current.password_hash)
      return fail("Current password is incorrect",401,origin);
    const password = String(input.password||""), confirmation = String(input.confirmPassword||"");
    if (!password) return fail("Password is required",400,origin);
    if (password !== confirmation) return fail("Password confirmation does not match",400,origin);
    if (password === String(input.currentPassword||"")) return fail("Choose a different password",400,origin);
    const salt = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await passwordHash(password,salt);
    await env.DB.prepare("UPDATE admins SET password_hash=?,salt=?,iterations=?,session_version=session_version+1 WHERE id=?")
      .bind(hash,salt,ITERATIONS,current.id).run();
    return response({ok:true,message:"Password changed. Please sign in again."},200,origin);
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
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return fail("Session signing key is not configured correctly",503,origin);
    const token = await sign({sub:admin.id,email:admin.email,sv:Number(admin.session_version||0),exp:now+SESSION_TTL},env.SESSION_SECRET);
    return response({ok:true,token,expiresIn:SESSION_TTL,admin:{email:admin.email}},200,origin);
  }

  const admin = await requireAdmin(request,env);
  const isAdmin = !!admin;
  if (path.startsWith("/api/admin/") && !isAdmin) return fail("Authentication required",401,origin);

  async function consumeCommunityLimit(action,maxAttempts=5,windowSeconds=3600) {
    const ip=request.headers.get("cf-connecting-ip")||"unknown";
    const ipHash=b64url(await sha256("novelty-community:"+ip));
    const now=Math.floor(Date.now()/1000);
    const row=await env.DB.prepare("SELECT window_started_at,attempts FROM community_rate_limits WHERE ip_hash=? AND action=?").bind(ipHash,action).first();
    if (!row || now-Number(row.window_started_at)>=windowSeconds) {
      await env.DB.prepare("INSERT INTO community_rate_limits(ip_hash,action,window_started_at,attempts) VALUES(?,?,?,1) ON CONFLICT(ip_hash,action) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,action,now).run();
      return true;
    }
    if (Number(row.attempts)>=maxAttempts) return false;
    await env.DB.prepare("UPDATE community_rate_limits SET attempts=attempts+1 WHERE ip_hash=? AND action=?").bind(ipHash,action).run();
    return true;
  }
  function safeImageKitUrl(value) {
    try { const parsed=new URL(String(value||"")); return parsed.protocol==="https:" && parsed.hostname.toLowerCase()==="ik.imagekit.io"; }
    catch { return false; }
  }
  function safeHttpsUrl(value) {
    if (!value) return true;
    try { return new URL(String(value)).protocol==="https:"; } catch { return false; }
  }

  if (path === "/api/community/upload" && request.method === "POST") {
    if (!await consumeCommunityLimit("upload",5,3600)) return fail("تم بلوغ حد الرفع. حاول لاحقاً.",429,origin);
    if (Number(request.headers.get("content-length")||0)>52*1024*1024) return fail("Upload exceeds the 50 MB limit",413,origin);
    let form; try { form=await request.formData(); } catch { return fail("Expected multipart file upload",400,origin); }
    const file=form.get("file"), duration=Number(form.get("duration_seconds")||0);
    if (!file || typeof file==="string" || typeof file.stream!=="function" || !file.size) return fail("Choose a file first",400,origin);
    const imageTypes={"image/jpeg":1,"image/png":1,"image/webp":1}, videoTypes={"video/mp4":1,"video/webm":1};
    const isImage=!!imageTypes[file.type], isVideo=!!videoTypes[file.type];
    if (!isImage&&!isVideo) return fail("Supported formats: JPG, PNG, WEBP, MP4, WEBM",415,origin);
    if (file.size>(isImage?8:50)*1024*1024) return fail(isImage?"Image limit is 8 MB":"Video limit is 50 MB",413,origin);
    if (isVideo && (!Number.isFinite(duration)||duration<=0||duration>60)) return fail("يجب ألا تتجاوز مدة الفيديو دقيقة واحدة.",400,origin);
    const uploaded=await uploadToImageKit(file,env);
    return response({ok:true,url:uploaded.url,media_type:isImage?"image":"video",duration_seconds:isVideo?duration:null},201,origin);
  }
  if (path === "/api/community/submissions" && request.method === "POST") {
    if (!await consumeCommunityLimit("submission",3,3600)) return fail("تم بلوغ حد المشاركات. حاول لاحقاً.",429,origin);
    const x=await body(request);
    if (!x) return fail("Invalid submission",400,origin);
    const title=clean(x.title,140), description=clean(x.description,2000), author=clean(x.author_name,100);
    const media=String(x.media_url||""), type=clean(x.media_type,10), duration=Number(x.duration_seconds||0);
    if (!title||!media||!["image","video"].includes(type)||!safeImageKitUrl(media)) return fail("العنوان والوسيط المرفوع مطلوبان.",400,origin);
    if (type==="video" && (!Number.isFinite(duration)||duration<=0||duration>60)) return fail("مدة الفيديو يجب ألا تتجاوز 60 ثانية.",400,origin);
    const submissionId=id();
    await env.DB.prepare("INSERT INTO community_submissions(id,author_name,title,description,media_url,media_type,status) VALUES(?,?,?,?,?,?,'pending')").bind(submissionId,author,title,description,media,type).run();
    return response({ok:true,id:submissionId,status:"pending",message:"وصلت مشاركتك، وستظهر بعد موافقة المشرف."},201,origin);
  }
  if (path === "/api/community/submissions" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,author_name,title,description,media_url,media_type,created_at FROM community_submissions WHERE status='approved' ORDER BY created_at DESC LIMIT 60").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/suggestions" && request.method === "POST") {
    if (!await consumeCommunityLimit("suggestion",4,3600)) return fail("تم بلوغ حد الاقتراحات. حاول لاحقاً.",429,origin);
    const x=await body(request);
    if (!x) return fail("Invalid suggestion",400,origin);
    const message=clean(x.message,2000), author=clean(x.author_name,100), email=clean(x.email,254);
    if (message.length<5) return fail("الاقتراح قصير جداً.",400,origin);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Invalid email address",400,origin);
    await env.DB.prepare("INSERT INTO visitor_suggestions(id,author_name,email,message,status) VALUES(?,?,?,?, 'pending')").bind(id(),author,email,message).run();
    return response({ok:true,message:"شكراً لك، وصل اقتراحك إلى إدارة NOVELTY."},201,origin);
  }
  if (path === "/api/ads" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,title,description,media_url,media_type,target_url,starts_at,ends_at FROM promotional_ads WHERE active=1 AND (starts_at='' OR starts_at<=CURRENT_TIMESTAMP) AND (ends_at='' OR ends_at>=CURRENT_TIMESTAMP) ORDER BY created_at DESC LIMIT 20").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/community" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM community_submissions ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  if (path.startsWith("/api/admin/community/") && request.method==="PATCH") {
    const submissionId=path.slice("/api/admin/community/".length), x=await body(request), status=clean(x?.status,20);
    if (!submissionId||!["pending","approved","rejected"].includes(status)) return fail("Invalid moderation status",400,origin);
    const result=await env.DB.prepare("UPDATE community_submissions SET status=? WHERE id=?").bind(status,submissionId).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }
  if (path === "/api/admin/suggestions" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM visitor_suggestions ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  if (path.startsWith("/api/admin/suggestions/") && request.method==="PATCH") {
    const suggestionId=path.slice("/api/admin/suggestions/".length), x=await body(request), status=clean(x?.status,20);
    if (!suggestionId||!["pending","reviewed","rejected"].includes(status)) return fail("Invalid suggestion status",400,origin);
    const result=await env.DB.prepare("UPDATE visitor_suggestions SET status=? WHERE id=?").bind(status,suggestionId).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM promotional_ads ORDER BY created_at DESC LIMIT 200").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "POST") {
    const x=await body(request), title=clean(x?.title,140), description=clean(x?.description,1000);
    const media=clean(x?.media_url,2000), type=clean(x?.media_type,10), target=clean(x?.target_url,2000);
    if (!title||!["image","video"].includes(type)||!safeImageKitUrl(media)||!safeHttpsUrl(target)) return fail("Invalid advertisement fields",400,origin);
    const adId=id();
    await env.DB.prepare("INSERT INTO promotional_ads(id,title,description,media_url,media_type,target_url,starts_at,ends_at,active) VALUES(?,?,?,?,?,?,?,?,?)").bind(adId,title,description,media,type,target,clean(x.starts_at,40),clean(x.ends_at,40),x.active===false?0:1).run();
    return response({ok:true,id:adId},201,origin);
  }
  if (path.startsWith("/api/admin/ads/") && request.method==="PUT") {
    const adId=path.slice("/api/admin/ads/".length), x=await body(request), title=clean(x?.title,140), description=clean(x?.description,1000);
    const media=clean(x?.media_url,2000), type=clean(x?.media_type,10), target=clean(x?.target_url,2000);
    if (!adId||!title||!["image","video"].includes(type)||!safeImageKitUrl(media)||!safeHttpsUrl(target)) return fail("Invalid advertisement fields",400,origin);
    const result=await env.DB.prepare("UPDATE promotional_ads SET title=?,description=?,media_url=?,media_type=?,target_url=?,starts_at=?,ends_at=?,active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(title,description,media,type,target,clean(x.starts_at,40),clean(x.ends_at,40),x.active===false?0:1,adId).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }
  if (path.startsWith("/api/admin/ads/") && request.method==="DELETE") {
    const adId=path.slice("/api/admin/ads/".length);
    const result=await env.DB.prepare("UPDATE promotional_ads SET active=0,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(adId).run();
    return response({ok:true,changes:result.meta.changes,archived:true},200,origin);
  }

  if (path === "/api/analytics" && request.method === "GET") {
    const visitors = await env.DB.prepare("SELECT COUNT(DISTINCT visitor_id) AS total_visitors FROM novelty_analytics_visits").first();
    const downloads = await env.DB.prepare("SELECT COUNT(*) AS total_downloads FROM novelty_analytics_downloads").first();
    return response({total_visitors:visitors.total_visitors||0,total_downloads:downloads.total_downloads||0},200,origin);
  }
  if (path === "/api/analytics/visit" && request.method === "POST") {
    const x=await body(request), visitorId=clean(x?.visitor_id,80);
    if (!/^[0-9a-f-]{36}$/i.test(visitorId)) return fail("Valid visitor_id is required",400,origin);
    const dateParts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const visitDate=dateParts.find(x=>x.type==="year").value+"-"+dateParts.find(x=>x.type==="month").value+"-"+dateParts.find(x=>x.type==="day").value;
    await env.DB.prepare("INSERT OR IGNORE INTO novelty_analytics_visits(visitor_id,visit_date) VALUES(?,?)").bind(visitorId,visitDate).run();
    return response({ok:true},202,origin);
  }
  if (path === "/api/analytics/download" && request.method === "POST") {
    const x=await body(request), resource=clean(x?.resource,100);
    if (resource !== "pwa-install") return fail("Unsupported download event",400,origin);
    await env.DB.prepare("INSERT INTO novelty_analytics_downloads(id,resource) VALUES(?,?)").bind(id(),resource).run();
    return response({ok:true},202,origin);
  }

  const priceTypes = ["piece","kg","half_wholesale","wholesale"];
  const attachPrices = async rows => {
    if (!rows.length) return rows;
    const ids = rows.map(p=>p.id), marks=ids.map(()=>"?").join(",");
    const prices = await env.DB.prepare(`SELECT product_id,price_type,price FROM product_prices WHERE is_active=1 AND product_id IN (${marks})`).bind(...ids).all();
    const byId = new Map();
    for (const row of prices.results) {
      if (!byId.has(row.product_id)) byId.set(row.product_id,{});
      byId.get(row.product_id)[row.price_type] = row.price;
    }
    return rows.map(p=>({...p,...(byId.get(p.id)||{})}));
  };
  const priceStatements = (productId,x) => {
    const values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>[k,Number(x[k])]);
    if (values.some(([,v])=>!Number.isFinite(v)||v<0)) throw new Error("Invalid price tier");
    return values.map(([type,value])=>env.DB.prepare("INSERT INTO product_prices(id,product_id,unit,price,active,variant_id,price_type,currency,is_active,updated_at) VALUES(?,?,?,?,1,NULL,?,'DZD',1,CURRENT_TIMESTAMP) ON CONFLICT(product_id,price_type) WHERE variant_id IS NULL DO UPDATE SET unit=excluded.unit,price=excluded.price,active=1,is_active=1,updated_at=CURRENT_TIMESTAMP").bind(id(),productId,type,value,type));
  };

  if (path === "/api/products" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,name_ar,name_fr,name_en,description,category,price,image_url,active,created_at FROM products WHERE active=1 ORDER BY created_at DESC").all();
    return response({items:await attachPrices(rows.results)},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    return response({items:await attachPrices(rows.results)},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid product",400,origin);
    const name=clean(x.name_ar,180), values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>Number(x[k]));
    const imageUrl=clean(x.image_url,2000);
    let imageParsed; if(imageUrl){try{imageParsed=new URL(imageUrl);}catch{return fail("Invalid product image URL",400,origin);}if(!["http:","https:"].includes(imageParsed.protocol))return fail("Invalid product image URL",400,origin);}
    if (!name||!values.length||values.some(v=>!Number.isFinite(v)||v<0)) return fail("Arabic name and at least one valid price are required",400,origin);
    const productId=id(), basePrice=Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0]));
    await env.DB.batch([
      env.DB.prepare("INSERT INTO products(id,name_ar,name_fr,name_en,description,category,price,image_url,active) VALUES(?,?,?,?,?,?,?,?,?)").bind(productId,name,clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),["traditional","modern","pastry","savory","dough"].includes(x.category)?x.category:"traditional",basePrice,imageUrl||null,x.active===false?0:1),
      ...priceStatements(productId,x)
    ]);
    return response({ok:true,id:productId},201,origin);
  }
  const productMatch=path.match(/^\/api\/admin\/products\/([A-Za-z0-9_-]+)$/);
  if (productMatch && request.method === "PUT") {
    const x=await body(request); if (!x) return fail("Invalid product",400,origin);
    const values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>Number(x[k]));
    const imageUrl=clean(x.image_url,2000);
    let imageParsed; if(imageUrl){try{imageParsed=new URL(imageUrl);}catch{return fail("Invalid product image URL",400,origin);}if(!["http:","https:"].includes(imageParsed.protocol))return fail("Invalid product image URL",400,origin);}
    if (!clean(x.name_ar,180)||!values.length||values.some(v=>!Number.isFinite(v)||v<0)) return fail("Invalid product fields",400,origin);
    await env.DB.batch([
      env.DB.prepare("UPDATE products SET name_ar=?,name_fr=?,name_en=?,description=?,category=?,price=?,image_url=?,active=? WHERE id=?").bind(clean(x.name_ar,180),clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),["traditional","modern","pastry","savory","dough"].includes(x.category)?x.category:"traditional",Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0])),imageUrl||null,x.active===false?0:1,productMatch[1]),
      env.DB.prepare("DELETE FROM product_prices WHERE product_id=?").bind(productMatch[1]),
      ...priceStatements(productMatch[1],x)
    ]);
    return response({ok:true},200,origin);
  }
  if (productMatch && request.method === "DELETE") {
    const r=await env.DB.prepare("UPDATE products SET active=0 WHERE id=?").bind(productMatch[1]).run();
    return response({ok:true,changes:r.meta.changes,archived:true},200,origin);
  }

  if (path === "/api/orders" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid order",400,origin);
    const name=clean(x.customer_name,160), phone=clean(x.phone,40), parsedItems=Array.isArray(x.items)?x.items.slice(0,99):[];
    if (!name || !phone || !parsedItems.length) return fail("Name, phone and order items are required",400,origin);
    const orderId=id(), itemStatements=[], normalizedItems=[];
    let calculatedTotal=0;
    for (const item of parsedItems) {
      const qty=Number(item.quantity??1);
      if (!Number.isFinite(qty)||qty<=0||qty>10000) return fail("Invalid item quantity",400,origin);
      const productId=clean(item.product_id,80)||null;
      const type=clean(item.price_key||item.unit_type||"custom",30);
      const allowed=["piece","kg","half_wholesale","wholesale","box","dozen","custom"];
      if (!allowed.includes(type)) return fail("Invalid item price type",400,origin);
      let unitPrice=0;
      if (productId) {
        const product=await env.DB.prepare("SELECT id FROM products WHERE id=? AND active=1").bind(productId).first();
        if (!product) return fail("A selected product is no longer available",409,origin);
        const priceRow=await env.DB.prepare("SELECT price FROM product_prices WHERE product_id=? AND variant_id IS NULL AND price_type=? AND is_active=1").bind(productId,type).first();
        if (priceRow) unitPrice=Number(priceRow.price);
        else if (type==="piece") {
          const legacy=await env.DB.prepare("SELECT price FROM products WHERE id=? AND active=1").bind(productId).first();
          if (!legacy) return fail("The selected price is no longer available",409,origin);
          unitPrice=Number(legacy.price);
        } else return fail("The selected price is no longer available",409,origin);
      } else {
        if (Number(item.price||0)!==0) return fail("Custom request lines cannot set their own price",400,origin);
        unitPrice=0;
      }
      const lineTotal=qty*unitPrice, productName=clean(item.title||item.product_name,180)||"Custom request", notes=clean(item.notes,500);
      calculatedTotal+=lineTotal;
      normalizedItems.push({product_id:productId,title:productName,price_key:type,quantity:qty,unit_price:unitPrice,line_total:lineTotal,notes});
      if (productId) itemStatements.push(env.DB.prepare("INSERT INTO order_items(id,order_id,product_id,variant_id,product_name,unit,quantity,unit_price,subtotal,unit_type,line_total,notes) VALUES(?,?,?,NULL,?,?,?,?,?,?,?,?)")
        .bind(id(),orderId,productId,productName,type,qty,unitPrice,lineTotal,type,lineTotal,notes));
    }
    await env.DB.batch([
      env.DB.prepare("INSERT INTO orders(id,customer_name,phone,address,wilaya,commune,items_json,total,status,district,postal_code) VALUES(?,?,?,?,?,?,?,?, 'pending',?,?)")
        .bind(orderId,name,phone,clean(x.address,1000),clean(x.wilaya,100),clean(x.commune,120),JSON.stringify(normalizedItems),calculatedTotal,clean(x.district,120),clean(x.postal_code,12)),
      ...itemStatements
    ]);
    return response({ok:true,id:orderId,status:"pending",itemCount:itemStatements.length},201,origin);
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

  if (path === "/api/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,file_key,media_type,created_at FROM media ORDER BY created_at DESC LIMIT 100").all();
    return response({items:rows.results.map(x=>({...x,url:mediaUrl(url.origin,x.file_key),type:x.media_type}))},200,origin);
  }

  if (path === "/api/settings" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT key,value FROM settings WHERE key IN ('whatsapp','email','delivery_fee','business_address','weekly_product_id','weekly_description')").all();
    return response({settings:Object.fromEntries(rows.results.map(x=>[x.key,x.value]))},200,origin);
  }
  if (path === "/api/admin/settings" && request.method === "PUT") {
    const x=await body(request); if (!x || typeof x!=="object" || Array.isArray(x)) return fail("Invalid settings",400,origin);
    const allowed=["whatsapp","email","delivery_fee","business_address","weekly_product_id","weekly_description"];
    const statements=Object.entries(x).filter(([k,v])=>allowed.includes(k)&&["string","number"].includes(typeof v))
      .map(([k,v])=>env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k,String(v).slice(0,1000)));
    if (statements.length) await env.DB.batch(statements);
    return response({ok:true,saved:statements.length},200,origin);
  }

  if ((path === "/api/admin/uploads" || path === "/api/admin/media/upload") && request.method === "POST") {
    if (Number(request.headers.get("content-length")||0)>52*1024*1024) return fail("Upload exceeds the 50 MB limit",413,origin);
    let form; try { form=await request.formData(); } catch { return fail("Expected multipart file upload",400,origin); }
    const file=form.get("file"), mediaType=clean(form.get("media_type"),10);
    if (!file || typeof file==="string" || typeof file.stream!=="function" || !file.size) return fail("Choose a file first",400,origin);
    const imageTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}, videoTypes={"video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"};
    const isImage=!!imageTypes[file.type], isVideo=!!videoTypes[file.type];
    if (!isImage&&!isVideo) return fail("Supported formats: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV",415,origin);
    if (file.size>(isImage?10:50)*1024*1024) return fail(isImage?"Image limit is 10 MB":"Video limit is 50 MB",413,origin);
    if (path.endsWith("/media/upload") && mediaType!==(isImage?"image":"video")) return fail("Media type does not match the uploaded file",400,origin);
    const uploaded=await uploadToImageKit(file,env);
    if(path.endsWith("/media/upload")){
      const mediaId=id(), storageRef="ikfile:"+uploaded.fileId+"|"+uploaded.url;
      await env.DB.prepare("INSERT INTO media(id,file_key,media_type) VALUES(?,?,?)").bind(mediaId,storageRef,mediaType).run();
      return response({ok:true,id:mediaId,key:uploaded.url,url:uploaded.url,file_id:uploaded.fileId,media_type:mediaType,size:file.size},201,origin);
    }
    return response({ok:true,key:uploaded.url,url:uploaded.url,file_id:uploaded.fileId,size:file.size,content_type:file.type},201,origin);
  }
  if (path === "/api/admin/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM media ORDER BY created_at DESC").all();
    return response({items:rows.results.map(x=>({...x,file_key:mediaUrl(url.origin,x.file_key)}))},200,origin);
  }
  if (path === "/api/admin/media" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid media metadata",400,origin);
    const key=clean(x.file_key,2000), type=clean(x.media_type,30);
    let parsedUrl; try { parsedUrl=new URL(key); } catch { return fail("A valid public media URL is required",400,origin); }
    if (!["http:","https:"].includes(parsedUrl.protocol)||!["image","video"].includes(type)) return fail("A public HTTP(S) URL and media_type image/video are required",400,origin);
    const mediaId=id();
    await env.DB.prepare("INSERT INTO media(id,file_key,media_type) VALUES(?,?,?)").bind(mediaId,key,type).run();
    return response({ok:true,id:mediaId},201,origin);
  }
  const mediaMatch=path.match(/^\/api\/admin\/media\/([\w-]+)$/);
  if (mediaMatch && request.method === "DELETE") {
    const item=await env.DB.prepare("SELECT file_key FROM media WHERE id=?").bind(mediaMatch[1]).first();
    if(item?.file_key?.startsWith("ikfile:")){
      const split=item.file_key.indexOf("|"), fileId=split>7?item.file_key.slice(7,split):"";
      if(!fileId) return fail("Stored ImageKit reference is invalid; media record was kept",500,origin);
      await deleteFromImageKit(fileId,env);
    } else if(item && !item.file_key.startsWith("https://") && !item.file_key.startsWith("http://")){
      if(!env.MEDIA_BUCKET) return fail("This is a legacy R2 file. Its storage binding is not configured, so the record was kept.",503,origin);
      await env.MEDIA_BUCKET.delete(item.file_key);
    }
    const r=await env.DB.prepare("DELETE FROM media WHERE id=?").bind(mediaMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }
  return fail("Not found",404,origin);
}
export default {
  async fetch(request,env) {
    const requestOrigin=request.headers.get("origin") || "";
    if (requestOrigin && !isAllowedOrigin(requestOrigin)) return new Response("Origin not allowed",{status:403});
    const origin=requestOrigin || DEFAULT_ORIGIN;
    try { return await route(request,env,origin); }
    catch (e) { console.error("NOVELTY DÉLICES Worker error", {path:new URL(request.url).pathname, message:String(e?.message||e)}); return response({error:"Server error",detail:undefined},500,origin); }
  }
};