/* opens at once, also without signal. index.html carries the number of the newest version: a new one is fetched whole, checked, and only then replaces the old one */
const C='vigil-3',PAGE='foxy-calendar.html',BIN='vigil.bin',FILES=[PAGE,BIN,'manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const num=/name="version" content="(\w+)"/,newest=async()=>{const r=await fetch('index.html?t='+Date.now(),{cache:'no-store'});return r.ok&&(num.exec(await r.text())||[])[1]||''};
const have=async()=>{const r=await(await caches.open(C)).match(PAGE);return r&&(num.exec(await r.text())||[])[1]||''};
let busy=null;const load=v=>busy||(busy=(async()=>{const n=await Promise.all(FILES.map(k=>fetch(k+'?v='+v,{cache:'reload'})));if(!n.every(r=>r.ok))throw 0;
 const page=await n[0].clone().text(),sum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await n[1].clone().arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if((num.exec(page)||[])[1]!==v||!sum.startsWith(v))throw 0;const c=await caches.open(C);await Promise.all(n.map((r,i)=>c.put(FILES[i],r)))})().finally(()=>{busy=null}));
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(newest().then(v=>{if(!v)throw 0;return load(v)}))});
/* coming from an older app: throw its copy away and show the new one right now */
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(x=>x!==C&&x.startsWith('vigil-'));await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
 if(old.length)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
/* the page asks "is there something newer than me?": 0 no, 1 yes and it is on its way, 2 it is here */
self.addEventListener('message',e=>{const p=e.ports[0],say=x=>p&&p.postMessage(x),mine=e.data&&e.data.v;e.waitUntil((async()=>{try{const v=await newest();if(!v||v===mine){say(0);return}if(await have()!==v){say(1);await load(v)}say(2)}catch(x){say(0)}})())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const key=e.request.mode==='navigate'?PAGE:u.pathname.split('/').pop()||PAGE;e.respondWith(caches.open(C).then(c=>c.match(key)).then(h=>h||fetch(e.request)))});
