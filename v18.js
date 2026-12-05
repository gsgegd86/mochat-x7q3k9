/* Mo Chat v18 — colour studio, per-chat wallpaper, scheduled send */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

/* ---------- colour helpers ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const lum=h=>{const[r,g,b]=hex(h);return .2126*lin(r)+.7152*lin(g)+.0722*lin(b)};
const ratio=(a,b)=>{const L1=lum(a),L2=lum(b);return ((Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05))};
const hsl=(h,s,l)=>{h=((h%360)+360)%360;s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));const to=x=>Math.round(255*f(x)).toString(16).padStart(2,'0');return '#'+to(0)+to(8)+to(4)};

/* ---------- colour studio ---------- */
const PRESETS=[
 {id:'purple',n:'بنفسجي',h:252,s:70},
 {id:'ocean',n:'محيط',h:205,s:70},
 {id:'mint',n:'نعناع',h:160,s:62},
 {id:'sunset',n:'غروب',h:18,s:78},
 {id:'rose',n:'ورد',h:335,s:70},
 {id:'gold',n:'ذهبي',h:42,s:72},
 {id:'forest',n:'غابة',h:140,s:52},
 {id:'ink',n:'حبري',h:228,s:48}
];
function vars(h,s){
 const dark=(document.documentElement.dataset.theme==='dark');
 const bg=dark?'#14122b':'#efeafc';
 let l=dark?62:46,acc=hsl(h,s,l);
 let guard=0;
 while(ratio(acc,bg)<4.5&&guard++<40){l+=dark?1.5:-1.5;acc=hsl(h,s,Math.max(24,Math.min(78,l)))}
 const me1=hsl(h,Math.min(85,s+12),dark?52:48),me2=hsl(h+26,Math.min(88,s+16),dark?58:54);
 const ink=(ratio('#ffffff',me1)>ratio('#111111',me1)?'#ffffff':'#111111');
 const inkRatio=Math.max(ratio('#ffffff',me1),ratio('#111111',me1));
 return {acc,acc2:me2,me1,me2,ink,inkRatio,accRatio:ratio(acc,bg)};
}
const savedColor=()=>{try{return JSON.parse(localStorage.getItem('mc_color')||'null')}catch(e){return null}};
function applyColor(c,quiet){
 if(!c)return;
 const v=vars(c.h,c.s);
 const r=document.documentElement.style;
 r.setProperty('--acc',v.acc);r.setProperty('--acc2',v.acc2);
 r.setProperty('--me1',v.me1);r.setProperty('--me2',v.me2);
 r.setProperty('--me-ink',v.ink);
 r.setProperty('--bubble-r',(c.r||20)+'px');
 r.setProperty('--glass-blur',(c.blur||22)+'px');
 window.MC_CONTRAST={bubble:Math.round(v.inkRatio*10)/10,accent:Math.round(v.accRatio*10)/10};
 if(!quiet){localStorage.setItem('mc_color',JSON.stringify(c));toast('اتحفظ اللون ✓ تباين '+window.MC_CONTRAST.bubble+':1')}
}
function colorSheet(){
 const cur=savedColor()||{h:252,s:70,r:20,blur:22};
 let st=Object.assign({},cur);
 const prev=h('div',{class:'prev glass'},
  h('div',{class:'b1'},'رسالة منك — النص واضح دايمًا'),
  h('div',{class:'b2'},'رسالة من الطرف التاني'));
 const sw=h('div',{class:'csw'},PRESETS.map(p=>h('div',{style:{background:`linear-gradient(135deg,${hsl(p.h,p.s,46)},${hsl(p.h+26,p.s,54)})`},onclick:()=>{st.h=p.h;st.s=p.s;applyColor(st);paint()}},p.n)));
 const hs=h('input',{class:'slider',type:'range',min:0,max:360,value:st.h});
 const ss=h('input',{class:'slider',type:'range',min:30,max:90,value:st.s});
 const rs=h('input',{class:'slider',type:'range',min:6,max:26,value:st.r});
 const bs=h('input',{class:'slider',type:'range',min:6,max:34,value:st.blur});
 const info=h('div',{class:'note'});
 const paint=()=>{
  sw.querySelectorAll('div').forEach(d=>d.classList.remove('on'));
  info.textContent='تباين النص على الفقاعة: '+((window.MC_CONTRAST&&window.MC_CONTRAST.bubble)||'—')+':1 · على الخلفية: '+((window.MC_CONTRAST&&window.MC_CONTRAST.accent)||'—')+':1';
 };
 hs.oninput=()=>{st.h=+hs.value;applyColor(st);paint()};
 ss.oninput=()=>{st.s=+ss.value;applyColor(st);paint()};
 rs.oninput=()=>{st.r=+rs.value;applyColor(st);paint()};
 bs.oninput=()=>{st.blur=+bs.value;applyColor(st);paint()};
 const s=sheet([h('h3',null,'🎨 ستوديو الألوان'),
  h('div',{class:'note'},'اللون وشكل الفقاعات بيخصوك انت بس، والتطبيق بيحسب التباين تلقائيًا عشان النص يفضل مقروء.'),
  sw, h('div',{class:'note'},'درجة اللون'), hs, h('div',{class:'note'},'قوة اللون'), ss,
  h('div',{class:'note'},'شكل الفقاعات'), rs, h('div',{class:'note'},'تمويه الزجاج'), bs,
  info, prev,
  h('button',{class:'btn',onclick:()=>{applyColor(st);s.close()}},'حفظ'),
  opt('↩️','رجّع الافتراضي',()=>{localStorage.removeItem('mc_color');document.documentElement.style.cssText='';s.close();applyBest()})]);
 try{s.classList.add('mc-livepreview')}catch(e){}
 paint();
}

/* ---------- per-chat wallpaper ---------- */
const WALLS=[
 ['linear-gradient(135deg,#e8e4ff,#d4f3ff,#ffe3f1)','افتراضي'],
 ['linear-gradient(135deg,#ffecd2,#fcb69f)','دافئ'],
 ['linear-gradient(135deg,#a1c4fd,#c2e9fb)','سما'],
 ['linear-gradient(135deg,#d4fc79,#96e6a1)','نعناع'],
 ['linear-gradient(135deg,#fbc2eb,#a6c1ee)','وردي'],
 ['linear-gradient(135deg,#0f2027,#203a43,#2c5364)','ليلي'],
 ['linear-gradient(135deg,#fdfbfb,#ebedee)','رصاصي'],
 ['linear-gradient(135deg,#ff9a9e,#fecfef)','بلاش'],
 ['linear-gradient(135deg,#232526,#414345)','أسود']
];
const walls=()=>{try{return JSON.parse(localStorage.getItem('mc_wall')||'{}')}catch(e){return {}}};
const shared=()=>window.MC_SHARED||{};
function setWall(cid,w){const m=walls();if(w==null)delete m[cid];else m[cid]=w;localStorage.setItem('mc_wall',JSON.stringify(m));paintWall(cid)}
function paintWall(cid){
 const m=walls();let w=m[cid];
 if(!w&&shared()[cid])w=shared()[cid];
 const el=Q('.msgs');if(!el)return;
 if(!w){el.style.background='';el.style.backgroundSize='';return}
 el.style.background=(WALLS[w.i]||WALLS[0])[0];el.style.backgroundSize='cover';el.style.backgroundAttachment='local';
}
async function loadShared(){
 try{
  const ids=Object.keys(S.convs||{});if(!ids.length)return;
  const{data}=await sb.from('conv_custom').select('cid,wall').in('cid',ids);
  const map={};(data||[]).forEach(r=>{if(r.wall)map[r.cid]=r.wall});
  window.MC_SHARED=map;
  if(S.cur.cid)paintWall(S.cur.cid);
 }catch(e){}
}
async function setShared(cid,w){
 try{
  if(w==null)await sb.from('conv_custom').delete().eq('cid',cid);
  else await sb.from('conv_custom').upsert({cid,wall:w,by:S.me.id,updated_at:new Date().toISOString()});
  window.MC_SHARED=window.MC_SHARED||{};
  if(w==null)delete window.MC_SHARED[cid];else window.MC_SHARED[cid]=w;
  const body='🖼️ '+(S.me.name||'حد')+' غيّر خلفية الشات';
  await sb.from('messages').insert({id:crypto.randomUUID(),conversation_id:cid,sender_id:S.me.id,kind:'system',body,mentions:[],forwarded:false,view_once:false});
  await loadAll();refreshView();
 }catch(e){toast('المشاركة ماشتغلتش: '+e.message)}
}
function wallSheet(cid){
 const cur=walls()[cid]||shared()[cid]||{i:0,blur:0};
 let scope='me';
 const g=h('div',{class:'wall'},WALLS.map((w,i)=>h('div',{style:{background:w[0]},onclick:()=>{choose(i)}},w[1])));
 const scopeRow=h('div',{style:{display:'flex',gap:'8px',margin:'8px 0'}},
  h('button',{class:'chip on',id:'scme',onclick:()=>{scope='me';scopePaint()}},'👤 ليا لوحدي'),
  h('button',{class:'chip',id:'scall',onclick:()=>{scope='all';scopePaint()}},'👥 للطرفين'));
 function scopePaint(){const a=Q('#scme'),b=Q('#scall');if(a)a.className='chip'+(scope==='me'?' on':'');if(b)b.className='chip'+(scope==='all'?' on':'')}
 async function choose(i){
  const w={i,blur:cur.blur||0};
  if(scope==='all'){await setShared(cid,w)}else{setWall(cid,w);toast('اتغيرت ليك بس ✓')}
  sheetCloseAll();
 }
 const s=sheet([h('h3',null,'🖼️ خلفية الشات'),
  h('div',{class:'note'},'زي إنستجرام: تختارها ليك لوحدك، أو للطرفين وتظهر عنده كمان.'),scopeRow,g,
  opt('🧹','شيل الخلفية',async()=>{setWall(cid,null);if(scope==='all')await setShared(cid,null);s.close()})]);
 scopePaint();
}
function sheetCloseAll(){document.querySelectorAll('.sheet').forEach(s=>s.remove())}

/* ---------- scheduled send ---------- */
const sched=()=>{try{return JSON.parse(localStorage.getItem('mc_sched')||'[]')}catch(e){return []}};
const saveSched=q=>localStorage.setItem('mc_sched',JSON.stringify(q));
function addSched(cid,body,at){const q=sched();q.push({id:crypto.randomUUID(),cid,body,at});saveSched(q);toast('اتجدولت ✓ هتتبعت '+when(at))}
const when=t=>{const d=new Date(t);const s=Math.round((t-Date.now())/60000);if(s<60)return 'بعد '+s+' دقيقة';if(s<1440)return 'بعد '+Math.round(s/60)+' ساعة';return d.toLocaleString('ar-EG',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'numeric'})};
function schedSheet(cid){
 const ta=Q('#ta');
 const val=ta?ta.value.trim():'';
 const opts=[5,15,30,60,180,720];
 const s=sheet([h('h3',null,'⏰ إرسال في وقت محدد'),
  h('div',{class:'note'},val?('هتتبعت: "'+val.slice(0,60)+'"'):'اكتب الرسالة الأول في الشات وبعدين اختار الوقت.'),
  ...opts.map(m=>opt('⏱','بعد '+m+' دقيقة',()=>{if(!val)return toast('اكتب الرسالة الأول');
   addSched(cid,val,Date.now()+m*60000);
   saveDraft(cid,'');
   if(ta){clearTimeout(ta._dt);ta.value='';ta.style.height='auto'}
   s.close();buildComposer();try{refreshView()}catch(e){}armSched()}))]);
}
function schedList(){
 const q=sched();
 const s=sheet([h('h3',null,'⏰ رسايل مجدولة'),...(q.length?q.map(x=>h('div',{class:'row glass'},
   h('div',{class:'grow'},h('div',{class:'t'},(x.body||'').slice(0,40)),h('div',{class:'s'},when(x.at)+' · '+new Date(x.at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}))),
   h('button',{class:'ibtn',onclick:()=>{const qq=sched().filter(y=>y.id!==x.id);saveSched(qq);s.close();schedList()}},'✕')))
  :[h('div',{class:'note'},'مفيش رسايل مجدولة.')])]);
}
async function flush(){
 const q=sched();if(!q.length||!navigator.onLine)return;
 const keep=[];
 for(const x of q){
  if(x.at>Date.now()){keep.push(x);continue}
  try{await sendMsg(x.cid,{body:x.body},x.id);toast('اتبعتت الرسالة المجدولة ✓')}catch(e){keep.push(x)}
 }
 saveSched(keep);
}
function armSched(){
 try{
  const q=sched();clearTimeout(window.__schedT);
  if(!q.length)return;
  const next=Math.min(...q.map(x=>x.at));
  const d=Math.max(0,Math.min(next-Date.now(),2147000000));
  window.__schedT=setTimeout(()=>{Promise.resolve(flush()).then(()=>armSched(),()=>armSched())},d+150);
 }catch(e){}
}
window.MC_ARM_SCHED=armSched;
setInterval(flush,20000);
setTimeout(()=>{try{armSched()}catch(e){}},2500);
window.addEventListener('online',()=>setTimeout(flush,1500));

/* composer: add clock button */
const _bc=window.buildComposer;
if(_bc)window.buildComposer=function(){
 _bc.apply(this,arguments);
 try{
  const box=Q('#comp .comp')||Q('#comp');if(!box||box.querySelector('#schb'))return;
  const cid=S.cur.cid;
  const b=h('button',{class:'send',id:'schb','aria-label':'إرسال مجدول',style:{fontSize:'17px'},onclick:()=>schedSheet(cid)},'⏰');
  box.insertBefore(b,box.querySelector('.send'));
 }catch(e){}
};

/* hooks: wallpaper paint on chat render + settings/info rows */
const _rm=window.renderMsgs;
if(_rm)window.renderMsgs=function(){const r=_rm.apply(this,arguments);try{if(S.cur.cid)paintWall(S.cur.cid)}catch(e){}return r};

const _vi=window.viewInfo;
if(_vi)window.viewInfo=function(cid){
 _vi.apply(this,arguments);
 try{
  const sc=Q('.scroll');if(!sc)return;
  const c=conv(cid);const o=other(cid);
  const add=[];
  add.push(srow('🖼️','خلفية الشات','بتخصك انت',h('span'),()=>wallSheet(cid)));
  if(!c.is_group&&o)add.push(srow('✏️','تعديل اسم جهة الاتصال',(S.profiles[o.id]||{}).name||'',h('span'),()=>{const p=S.profiles[o.id];if(p&&window.MC_ADMIN)MC_ADMIN.renameContact(p)}));
  const anchor=sc.querySelector('.card.glass');
  if(anchor)add.forEach(r=>anchor.after(r));
 }catch(e){}
};

const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs.apply(this,arguments);
 try{
  const sc=Q('.scroll');if(!sc||Q('#v18color',sc))return;
  const rows=[
   srow('🎨','ستوديو الألوان','لونك وشكل الفقاعات',h('span'),colorSheet),
   srow('⏰','رسايل مجدولة',(sched().length||0)+' مستنية',h('span'),schedList)
  ];
  rows[0].id='v18color';
  const anchor=Q('#v11font',sc)||Q('#v10apk',sc)||Q('.card',sc);
  rows.forEach(r=>{if(anchor&&anchor.parentNode)anchor.after(r)});
 }catch(e){}
};

/* ---------- boot ---------- */
function applyBest(){applyColor(savedColor(),true)}
if(document.readyState!=='loading'){setTimeout(applyBest,900);setTimeout(loadShared,2500)}
const _boot=window.boot;
if(_boot)window.boot=async function(){const r=await _boot.apply(this,arguments);try{applyBest();flush()}catch(e){}return r};
window.MC_COLOR={applyColor,vars,colorSheet,wallSheet,schedSheet,schedList,flush,loadShared,setShared};
})();
