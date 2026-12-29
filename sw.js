const CACHE='novelty-delices-v18';
const ASSETS=['/','/index.html','/styles.css?v=5','/planner.css','/planner.js','/viewer.js','/app.js?v=5','/pwa-install.js','/manifest.webmanifest','/nova.svg','/Screenshot_20261221-134833.jpg','/images%20(6).jpeg','/575261792_1797857305924870.mp4?v=2','/data/algeria-admin.json'];
self.addEventListener('install',event=>{self.skipWaiting();event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).catch(()=>{}));});
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);if(url.origin!==self.location.origin)return;
if(request.mode==='navigate'||/\.(html|css|js|svg|mp4)$/.test(url.pathname)){event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match(request).then(hit=>hit||caches.match('/index.html'))));return;}
event.respondWith(caches.match(request).then(hit=>hit||fetch(request).then(response=>{if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));return response;})));
});