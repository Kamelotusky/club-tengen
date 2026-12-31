// Guarda el reloj para que funcione sin conexión. Con conexión, siempre usa la versión más nueva.
const C='tengen-reloj-2';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','geist.woff2','manifest.webmanifest','reloj-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tengen-reloj-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r.mode==='navigate'?'./':r,y)))}return x}).catch(()=>caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r)).then(x=>x||Response.error())))});
