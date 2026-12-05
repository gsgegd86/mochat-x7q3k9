/* IMPORTANT: bump C on EVERY release. C must carry the app version from version.json
   (mochat-<version>-<n>). A device only installs a new service worker when this file
   changes, and it only re-downloads the shell when C is a new cache name. */
const C='mochat-45-2',A=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','fonts.css','style.css','v4.css','v6.css','v7.css','v8.css','supabase.js','app.js','extra.js','v4.js','v5.js','v6.js','v7.js','v8.js','v9.js','v10.css','v17.css','v18.css','v21.css','v23.css','v25.css','v26.css','v10.js','v11.js','v12.js','v13.js','v14.js','v15.js','v16.js','v18.js','v19.js','v20.js','v21.js','v22.js','v23.js','v24.js','v25.js','v26.js','v27.js','v28.js','v29.js','v30.js','v32.js','v33.js','v34.js','v36.js','v37.js','icon-512.png','icon-maskable.png','snd-notify.mp3','snd-notify2.mp3','snd-notify3.mp3','snd-notify4.mp3','snd-recv.mp3','snd-recv2.mp3','snd-recv3.mp3','snd-send.mp3','snd-send2.mp3','snd-send3.mp3','cairo-arabic.woff2','cairo-latin.woff2','lalezar-arabic.woff2','lalezar-latin.woff2','naskh-arabic.woff2','naskh-latin.woff2','vazirmatn-arabic.woff2','vazirmatn-latin.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const fresh=/\/(index\.html)?$/.test(u.pathname)||/\.(js|css)$/.test(u.pathname)||e.request.mode==='navigate';
 if(fresh){e.respondWith(fetch(new Request(e.request,{cache:'reload'})).then(r=>{if(r&&r.ok){const k=r.clone();caches.open(C).then(x=>x.put(e.request,k)).catch(()=>{})}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(c=>c||(e.request.mode==='navigate'?caches.match('index.html'):new Response('',{status:504,statusText:'offline'})))));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(c=>{const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(x=>x.put(e.request,k))}return r}).catch(()=>c||caches.match('index.html'));return c||net}))});

/* ---- push: one handler for both payload shapes ({title,body,cid} and {title,body,data:{conversation_id}}) ---- */
self.addEventListener('push',e=>{
 let d={};
 try{d=e.data?e.data.json():{}}catch(_){try{d={body:e.data?e.data.text():''}}catch(__){d={}}}
 const inner=(d&&d.data)||{};
 const cid=d.cid||inner.conversation_id||d.conversation_id||'';
 const title=d.title||'Mo Chat', body=d.body||'رسالة جديدة';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
  if(cs.some(c=>c.focused&&c.visibilityState==='visible'))return;
  return self.registration.showNotification(title,{
   body:body, icon:'icon-192.png', badge:'icon-192.png',
   tag:cid?('mc-'+cid):'mc', renotify:true, vibrate:[80,40,80], dir:'rtl', lang:'ar',
   data:{cid:cid}
  });
 }));
});

/* ---- click: one handler, posts to the app for in-app navigation, else opens a window ---- */
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const dd=e.notification.data||{};
 const cid=dd.cid||dd.conversation_id||'';
 const url=new URL(cid?'./#/c/'+cid:'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
  for(const c of cs){if('focus' in c){try{c.postMessage({mochat_open:cid})}catch(_){} return c.focus()}}
  return clients.openWindow(url);
 }));
});
