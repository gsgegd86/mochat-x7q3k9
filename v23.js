/* ===== v23: media control (video/audio) + crash guards ===== */
(function(){
const MEDIA=new Set();
let io=null,lastToast=0,lastNetToast=0;

function track(el){if(!el||MEDIA.has(el))return;MEDIA.add(el);
 if(el.tagName==='VIDEO'){try{el.setAttribute('playsinline','')}catch(e){}try{if(!el.getAttribute('preload'))el.setAttribute('preload','metadata')}catch(e){}}}
function pauseOthers(el){MEDIA.forEach(m=>{if(m!==el){try{if(!m.paused)m.pause()}catch(e){}}})}
function pauseAll(){MEDIA.forEach(m=>{try{if(!m.paused)m.pause()}catch(e){}})}
function killDetached(){MEDIA.forEach(m=>{if(m.tagName==='AUDIO'){const vid=m.dataset.mcVid;if(vid&&document.querySelector('[data-vid="'+vid+'"]'))return;try{if(!m.paused)m.pause()}catch(e){}try{m.removeAttribute('src');m.load()}catch(e){}MEDIA.delete(m);return}if(!document.body.contains(m)){try{m.pause()}catch(e){}try{m.removeAttribute('src');m.load()}catch(e){}MEDIA.delete(m)}})}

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
 try{return _route.apply(this,arguments)}finally{setTimeout(()=>{try{decorate();applyAnim();addDiagRow()}catch(e){}},60)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseAll();killDetached()}});
window.addEventListener('pagehide',()=>{pauseAll();killDetached()});
setInterval(()=>{try{decorate();applyAnim();addDiagRow()}catch(e){}},1500);

/* cheap guards: a failure in one part must not take the screen down */
function softErr(where,err){
 let msg='';try{msg=String((err&&err.message)||err||'').slice(0,200)}catch(e){}
 try{console.warn('[mc]',where,msg)}catch(e){}
 /* browser notices are not app failures: keep them in the buffer, never raise the bar */
 const quiet=/ResizeObserver loop|undelivered notifications/i.test(msg);
 try{const k='mc_errs';const a=JSON.parse(localStorage.getItem(k)||'[]');a.push({t:Date.now(),w:String(where||'').slice(0,80),m:msg,u:String(location.href).slice(0,140)});while(a.length>20)a.shift();localStorage.setItem(k,JSON.stringify(a))}catch(e){}
 if(quiet)return;
 const net=!navigator.onLine||/Failed to fetch|NetworkError|Load failed|network error|net::|ERR_|timed out|timeout|aborted|AbortError/i.test(msg);
 if(net){
  const n1=Date.now();if(n1-lastNetToast<20000)return;lastNetToast=n1;
  try{toast(navigator.onLine?'النت قطع — بنحاول تاني':'إنت أوفلاين — الرسائل هتتبعت لما النت يرجع')}catch(e){}
  return;
 }
 const now=Date.now();if(now-lastToast<6000)return;lastToast=now;
 try{toast('مشكلة: '+(where||'?')+': '+msg)}catch(e){}
}
window.addEventListener('error',e=>{
 if(e&&e.target&&e.target!==window&&e.target.tagName)return;
 const at=(e&&e.filename)?(String(e.filename).split('/').pop()+' :'+((e&&e.lineno)||0)):((e&&e.lineno)?('inline :'+e.lineno):'window');
 softErr(at,e&&e.message);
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
  const cids=new Set(Object.keys((typeof S!=='undefined'&&S&&S.convs)||{}));
  const all=await new Promise(res=>{try{const q=db.transaction('msgs').objectStore('msgs').getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}});
  const junk=all.filter(k=>!cids.has(k));
  if(junk.length){const t=db.transaction('msgs','readwrite');junk.forEach(k=>{try{t.objectStore('msgs').delete(k)}catch(e){}})}
  if(all.length>60){const old=all.filter(k=>cids.has(k)).slice(0,all.length-60);const t=db.transaction('msgs','readwrite');old.forEach(k=>{try{t.objectStore('msgs').delete(k)}catch(e){}})}
 }catch(e){}
},4000);


/* Mo AI stays out of the UI entirely (Amr asked for it hidden) */
function hideAI(){
 try{
  document.querySelectorAll('.row,.srow,button,.opt,.sheet div,.conv,.clist .item,li').forEach(el=>{
   const t=(el.textContent||'').trim();
   if(!t||t.length>80)return;
   if(/Mo AI/i.test(t)){
    const host=el.closest('.row,.opt,button')||el;
    if(host&&host.parentNode)host.parentNode.removeChild(host);
   }
  });
 }catch(e){}
}
const _routeAI=window.route;
if(_routeAI)window.route=function(){const r=_routeAI.apply(this,arguments);setTimeout(hideAI,80);return r};
setInterval(hideAI,2500);


/* per-chat arrival animation + one-time glow for a chat he is not looking at */
const curCid=()=>{try{return (typeof S!=='undefined'&&S&&S.cur)?S.cur.cid:null}catch(e){return null}};
const anims=()=>{try{return JSON.parse(localStorage.getItem('mc_anim')||'{}')}catch(e){return {}}};
const animFor=cid=>{const a=anims();return a[cid]||'in'};
function applyAnim(){
 try{const box=document.getElementById('msgs');if(!box)return;
  const cid=curCid();
  box.dataset.anim=cid?animFor(cid):'in';
 }catch(e){}
}
const _rmA=window.renderMsgs;
if(_rmA)window.renderMsgs=function(){const r=_rmA.apply(this,arguments);applyAnim();return r};
function glowChat(cid){
 try{
  if(!cid)return;
  const cur=curCid();
  if(cur===cid&&!document.hidden)return;      /* he is looking at it: no glow */
  const row=document.querySelector('#clist [data-cid="'+cid+'"]');
  if(!row)return;
  row.classList.remove('mc-glow');void row.offsetWidth;row.classList.add('mc-glow');
  setTimeout(()=>{try{row.classList.remove('mc-glow')}catch(e){}},2700);
 }catch(e){}
}
const _notify=window.notify;
if(_notify)window.notify=function(m){try{glowChat(m&&m.conversation_id)}catch(e){};return _notify.apply(this,arguments)};
function animSheet(cid){
 const cur=animFor(cid);
 const pick=(k,l)=>opt('🎬',l,()=>{const a=anims();a[cid]=k;try{localStorage.setItem('mc_anim',JSON.stringify(a))}catch(e){}s.close();applyAnim();toast('اتحفظت ✓')},cur===k?'on':'');
 const s=sheet([h('h3',null,'🎬 حركة وصول الرسائل'),
  h('div',{class:'note'},'الحركة دي بتخص الشات ده لوحده.'),
  pick('in','ظهور عادي'),pick('pop','نبضة خفيفة'),pick('fade','تلاشي'),pick('none','من غير حركة')]);
}
window.MC_ANIM_ROW=function(cid){
 try{
  const row=srow('🎬','حركة وصول الرسائل',({in:'ظهور عادي',pop:'نبضة خفيفة',fade:'تلاشي',none:'من غير حركة'})[animFor(cid)]||'ظهور عادي',h('span'),()=>animSheet(cid));
  row.id='v23anim';return row;
 }catch(e){return null}
};


function themeIds(){try{return (window.MC_THEME_API&&MC_THEME_API.ids)||[]}catch(e){return []}}
function myTheme(){try{return localStorage.getItem('mc_theme_id')||''}catch(e){return ''}}
function applyMyTheme(id){
 try{if(window.MC_THEME_API&&MC_THEME_API.apply)MC_THEME_API.apply(id||'def')}catch(e){}
 try{if(id&&id!=='def')localStorage.setItem('mc_theme_id',id);else localStorage.removeItem('mc_theme_id')}catch(e){}
}
function isAdminMe(){try{return !!(typeof S!=='undefined'&&S&&S.me&&S.me.is_admin)}catch(e){return false}}
const TNAME=()=>(window.MC_THEME_API&&MC_THEME_API.names)||{def:'افتراضي',green:'نيون أخضر',gold:'ذهبي',ruby:'ياقوت'};
function themeScopeSheet(){
 const cur=myTheme()||'def';
 const list=themeIds();
 const kids=[h('h3',null,'🎨 ثيم التطبيق'),h('div',{class:'note'},'التغيير هنا بيخصك انت لوحدك.')];
 list.forEach(id=>kids.push(h('div',{class:'row glass',onclick:()=>{applyMyTheme(id);s.close();toast('اتطبق عليك ✓')}},
   h('div',{class:'grow'},h('div',{class:'t'},(TNAME()[id]||id)),h('div',{class:'s'},id===cur?'المستخدم دلوقتي':'')),
   id===cur?h('span',null,'✓'):h('span'))));
 if(isAdminMe()){
  kids.push(h('div',{class:'note'},'⚠️ الخيار اللي تحت بيغيّر الثيم لكل المستخدمين، مش ليك بس.'));
  kids.push(opt('🌍','طبّق على كل المستخدمين…',()=>{
   if(!isAdminMe())return toast('ده للأدمن بس');
   const s2=sheet([h('h3',null,'تأكيد'),h('div',{class:'note'},'الثيم ده هيظهر لكل الناس على Mo Chat. متأكد؟'),
    ...list.map(id=>opt('🎨',(TNAME()[id]||id),async()=>{
     try{localStorage.removeItem('mc_theme_id');if(window.MC_THEME_API&&MC_THEME_API.set)await MC_THEME_API.set('theme',{id});else throw new Error('no rpc')}catch(e){toast('ماحفظناش')}
     s2.close();s.close();
    }))]);
  }));
 }
 const s=sheet(kids);
}
window.MC_THEME_ROW=function(){
 try{return srow('🎨','ثيم التطبيق','يخصك انت · أو لكل الناس لو انت أدمن',h('span'),()=>themeScopeSheet())}catch(e){return null}
};
/* his own theme always wins over the global one */
try{
 const api=window.MC_THEME_API;
 if(api&&api.apply){
  const orig=api.apply;
  api.apply=function(id){
   const r=orig.apply(this,arguments);
   const mine=myTheme();
   if(mine&&id!==mine){setTimeout(()=>{try{orig.call(api,mine)}catch(e){}},0)}
   return r;
  };
 }
}catch(e){}
setTimeout(()=>{try{const id=myTheme();if(id)applyMyTheme(id)}catch(e){}},1500);
setTimeout(()=>{try{const id=myTheme();if(id)applyMyTheme(id)}catch(e){}},4000);


/* ---------- diagnostics: last 20 errors kept on this device, admin only, one-tap copy ---------- */
function diagList(){try{const a=JSON.parse(localStorage.getItem('mc_errs')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function diagText(){const a=diagList();if(!a.length)return 'no errors recorded';return a.map(e=>{let t='';try{t=new Date(e.t||0).toISOString()}catch(x){}return t+' | '+(e.w||'?')+' | '+(e.m||'')+' | '+(e.u||'')}).join('\n')}
function diagSheet(){
 const body=h('div',{id:'diagList',style:{maxHeight:'52vh',overflowY:'auto',overflowX:'hidden',paddingRight:'2px'}});
 const fill=()=>{
  const a=diagList().slice().reverse();
  body.replaceChildren(...(a.length?a.map(e=>h('div',{class:'row glass'},
   h('div',{class:'grow'},
    h('div',{class:'t',style:{fontSize:'12.5px',direction:'ltr',textAlign:'left',wordBreak:'break-word'}},(e.w||'?')+' — '+(e.m||'')),
    h('div',{class:'s',style:{direction:'ltr',textAlign:'left',fontSize:'11px'}},(()=>{try{return new Date(e.t||0).toLocaleString('ar-EG')}catch(x){return ''}})()+' · '+String(e.u||'').replace(/^https?:\/\/[^/]+/,'')))))
   :[h('div',{class:'note',style:{textAlign:'center',margin:'18px 0'}},'مفيش أخطاء مسجلة')]));
 };
 const s=sheet([h('h3',null,'التشخيص'),
  h('div',{class:'note'},'آخر 20 خطأ اتسجلوا على الجهاز ده بس، ومش بيتبعتوا لأي مكان.'),
  body,
  h('button',{class:'btn',onclick:()=>{
    const t=diagText();let done=false;
    const ok=()=>{if(done)return;done=true;toast('اتنسخ ✓')};
    const fb=()=>{if(done)return;try{const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.focus();ta.select();const r=document.execCommand('copy');ta.remove();r?ok():toast('مقدرناش ننسخ — اختار النص وانسخه بإيدك')}catch(e){toast('مقدرناش ننسخ — اختار النص وانسخه بإيدك')}};
    try{const pr=navigator.clipboard&&navigator.clipboard.writeText(t);if(pr&&pr.then){pr.then(ok,fb);setTimeout(()=>{if(!done)fb()},700)}else fb()}catch(e){fb()}
   }},'انسخ الكل'),
  opt('🗑','امسح الكل',()=>{try{localStorage.removeItem('mc_errs')}catch(e){};fill();toast('اتمسح')})]);
 fill();
}
function addDiagRow(){
 try{
  if(!isAdminMe())return;
  if(location.hash!=='#/settings')return;
  const app=document.getElementById('app');if(!app||app.querySelector('#diagRow'))return;
  const sc=app.querySelector('.scroll');if(!sc)return;
  const r=srow('🧪','التشخيص','آخر 20 خطأ على الجهاز','›',diagSheet);
  r.id='diagRow';sc.appendChild(r);
 }catch(e){}
}
window.MC_DIAG={list:diagList,text:diagText,open:diagSheet};

window.MC_V23={pauseAll,decorate,hideAI,themeScopeSheet,applyAnim,glowChat,animSheet,debugAnim:()=>({cid:curCid(),a:anims(),f:animFor(curCid())}),state:()=>({tracked:MEDIA.size,playing:[...MEDIA].filter(m=>!m.paused).length})};
})();
