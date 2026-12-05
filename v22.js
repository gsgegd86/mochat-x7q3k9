/* Mo Chat v22 — offline cache (all loaded messages), progressive loading, settings backup/restore to account */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const PAGE=50;

/* ================= IndexedDB cache ================= */
function idb(){
 return new Promise((res,rej)=>{
  const r=indexedDB.open('mc_cache',1);
  r.onupgradeneeded=()=>{try{const d=r.result;if(!d.objectStoreNames.contains('msgs'))d.createObjectStore('msgs',{keyPath:'cid'});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta')}catch(e){}};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
 });
}
async function putMsgs(cid,list){
 try{const d=await idb();return await new Promise((res,rej)=>{const t=d.transaction('msgs','readwrite');t.objectStore('msgs').put({cid,list});t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error)})}catch(e){return false}
}
async function getMsgs(cid){
 try{const d=await idb();return await new Promise(res=>{const t=d.transaction('msgs','readonly');const q=t.objectStore('msgs').get(cid);q.onsuccess=()=>res((q.result&&q.result.list)||null);q.onerror=()=>res(null)})}catch(e){return null}
}
async function allMsgs(){
 try{const d=await idb();return await new Promise(res=>{const t=d.transaction('msgs','readonly');const q=t.objectStore('msgs').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])})}catch(e){return []}
}
async function putMeta(k,v){
 try{const d=await idb();return await new Promise(res=>{const t=d.transaction('meta','readwrite');t.objectStore('meta').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false)})}catch(e){return false}
}
async function getMeta(k){
 try{const d=await idb();return await new Promise(res=>{const t=d.transaction('meta','readonly');const q=t.objectStore('meta').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)})}catch(e){return null}
}

let cacheT=null;
function scheduleCache(){
 clearTimeout(cacheT);
 cacheT=setTimeout(async()=>{
  if(!S.me)return;
  try{
   const convs=S.convs||{},mem=S.myMem||{},members=S.members||{},profiles=S.profiles||{};
   await putMeta('base',{uid:S.me.id,at:Date.now(),convs,myMem:mem,members,profiles,me:S.me});
   for(const cid in (S.msgs||{}))await putMsgs(cid,S.msgs[cid]);
  }catch(e){}
 },2500);
}
async function hydrateFull(){
 try{
  const base=await getMeta('base');
  if(!base||!S.me||base.uid!==S.me.id)return false;
  const rows=await allMsgs();
  let n=0;
  for(const r of rows){if(!r||!r.cid)continue;const a=S.msgs[r.cid]||[];const have=new Set(a.map(x=>x.id));const add=(r.list||[]).filter(m=>!have.has(m.id));if(add.length){S.msgs[r.cid]=a.concat(add).sort((x,y)=>T(x.created_at)-T(y.created_at));n+=add.length}}
  if(!Object.keys(S.convs||{}).length&&base.convs)S.convs=base.convs;
  if(!Object.keys(S.myMem||{}).length&&base.myMem)S.myMem=base.myMem;
  return n>0;
 }catch(e){return false}
}

/* ================= progressive loading ================= */
const more={};       /* cid -> 'more' | 'end' | 'busy' */
async function loadOlder(cid,btn){
 if(more[cid]==='busy')return;
 more[cid]='busy';
 const a=S.msgs[cid]||[];const oldest=a[0]&&a[0].created_at;
 const box=Q('#msgs');
 const spin=h('div',{class:'mc-loading'},h('i'),'بنجيب الرسائل الأقدم...');
 if(box)box.prepend(spin);
 if(btn)btn.disabled=true;
 try{
  let q=sb.from('messages').select('*').eq('conversation_id',cid).order('created_at',{ascending:false}).limit(PAGE);
  if(oldest)q=q.lt('created_at',oldest);
  const{data,error}=await q;
  if(error)throw error;
  const got=(data||[]).reverse();
  if(!got.length){more[cid]='end';toast('مفيش رسائل أقدم')}
  else{
   const have=new Set(a.map(x=>x.id));
   const add=got.filter(m=>!have.has(m.id));
   S.msgs[cid]=add.concat(a).sort((x,y)=>T(x.created_at)-T(y.created_at));
   if(got.length<PAGE)more[cid]='end';else more[cid]='more';
   if(add.length){const ids=add.map(m=>m.id);try{const{data:r}=await sb.from('reactions').select('*').in('message_id',ids);(r||[]).forEach(x=>(S.reacts[x.message_id]??=[]).push(x))}catch(e){}}
   putMsgs(cid,S.msgs[cid]);
  }
 }catch(e){toast('تعذر التحميل: '+e.message);more[cid]='more'}
 spin.remove();if(btn)btn.disabled=false;
 const prevH=box?box.scrollHeight:0;
 refreshView();
 if(box)box.scrollTop=box.scrollHeight-prevH+box.scrollTop;
}
function moreBtn(cid){
 const a=S.msgs[cid]||[];
 if(a.length<20)return null;
 if(more[cid]==='end')return null;
 const b=h('button',{class:'mc-more',onclick:ev=>{ev.stopPropagation();loadOlder(cid,b)}},'↑ تحميل الرسائل الأقدم');
 return b;
}

const _renderMsgs=window.renderMsgs;
window.renderMsgs=function(){
 const r=_renderMsgs.apply(this,arguments);
 try{
  const cid=S.cur&&S.cur.cid;const box=Q('#msgs');
  if(cid&&box){
   const old=Q('#mc-morebtn',box);if(old)old.remove();
   const b=moreBtn(cid);
   if(b){b.id='mc-morebtn';box.prepend(b)}
   scheduleCache();
  }
 }catch(e){}
 return r;
};

/* ================= settings backup / restore ================= */
const KEYS=['mc_settings','mc_color','mc_wall','mc_wall3','mc_sched','mc_drafts','mc_snd','mc_font','mc_fw','mc_bubble','mc_alias'];
function collect(){
 const d={};
 KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)d[k]=v});
 return {v:1,at:Date.now(),data:d};
}
function applyAllSettings(){
 try{
  if(window.MC_COLOR&&MC_COLOR.applyColor){const c=localStorage.getItem('mc_color');if(c)MC_COLOR.applyColor(JSON.parse(c),true)}
  if(window.MC_V21){MC_V21.applyBubble();MC_V21.applyFont2(localStorage.getItem('mc_font')||'sys',+localStorage.getItem('mc_fw')||400)}
  applyTheme();
 }catch(e){}
}
async function saveBackup(silent){
 if(!S.me)return false;
 try{
  const{error}=await sb.from('user_backup').upsert({user_id:S.me.id,data:collect(),updated_at:new Date().toISOString()},{onConflict:'user_id'});
  if(error){if(!silent)toast('تعذر الحفظ: '+error.message);return false}
  if(!silent)toast('اتحفظت نسخة على حسابك ✓');
  return true;
 }catch(e){if(!silent)toast('تعذر الحفظ');return false}
}
async function loadBackup(){
 if(!S.me)return null;
 try{const{data,error}=await sb.from('user_backup').select('*').eq('user_id',S.me.id).maybeSingle();if(error)throw error;return data||null}catch(e){return null}
}
async function restore(silent){
 const row=await loadBackup();
 if(!row||!row.data||!row.data.data){if(!silent)toast('مفيش نسخة محفوظة على حسابك');return false}
 const d=row.data.data;
 Object.keys(d).forEach(k=>{if(d[k]!=null)localStorage.setItem(k,d[k])});
 if(window.S&&S.settings)try{Object.assign(S.settings,JSON.parse(localStorage.getItem('mc_settings')||'{}'))}catch(e){}
 applyAllSettings();
 if(!silent)toast('اتسترجع كل حاجة ✓');
 return true;
}
function sheetBackup(){
 const s=sheet([h('h3',null,'💾 نسخة احتياطية للإعدادات'),
  h('div',{class:'note'},'بيتحفظ على حسابك: المظهر والألوان، خلفيات الشات، الخط والوزن، شكل الفقاعات، الأصوات، الرسايل المجدولة، والمسودات. ترجعهم على أي جهاز.'),
  opt('⬆️','احفظ نسخة على حسابي',async()=>{s.close();await saveBackup(false)}),
  opt('⬇️','استرجع من حسابي',async()=>{s.close();await restore(false)}),
  h('div',{class:'note'},'المسودات والرسايل المجدولة بترجع كنسخة من آخر حفظ.')]);
}

/* ================= auto backup on settings change ================= */
const _saveSettings=window.saveSettings;
if(_saveSettings)window.saveSettings=function(){
 const r=_saveSettings.apply(this,arguments);
 clearTimeout(window.__bkt);
 window.__bkt=setTimeout(()=>{saveBackup(true)},8000);
 return r;
};

/* ================= boot ================= */
const _boot=window.boot;
if(_boot)window.boot=async function(){
 const r=await _boot.apply(this,arguments);
 try{
  if(!navigator.onLine){const ok=await hydrateFull();if(ok){refreshView();toast('بتقرا من النسخة المحفوظة على الجهاز')}}
  else{const row=await loadBackup();if(!row&&S.me)setTimeout(()=>saveBackup(true),12000)}
  scheduleCache();
 }catch(e){}
 return r;
};
window.addEventListener('online',()=>{setTimeout(()=>saveBackup(true),4000)});
window.MC_BACKUP={sheet:sheetBackup,save:saveBackup,restore,collect,hydrateFull,loadOlder};
})();
