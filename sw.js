const C='sayac-v10';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./simge-192.png','./simge-512.png','./yol.js','./arabalar.js','./arabalar.bin','./arabalar-renk.webp','./arabalar-yuzey.webp','./acilis.jpg',
 './yazi/baloo-2-latin-wght-normal.woff2','./yazi/baloo-2-latin-ext-wght-normal.woff2','./yazi/nunito-latin-wght-normal.woff2','./yazi/nunito-latin-ext-wght-normal.woff2'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
