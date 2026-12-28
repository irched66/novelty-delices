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
// Parse ISO-BMFF movie headers (MP4/MOV) on the server. Browser metadata checks are UX only.
async function readIsoBmffFileBox(file, offset) {
  const headerBytes=await file.slice(offset,Math.min(file.size,offset+16)).arrayBuffer();
  if(headerBytes.byteLength<8) return null;
  const view=new DataView(headerBytes);
  const size32=view.getUint32(0);
  let size=size32, header=8;
  if(size32===1) {
    if(headerBytes.byteLength<16) return null;
    const extended=view.getBigUint64(8);
    if(extended>BigInt(Number.MAX_SAFE_INTEGER)) return null;
    size=Number(extended); header=16;
  } else if(size32===0) {
    size=file.size-offset;
  }
  if(size<header || size>file.size-offset) return null;
  return {type:String.fromCharCode(view.getUint8(4),view.getUint8(5),view.getUint8(6),view.getUint8(7)),start:offset,size,header,end:offset+size};
}
function readIsoBmffMemoryBox(view, offset, limit) {
  if(offset+8>limit) return null;
  const size32=view.getUint32(offset);
  let size=size32, header=8;
  if(size32===1) {
    if(offset+16>limit) return null;
    const extended=view.getBigUint64(offset+8);
    if(extended>BigInt(Number.MAX_SAFE_INTEGER)) return null;
    size=Number(extended); header=16;
  } else if(size32===0) {
    size=limit-offset;
  }
  if(size<header || size>limit-offset) return null;
  return {type:String.fromCharCode(view.getUint8(offset+4),view.getUint8(offset+5),view.getUint8(offset+6),view.getUint8(offset+7)),start:offset,size,header,end:offset+size};
}
async function validateIsoBmffVideoDuration(file) {
  let offset=0, hasFtyp=false, movieBytes=null;
  while(offset<file.size) {
    const box=await readIsoBmffFileBox(file,offset);
    if(!box) throw new Error("Invalid MP4/MOV container; video upload was rejected.");
    if(box.type==="ftyp") hasFtyp=true;
    if(box.type==="moov") {
      if(box.size>8*1024*1024) throw new Error("Video metadata is too large to verify safely.");
      movieBytes=await file.slice(box.start,box.end).arrayBuffer();
    }
    offset=box.end;
  }
  if(!hasFtyp || !movieBytes) throw new Error("MP4/MOV metadata is missing or unsupported; export a standard MP4/MOV file.");
  const view=new DataView(movieBytes), limit=view.byteLength;
  const root=readIsoBmffMemoryBox(view,0,limit);
  if(!root || root.type!=="moov" || root.end!==limit) throw new Error("Invalid MP4/MOV movie metadata.");
  let child=root.start+root.header;
  while(child<root.end) {
    const box=readIsoBmffMemoryBox(view,child,root.end);
    if(!box) throw new Error("Invalid MP4/MOV metadata; video upload was rejected.");
    if(box.type==="mvhd") {
      const p=box.start+box.header;
      if(p+4>box.end) throw new Error("Invalid video duration metadata.");
      const version=view.getUint8(p);
      let timescale, duration;
      if(version===0) {
        if(p+20>box.end) throw new Error("Invalid video duration metadata.");
        timescale=view.getUint32(p+12);
        duration=view.getUint32(p+16);
      } else if(version===1) {
        if(p+32>box.end) throw new Error("Invalid video duration metadata.");
        timescale=view.getUint32(p+20);
        const raw=view.getBigUint64(p+24);
        if(raw>BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Video duration metadata is out of range.");
        duration=Number(raw);
      } else {
        throw new Error("Unsupported MP4/MOV metadata version.");
      }
      if(!timescale || !duration) throw new Error("Video duration could not be verified; upload rejected.");
      const seconds=duration/timescale;
      if(!Number.isFinite(seconds) || seconds<=0 || seconds>60)
        throw new Error("Video duration must not exceed 60 seconds.");
      return seconds;
    }
    child=box.end;
  }
  throw new Error("MP4/MOV duration metadata is missing; upload rejected.");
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
    const publicRead = request.method === "GET" && ["/api/products","/api/media","/api/settings","/api/reviews","/api/ads","/api/submissions"].includes(path);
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


  if (path === "/api/analytics" && request.method === "GET") {
    let totalVisitors=0,totalDownloads=0;
    if(await tableExists("novelty_analytics_visits")) {
      const row=await env.DB.prepare("SELECT COUNT(DISTINCT visitor_id) AS total FROM novelty_analytics_visits").first();
      totalVisitors=Number(row?.total||0);
    } else if(await tableExists("site_visits_daily")) {
      const row=await env.DB.prepare("SELECT COUNT(*) AS total FROM site_visits_daily").first();
      totalVisitors=Number(row?.total||0);
    }
    if(await tableExists("novelty_analytics_downloads")) {
      const row=await env.DB.prepare("SELECT COUNT(*) AS total FROM novelty_analytics_downloads").first();
      totalDownloads=Number(row?.total||0);
    } else if(await tableExists("site_downloads")) {
      const row=await env.DB.prepare("SELECT COUNT(*) AS total FROM site_downloads").first();
      totalDownloads=Number(row?.total||0);
    }
    return response({total_visitors:totalVisitors,total_downloads:totalDownloads},200,origin);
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
  const tableColumns = async table => {
    if (!["products","product_prices","media"].includes(table)) throw new Error("Unsupported schema inspection");
    const result = await env.DB.prepare("PRAGMA table_info("+table+")").all();
    return new Set((result.results||[]).map(column=>column.name));
  };
  const tableExists = async table => {
    if (!["ads","visitor_submissions","visitor_submission_limits","novelty_analytics_visits","novelty_analytics_downloads","site_visits_daily","site_downloads"].includes(table)) throw new Error("Unsupported table inspection");
    return !!(await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind(table).first());
  };
  const attachPrices = async rows => {
    if (!rows.length) return rows;
    const ids=rows.map(p=>p.id), marks=ids.map(()=>"?").join(",");
    const columns=await tableColumns("product_prices");
    const normalized=columns.has("price_type")&&columns.has("is_active")&&columns.has("variant_id");
    const prices=normalized
      ? await env.DB.prepare(`SELECT product_id,price_type AS price_key,price FROM product_prices WHERE is_active=1 AND variant_id IS NULL AND product_id IN (${marks})`).bind(...ids).all()
      : await env.DB.prepare(`SELECT product_id,unit AS price_key,price FROM product_prices WHERE active=1 AND product_id IN (${marks})`).bind(...ids).all();
    const byId=new Map();
    for(const row of prices.results||[]){
      if(!byId.has(row.product_id))byId.set(row.product_id,{});
      if(priceTypes.includes(row.price_key))byId.get(row.product_id)[row.price_key]=row.price;
    }
    return rows.map(p=>{const tiers=byId.get(p.id)||{};return {...p,...tiers,piece:tiers.piece??p.price??null};});
  };
  const priceStatements = async (productId,x) => {
    const values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>[k,Number(x[k])]);
    if(values.some(([,v])=>!Number.isFinite(v)||v<0))throw new Error("Invalid price tier");
    const columns=await tableColumns("product_prices");
    if(columns.has("price_type")&&columns.has("is_active")&&columns.has("variant_id"))
      return values.map(([type,value])=>env.DB.prepare("INSERT INTO product_prices(id,product_id,unit,price,active,variant_id,price_type,currency,is_active,updated_at) VALUES(?,?,?,?,1,NULL,?,'DZD',1,CURRENT_TIMESTAMP) ON CONFLICT(product_id,price_type) WHERE variant_id IS NULL DO UPDATE SET unit=excluded.unit,price=excluded.price,active=1,is_active=1,updated_at=CURRENT_TIMESTAMP").bind(id(),productId,type,value,type));
    return values.flatMap(([type,value])=>[
      env.DB.prepare("UPDATE product_prices SET price=?,active=1 WHERE product_id=? AND unit=?").bind(value,productId,type),
      env.DB.prepare("INSERT INTO product_prices(id,product_id,unit,price,min_quantity,active) SELECT ?,?,?,?,1,1 WHERE NOT EXISTS (SELECT 1 FROM product_prices WHERE product_id=? AND unit=?)").bind(id(),productId,type,value,productId,type)
    ]);
  };

  if (path === "/api/products" && request.method === "GET") {
    const columns=await tableColumns("products");
    const categoryColumn=columns.has("category")?",category":"";
    const rows=await env.DB.prepare("SELECT id,name_ar,name_fr,name_en,description"+categoryColumn+",price,image_url,active,created_at FROM products WHERE active=1 ORDER BY created_at DESC").all();
    return response({items:await attachPrices(rows.results.map(p=>({...p,category:p.category||"traditional"})))},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "GET") {
    const rows=await env.DB.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    return response({items:(await attachPrices(rows.results)).map(p=>({...p,category:p.category||"traditional"}))},200,origin);
  }
  if (path === "/api/admin/products" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid product",400,origin);
    const name=clean(x.name_ar,180), values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>Number(x[k]));
    const imageUrl=clean(x.image_url,2000);
    let imageParsed; if(imageUrl){try{imageParsed=new URL(imageUrl);}catch{return fail("Invalid product image URL",400,origin);}if(!["http:","https:"].includes(imageParsed.protocol))return fail("Invalid product image URL",400,origin);}
    if (!name||!values.length||values.some(v=>!Number.isFinite(v)||v<0)) return fail("Arabic name and at least one valid price are required",400,origin);
    const productId=id(), basePrice=Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0]));
    const productColumns=await tableColumns("products");
    const insertProduct=productColumns.has("category")
      ? env.DB.prepare("INSERT INTO products(id,name_ar,name_fr,name_en,description,category,price,image_url,active) VALUES(?,?,?,?,?,?,?,?,?)").bind(productId,name,clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),["traditional","modern","pastry","savory","dough"].includes(x.category)?x.category:"traditional",basePrice,imageUrl||null,x.active===false?0:1)
      : env.DB.prepare("INSERT INTO products(id,name_ar,name_fr,name_en,description,price,image_url,active) VALUES(?,?,?,?,?,?,?,?)").bind(productId,name,clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),basePrice,imageUrl||null,x.active===false?0:1);
    await env.DB.batch([insertProduct,...await priceStatements(productId,x)]);
    return response({ok:true,id:productId},201,origin);
  }
  const productMatch=path.match(/^\/api\/admin\/products\/([A-Za-z0-9_-]+)$/);
  if (productMatch && request.method === "PUT") {
    const x=await body(request); if (!x) return fail("Invalid product",400,origin);
    const values=priceTypes.filter(k=>x[k]!==""&&x[k]!==null&&x[k]!==undefined).map(k=>Number(x[k]));
    const imageUrl=clean(x.image_url,2000);
    let imageParsed; if(imageUrl){try{imageParsed=new URL(imageUrl);}catch{return fail("Invalid product image URL",400,origin);}if(!["http:","https:"].includes(imageParsed.protocol))return fail("Invalid product image URL",400,origin);}
    if (!clean(x.name_ar,180)||!values.length||values.some(v=>!Number.isFinite(v)||v<0)) return fail("Invalid product fields",400,origin);
    const productColumns=await tableColumns("products");
    const basePrice=Number(x.piece!==undefined&&x.piece!==null&&x.piece!==''?x.piece:(x.price!==undefined&&x.price!==null?x.price:values[0]));
    const updateProduct=productColumns.has("category")
      ? env.DB.prepare("UPDATE products SET name_ar=?,name_fr=?,name_en=?,description=?,category=?,price=?,image_url=?,active=? WHERE id=?").bind(clean(x.name_ar,180),clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),["traditional","modern","pastry","savory","dough"].includes(x.category)?x.category:"traditional",basePrice,imageUrl||null,x.active===false?0:1,productMatch[1])
      : env.DB.prepare("UPDATE products SET name_ar=?,name_fr=?,name_en=?,description=?,price=?,image_url=?,active=? WHERE id=?").bind(clean(x.name_ar,180),clean(x.name_fr,180),clean(x.name_en,180),clean(x.description,2000),basePrice,imageUrl||null,x.active===false?0:1,productMatch[1]);
    await env.DB.batch([updateProduct,env.DB.prepare("DELETE FROM product_prices WHERE product_id=?").bind(productMatch[1]),...await priceStatements(productMatch[1],x)]);
    return response({ok:true},200,origin);
  }
  if (productMatch && request.method === "DELETE") {
    const r=await env.DB.prepare("UPDATE products SET active=0 WHERE id=?").bind(productMatch[1]).run();
    return response({ok:true,changes:r.meta.changes,archived:true},200,origin);
  }

  if (path === "/api/orders" && request.method === "POST") {
    const x=await body(request); if (!x) return fail("Invalid order",400,origin);
    const name=clean(x.customer_name,160), phone=clean(x.phone,40), postalCode=clean(x.postal_code,12), parsedItems=Array.isArray(x.items)?x.items.slice(0,99):[];
    if (!name || !phone || !parsedItems.length) return fail("Name, phone and order items are required",400,origin);
    if (!/^\d{5}$/.test(postalCode)) return fail("A valid 5-digit postal code is required",400,origin);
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
        const priceColumns=await tableColumns("product_prices");
        const priceRow=priceColumns.has("price_type")&&priceColumns.has("is_active")&&priceColumns.has("variant_id")
          ? await env.DB.prepare("SELECT price FROM product_prices WHERE product_id=? AND variant_id IS NULL AND price_type=? AND is_active=1").bind(productId,type).first()
          : await env.DB.prepare("SELECT price FROM product_prices WHERE product_id=? AND unit=? AND active=1 ORDER BY created_at DESC LIMIT 1").bind(productId,type).first();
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
        .bind(orderId,name,phone,clean(x.address,1000),clean(x.wilaya,100),clean(x.commune,120),JSON.stringify(normalizedItems),calculatedTotal,clean(x.district,120),postalCode),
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

  // Public advertising and moderated visitor preparation submissions.
  if (path === "/api/ads" && request.method === "GET") {
    const now=Math.floor(Date.now()/1000);
    if(!(await tableExists("ads"))) return response({items:[]},200,origin);
    const rows=await env.DB.prepare("SELECT id,title_ar,title_fr,title_en,body_ar,body_fr,body_en,image_url,link_url FROM ads WHERE active=1 AND (starts_at IS NULL OR starts_at<=?) AND (ends_at IS NULL OR ends_at>=?) ORDER BY created_at DESC LIMIT 20").bind(now,now).all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/submissions" && request.method === "GET") {
    if(!(await tableExists("visitor_submissions"))) return response({items:[]},200,origin);
    const rows=await env.DB.prepare("SELECT id,customer_name,title,description,image_url,created_at FROM visitor_submissions WHERE status='approved' ORDER BY reviewed_at DESC,created_at DESC LIMIT 50").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/submissions" && request.method === "POST") {
    let form;try{form=await request.formData();}catch{return fail("Expected multipart submission",400,origin);}
    const name=clean(form.get("customer_name"),160),phone=clean(form.get("phone"),40);
    const title=clean(form.get("title"),180),description=clean(form.get("description"),2000);
    const file=form.get("image");
    if(!name||!phone||!title||!description||!file||typeof file==="string"||typeof file.stream!=="function"||!file.size)
      return fail("Name, phone, title, description and one photo are required",400,origin);
    const imageTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
    if(!imageTypes[file.type])return fail("Only JPG, PNG, WEBP or GIF photos are accepted",415,origin);
    if(file.size>10*1024*1024)return fail("Submission photo limit is 10 MB",413,origin);
    if(!(await tableExists("visitor_submissions"))||!(await tableExists("visitor_submission_limits"))) return fail("Visitor submissions require migration 0005; no data was changed.",503,origin);
    const ip=request.headers.get("cf-connecting-ip")||"unknown",ipHash=b64url(await sha256("submission:"+ip));
    const now=Math.floor(Date.now()/1000);
    const rate=await env.DB.prepare("SELECT window_started_at,attempts FROM visitor_submission_limits WHERE ip_hash=?").bind(ipHash).first();
    if(rate&&now-rate.window_started_at<3600&&rate.attempts>=3)return fail("Submission limit reached. Try again later.",429,origin);
    if(!rate||now-rate.window_started_at>=3600)
      await env.DB.prepare("INSERT INTO visitor_submission_limits(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=1").bind(ipHash,now).run();
    else await env.DB.prepare("UPDATE visitor_submission_limits SET attempts=attempts+1 WHERE ip_hash=?").bind(ipHash).run();
    const uploaded=await uploadToImageKit(file,env),submissionId=id();
    await env.DB.prepare("INSERT INTO visitor_submissions(id,customer_name,phone,title,description,image_url,image_file_id,status) VALUES(?,?,?,?,?,?,?,'pending')")
      .bind(submissionId,name,phone,title,description,uploaded.url,uploaded.fileId).run();
    return response({ok:true,id:submissionId,status:"pending"},201,origin);
  }
  if (path === "/api/admin/submissions" && request.method === "GET") {
    if(!(await tableExists("visitor_submissions"))) return response({items:[]},200,origin);
    const rows=await env.DB.prepare("SELECT * FROM visitor_submissions ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  const submissionMatch=path.match(/^\/api\/admin\/submissions\/([\w-]+)$/);
  if(submissionMatch&&request.method==="PATCH"){
    const x=await body(request),status=clean(x?.status,20);
    if(!["pending","approved","rejected"].includes(status))return fail("Invalid submission status",400,origin);
    const result=await env.DB.prepare("UPDATE visitor_submissions SET status=?,reviewed_at=CASE WHEN ?='pending' THEN NULL ELSE CURRENT_TIMESTAMP END WHERE id=?")
      .bind(status,status,submissionMatch[1]).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "GET") {
    if(!(await tableExists("ads"))) return response({items:[]},200,origin);
    const rows=await env.DB.prepare("SELECT * FROM ads ORDER BY created_at DESC LIMIT 300").all();
    return response({items:rows.results},200,origin);
  }
  if (path === "/api/admin/ads" && request.method === "POST") {
    if(!(await tableExists("ads"))) return fail("Advertising management requires migration 0005; no data was changed.",503,origin);
    const x=await body(request);if(!x)return fail("Invalid ad campaign",400,origin);
    const title=clean(x.title_ar,180);if(!title)return fail("Arabic ad title is required",400,origin);
    const imageUrl=clean(x.image_url,2000),linkUrl=clean(x.link_url,2000);
    for(const value of [imageUrl,linkUrl])if(value){let u;try{u=new URL(value);}catch{return fail("Invalid ad URL",400,origin);}if(!["http:","https:"].includes(u.protocol))return fail("Ad URLs must use HTTP or HTTPS",400,origin);}
    const starts=x.starts_at===""||x.starts_at==null?null:Number(x.starts_at),ends=x.ends_at===""||x.ends_at==null?null:Number(x.ends_at);
    if((starts!==null&&!Number.isSafeInteger(starts))||(ends!==null&&!Number.isSafeInteger(ends))||(starts!==null&&ends!==null&&ends<=starts))return fail("Invalid ad schedule",400,origin);
    const adId=id();
    await env.DB.prepare("INSERT INTO ads(id,title_ar,title_fr,title_en,body_ar,body_fr,body_en,image_url,link_url,starts_at,ends_at,active) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(adId,title,clean(x.title_fr,180),clean(x.title_en,180),clean(x.body_ar,1000),clean(x.body_fr,1000),clean(x.body_en,1000),imageUrl||null,linkUrl||null,starts,ends,x.active===false?0:1).run();
    return response({ok:true,id:adId},201,origin);
  }
  const adMatch=path.match(/^\/api\/admin\/ads\/([\w-]+)$/);
  if(adMatch&&(request.method==="PUT"||request.method==="PATCH")){
    if(!(await tableExists("ads"))) return fail("Advertising management requires migration 0005; no data was changed.",503,origin);
    const x=await body(request);if(!x)return fail("Invalid ad campaign",400,origin);
    const title=clean(x.title_ar,180);if(!title)return fail("Arabic ad title is required",400,origin);
    const imageUrl=clean(x.image_url,2000),linkUrl=clean(x.link_url,2000);
    for(const value of [imageUrl,linkUrl])if(value){let u;try{u=new URL(value);}catch{return fail("Invalid ad URL",400,origin);}if(!["http:","https:"].includes(u.protocol))return fail("Ad URLs must use HTTP or HTTPS",400,origin);}
    const starts=x.starts_at===""||x.starts_at==null?null:Number(x.starts_at),ends=x.ends_at===""||x.ends_at==null?null:Number(x.ends_at);
    if((starts!==null&&!Number.isSafeInteger(starts))||(ends!==null&&!Number.isSafeInteger(ends))||(starts!==null&&ends!==null&&ends<=starts))return fail("Invalid ad schedule",400,origin);
    const result=await env.DB.prepare("UPDATE ads SET title_ar=?,title_fr=?,title_en=?,body_ar=?,body_fr=?,body_en=?,image_url=?,link_url=?,starts_at=?,ends_at=?,active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
      .bind(title,clean(x.title_fr,180),clean(x.title_en,180),clean(x.body_ar,1000),clean(x.body_fr,1000),clean(x.body_en,1000),imageUrl||null,linkUrl||null,starts,ends,x.active===false?0:1,adMatch[1]).run();
    return response({ok:true,changes:result.meta.changes},200,origin);
  }

  if (path === "/api/media" && request.method === "GET") {
    const columns=await tableColumns("media");
    const albumColumns=(columns.has("album_name")?",album_name":"")+(columns.has("caption")?",caption":"");
    const rows=await env.DB.prepare("SELECT id,file_key,media_type"+albumColumns+",created_at FROM media ORDER BY created_at DESC LIMIT 100").all();
    return response({items:rows.results.map(x=>({id:x.id,url:mediaUrl(url.origin,x.file_key),type:x.media_type,album_name:x.album_name||"عام",caption:x.caption||"",created_at:x.created_at}))},200,origin);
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
    const imageTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}, videoTypes={"video/mp4":"mp4","video/quicktime":"mov"};
    const isImage=!!imageTypes[file.type], isVideo=!!videoTypes[file.type];
    if (!isImage&&!isVideo) return fail("Supported formats: JPG, PNG, WEBP, GIF, MP4, MOV",415,origin);
    if (file.size>(isImage?10:50)*1024*1024) return fail(isImage?"Image limit is 10 MB":"Video limit is 50 MB",413,origin);
    if (path.endsWith("/media/upload") && mediaType!==(isImage?"image":"video")) return fail("Media type does not match the uploaded file",400,origin);
    if (isVideo) await validateIsoBmffVideoDuration(file);
    const albumName=clean(form.get("album_name"),100)||"عام", caption=clean(form.get("caption"),240);
    const uploaded=await uploadToImageKit(file,env);
    if(path.endsWith("/media/upload")){
      const mediaId=id(), storageRef="ikfile:"+uploaded.fileId+"|"+uploaded.url;
      const mediaColumns=await tableColumns("media");
      if(mediaColumns.has("album_name")&&mediaColumns.has("caption"))
        await env.DB.prepare("INSERT INTO media(id,file_key,media_type,album_name,caption) VALUES(?,?,?,?,?)").bind(mediaId,storageRef,mediaType,albumName,caption||null).run();
      else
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
    const mediaId=id(), albumName=clean(x.album_name,100)||"عام", caption=clean(x.caption,240);
    const mediaColumns=await tableColumns("media");
    if(mediaColumns.has("album_name")&&mediaColumns.has("caption"))
      await env.DB.prepare("INSERT INTO media(id,file_key,media_type,album_name,caption) VALUES(?,?,?,?,?)").bind(mediaId,key,type,albumName,caption||null).run();
    else
      await env.DB.prepare("INSERT INTO media(id,file_key,media_type) VALUES(?,?,?)").bind(mediaId,key,type).run();
    return response({ok:true,id:mediaId},201,origin);
  }
  const mediaMatch=path.match(/^\/api\/admin\/media\/([\w-]+)$/);
  if (mediaMatch && request.method === "DELETE")
    return fail("Media deletion is disabled to protect stored files. No media or database record was changed.",405,origin);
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