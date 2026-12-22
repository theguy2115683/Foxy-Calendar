/* opens at once, also without signal; a new version is fetched quietly and is there the next time */
const C='vigil-1',FILES=['./foxy-calendar.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('vigil-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const fresh=async(c,key)=>{const r=await fetch(key,{cache:'no-cache'});if(r.ok)await c.put(key,r.clone());return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const key=e.request.mode==='navigate'?'./foxy-calendar.html':u.pathname.split('/').pop()||'./';e.respondWith(caches.open(C).then(async c=>{const h=await c.match(key);if(h){e.waitUntil(fresh(c,key).catch(()=>{}));return h}return fresh(c,key)}))});
