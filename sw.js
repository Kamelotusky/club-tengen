// Guarda la portada para que abra también sin conexión. Con conexión, siempre usa la versión más nueva.
const C='club-tengen-10',FOTO='https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi8TLu7i5e9baxdZBGwtTmAIiWQoYwJUeENUJQJEFV6v8Kvn6LvVxAuhyFc1n3hQlaUDg0v8wf5EhDZIhXWcy_3p_7T2fJD0E2VOe8jtfd2vngtF_PH6-6owStJuoPznTSEJiyQN6nlfP31/s1600/Header_pagina_2.jpg';
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(['./','manifest.webmanifest?v=2','tengen-192.png']);await fetch(FOTO,{mode:'no-cors'}).then(r=>c.put(FOTO,r)).catch(()=>{});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('club-tengen-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||['juegos/','reloj/','josekis/','tsumego/'].some(x=>r.url.startsWith(self.registration.scope+x)))return;
if(r.mode==='navigate')e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)))}return x}).catch(()=>caches.open(C).then(c=>c.match('./'))));
else if(r.url===FOTO)e.respondWith(caches.open(C).then(c=>c.match(FOTO)).then(x=>x||fetch(r)));
else if(r.url.startsWith(self.registration.scope))e.respondWith(fetch(r).catch(()=>caches.open(C).then(c=>c.match(r)).then(x=>x||Response.error())))});
