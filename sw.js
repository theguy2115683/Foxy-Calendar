/* opens at once, also without signal; a new version is fetched quietly after a while and is there the next time */
const C='vigil-2',PAGE='foxy-calendar.html',BOTH=[PAGE,'vigil.bin'],FILES=[...BOTH,'manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('vigil-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* page and sealed calendar are replaced together, never one without the other */
const fresh=async()=>{const c=await caches.open(C),tag=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified')),[a,b]=await Promise.all(BOTH.map(k=>c.match(k))),h=await Promise.all(BOTH.map(k=>fetch(k,{method:'HEAD',cache:'no-store'})));if(!h.every(r=>r.ok)||tag(h[0])&&tag(h[0])===tag(a)&&tag(h[1])===tag(b))return;const n=await Promise.all(FILES.map(k=>fetch(k,{cache:'reload'})));if(n.every(r=>r.ok))await Promise.all(n.map((r,i)=>c.put(FILES[i],r)))};
self.addEventListener('message',e=>{if(e.data==='fresh')e.waitUntil(fresh().catch(()=>{}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const key=e.request.mode==='navigate'?PAGE:u.pathname.split('/').pop()||PAGE;e.respondWith(caches.open(C).then(c=>c.match(key)).then(h=>h||fetch(e.request)))});
