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
  if (value.startsWith("ikfile:") || value.startsWith("cldfile:")) {
    const split=value.indexOf("|");
    if (split>value.indexOf(":")+1) return value.slice(split+1);
  }
  if (value.startsWith("https://") || value.startsWith("http://")) return value;
  return origin + "/media/" + value.split("/").map(encodeURIComponent).join("/");
}
function imageKitAuth(env) {
  const privateKey=String(env.IMAGEKIT_PRIVATE_KEY||"").trim();
  if (!privateKey) throw new Error("ImageKit is not configured: add IMAGEKIT_PRIVATE_KEY to Worker secrets");
  return "Basic "+btoa(privateKey+":");
}
function imageKitError(data, status) {
  const message=clean(data?.message||data?.help||"ImageKit upload failed",300);
  return "ImageKit HTTP "+status+": "+message;
}
function cloudinaryHex(bytes) {
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
}
async function cloudinarySignature(params, secret) {
  const canonical=Object.keys(params).filter(k=>params[k]!==undefined&&params[k]!==null&&params[k]!=="")
    .sort().map(k=>k+"="+params[k]).join("&");
  const digest=await crypto.subtle.digest("SHA-1",new TextEncoder().encode(canonical+secret));
  return cloudinaryHex(digest);
}
async function cloudinaryUploadAuth(env, resourceType, folder) {
  const cloudName=String(env.CLOUDINARY_CLOUD_NAME||"").trim();
  const apiKey=String(env.CLOUDINARY_API_KEY||"").trim();
  const apiSecret=String(env.CLOUDINARY_API_SECRET||"").trim();
  if(!cloudName||!apiKey||!apiSecret) throw new Error("Cloudinary is not configured: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
  if(!/^[a-z0-9-]{2,80}$/i.test(cloudName)) throw new Error("CLOUDINARY_CLOUD_NAME is invalid");
  if(!["image","video"].includes(resourceType)) throw new Error("Unsupported Cloudinary resource type");
  if(!["novelty-delices/products","novelty-delices/media","novelty-delices/suggestions"].includes(folder)) throw new Error("Invalid Cloudinary upload folder");
  const timestamp=Math.floor(Date.now()/1000);
  const signature=await cloudinarySignature({folder,timestamp},apiSecret);
  return {cloudName,apiKey,timestamp,folder,signature,resourceType};
}
async function deleteFromCloudinary(resourceType, publicId, env) {
  const cloudName=String(env.CLOUDINARY_CLOUD_NAME||"").trim();
  const apiKey=String(env.CLOUDINARY_API_KEY||"").trim();
  const apiSecret=String(env.CLOUDINARY_API_SECRET||"").trim();
  if(!cloudName||!apiKey||!apiSecret) throw new Error("Cloudinary credentials are not configured; media record was kept.");
  if(!["image","video"].includes(resourceType)||!publicId.startsWith("novelty-delices/"))
    throw new Error("Stored Cloudinary reference is invalid; media record was kept.");
  const timestamp=Math.floor(Date.now()/1000);
  const signature=await cloudinarySignature({public_id:publicId,timestamp},apiSecret);
  const form=new FormData();
  form.set("api_key",apiKey); form.set("public_id",publicId);
  form.set("timestamp",String(timestamp)); form.set("signature",signature);
  const result=await fetch("https://api.cloudinary.com/v1_1/"+encodeURIComponent(cloudName)+"/"+resourceType+"/destroy",{method:"POST",body:form});
  const data=await result.json().catch(()=>null);
  if(!result.ok || !["ok","not found"].includes(String(data?.result||"").toLowerCase()))
    throw new Error(clean(data?.error?.message||("Cloudinary delete failed (HTTP "+result.status+")"),300));
  return true;
}
async function imageKitUploadAuth(env) {
  const privateKey=String(env.IMAGEKIT_PRIVATE_KEY||"").trim();
  const publicKey=String(env.IMAGEKIT_PUBLIC_KEY||"").trim();
  if (!privateKey || !publicKey) throw new Error("ImageKit upload authentication is not configured: check the NOVELTY private and public keys.");
  const token=crypto.randomUUID();
  const expire=Math.floor(Date.now()/1000)+30*60;
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(privateKey),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
  const signatureBytes=new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(token+expire)));
  const signature=Array.from(signatureBytes,b=>b.toString(16).padStart(2,"0")).join("");
  return {token,expire,signature,publicKey};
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
  if (isPreviewOrigin(origin)) {
    const publicRead = request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews","/api/categories","/api/suggestions","/api/ads"].includes(path);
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


  if (path === "/api/admin/imagekit/upload-auth" && request.method === "GET") {
    try {
      const credentials=await imageKitUploadAuth(env);
      return response({ok:true,...credentials},200,origin);
    } catch(error) {
      return fail(clean(error?.message||"ImageKit upload authentication is unavailable",240),503,origin);
    }
  }

  // Safe, read-only ImageKit credential diagnostic. Requires an authenticated admin session.
  if (path === "/api/admin/imagekit/auth-check" && request.method === "GET") {
    if (!env.IMAGEKIT_PRIVATE_KEY) return response({ok:false,configured:false,message:"IMAGEKIT_PRIVATE_KEY is missing"},503,origin);
    let result;
    try {
      result = await fetch("https://api.imagekit.io/v1/files?limit=1", {
        method:"GET",
        headers:{authorization:imageKitAuth(env),accept:"application/json"}
      });
    } catch (_) {
      return response({ok:false,configured:true,reachable:false,message:"Could not reach ImageKit API"},502,origin);
    }
    const requestId = clean(result.headers.get("x-ik-requestId") || "",120) || null;
    const data = await result.json().catch(()=>null);
    if (result.ok) {
      return response({ok:true,configured:true,authenticated:true,httpStatus:result.status,requestId,message:"ImageKit accepted the private API key."},200,origin);
    }
    const upstreamMessage = clean(data?.message || data?.help || "ImageKit API rejected the request",240);
    return response({
      ok:false,configured:true,authenticated:false,httpStatus:result.status,requestId,
      message:upstreamMessage,
      diagnosis:result.status===401?"invalid_or_missing_private_key":result.status===403?"imagekit_forbidden_check_key_expiry_account_status_and_upload_limits":"imagekit_api_error"
    },200,origin);
  }

  if (path === "/api/admin/cloudinary/config-check" && request.method === "GET") {
    const configured=!!(env.CLOUDINARY_CLOUD_NAME&&env.CLOUDINARY_API_KEY&&env.CLOUDINARY_API_SECRET);
    return response({ok:configured,configured,cloudName:clean(env.CLOUDINARY_CLOUD_NAME,80),message:configured?"Cloudinary configuration is present.":"Add the three Cloudinary settings to the Production Worker."},configured?200:503,origin);
  }
  if (path === "/api/admin/cloudinary/upload-auth" && request.method === "GET") {
    try {
      const resourceType=url.searchParams.get("resource_type")==="video"?"video":"image";
      const requestedFolder=url.searchParams.get("folder")==="products"?"novelty-delices/products":"novelty-delices/media";
      const credentials=await cloudinaryUploadAuth(env,resourceType,requestedFolder);
      return response({ok:true,...credentials},200,origin);
    } catch(error) {
      return fail(clean(error?.message||"Cloudinary upload authentication is unavailable",240),503,origin);
    }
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
  const categoryKey = value => /^[a-z0-9][a-z0-9_-]{1,39}$/.test(String(value||""));
  if (path === "/api/categories" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT category_key,name_ar,name_fr,name_en FROM product_categories WHERE active=1 ORDER BY sort_order,created_at").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/categories" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM product_categories ORDER BY sort_order,created_at").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/categories" && request.method === "POST") {
    const x=await body(request), key=clean(x?.category_key,40).toLowerCase();
    const name=clean(x?.name_ar,100);
    if(!x||!categoryKey(key)||!name) return fail("A valid category key and Arabic name are required",400,origin);
    const categoryId=id();
    try {
      await env.DB.prepare("INSERT INTO product_categories(id,category_key,name_ar,name_fr,name_en,active,sort_order) VALUES(?,?,?,?,?,1,100)")
        .bind(categoryId,key,name,clean(x.name_fr,100),clean(x.name_en,100)).run();
    } catch(error) { if(String(error?.message||"").includes("UNIQUE")) return fail("This category key already exists",409,origin); throw error; }
    return response({ok:true,id:categoryId,category_key:key},201,origin);
  }
  const categoryMatch=path.match(/^\/api\/admin\/categories\/([\w-]+)$/);
  if(categoryMatch && request.method==="PATCH") {
    const x=await body(request);
    if(typeof x?.active!=="boolean") return fail("Category active state is required",400,origin);
    const r=await env.DB.prepare("UPDATE product_categories SET active=? WHERE id=?").bind(x.active?1:0,categoryMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }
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
    const category=clean(x.category,40).toLowerCase();
    const categoryExists=categoryKey(category)?await env.DB.prepare("SELECT id FROM product_categories WHERE category_key=? AND active=1").bind(category).first():null;
    if (!name||!values.length||values.some(v=>!Number.isFinite(v)||v<0)||!categoryExists) return fail("Arabic name, valid price and active category are required",400,origin);
    const productId=id(), basePrice=Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0]));
    await env.DB.batch([
      env.DB.prepare("INSERT INTO products(id,name_ar,name_fr,name_en,description,category,price,image_url,active) VALUES(?,?,?,?,?,?,?,?,?)").bind(productId,name,clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),category,basePrice,imageUrl||null,x.active===false?0:1),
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
    const category=clean(x.category,40).toLowerCase();
    const categoryExists=categoryKey(category)?await env.DB.prepare("SELECT id FROM product_categories WHERE category_key=? AND active=1").bind(category).first():null;
    if (!clean(x.name_ar,180)||!values.length||values.some(v=>!Number.isFinite(v)||v<0)||!categoryExists) return fail("Invalid product fields or inactive category",400,origin);
    await env.DB.batch([
      env.DB.prepare("UPDATE products SET name_ar=?,name_fr=?,name_en=?,description=?,category=?,price=?,image_url=?,active=? WHERE id=?").bind(clean(x.name_ar,180),clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),category,Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0])),imageUrl||null,x.active===false?0:1,productMatch[1]),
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

  if (path === "/api/suggestions/upload-auth" && request.method === "GET") {
    try {
      const ip=request.headers.get("cf-connecting-ip")||"unknown";
      const ipHash=b64url(await sha256("suggestion-upload:"+ip));
      const now=Math.floor(Date.now()/1000);
      const rate=await env.DB.prepare("SELECT window_started_at,attempts FROM suggestion_upload_limits WHERE ip_hash=?").bind(ipHash).first();
      if(rate&&now-Number(rate.window_started_at)<3600&&Number(rate.attempts)>=12) return fail("Too many attachment uploads. Try again in an hour.",429,origin);
      if(!rate||now-Number(rate.window_started_at)>=3600) {
        await env.DB.prepare("INSERT INTO suggestion_upload_limits(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
      } else {
        await env.DB.prepare("UPDATE suggestion_upload_limits SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
      }
      const resourceType=url.searchParams.get("resource_type")==="video"?"video":"image";
      const credentials=await cloudinaryUploadAuth(env,resourceType,"novelty-delices/suggestions");
      return response({ok:true,...credentials},200,origin);
    } catch(error) {
      return fail(clean(error?.message||"Suggestion upload authentication is unavailable",240),503,origin);
    }
  }
  if (path === "/api/suggestions" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,name,suggestion_type,message,attachments_json,created_at FROM suggestions WHERE status='approved' ORDER BY created_at DESC LIMIT 50").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/suggestions" && request.method === "POST") {
    const x=await body(request);
    if(!x) return fail("Invalid suggestion",400,origin);
    const name=clean(x.name,160), message=clean(x.message,2500), type=clean(x.type,40);
    if(!name||!message||!["suggestion","new_product","category","other"].includes(type)) return fail("Name, message and valid suggestion type are required",400,origin);
    const rawAttachments=Array.isArray(x.attachments)?x.attachments:[];
    if(rawAttachments.length>4) return fail("A maximum of four attachments is allowed",400,origin);
    const attachments=[];
    for(const item of rawAttachments){
      const mediaType=item?.type==="video"?"video":item?.type==="image"?"image":null;
      let media;
      try{media=new URL(String(item?.url||""));}catch{return fail("Invalid attachment URL",400,origin);}
      if(!mediaType||media.protocol!=="https:"||media.hostname!=="res.cloudinary.com"||
        !media.pathname.includes("/"+mediaType+"/upload/")||
        !media.pathname.includes("/novelty-delices/suggestions/"))
        return fail("Attachments must be uploaded to the NOVELTY suggestions folder",400,origin);
      attachments.push({url:media.href,type:mediaType});
    }
    const suggestionId=id();
    await env.DB.prepare("INSERT INTO suggestions(id,name,email,suggestion_type,message,attachments_json,status) VALUES(?,?,?,?,?,?,'pending')")
      .bind(suggestionId,name,clean(x.email,254)||null,type,message,JSON.stringify(attachments)).run();
    return response({ok:true,id:suggestionId,status:"pending"},201,origin);
  }
  if (path === "/api/admin/suggestions" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM suggestions ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  const suggestionMatch=path.match(/^\/api\/admin\/suggestions\/([\w-]+)$/);
  if(suggestionMatch && request.method==="PATCH") {
    const x=await body(request), status=clean(x?.status,30);
    if(!["pending","approved","rejected","archived"].includes(status)) return fail("Invalid suggestion status",400,origin);
    const r=await env.DB.prepare("UPDATE suggestions SET status=? WHERE id=?").bind(status,suggestionMatch[1]).run();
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


  // Public advertisements: only enabled campaigns within their scheduled dates are visible.
  if (path === "/api/ads" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,body_ar,body_fr,body_en,media_url,media_type,target_url,placement,sort_order FROM advertisements WHERE active=1 AND (starts_at IS NULL OR datetime(starts_at)<=datetime('now')) AND (ends_at IS NULL OR datetime(ends_at)>=datetime('now')) ORDER BY sort_order ASC,created_at DESC LIMIT 30").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM advertisements ORDER BY sort_order ASC,created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "POST") {
    const x=await body(request);
    if(!x) return fail("Invalid advertisement",400,origin);
    const title=clean(x.title_ar,180), mediaUrlValue=clean(x.media_url,2000), mediaType=clean(x.media_type,10);
    let mediaParsed,targetParsed;
    try{mediaParsed=new URL(mediaUrlValue);}catch{return fail("A valid media URL is required",400,origin);}
    if(!title||mediaParsed.protocol!=="https:" || !["image","video"].includes(mediaType)) return fail("Arabic title and HTTPS image/video are required",400,origin);
    const targetUrl=clean(x.target_url,2000);
    if(targetUrl){try{targetParsed=new URL(targetUrl);}catch{return fail("Invalid advertisement target URL",400,origin);}if(targetParsed.protocol!=="https:")return fail("Advertisement target URL must use HTTPS",400,origin);}
    const placement=["top","between"].includes(clean(x.placement,20))?clean(x.placement,20):"top";
    const starts=clean(x.starts_at,40)||null, ends=clean(x.ends_at,40)||null;
    if(starts && !Number.isFinite(Date.parse(starts)))return fail("Invalid advertisement start date",400,origin);
    if(ends && !Number.isFinite(Date.parse(ends)))return fail("Invalid advertisement end date",400,origin);
    if(starts&&ends&&Date.parse(ends)<=Date.parse(starts))return fail("End date must be after start date",400,origin);
    const adId=id();
    await env.DB.prepare("INSERT INTO advertisements(id,title_ar,title_fr,title_en,body_ar,body_fr,body_en,media_url,media_type,target_url,placement,starts_at,ends_at,active,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(adId,title,clean(x.title_fr,180),clean(x.title_en,180),clean(x.body_ar,1000),clean(x.body_fr,1000),clean(x.body_en,1000),mediaParsed.href,mediaType,targetParsed?.href||null,placement,starts,ends,x.active===false?0:1,Math.max(0,Math.min(9999,Number(x.sort_order)||0))).run();
    return response({ok:true,id:adId},201,origin);
  }
  const adMatch=path.match(/^\/api\/admin\/ads\/([\w-]+)$/);
  if(adMatch && request.method==="PUT") {
    const x=await body(request);
    if(!x) return fail("Invalid advertisement",400,origin);
    const title=clean(x.title_ar,180), mediaUrlValue=clean(x.media_url,2000), mediaType=clean(x.media_type,10);
    let mediaParsed,targetParsed;
    try{mediaParsed=new URL(mediaUrlValue);}catch{return fail("A valid media URL is required",400,origin);}
    if(!title||mediaParsed.protocol!=="https:"||!["image","video"].includes(mediaType))return fail("Arabic title and valid HTTPS image/video are required",400,origin);
    const targetUrl=clean(x.target_url,2000);
    if(targetUrl){try{targetParsed=new URL(targetUrl);}catch{return fail("Invalid advertisement target URL",400,origin);}if(targetParsed.protocol!=="https:")return fail("Advertisement target URL must use HTTPS",400,origin);}
    const placement=["top","between"].includes(clean(x.placement,20))?clean(x.placement,20):"top";
    const starts=clean(x.starts_at,40)||null, ends=clean(x.ends_at,40)||null;
    if(starts&&!Number.isFinite(Date.parse(starts))||ends&&!Number.isFinite(Date.parse(ends)))return fail("Invalid advertisement schedule",400,origin);
    if(starts&&ends&&Date.parse(ends)<=Date.parse(starts))return fail("End date must be after start date",400,origin);
    const result=await env.DB.prepare("UPDATE advertisements SET title_ar=?,title_fr=?,title_en=?,body_ar=?,body_fr=?,body_en=?,media_url=?,media_type=?,target_url=?,placement=?,starts_at=?,ends_at=?,active=?,sort_order=? WHERE id=?")
      .bind(title,clean(x.title_fr,180),clean(x.title_en,180),clean(x.body_ar,1000),clean(x.body_fr,1000),clean(x.body_en,1000),mediaParsed.href,mediaType,targetParsed?.href||null,placement,starts,ends,x.active===false?0:1,Math.max(0,Math.min(9999,Number(x.sort_order)||0)),adMatch[1]).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }
  if(adMatch && request.method==="DELETE") {
    const result=await env.DB.prepare("DELETE FROM advertisements WHERE id=?").bind(adMatch[1]).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }

  if (path === "/api/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT id,file_key,media_type,created_at FROM media WHERE status='approved' ORDER BY created_at DESC LIMIT 100").all();
    return response({items:rows.results.map(x=>({...x,url:mediaUrl(url.origin,x.file_key),type:x.media_type}))},200,origin);
  }

  if (path === "/api/settings" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT key,value FROM settings WHERE key IN ('whatsapp','email','delivery_fee','business_address')").all();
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

  if ((path === "/api/admin/uploads" || path === "/api/admin/media/upload") && request.method === "POST") {
    if (Number(request.headers.get("content-length")||0)>52*1024*1024) return fail("Upload exceeds the 50 MB limit",413,origin);
    let form; try { form=await request.formData(); } catch { return fail("Expected multipart file upload",400,origin); }
    const file=form.get("file"), mediaType=clean(form.get("media_type"),10);
    if (!file || typeof file==="string" || typeof file.stream!=="function" || !file.size) return fail("Choose a file first",400,origin);
    const imageTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}, videoTypes={"video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"};
    const isImage=!!imageTypes[file.type], isVideo=!!videoTypes[file.type];
    if (!isImage&&!isVideo) return fail("Supported formats: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV",415,origin);
    if (path.endsWith("/uploads") && !isImage) return fail("Product cover images must be JPG, PNG, WEBP or GIF",415,origin);
    if (file.size>(isImage?10:50)*1024*1024) return fail(isImage?"Image limit is 10 MB":"Video limit is 50 MB",413,origin);
    if (path.endsWith("/media/upload") && mediaType!==(isImage?"image":"video")) return fail("Media type does not match the uploaded file",400,origin);
    const uploaded=await uploadToImageKit(file,env);
    if(path.endsWith("/media/upload")){
      const mediaId=id(), storageRef="ikfile:"+uploaded.fileId+"|"+uploaded.url;
      await env.DB.prepare("INSERT INTO media(id,file_key,media_type,status) VALUES(?,?,?,'pending')").bind(mediaId,storageRef,mediaType).run();
      return response({ok:true,id:mediaId,key:uploaded.url,url:uploaded.url,file_id:uploaded.fileId,media_type:mediaType,status:"pending",size:file.size},201,origin);
    }
    return response({ok:true,key:uploaded.url,url:uploaded.url,file_id:uploaded.fileId,size:file.size,content_type:file.type},201,origin);
  }
  if (path === "/api/admin/media" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM media ORDER BY created_at DESC").all();
    return response({items:rows.results.map(x=>({...x,file_key:mediaUrl(url.origin,x.file_key)}))},200,origin);
  }
  const mediaStatusMatch=path.match(/^\/api\/admin\/media\/([\w-]+)\/status$/);
  if(mediaStatusMatch && request.method==="PATCH") {
    const x=await body(request), status=clean(x?.status,30);
    if(!["pending","approved","rejected"].includes(status)) return fail("Invalid media status",400,origin);
    const r=await env.DB.prepare("UPDATE media SET status=? WHERE id=?").bind(status,mediaStatusMatch[1]).run();
    return response({ok:true,changes:r.meta.changes},200,origin);
  }
  if (path === "/api/admin/media/register-upload" && request.method === "POST") {
    const x=await body(request);
    const fileId=clean(x?.file_id,200), mediaType=clean(x?.media_type,10);
    let parsed;
    try { parsed=new URL(String(x?.url||"")); } catch { return fail("Cloudinary returned an invalid media URL",400,origin); }
    const cloudName=String(env.CLOUDINARY_CLOUD_NAME||"").trim().toLowerCase();
    const cloudinaryHost=parsed.hostname.toLowerCase()==="res.cloudinary.com";
    const cloudinaryPath=parsed.pathname.includes("/"+cloudName+"/") && parsed.pathname.includes("/novelty-delices/");
    const fileParts=fileId.split(":");
    const resourceType=fileParts.shift(), publicId=fileParts.join(":");
    if (!publicId || !["image","video"].includes(resourceType) || resourceType!==mediaType ||
        parsed.protocol!=="https:" || !cloudinaryHost || !cloudinaryPath) {
      return fail("A valid NOVELTY Cloudinary file ID, URL and media type are required",400,origin);
    }
    const mediaId=id(), storageRef="cldfile:"+resourceType+":"+publicId+"|"+parsed.href;
    await env.DB.prepare("INSERT INTO media(id,file_key,media_type,status) VALUES(?,?,?,'pending')").bind(mediaId,storageRef,mediaType).run();
    return response({ok:true,id:mediaId,status:"pending",url:parsed.href},201,origin);
  }

  if (path === "/api/admin/media" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid media metadata",400,origin);
    const key=clean(x.file_key,2000), type=clean(x.media_type,30);
    let parsedUrl; try { parsedUrl=new URL(key); } catch { return fail("A valid public media URL is required",400,origin); }
    if (!["http:","https:"].includes(parsedUrl.protocol)||!["image","video"].includes(type)) return fail("A public HTTP(S) URL and media_type image/video are required",400,origin);
    const mediaId=id();
    await env.DB.prepare("INSERT INTO media(id,file_key,media_type,status) VALUES(?,?,?,'pending')").bind(mediaId,key,type).run();
    return response({ok:true,id:mediaId,status:"pending"},201,origin);
  }
  const mediaMatch=path.match(/^\/api\/admin\/media\/([\w-]+)$/);
  if (mediaMatch && request.method === "DELETE") {
    const item=await env.DB.prepare("SELECT file_key FROM media WHERE id=?").bind(mediaMatch[1]).first();
    if(item?.file_key?.startsWith("ikfile:")){
      const split=item.file_key.indexOf("|"), fileId=split>7?item.file_key.slice(7,split):"";
      if(!fileId) return fail("Stored ImageKit reference is invalid; media record was kept",500,origin);
      await deleteFromImageKit(fileId,env);
    } else if(item?.file_key?.startsWith("cldfile:")){
      const split=item.file_key.indexOf("|"), stored=split>0?item.file_key.slice(8,split):"";
      const separator=stored.indexOf(":"), resourceType=separator>0?stored.slice(0,separator):"", publicId=separator>0?stored.slice(separator+1):"";
      if(!publicId) return fail("Stored Cloudinary reference is invalid; media record was kept",500,origin);
      await deleteFromCloudinary(resourceType,publicId,env);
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
    catch (e) {
      const errorId=crypto.randomUUID(), path=new URL(request.url).pathname, message=String(e?.message||e||"Unknown error");
      let authenticatedAdmin=false;
      try {
        const auth=request.headers.get("authorization")||"", token=auth.startsWith("Bearer ")?auth.slice(7):"";
        const session=token&&env.SESSION_SECRET?await verify(token,env.SESSION_SECRET):null;
        if(session?.sub && String(session.email||"").toLowerCase()===ADMIN_EMAIL){
          const current=await env.DB.prepare("SELECT email,session_version FROM admins WHERE id=?").bind(session.sub).first();
          authenticatedAdmin=!!current && String(current.email||"").toLowerCase()===ADMIN_EMAIL && Number(session.sv??0)===Number(current.session_version??0);
        }
      } catch (_) {}
      console.error("NOVELTY DÉLICES Worker error", {errorId,path,message});
      const payload={error:"Server error",error_id:errorId};
      if(authenticatedAdmin) payload.detail=clean(message,300);
      return response(payload,500,origin);
    }
  }
};