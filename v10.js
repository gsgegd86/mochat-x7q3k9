/* Mo Chat v10 — admin themes, contact rename, hidden admin/AI, story shine, announce, push tokens */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const APP_VER='40';window.MC_APP_VER=APP_VER;
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const HIDDEN=/^(moai|mo_ai|mo-ai|echo_bot|echo|support_bot)$/i;
const isHidden=p=>!p||p.is_admin||HIDDEN.test(p.username||'');

/* ---------- global theme (admin sets, everyone sees) ---------- */
const THEMES={
 def:{n:'افتراضي',v:{}},
 green:{n:'نيون أخضر',v:{'--acc':'#12b886','--acc2':'#20c997','--me1':'#12b886','--me2':'#63e6be','--bg1':'#e6fff8','--bg2':'#d8f9ff','--bg3':'#eafff2'}},
 gold:{n:'ذهبي',v:{'--acc':'#c99a2e','--acc2':'#e8c05a','--me1':'#d4a72c','--me2':'#f5d97a','--bg1':'#fff8e1','--bg2':'#fdf0d5','--bg3':'#fff3e0'}},
 ruby:{n:'ياقوت',v:{'--acc':'#e03131','--acc2':'#f06595','--me1':'#e8590c','--me2':'#f783ac','--bg1':'#fff0f0','--bg2':'#ffe3f1','--bg3':'#ffe8e8'}},
 ocean:{n:'محيط',v:{'--acc':'#1c7ed6','--acc2':'#22b8cf','--me1':'#1971c2','--me2':'#66d9e8','--bg1':'#e7f5ff','--bg2':'#d0ebff','--bg3':'#e3fafc'}},
 candy:{n:'كاندي',v:{'--acc':'#e64980','--acc2':'#f783ac','--me1':'#d6336c','--me2':'#f06595','--bg1':'#fff0f6','--bg2':'#ffe3ef','--bg3':'#f3d9fa','--bubble-r':'24px'}},
 rose:{n:'ورد جوري',v:{'--acc':'#c2255c','--acc2':'#faa2c1','--me1':'#a61e4d','--me2':'#e64980','--bg1':'#fff5f8','--bg2':'#ffe9f0','--bg3':'#ffe3e3','--bubble-r':'26px'}},
 mint:{n:'نعناع',v:{'--acc':'#0ca678','--acc2':'#63e6be','--me1':'#099268','--me2':'#38d9a9','--bg1':'#e6fcf5','--bg2':'#d3f9d8','--bg3':'#e3fafc','--bubble-r':'18px'}},
 sunset:{n:'غروب',v:{'--acc':'#e8590c','--acc2':'#ffa94d','--me1':'#d9480f','--me2':'#ff922b','--bg1':'#fff4e6','--bg2':'#ffe8cc','--bg3':'#ffe3e3','--bubble-r':'22px'}},
 violet:{n:'بنفسجي ليلي',v:{'--acc':'#9775fa','--acc2':'#4dabf7','--me1':'#7950f2','--me2':'#4c6ef5','--bg1':'#12102a','--bg2':'#151a33','--bg3':'#241b3d','--ink':'#f3f1ff','--mute':'#a9a6cc','--glass':'rgba(40,38,72,.55)','--glass2':'rgba(48,46,86,.8)','--stroke':'rgba(255,255,255,.12)','--other':'rgba(60,58,100,.8)','--bubble-r':'20px'}},
 sand:{n:'رملي',v:{'--acc':'#b07d2b','--acc2':'#e0b552','--me1':'#a1671f','--me2':'#d9a441','--bg1':'#fdf6ec','--bg2':'#f7ead3','--bg3':'#f2e3c9','--bubble-r':'16px'}},
 forest:{n:'غابة',v:{'--acc':'#2f9e44','--acc2':'#8ce99a','--me1':'#2b8a3e','--me2':'#51cf66','--bg1':'#ebfbee','--bg2':'#d3f9d8','--bg3':'#e6fcf5','--bubble-r':'20px'}},
 graphite:{n:'جرافيت',v:{'--acc':'#868e96','--acc2':'#adb5bd','--me1':'#495057','--me2':'#868e96','--bg1':'#f1f3f5','--bg2':'#e9ecef','--bg3':'#dee2e6','--bubble-r':'14px'}},
 sky:{n:'سما',v:{'--acc':'#1c7ed6','--acc2':'#74c0fc','--me1':'#1864ab','--me2':'#339af0','--bg1':'#e7f5ff','--bg2':'#d0ebff','--bg3':'#e3fafc','--bubble-r':'22px'}},
 night:{n:'ليلي',v:{'--acc':'#845ef7','--acc2':'#5c7cfa','--me1':'#7048e8','--me2':'#4c6ef5','--bg1':'#0f172a','--bg2':'#131a33','--bg3':'#1e1b4b','--ink':'#f1f0ff','--mute':'#a5a3c8','--glass':'rgba(40,38,72,.55)','--glass2':'rgba(48,46,86,.8)','--stroke':'rgba(255,255,255,.12)','--other':'rgba(60,58,100,.8)'}}
};
let curTheme='def';
function applyThemeId(id){
 try{
 const t=(THEMES&&THEMES[id])||(THEMES&&THEMES.def);if(!t||!t.v)return;curTheme=id;
 const prev=THEMES[curTheme]||THEMES.def;
 Object.keys(THEMES).forEach(k=>Object.keys(THEMES[k].v).forEach(p=>document.documentElement.style.removeProperty(p)));
 Object.entries(t.v).forEach(([k,v])=>document.documentElement.style.setProperty(k,v));
 window.MC_THEME=id;
 }catch(e){try{console.warn('theme',e)}catch(_){}}
}
async function loadTheme(){
 try{const{data}=await sb.from('app_settings').select('key,value').in('key',['theme','announce']);
  (data||[]).forEach(r=>{
   if(r.key==='theme'&&r.value&&r.value.id)applyThemeId(r.value.id);
   if(r.key==='announce')window.MC_ANN=r.value||null;
  })}catch(e){}
}

/* ---------- contact aliases ---------- */
const aliases=()=>{try{return JSON.parse(localStorage.getItem('mc_alias')||'{}')}catch(e){return {}}};
function applyAliases(){try{const a=aliases();Object.keys(a).forEach(id=>{if(S.profiles&&S.profiles[id])S.profiles[id].name=a[id]});if(S.me&&a[S.me.id])S.me.name=a[S.me.id]}catch(e){}}
const _loadAll=window.loadAll;
if(_loadAll)window.loadAll=async function(){const r=await _loadAll.apply(this,arguments);applyAliases();return r};
function renameContact(p){
 const inp=h('input',{class:'inp',value:(aliases()[p.id]||p.name||''),placeholder:'الاسم اللي تحبه'});
 const s=sheet([h('h3',null,'✏️ تعديل الاسم'),h('div',{class:'note'},'@'+p.username+' — الاسم ده بيظهر عندك انت بس.'),
  inp,
  h('button',{class:'btn',onclick:()=>{const a=aliases();const v=inp.value.trim();
   if(!v){delete a[p.id]}else{a[p.id]=v}
   localStorage.setItem('mc_alias',JSON.stringify(a));
   if(S.profiles[p.id])S.profiles[p.id].name=v||S.profiles[p.id].username;
   s.close();applyAliases();route();toast(v?'اتحفظ الاسم':'رجّعنا الاسم الأصلي')}},'حفظ'),
  opt('↩️','رجّع الاسم الأصلي',()=>{const a=aliases();delete a[p.id];localStorage.setItem('mc_alias',JSON.stringify(a));s.close();applyAliases();route();toast('رجّعنا الاسم الأصلي')})]);
}

/* ---------- contacts list with rename ---------- */
window.viewContacts=function(){
 const list=[...S.contacts].map(i=>S.profiles[i]).filter(Boolean);
 mount(topbar('الناس',{actions:h('button',{class:'ibtn',onclick:()=>go('/add'),'aria-label':'إضافة جهة اتصال'},'➕')}),h('div',{class:'scroll'},
  list.length?list.map(p=>{const r=h('div',{class:'row glass'},av(p),
   h('div',{class:'grow'},h('div',{class:'t'},p.name||p.username),h('div',{class:'s'},'@'+p.username+(p.phone?' · '+p.phone:''))),
   h('button',{class:'ibtn',onclick:e=>{e.stopPropagation();renameContact(p)}},'✏️'),h('span',null,'💬'));
   r.onclick=async()=>{const{data,error}=await sb.rpc('start_dm',{other:p.id});if(error)return toast(error.message);await loadAll();go('/c/'+data)};return r})
  :h('div',{class:'note',style:{textAlign:'center',marginTop:'60px'}},'مفيش جهات اتصال. دوس ➕ وضيف حد برقمه أو اسم المستخدم.'),
  h('button',{class:'btn sec',onclick:()=>go('/group/new')},'👥 مجموعة جديدة')),nav('contacts'));
};

/* ---------- add contact: hide admin + AI from discovery ---------- */
window.viewAdd=function(){
 const res=h('div',{id:'res'});const inp=h('input',{class:'inp',id:'q',placeholder:'رقم التليفون أو @اسم المستخدم',dir:'ltr'});
 const sug=h('div',{id:'sug'});
 const found=p=>h('div',{class:'row glass'},av(p),h('div',{class:'grow'},h('div',{class:'t'},p.name||p.username),h('div',{class:'s'},'@'+p.username+(p.phone?' · '+p.phone+' (غير مؤكد)':''))),S.contacts.has(p.id)?h('span',{class:'chip'},'مضاف'):h('button',{class:'chip on addb',onclick:async()=>{await sb.from('contacts').insert({owner_id:S.me.id,contact_id:p.id});S.contacts.add(p.id);S.profiles[p.id]=p;toast('تمت الإضافة');viewAdd()}},'إضافة'),h('button',{class:'chip',onclick:async()=>{const{data}=await sb.rpc('start_dm',{other:p.id});await loadAll();go('/c/'+data)}},'شات'));
 const go1=h('button',{class:'btn',id:'findb',onclick:async()=>{res.replaceChildren();const{data,error}=await sb.rpc('find_user',{q:inp.value.trim()});if(error)return toast(error.message);
  const rows=(data||[]).filter(p=>!isHidden(p));
  if(!rows.length)res.append(h('div',{class:'note',style:{textAlign:'center'}},'مفيش حد بالبيانات دي'));
  rows.forEach(p=>{S.profiles[p.id]=p;res.append(found(p))})}},'بحث');
 mount(topbar('إضافة جهة اتصال',{back:'/contacts'}),h('div',{class:'scroll'},h('div',{class:'card glass'},inp,go1,h('div',{class:'note'},'اكتب رقم الشخص (بصيغة دولية) أو اسم المستخدم بتاعه.')),res,h('div',{class:'note'},'ناس ممكن تعرفهم'),sug));
 sb.from('profiles').select('*').neq('id',S.me.id).eq('banned',false).limit(20).then(({data})=>{(data||[]).filter(p=>!S.contacts.has(p.id)&&!isHidden(p)).slice(0,8).forEach(p=>{S.profiles[p.id]=p;sug.append(found(p))})}).catch(()=>{});
};

/* ---------- hide admin + AI from stories strip ---------- */
const _storyStrip=window.storyStrip;
if(_storyStrip)window.storyStrip=function(){
 const el=_storyStrip();
 try{QA('.stry',el).forEach(n=>{const t=(n.innerText||'').trim();const hit=Object.values(S.profiles||{}).find(p=>isHidden(p)&&((p.name||'')===t||(p.username||'')===t));if(hit)n.remove()})}catch(e){}
 return el;
};

/* ---------- announcement banner ---------- */
function showAnnounce(){
 const a=window.MC_ANN;if(!a||!a.text)return;
 if(location.hash&&location.hash!=='#/'&&location.hash!=='')return;
 const sc=Q('.scroll');if(!sc||Q('.annbar',sc))return;
 if(localStorage.getItem('mc_ann')===String(a.at||a.text))return;
 const inner=h('div',{class:'grow'},h('b',null,'📢 إعلان من Mo Chat'),h('span',null,a.text));
 if(a.url)inner.append(h('a',{href:a.url,rel:'noopener',target:/^https?:/.test(a.url)?'_blank':null,style:{display:'block',marginTop:'6px',fontSize:'12.5px',fontWeight:'700',color:'var(--acc)',textDecoration:'none',borderBottom:'1px solid currentColor',paddingBottom:'1px'}},a.label||'افتح'));
 const bar=h('div',{class:'annbar glass'},inner,
  h('button',{'aria-label':'إغلاق',onclick:()=>{localStorage.setItem('mc_ann',String(a.at||a.text));bar.remove()}},'✕'));
 sc.prepend(bar);
}
window.addEventListener('hashchange',()=>setTimeout(showAnnounce,700));
setInterval(async()=>{
 try{
  const{data}=await sb.from('app_settings').select('value').eq('key','announce').maybeSingle();
  const a=(data&&data.value)||null;
  const same=JSON.stringify(a||null)===JSON.stringify(window.MC_ANN||null);
  if(same)return;
  window.MC_ANN=a;
  try{localStorage.removeItem('mc_ann')}catch(e){}
  document.querySelectorAll('.annbar').forEach(x=>x.remove());
  showAnnounce();
 }catch(e){}
},45000);

/* ---------- admin: themes, announcement, auto-reply text ---------- */
async function setSetting(k,v){const{error}=await sb.rpc('admin_set_setting',{k,v});if(error)return toast(error.message);toast('اتحفظ ✓');if(k==='theme')applyThemeId(v.id);if(k==='announce')window.MC_ANN=v}
function themePicker(){
 const s=sheet([h('h3',null,'🎨 ثيم التطبيق (لكل المستخدمين)'),h('div',{class:'note'},'الثيم بيتطبق على كل الشاشات لكل الناس.'),
  h('div',{class:'thsw'},Object.entries(THEMES).map(([id,t])=>h('div',{onclick:()=>{setSetting('theme',{id});s.close()}},h('i',{style:{background:`linear-gradient(135deg,${t.v['--acc']||'#6c5ce7'},${t.v['--acc2']||'#00b8d9'})`}}),t.n)))]);
}
function announceSheet(){
 const ta=h('textarea',{class:'inp',rows:3,placeholder:'نص الإعلان اللي هيظهر لكل المستخدمين'});
 const lu=h('input',{class:'inp',type:'url',placeholder:'لينك اختياري (https://…)',style:{marginTop:'8px'}});
 const ll=h('input',{class:'inp',type:'text',placeholder:'نص الزرار (اختياري) — مثال: افتح',style:{marginTop:'8px'}});
 const cur=window.MC_ANN||null;
 if(cur&&cur.text){ta.value=cur.text;if(cur.url)lu.value=cur.url;if(cur.label)ll.value=cur.label}
 const repub=()=>{const a=window.MC_ANN;if(!a||!a.text)return toast('مفيش إعلان حالي');
  const t=ta.value.trim()||a.text;const url=(lu.value||'').trim();const label=(ll.value||'').trim();
  if(url&&!/^https?:\/\//.test(url))return toast('اللينك لازم يبدأ بـ http');
  setSetting('announce',{text:t,url:url||null,label:label||null,at:Date.now()});s.close()};
 const s=sheet([h('h3',null,'📢 إشعار جماعي'),h('div',{class:'note'},'بيظهر لكل الناس مرة واحدة، وفيه إعلان واحد بس في نفس الوقت.'),ta,lu,ll,h('button',{class:'btn',onclick:()=>{const t=ta.value.trim();if(!t)return toast('اكتب النص');const url=(lu.value||'').trim();const label=(ll.value||'').trim();if(url&&!/^https?:\/\//.test(url))return toast('اللينك لازم يبدأ بـ http');setSetting('announce',{text:t,url:url||null,label:label||null,at:Date.now()});s.close()}} ,'نشر'),opt('🔁','إعادة نشر الإعلان الحالي',repub),opt('🗑️','إلغاء الإعلان الحالي',()=>{setSetting('announce',{text:'',at:Date.now()});s.close()})]);
}
const _viewAdmin=window.viewAdmin;
if(_viewAdmin)window.viewAdmin=async function(){
 await _viewAdmin.apply(this,arguments);
 try{
  if(!S.me.is_admin)return;
  const box=Q('#adm');if(!box)return;
  const card=h('div',{class:'card glass'},h('b',null,'أدوات الأدمن'),h('div',{class:'note'},'ثيم لكل التطبيق · إعلان للكل'),
   h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',marginTop:'8px'}},
    h('button',{class:'chip on',onclick:themePicker},'🎨 ثيم التطبيق'),
    h('button',{class:'chip on',onclick:announceSheet},'📢 إشعار جماعي')));
  box.append(card);
 }catch(e){}
};

/* ---------- install on the home screen (PWA, no APK) ---------- */
let _bip=null;
window.addEventListener('beforeinstallprompt',e=>{try{e.preventDefault()}catch(_){ }_bip=e;try{const r=document.getElementById('v10inst');if(r){const sp=r.querySelector('span');if(sp)sp.textContent='تثبيت'}}catch(_){}});
window.addEventListener('appinstalled',()=>{_bip=null;try{toast('تم تثبيت Mo Chat على الشاشة الرئيسية ✓')}catch(_){}});
function isStandalone(){try{return (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}catch(e){return false}}
function installSheet(){
 const steps=['١. افتح الموقع من كروم (مش من متصفح تاني).',
  '٢. دوس على ⁝ اللي فوق على اليمين.',
  '٣. اختار "إضافة إلى الشاشة الرئيسية" أو "تثبيت التطبيق".',
  '٤. افتحه من الأيقونة — هيفتح زي أي تطبيق، وبيشتغل من غير نت.'];
 const s=sheet([h('h3',null,'📲 ثبّت Mo Chat على الشاشة الرئيسية'),
  h('div',{class:'note'},isStandalone()?'متثبّت بالفعل على الجهاز ده ✓':'التطبيق بيشتغل من المتصفح، وبيشتغل أوفلاين كمان — التثبيت بس بيخليه يفتح في نافذة لوحده.'),
  ...steps.map(t=>h('div',{class:'note'},t)),
  h('button',{class:'btn',onclick:async()=>{
    if(_bip){try{_bip.prompt();await _bip.userChoice}catch(e){}_bip=null;s.close();return}
    toast('افتح قائمة كروم ⁝ واختار "إضافة إلى الشاشة الرئيسية"')}},'ثبّت التطبيق')]);
 return s;
}
window.mcInstallSheet=installSheet;
function installRow(){const st=isStandalone();
 return h('div',{class:'row glass',onclick:()=>installSheet()},
  h('div',{style:{fontSize:'22px'}},'📲'),
  h('div',{class:'grow'},h('div',{class:'t'},'ثبّت Mo Chat على الشاشة الرئيسية'),
   h('div',{class:'s'},st?'متثبّت بالفعل ✓':'يفتح زي تطبيق · بيشتغل أوفلاين')),
  h('span',null,st?'✓':'تثبيت'))}
const _viewSettings=window.viewSettings;
if(_viewSettings)window.viewSettings=function(){
 _viewSettings.apply(this,arguments);
 try{if(isNative())return;const sc=Q('.scroll');if(!sc||Q('#v10inst',sc))return;
  const row=installRow();row.id='v10inst';
  const first=Q('.card',sc)||sc.firstChild;
  if(first&&first.parentNode===sc)first.after(row);else sc.prepend(row)}catch(e){}
};

/* ---------- push token registration (native) ---------- */
async function initPush(){
 try{
  const P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;
  if(!isNative()||!P)return;
  let perm=await P.checkPermissions();
  if(perm.receive!=='granted')perm=await P.requestPermissions();
  if(perm.receive!=='granted')return;
  P.addListener('registration',async t=>{
   try{await sb.from('device_tokens').upsert({user_id:S.me.id,token:t.value,platform:'android',updated_at:new Date().toISOString()})}catch(e){}
  });
  P.addListener('registrationError',()=>{});
  try{await P.createChannel({id:'mochat_v2',name:'Mo Chat',description:'رسايل Mo Chat',importance:5,visibility:'public',sound:'default'})}catch(e){}
  P.addListener('pushNotificationReceived',n=>{try{toast('🔔 '+((n.title||'')+': '+(n.body||'')))}catch(e){}});
  P.addListener('pushNotificationActionPerformed',a=>{try{const c=a&&a.notification&&a.notification.data&&a.notification.data.conversation_id;if(c){loadAll().then(()=>go('/c/'+c)).catch(()=>{})}}catch(e){}});
  await P.register();
 }catch(e){}
}

window.MC_APPLY_THEME=applyThemeId;window.MC_ALIASES=applyAliases;window.MC_ADMIN={themePicker,announceSheet,renameContact,showAnnounce};

/* ---------- boot ---------- */
const _boot=window.boot;
if(_boot)window.boot=async function(){
 const r=await _boot.apply(this,arguments);
 try{applyAliases();await loadTheme();setTimeout(showAnnounce,900);initPush()}catch(e){}
 return r;
};
if(document.readyState!=='loading'){applyAliases();loadTheme().then(()=>setTimeout(showAnnounce,1200));setTimeout(initPush,2500)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadTheme()});
window.MC_THEME_API={ids:Object.keys(THEMES),names:Object.fromEntries(Object.entries(THEMES).map(([k,t])=>[k,t.n])),apply:applyThemeId,set:setSetting,current:()=>curTheme};
})();