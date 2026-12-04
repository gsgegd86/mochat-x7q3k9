const C='mochat-v3',A=['./','index.html','app.js','extra.js','style.css','supabase.js','icon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(c=>{const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(x=>x.put(e.request,k))}return r}).catch(()=>c||caches.match('index.html'));return c||net}))});
