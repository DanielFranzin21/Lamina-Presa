// Cache simples: a ficha funciona offline depois da primeira visita. Firebase nunca é cacheado.
const V="lp-v4-1",FILES=["./","index.html","mestre.html","css/app.css","js/app.js","js/ctx.js","js/data.js","js/engine.js","js/sync.js","js/tabs.js","js/tabs2.js","js/master.js","firebase-config.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
