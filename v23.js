/* ===== v23: media control (video/audio) + crash guards ===== */
(function(){
const MEDIA=new Set();
let io=null,lastToast=0;

function track(el){if(!el||MEDIA.has(el))return;MEDIA.add(el);
 if(el.tagName==='VIDEO'){try{el.setAttribute('playsinline','')}catch(e){}try{if(!el.getAttribute('preload'))el.setAttribute('preload','metadata')}catch(e){}}}
function pauseOthers(el){MEDIA.forEach(m=>{if(m!==el){try{if(!m.paused)m.pause()}catch(e){}}})}
function pauseAll(){MEDIA.forEach(m=>{try{if(!m.paused)m.pause()}catch(e){}})}
function killDetached(){MEDIA.forEach(m=>{if(!document.body.contains(m)){try{m.pause()}catch(e){}try{m.removeAttribute('src');m.load()}catch(e){}MEDIA.delete(m)}})}

/* catch players that are never attached to the page (voice notes use new Audio()) */
try{
 const _play=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){
  try{track(this);pauseOthers(this);if(this.tagName==='VIDEO'&&this.dataset.mcUnmuted!=='1')this.muted=true}catch(e){}
  return _play.apply(this,arguments);
 };
}catch(e){}

/* one player at a time, videos muted unless he unmuted one himself */
document.addEventListener('play',e=>{
 const el=e.target;if(!el||!(el instanceof HTMLMediaElement))return;
 track(el);pauseOthers(el);
 if(el.tagName==='VIDEO'&&el.dataset.mcUnmuted!=='1'){el.muted=true}
 syncBtn(el);
},true);
document.addEventListener('volumechange',e=>{if(e.target instanceof HTMLMediaElement)syncBtn(e.target)},true);

function syncBtn(el){const host=el.closest&&el.closest('.vwrap, .mc-viewer');const b=host&&host.querySelector('.mcmute');if(b)b.textContent=el.muted?'🔇':'🔊';}
function mkBtn(v,host){
 const b=document.createElement('button');
 b.type='button';b.className='mcmute';b.textContent=v.muted?'🔇':'🔊';b.setAttribute('aria-label','كتم أو تشغيل الصوت');
 b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();
  v.muted=!v.muted;v.dataset.mcUnmuted=v.muted?'0':'1';
  if(!v.muted){pauseOthers(v);if(v.paused){const p=v.play();if(p&&p.catch)p.catch(()=>{})}}
  b.textContent=v.muted?'🔇':'🔊';
 },true);
 host.append(b);
}

function decorate(){
 const vids=document.querySelectorAll('video');
 for(const v of vids){
  track(v);
  const inViewer=!!(v.closest&&v.closest('.mc-viewer'));
  if(!v.dataset.mcInit){
   v.dataset.mcInit='1';
   if(v.dataset.mcUnmuted!=='1')v.muted=true;
   if(!inViewer&&!v.srcObject){
    if(!io&&'IntersectionObserver'in window)io=new IntersectionObserver(es=>{es.forEach(en=>{const t=en.target;if(!en.isIntersecting&&t.tagName==='VIDEO'&&!t.paused){try{t.pause()}catch(e){}}})},{threshold:0.25});
    if(io)try{io.observe(v)}catch(e){}
   }
  }
  const host=(v.closest&&v.closest('.vwrap'))||(inViewer?v.closest('.mc-viewer'):null);
  if(host&&!host.querySelector('.mcmute'))mkBtn(v,host);
  syncBtn(v);
 }
 killDetached();
}

/* leaving a chat, hiding the app or closing it stops all sound */
const _route=window.route;
if(_route)window.route=function(){
 pauseAll();
 try{return _route.apply(this,arguments)}finally{setTimeout(()=>{try{decorate()}catch(e){}},60)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseAll();killDetached()}});
window.addEventListener('pagehide',()=>{pauseAll();killDetached()});
setInterval(()=>{try{decorate()}catch(e){}},1500);

/* cheap guards: a failure in one part must not take the screen down */
function softErr(where,err){
 try{console.warn('[mc]',where,err&&err.message||err)}catch(e){}
 const now=Date.now();if(now-lastToast<6000)return;lastToast=now;
 try{toast('حصلت مشكلة مؤقتة — التطبيق شغال')}catch(e){}
}
window.addEventListener('error',e=>{
 if(e&&e.target&&e.target!==window&&e.target.tagName)return;
 softErr('error',e&&e.message);
},true);
window.addEventListener('unhandledrejection',e=>{
 const r=e&&e.reason;const msg=String((r&&r.message)||r||'');
 if(/abort|AbortError|Failed to fetch|network|timeout|JWT|refresh_token|Lock/i.test(msg))return;
 softErr('promise',msg);
});

/* keep the offline cache from growing forever */
setTimeout(async()=>{
 try{
  if(!('indexedDB'in window))return;
  const db=await new Promise((res,rej)=>{const r=indexedDB.open('mc_cache',1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  if(!db.objectStoreNames.contains('msgs'))return;
  const cids=new Set(Object.keys((window.S&&S.convs)||{}));
  const all=await new Promise(res=>{try{const q=db.transaction('msgs').objectStore('msgs').getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}});
  const junk=all.filter(k=>!cids.has(k));
  if(junk.length){const t=db.transaction('msgs','readwrite');junk.forEach(k=>{try{t.objectStore('msgs').delete(k)}catch(e){}})}
  if(all.length>60){const old=all.filter(k=>cids.has(k)).slice(0,all.length-60);const t=db.transaction('msgs','readwrite');old.forEach(k=>{try{t.objectStore('msgs').delete(k)}catch(e){}})}
 }catch(e){}
},4000);

window.MC_V23={pauseAll,decorate,state:()=>({tracked:MEDIA.size,playing:[...MEDIA].filter(m=>!m.paused).length})};
})();
