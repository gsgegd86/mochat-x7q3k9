const C='mochat-v30c',A=['./','index.html','app.js','extra.js','v4.js','v5.js','v6.js','v7.js','v8.js','v9.js','v10.js','v10.css','v17.css','v18.css','v18.js','v19.js','v11.js','v12.js','v13.js','v14.js','v15.js','v16.js','snd-send.mp3','snd-recv.mp3','snd-notify.mp3','v4.css','v6.css','v7.css','v8.css','icon-192.png','icon-512.png','style.css','supabase.js','icon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(c=>{const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(x=>x.put(e.request,k))}return r}).catch(()=>c||caches.match('index.html'));return c||net}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{d={title:'Mo Chat',body:'رسالة جديدة'}}
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{if(cs.some(c=>c.focused&&c.visibilityState==='visible'))return;return self.registration.showNotification(d.title||'Mo Chat',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.cid||'mc',renotify:true,dir:'rtl',lang:'ar',data:{cid:d.cid}})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const cid=e.notification.data&&e.notification.data.cid;const url=new URL(cid?'./#/c/'+cid:'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(url).catch(()=>{});return c.focus()}}return clients.openWindow(url)}))});

/* ---- web push ---- */
self.addEventListener('push',function(e){
 let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
 const title=d.title||'Mo Chat', body=d.body||'رسالة جديدة';
 e.waitUntil(self.registration.showNotification(title,{
  body:body, icon:'icon-192.png', badge:'icon-192.png',
  tag:(d.data&&d.data.conversation_id)||'mochat',
  data:d.data||{}, vibrate:[80,40,80], dir:'rtl', lang:'ar'
 }));
});
self.addEventListener('notificationclick',function(e){
 e.notification.close();
 const cid=e.notification.data&&e.notification.data.conversation_id;
 const url=cid?('./#/c/'+cid):'./';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
  for(const c of list){if('focus'in c){try{c.postMessage({mochat_open:cid||''})}catch(_){} return c.focus()}}
  return clients.openWindow(url);
 }));
});
