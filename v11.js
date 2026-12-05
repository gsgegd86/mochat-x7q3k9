/* Mo Chat v11 — font themes (personal + admin-wide) and report snapshots with admin review */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const APP_VER='40';window.MC_APP_VER=APP_VER;
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

/* ---------- fonts ---------- */
const FONTS={
 sys:{n:'خط النظام',css:'system-ui,-apple-system,"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif'},
 cairo:{n:'القاهرة',css:'"Cairo",system-ui,sans-serif'},
 tajawal:{n:'تجوّل',css:'"Tajawal",system-ui,sans-serif'},
 almarai:{n:'المراعي',css:'"Almarai",system-ui,sans-serif'},
 reem:{n:'ريم كوفي',css:'"Reem Kufi",system-ui,sans-serif'},
 amiri:{n:'أميري (نسخ)',css:'"Amiri",serif'},
 kufi:{n:'نوتو كوفي',css:'"Noto Kufi Arabic",system-ui,sans-serif'},
 rubik:{n:'روبيك',css:'"Rubik",system-ui,sans-serif'}
};
const GF='https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&family=Tajawal:wght@400;700&family=Almarai:wght@400;700&family=Reem+Kufi:wght@400;700&family=Amiri:wght@400;700&family=Noto+Kufi+Arabic:wght@400;700&family=Rubik:wght@400;600&display=swap';
function loadGF(){if(document.getElementById('mcgf'))return;const l=document.createElement('link');l.id='mcgf';l.rel='stylesheet';l.href=GF;document.head.append(l)}
function applyFont(id){
 const f=FONTS[id]||FONTS.sys;
 document.documentElement.style.setProperty('--mc-font',f.css);
 window.MC_FONT=id;
 if(id&&id!=='sys')loadGF();
}
const myFont=()=>localStorage.getItem('mc_font')||'';
function applyBestFont(){applyFont(myFont()||window.MC_GFONT||'sys')}
window.MC_APPLY_FONT=applyFont;
function fontSheet(admin){
 const s=sheet([h('h3',null,admin?'🔤 خط التطبيق (لكل المستخدمين)':'🔤 خط التطبيق'),
  h('div',{class:'note'},admin?'الخط ده هيبقى الافتراضي لكل الناس، وكل واحد يقدر يغيّره من الإعدادات.':'بيتطبق على كل الشاشات.'),
  ...Object.entries(FONTS).map(([id,f])=>h('div',{class:'row glass',onclick:()=>{
    if(admin){sb.rpc('admin_set_setting',{k:'font',v:{id}}).then(({error})=>{if(error)return toast(error.message);window.MC_GFONT=id;toast('اتحفظ ✓');s.close()})}
    else{localStorage.setItem('mc_font',id);applyFont(id);s.close();toast('اتغيّر الخط ✓')}
   }},h('div',{class:'grow'},h('div',{class:'t',style:{fontFamily:f.css}},f.n),h('div',{class:'s',style:{fontFamily:f.css}},'أبجد هوز — Mo Chat 123')),
   h('span',{style:{fontWeight:800,color:'var(--acc)'}},((admin?window.MC_GFONT:myFont())||'sys')===id?'✓':'')))]);
}

/* ---------- personal setting row ---------- */
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs.apply(this,arguments);
 try{const sc=Q('.scroll');if(!sc||Q('#v11font',sc))return;
  const row=srow('🔤','خط التطبيق',(FONTS[myFont()||window.MC_GFONT||'sys']||FONTS.sys).n,h('span'),()=>fontSheet(false));row.id='v11font';
  const anchor=Q('#v10apk',sc)||Q('.card',sc);
  if(anchor&&anchor.parentNode)anchor.after(row);else sc.prepend(row)}catch(e){}
};

/* ---------- admin card: global font ---------- */
const _va=window.viewAdmin;
if(_va)window.viewAdmin=async function(){
 await _va.apply(this,arguments);
 try{
  if(!S.me.is_admin||(S.cur.tab&&S.cur.tab!=='dash'))return;
  const box=Q('#adm');if(!box||Q('#v11adm',box))return;
  const bar=h('div',{class:'card glass',id:'v11adm'},h('b',null,'الخط'),h('div',{class:'note'},'اختار خط لكل التطبيق لكل المستخدمين.'),
   h('button',{class:'chip on',style:{marginTop:'8px'},onclick:()=>fontSheet(true)},'🔤 خط التطبيق'));
  box.append(bar);
 }catch(e){}
};

/* ---------- report snapshot ---------- */
function convFor(uid){return Object.keys(S.convs).find(c=>!conv(c).is_group&&other(c)&&other(c).id===uid)}
function snap(cid,mid){
 const msgs=(S.msgs[cid]||[]);
 let i=mid?msgs.findIndex(m=>m.id===mid):-1;
 if(i<0)i=msgs.length-1;
 const part=msgs.slice(Math.max(0,msgs.length-300));
 return part.map(m=>({id:m.id,sender_id:m.sender_id,name:(S.profiles[m.sender_id]&&(S.profiles[m.sender_id].name||S.profiles[m.sender_id].username))||'',kind:m.kind||'text',body:(m.deleted_for_all?'[اتحذفت] ':'')+(m.body||'').slice(0,600),media_url:m.media_url||null,created_at:m.created_at,deleted:!!m.deleted_for_all,reported:m.id===mid}));
}
window.reportSheet=function(uid,mid){
 const s=sheet([h('h3',null,'إبلاغ'),h('div',{class:'note'},'البلاغات بتراجعها إدارة Mo Chat. هيتبعت مع البلاغ المحادثة كلها (حتى الرسائل اللي اتحذفت بعد كده)، وبتراجعها الإدارة بس.'),
  ...['رسائل مزعجة','محتوى مسيء','انتحال شخصية','سبب آخر'].map(r=>opt('🚩',r,async()=>{
   s.close();toast('جاري إرسال البلاغ...');
   const cid=convFor(uid);const sn=cid?snap(cid,mid):[];
   let{error}=await sb.from('reports').insert({reporter_id:S.me.id,reported_id:uid,message_id:mid||null,reason:r,snapshot:sn});
   if(error&&/snapshot/.test(error.message||'')){const r2=await sb.from('reports').insert({reporter_id:S.me.id,reported_id:uid,message_id:mid||null,reason:r});error=r2.error}
   toast(error?('البلاغ مابعتش: '+error.message):'تم إرسال البلاغ للأدمن ✓')
  }))]);
};

/* ---------- admin: report details + warn ---------- */
async function warnUser(u){
 const{data,error}=await sb.rpc('start_dm',{other:u.id});
 if(error||!data)return toast(error?error.message:'البلاغ مابعتش');
 const body='⚠️ تحذير من إدارة Mo Chat: الرسائل أو السلوك اللي اتبعت مخالف. لو اتكرر الحساب هيتحظر.';
 const{error:e2}=await sb.from('messages').insert({id:crypto.randomUUID(),conversation_id:data,sender_id:S.me.id,kind:'text',body,mentions:[],forwarded:false,view_once:false});
 toast(e2?e2.message:'اتبعت التحذير ✓');
}
const _va2=window.viewAdmin;
if(_va2)window.viewAdmin=async function(){
 await _va2.apply(this,arguments);
 try{
  if(!S.me.is_admin||S.cur.tab!=='reports')return;
  const box=Q('#adm');if(!box||Q('#v11reps',box))return;
  const{data:reps}=await sb.from('reports').select('*').order('created_at',{ascending:false}).limit(30);
  const withSnap=(reps||[]).filter(r=>Array.isArray(r.snapshot)&&r.snapshot.length);
  if(!withSnap.length)return;
  const wrap=h('div',{id:'v11reps'},h('div',{class:'note',style:{margin:'10px 4px 4px'}},'🔎 تفاصيل البلاغات (الرسائل اللي اتبعتت مع البلاغ)'));
  withSnap.forEach(r=>{
   const u=S.profiles[r.reported_id]||{};
   const card=h('div',{class:'card glass'},h('b',null,'🚩 '+r.reason+(r.status!=='open'?' · '+(r.status==='handled'?'اتعالج':'اتجاهل'):'')),
    h('div',{class:'note'},'المُبلَّغ عنه: '+(u.name||u.username||'؟')+(u.username?' · @'+u.username:'')+' · '+ago(r.created_at)),
    h('div',{class:'snap'},(r.snapshot||[]).map(m=>h('div',{class:'sb'+(m.reported?' rep':'')+(m.sender_id===S.me.id?' me':'')},
      h('div',{class:'sw'},(m.name||'؟')+(m.reported?' · المُبلَّغ عنها':'')),
      m.kind==='image'&&m.media_url?h('img',{src:m.media_url,style:{maxWidth:'150px',borderRadius:'10px'}}):h('div',null,m.body||('['+m.kind+']'))))),
    h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',marginTop:'8px'}},
     h('button',{class:'chip',onclick:()=>{const u=S.profiles[r.reported_id]||{id:r.reported_id,username:'؟'};if(window.userSheet)userSheet(u)}},'👤 الحساب'),
     h('button',{class:'chip on',onclick:async()=>{await warnUser({id:r.reported_id});await sb.from('reports').update({status:'handled'}).eq('id',r.id);viewAdmin()}},'⚠️ تحذير'),
     h('button',{class:'chip',onclick:async()=>{if(!confirm('حظر الحساب؟'))return;await sb.rpc('admin_set_banned',{uid:r.reported_id,b:true});await sb.from('reports').update({status:'handled'}).eq('id',r.id);viewAdmin()}},'⛔ حظر'),
     h('button',{class:'chip',onclick:async()=>{await sb.from('reports').update({status:'dismissed'}).eq('id',r.id);viewAdmin()}},'تجاهل')));
   wrap.append(card);
  });
  box.append(wrap);
 }catch(e){}
};

/* ---------- theme load extension: global font ---------- */
const _boot=window.boot;
if(_boot)window.boot=async function(){
 const r=await _boot.apply(this,arguments);
 try{
  const{data}=await sb.from('app_settings').select('value').eq('key','font').maybeSingle();
  if(data&&data.value&&data.value.id){window.MC_GFONT=data.value.id;applyBestFont()}
  else applyBestFont();
 }catch(e){applyBestFont()}
 return r;
};
if(document.readyState!=='loading')setTimeout(()=>{applyBestFont()},1200);
})();
