/* Mo Chat v21 — batch: privacy switches, fonts+weights, bubbles, wallpaper image, media viewer,
   voice chaining, arrival flash, style share, live location, chat PDF, admin alerts */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const L=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const SV=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S2=()=>S.settings;
const setS=(k,v)=>{S.settings[k]=v;saveSettings()};

/* ================= 1. privacy: read receipts + typing ================= */
const _tick=window.tick;
window.tick=function(m,cid){try{if(S.settings.hideRead)return null}catch(e){}return _tick.apply(this,arguments)};

const _sendTyping=window.sendTyping;
window.sendTyping=function(cid,k){try{if(S.settings.hideTyping)return}catch(e){}return _sendTyping.apply(this,arguments)};

const _markRead=window.markRead;
window.markRead=async function(cid){
 if(!S.settings.hideRead)return _markRead.apply(this,arguments);
 try{const l=lastMsg(cid);if(!l)return;const m=L('mc_read',{});m[cid]=l.created_at;SV('mc_read',m);
  if(S.myMem[cid])S.myMem[cid].last_read_at=l.created_at}catch(e){}
};
function applyLocalRead(){
 if(!S.settings.hideRead)return;
 try{const m=L('mc_read',{});for(const cid in m){if(S.myMem[cid]&&T(m[cid])>T(S.myMem[cid].last_read_at))S.myMem[cid].last_read_at=m[cid]}}catch(e){}
}
const _loadAll=window.loadAll;
if(_loadAll)window.loadAll=async function(){const r=await _loadAll.apply(this,arguments);applyLocalRead();return r};

function privacySheet(){
 const st=S2();
 const s=sheet([h('h3',null,'🔐 الخصوصية'),
  h('div',{class:'note'},'العلامات والمؤشرات اللي بتظهر للطرف التاني.'),
  srow('✓✓','إخفاء علامات القراءة','مفيش ✓✓ هتظهر، ومش هيتقال إنك قريت',sw(!!st.hideRead,v=>{setS('hideRead',v);refreshView()})),
  srow('⌨️','إخفاء مؤشر الكتابة','مش هيظهر إنك بتكتب',sw(!!st.hideTyping,v=>{setS('hideTyping',v);refreshView()})),
  h('div',{class:'note'},'لو خفيت علامات القراءة، اللي قدامك مش هيشوف إنك قريت. إنت كمان مش هتشوف علاماتهم.')]);
 return s;
}

/* ================= 2. fonts + weight ================= */
const FONTS2={
 sys:{n:'خط النظام',css:'system-ui,-apple-system,"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif',w:[300,400,600,700]},
 cairo:{n:'القاهرة',css:'"Cairo",system-ui,sans-serif',w:[300,400,600,800]},
 tajawal:{n:'تجوّل',css:'"Tajawal",system-ui,sans-serif',w:[300,400,500,700]},
 almarai:{n:'المراعي',css:'"Almarai",system-ui,sans-serif',w:[300,400,700,800]},
 rubik:{n:'روبيك',css:'"Rubik",system-ui,sans-serif',w:[300,400,600,800]},
 kufi:{n:'نوتو كوفي',css:'"Noto Kufi Arabic",system-ui,sans-serif',w:[300,400,600,800]},
 reem:{n:'ريم كوفي',css:'"Reem Kufi",system-ui,sans-serif',w:[400,500,700]},
 amiri:{n:'أميري (نسخ)',css:'"Amiri",serif',w:[400,700]},
 naskh:{n:'نوتو نسخ',css:'"Noto Naskh Arabic",serif',w:[400,600,700]},
 messiri:{n:'المسيري',css:'"El Messiri",system-ui,sans-serif',w:[400,600,700]}
};
const GF2='https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;800&family=Tajawal:wght@300;400;500;700&family=Almarai:wght@300;400;700;800&family=Rubik:wght@300;400;600;800&family=Noto+Kufi+Arabic:wght@300;400;600;800&family=Reem+Kufi:wght@400;500;700&family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;600;700&family=El+Messiri:wght@400;600;700&display=swap';
function loadGF2(){if(document.getElementById('mcgf2'))return;const l=document.createElement('link');l.id='mcgf2';l.rel='stylesheet';l.href=GF2;document.head.append(l)}
const myFont2=()=>localStorage.getItem('mc_font')||'sys';
const myW=()=>+localStorage.getItem('mc_fw')||400;
function applyFont2(id,w){
 const f=FONTS2[id]||FONTS2.sys;const ww=w||myW();
 document.documentElement.style.setProperty('--mc-font',f.css);
 document.documentElement.style.setProperty('--mc-fw',String(ww));
 window.MC_FONT=id;window.MC_FW=ww;
 if(id&&id!=='sys')loadGF2();
}
const WEIGHTS=[[300,'رفيع'],[400,'عادي'],[600,'نص عريض'],[700,'عريض'],[800,'أعرض']];
function fontSheet2(){
 let id=myFont2(),w=myW();
 const prev=h('div',{class:'card glass',id:'fprev'},h('div',{style:{fontSize:'17px'}},'أبجد هوز حطي كلمن — Mo Chat 123'),h('div',{class:'note'},'ده شكل الخط والوزن على الكلام العادي.'));
 const list=h('div',null);
 const wrow=h('div',{class:'mcfw'});
 function paint(){
  list.replaceChildren(...Object.entries(FONTS2).map(([k,f])=>h('div',{class:'row glass',onclick:()=>{id=k;localStorage.setItem('mc_font',k);applyFont2(id,w);paint()}},
   h('div',{class:'grow'},h('div',{class:'t',style:{fontFamily:f.css,fontWeight:String(w)}},f.n),h('div',{class:'s',style:{fontFamily:f.css,fontWeight:String(w)}},'أبجد هوز — Mo Chat 123')),
   h('span',{style:{fontWeight:800,color:'var(--acc)'}},id===k?'✓':''))));
  wrow.replaceChildren(...WEIGHTS.map(([v,n])=>h('button',{class:'chip'+(w===v?' on':''),onclick:()=>{w=v;localStorage.setItem('mc_fw',String(v));applyFont2(id,w);paint()}},n)));
  prev.firstChild.style.fontFamily=(FONTS2[id]||FONTS2.sys).css;prev.firstChild.style.fontWeight=String(w);
 }
 const s=sheet([h('h3',null,'🔤 الخط والوزن'),
  h('div',{class:'note'},'اختار شكل الخط، وبعدين الوزن: رفيع أو عادي أو عريض. بيتطبق على كل الشاشات.'),
  prev,h('div',{class:'note'},'الوزن'),wrow,h('div',{class:'note'},'الخط'),list,
  opt('↩️','رجّع الافتراضي',()=>{localStorage.setItem('mc_font','sys');localStorage.setItem('mc_fw','400');applyFont2('sys',400);s.close()})]);
 paint();
}

/* ================= 3. bubble appearance ================= */
const BUBBLES=[['glass','زجاج (الافتراضي)'],['solid','مصمت'],['clear','أكثر شفافية'],['dark','أغمق'],['plain','بسيط بدون زجاج']];
function applyBubble(){document.documentElement.dataset.bubble=localStorage.getItem('mc_bubble')||'glass'}
function bubbleSheet(){
 const cur=localStorage.getItem('mc_bubble')||'glass';
 const s=sheet([h('h3',null,'🫧 شكل الفقاعات'),
  h('div',{class:'note'},'شكل فقاعات الرسائل عندك بس.'),
  ...BUBBLES.map(([k,n])=>h('div',{class:'row glass',onclick:()=>{localStorage.setItem('mc_bubble',k);applyBubble();s.close();toast('اتغيّر شكل الفقاعات ✓')}},
   h('div',{class:'grow'},h('div',{class:'t'},n)),h('span',{style:{fontWeight:800,color:'var(--acc)'}},cur===k?'✓':'')))]);
}

/* ================= 4. chat wallpaper image + blur/darken ================= */
const walls3=()=>L('mc_wall3',{});
function setWall3(cid,cfg){const m=walls3();if(cfg==null)delete m[cid];else m[cid]=cfg;SV('mc_wall3',m);paintBg()}
function paintBg(){try{
 const cid=S.cur&&S.cur.cid;const chat=Q('.chat');if(!chat)return;
 let lay=Q('#mc-bg',chat);
 const w=cid?walls3()[cid]:null;
 if(!w||!w.u){chat.classList.remove('mc-hasbg');if(lay)lay.remove();return}
 chat.classList.add('mc-hasbg');
 if(!lay){lay=h('div',{class:'mc-bglayer',id:'mc-bg'});chat.prepend(lay)}
 lay.style.backgroundImage='url("'+w.u+'")';
 lay.style.filter='blur('+(w.blur||0)+'px) brightness('+(1-(w.dark||0))+')';
 lay.style.transform='scale('+(1+Math.min(.06,(w.blur||0)/400))+')';
}catch(e){try{console.warn('bg',e)}catch(_){}}}
async function pickWall(cid){
 const inp=h('input',{type:'file',accept:'image/*',style:{display:'none'}});
 document.body.append(inp);
 inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;
  toast('جاري رفع الخلفية...');
  try{const b=await compress(f,1400,.82);const url=await upload(b,'jpg','image/jpeg');
   if(!url)return toast('الخلفية ماترفعتش');
   const cur=walls3()[cid]||{};setWall3(cid,{u:url,blur:cur.blur||0,dark:cur.dark||0});toast('اتحفظت الخلفية ✓');wallCtl(cid);
  }catch(e){toast('الخلفية ماترفعتش: '+e.message)}};
 inp.click();
}
function wallCtl(cid){
 const cur=walls3()[cid]||{u:'',blur:0,dark:0};
 const b=h('input',{class:'slider',type:'range',min:0,max:18,value:cur.blur||0});
 const d=h('input',{class:'slider',type:'range',min:0,max:80,value:Math.round((cur.dark||0)*100)});
 b.oninput=()=>{const w=walls3()[cid]||{};w.blur=+b.value;setWall3(cid,w)};
 d.oninput=()=>{const w=walls3()[cid]||{};w.dark=(+d.value)/100;setWall3(cid,w)};
 const s=sheet([h('h3',null,'🖼️ خلفية صورة للشات'),
  h('div',{class:'note'},'صورة من جهازك، والكلام يفضل مقروء فوقها. تقدر تغبّشها أو تغمّقها.'),
  opt('📷','اختار صورة من الجهاز',()=>{s.close();pickWall(cid)}),
  h('div',{class:'note'},'تمويه'),b,
  h('div',{class:'note'},'تغميق'),d,
  opt('🧹','شيل الخلفية',()=>{setWall3(cid,null);s.close();toast('اتشالت ✓')})]);
 s.classList.add('mc-livepreview');
 try{paintBg()}catch(e){}
}

/* ================= 5. arrival flash ================= */
const lastId={};
function flashCheck(){
 const cid=S.cur&&S.cur.cid;if(!cid)return;
 const a=vis(cid);const l=a[a.length-1];if(!l)return;
 const prev=lastId[cid];lastId[cid]=l.id;
 if(!prev||prev===l.id)return;
 if(l.sender_id===S.me.id)return;
 if(document.hidden)return;
 const box=Q('#msgs');if(!box)return;
 box.classList.remove('mc-flash');void box.offsetWidth;box.classList.add('mc-flash');
 setTimeout(()=>{try{box.classList.remove('mc-flash')}catch(e){}},950);
}

/* ================= 6. media viewer ================= */
function mediaList(cid){
 return vis(cid).filter(m=>!m.deleted_for_all&&((m.kind==='image'&&m.media_url)||(m.kind==='video'&&m.media_url)));
}
let vIdx=0,vList=[],vOv=null;
function openViewer(list,i){
 vList=list;vIdx=i;closeViewer();
 const m=list[vIdx];if(!m)return;
 const box=h('div',{class:'mc-viewer'});
 const close=()=>closeViewer();
 const media=m.kind==='video'
  ?h('video',{src:m.media_url,controls:true,autoplay:true,playsinline:true,muted:true})
  :h('img',{src:m.media_url});
 box.append(media,h('button',{class:'x',onclick:close},'✕'));
 if(list.length>1){
  box.append(h('button',{class:'nav l',onclick:e=>{e.stopPropagation();step(-1)}},'‹'),
   h('button',{class:'nav r',onclick:e=>{e.stopPropagation();step(1)}},'›'));
 }
 box.append(h('div',{class:'cap'},(vIdx+1)+' / '+list.length+(m.body&&!/^album:/.test(m.body)?' · '+m.body.slice(0,60):'')));
 let sx=0,sy=0;
 box.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 box.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx>0?-1:1)},{passive:true});
 box.addEventListener('click',e=>{if(e.target===box)close()});
 document.body.append(box);vOv=box;
 document.addEventListener('keydown',keyNav);
}
function step(d){if(!vList.length)return;vIdx=(vIdx+d+vList.length)%vList.length;openViewer(vList,vIdx)}
function keyNav(e){if(!vOv)return;if(e.key==='Escape')closeViewer();if(e.key==='ArrowLeft')step(1);if(e.key==='ArrowRight')step(-1)}
function closeViewer(){if(vOv){vOv.remove();vOv=null}document.removeEventListener('keydown',keyNav)}

/* ================= 7. voice bubble + autoplay chain ================= */
const voPlayed={};
window.voiceEl=function(m){
 const a=new Audio();a.preload=S.settings.datasaver?'none':'metadata';a.src=m.media_url;a.dataset.mcVid=m.id||'';let sp=1;
 const bars=[];for(let i=0;i<26;i++){bars.push(h('i',{style:{height:(6+Math.round(Math.abs(Math.sin((i+1)*(m.id?m.id.charCodeAt(i%8):1)))*15))+'px'}}))}
 const pl=h('div',{class:'pl',role:'button','aria-label':'تشغيل'},'▶');
 const wave=h('div',{class:'wv'},h('b',null,bars),h('i',{class:'pg'}));
 const pg=wave.querySelector('.pg');
 const lbl=h('span',{style:{fontSize:'12px'}},fmtDur(m.duration||0));
 const spb=h('button',{class:'sp'},'1x');
 function stopOthers(){QA('audio').forEach(x=>{if(x!==a)try{x.pause()}catch(e){}})}
 const root=h('div',{class:'voice','data-vid':m.id});
 const setPlaying=on=>{root.classList.toggle('on',!!on);pl.textContent=on?'⏸':'▶';pl.setAttribute('aria-label',on?'إيقاف مؤقت':'تشغيل')};
 let loadingVoice=false;
 async function ensureVoiceSrc(){
  if(a.dataset.mcReady==='1')return true;
  if(loadingVoice)return false;
  loadingVoice=true;
  try{
   let r=null;
   try{const c=await caches.open('mc-audio');r=await c.match(m.media_url)}catch(e){}
   if(!r){
    try{const n=await fetch(m.media_url,{mode:'cors'});if(n&&n.ok){r=n;try{const c=await caches.open('mc-audio');await c.put(m.media_url,n.clone())}catch(e){}}}catch(e){}
   }
   if(!r)return false;
   const b=await r.blob();
   if(!b.size)return false;
   a.src=URL.createObjectURL(b);
   a.dataset.mcReady='1';
   return true;
  }catch(e){return false}
  finally{loadingVoice=false}
 }
 pl.onclick=async ev=>{ev.stopPropagation();
  if(!a.paused){a.pause();return}
  stopOthers();
  if(a.dataset.mcReady!=='1'){
   pl.textContent='…';
   const ok=await ensureVoiceSrc();
   if(!ok){pl.textContent='▶';setPlaying(false);toast('الرسالة الصوتية دي محتاجة نت أول مرة عشان تتحمّل، وبعد كده بتشتغل أوفلاين');return}
   setPlaying(false);pl.textContent='▶';
  }
  a.play().then(()=>setPlaying(true)).catch(()=>{pl.textContent='▶';setPlaying(false);toast('مش قادر أشغّل الصوت على الجهاز ده')});};
 a.onerror=()=>{try{a.dataset.mcReady='';setPlaying(false);pl.textContent='▶'}catch(e){}};
 a.onplay=()=>{setPlaying(true);window.MC_PLAYING={cid:m.conversation_id,id:m.id}};
 a.onpause=()=>setPlaying(false);
 a.onended=()=>{setPlaying(false);pg.style.width='0';window.MC_PLAYING=null;autoNext(m)};
 a.ontimeupdate=()=>{const d=m.duration||a.duration||1;pg.style.width=Math.min(100,a.currentTime/d*100)+'%';lbl.textContent=fmtDur(a.currentTime)};
 let dragging=false;
 const dur=()=>m.duration||a.duration||0;
 const seekTo=ev=>{const r=wave.getBoundingClientRect();if(!r.width)return;const f=Math.min(1,Math.max(0,(ev.clientX-r.left)/r.width));const d=dur();if(d>0){try{a.currentTime=f*d}catch(e){}pg.style.width=(f*100)+'%';lbl.textContent=fmtDur(f*d)}};
 wave.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();dragging=true;try{wave.setPointerCapture(ev.pointerId)}catch(e){}seekTo(ev)});
 wave.addEventListener('pointermove',ev=>{if(!dragging)return;ev.stopPropagation();seekTo(ev)});
 wave.addEventListener('pointerup',ev=>{dragging=false;ev.stopPropagation()});
 wave.addEventListener('pointercancel',()=>{dragging=false});
 spb.onclick=ev=>{ev.stopPropagation();sp=sp===1?1.5:sp===1.5?2:1;a.playbackRate=sp;spb.textContent=sp+'x'};
 a.style.display='none';root.append(pl,wave,lbl,spb,a);
 return root;
};
function autoNext(m){
 const cid=m.conversation_id;const list=vis(cid).filter(x=>x.kind==='voice'&&!x.deleted_for_all&&x.media_url);
 const i=list.findIndex(x=>x.id===m.id);
 if(i<0||i>=list.length-1)return;
 const nx=list[i+1];
 setTimeout(()=>{
  const el=Q('[data-mid="'+nx.id+'"] .voice .pl');
  if(el){el.click();toast('▶ الرسالة الصوتية اللي بعدها')}
 },450);
}

/* ================= 8. style share + adopt ================= */
const STYLE_TAG='[[style]]',LOC_TAG='[[loc]]',LOCSTOP_TAG='[[locstop]]';
function myStyle(){try{return JSON.parse(localStorage.getItem('mc_color')||'null')||{h:252,s:70,r:20,blur:22}}catch(e){return {h:252,s:70,r:20,blur:22}}}
async function shareStyle(cid){
 const st=myStyle();
 const body=STYLE_TAG+JSON.stringify({h:st.h,s:st.s,r:st.r,blur:st.blur,name:(S.me.name||S.me.username||'')});
 await sendMsg(cid,{body});
 toast('اتبعت الستايل ✓');
}
function adoptStyle(cfg){
 try{
  if(window.MC_COLOR&&MC_COLOR.applyColor)MC_COLOR.applyColor({h:cfg.h,s:cfg.s,r:cfg.r,blur:cfg.blur});
  toast('اتطبق الستايل ✓');
 }catch(e){toast('الستايل ماتطبقش')}
}

/* ================= 9. live location ================= */
let live=null; /* {cid,id,exp,timer,expT,watch} — one session at a time, memory only */
function clearLive(){
 if(!live)return;
 try{clearInterval(live.timer)}catch(e){}
 try{clearTimeout(live.expT)}catch(e){}
 try{if(live.watch!=null)navigator.geolocation.clearWatch(live.watch)}catch(e){}
 live=null;
}
function liveActive(cid){
 try{return vis(cid).some(m=>m.sender_id===S.me.id&&typeof m.body==='string'&&m.body.startsWith(LOC_TAG))}catch(e){return false}
}
function locSheet(cid){
 if(liveActive(cid)||(live&&live.cid===cid&&live.exp>Date.now()))return toast('فيه مشاركة موقع شغالة في الشات ده. أوقفها الأول.');
 if(!navigator.geolocation)return toast('الجهاز مش بيدعم تحديد الموقع');
 const s=sheet([h('h3',null,'📍 مشاركة الموقع المباشر'),
  h('div',{class:'note'},'هيتبعت موقعك الحالي، ويتحدّث تلقائيًا، ويقف لوحده في آخر المدة.'),
  ...[15,30,60].map(min=>opt('⏱','مشاركة '+min+' دقيقة',()=>{s.close();startLive(cid,min)}))]);
}
function startLive(cid,min){
 if(live&&live.exp>Date.now())return toast('فيه مشاركة موقع شغالة دلوقتي — أوقفها الأول');
 clearLive();
 const id=crypto.randomUUID(),exp=Date.now()+min*60000;
 const payload=()=>({lat:live&&live.last?live.last.lat:null,lng:live&&live.last?live.last.lng:null,exp,min});
 live={cid,id,exp,last:null,timer:null,expT:null,watch:null};
 navigator.geolocation.getCurrentPosition(p=>{
  live.last={lat:p.coords.latitude,lng:p.coords.longitude};
  const row={id,conversation_id:cid,sender_id:S.me.id,kind:'text',body:LOC_TAG+JSON.stringify({lat:live.last.lat,lng:live.last.lng,exp,min}),view_once:false,file_size:null,mime:null,media_url:null,duration:null,reply_to:null,mentions:[],forwarded:false,expires_at:null};
  upsertMsg({...row,created_at:new Date().toISOString(),_pending:true});refreshView();
  sb.from('messages').insert(row).then(({error})=>{
   if(error&&!/duplicate/i.test(error.message||'')){toast('المشاركة مابدأتش: '+error.message);live=null;return}
   const arr=S.msgs[cid]||[];const i=arr.findIndex(x=>x.id===id);if(i>=0){arr[i]._pending=false;arr[i].created_at=arr[i].created_at||new Date().toISOString()}refreshView();
   startUpdates();
  }).catch(()=>{});
  toast('المشاركة بدأت — هتقف لوحدها بعد '+min+' دقيقة');
 },err=>{toast('مش قادر أجيب موقعك: '+err.message);live=null},{enableHighAccuracy:true,timeout:15000,maximumAge:10000});
 function startUpdates(){
  try{live.watch=navigator.geolocation.watchPosition(p=>{live.last={lat:p.coords.latitude,lng:p.coords.longitude}},()=>{},{enableHighAccuracy:true,maximumAge:20000})}catch(e){}
  live.expT=setTimeout(()=>{if(live&&live.id===id)stopLive(cid,id)},Math.max(0,exp-Date.now())+300);
  live.timer=setInterval(async()=>{
   if(!live||live.id!==id){clearLive();return}
   if(Date.now()>live.exp){stopLive(cid,id);return}
   if(!live.last)return;
   const body=LOC_TAG+JSON.stringify({lat:live.last.lat,lng:live.last.lng,exp,min});
   try{await sb.from('messages').update({body}).eq('id',id);const arr=S.msgs[cid]||[];const i=arr.findIndex(x=>x.id===id);if(i>=0){arr[i].body=body;refreshView()}}catch(e){}
  },20000);
 }
}
async function stopLive(cid,id){
 clearLive();   /* stops the watcher, the interval and the expiry timer */

 try{
  const arr=S.msgs[cid]||[];const m=arr.find(x=>x.id===id);
  if(m){let cfg={};try{cfg=JSON.parse((m.body||'').replace(LOC_TAG,''))}catch(e){}
   const body=LOCSTOP_TAG+JSON.stringify({lat:cfg.lat,lng:cfg.lng,stopped:true,min:cfg.min||0});
   m.body=body;await sb.from('messages').update({body}).eq('id',id);refreshView();
  }
 }catch(e){}
 toast('خلصت مشاركة الموقع');
}

/* ================= 10. chat PDF export ================= */
function pdfHTML(cid){
 const c=conv(cid),a=vis(cid);
 const rows=[];let day='';
 for(const m of a){
  if(m.kind==='system')continue;
  const d=dayLbl(m.created_at);
  if(d!==day){day=d;rows.push('<div class="day">'+esc(d)+'</div>')}
  const mine=m.sender_id===S.me.id;
  const p=S.profiles[m.sender_id]||{};
  const name=mine?'أنا':(p.name||p.username||'؟');
  let body='';
  if(m.deleted_for_all)body='<i>[اتحذفت]</i>';
  else if(m.kind==='image')body='<div class="mt">🖼️ صورة</div>'+(m.body&&!/^album:/.test(m.body)?'<div>'+esc(m.body)+'</div>':'');
  else if(m.kind==='voice')body='<div class="mt">🎤 رسالة صوتية · '+fmtDur(m.duration||0)+'</div>';
  else if(m.kind==='sticker')body='<div class="mt">🙂 ستيكر</div>';
  else if(m.kind==='file')body='<div class="mt">📎 '+esc(m.body||'ملف')+'</div>';
  else if(m.kind==='video')body='<div class="mt">🎬 فيديو</div>';
  else if(typeof m.body==='string'&&m.body.startsWith(STYLE_TAG))body='<div class="mt">🎨 ستايل ألوان</div>';
  else if(typeof m.body==='string'&&(m.body.startsWith(LOC_TAG)||m.body.startsWith(LOCSTOP_TAG)))body='<div class="mt">📍 موقع</div>';
  else body=esc(m.body||'').replace(/\n/g,'<br>');
  rows.push('<div class="b '+(mine?'me':'ot')+'"><div class="nm">'+esc(name)+'</div><div class="tx">'+body+'</div><div class="tm">'+tm(m.created_at)+'</div></div>');
 }
 const cnt=a.filter(m=>m.kind!=='system').length;
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+esc(title(cid))+' — Mo Chat</title>'
 +'<style>@page{size:A4;margin:14mm}body{font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif;color:#22203a;background:#fff;margin:0}'
 +'h1{font-size:20px;margin:0 0 2px}.sub{font-size:12px;color:#6b6880;margin-bottom:14px}'
 +'.day{text-align:center;font-size:11px;color:#6b6880;margin:14px 0 8px;border-bottom:1px dashed #d8d5ea;padding-bottom:4px}'
 +'.b{max-width:78%;padding:8px 11px;border-radius:14px;margin:6px 0;page-break-inside:avoid;border:1px solid #e6e3f3}'
 +'.b.me{margin-inline-start:auto;background:#efeaff;border-color:#ddd4ff}.b.ot{margin-inline-end:auto;background:#f6f7fb}'
 +'.nm{font-size:10.5px;color:#7b6cff;font-weight:700;margin-bottom:2px}.tx{font-size:12.5px;line-height:1.55;white-space:pre-wrap}'
 +'.tm{font-size:9.5px;color:#8b88a0;text-align:end;margin-top:3px}.mt{font-size:12px;color:#55527a}'
 +'.ft{margin-top:18px;font-size:10px;color:#9a97ad;text-align:center;border-top:1px solid #ece9f7;padding-top:8px}'
 +'</style></head><body><div class="mc-pdfwrap"><h1>'+esc(title(cid))+'</h1>'
 +'<div class="sub">Mo Chat · '+cnt+' رسالة · اتصدّر في '+new Date().toLocaleString('ar-EG')+'</div>'
 +rows.join('')+'<div class="ft">اتصدّر من Mo Chat</div></div></body></html>';
}
function exportPDF(cid){
 const html=pdfHTML(cid);
 try{
  const f=h('iframe',{style:{position:'fixed',width:'1px',height:'1px',opacity:'0',border:'0',inset:'0'}});
  document.body.append(f);
  const d=f.contentWindow.document;d.open();d.write(html);d.close();
  setTimeout(()=>{
   try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}
   setTimeout(()=>f.remove(),1500);
  },600);
  toast('اختار "حفظ كـ PDF" من نافذة الطباعة');
 }catch(e){
  const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));
  const a=h('a',{href:url,download:'mochat-'+(title(cid)||'chat')+'.html'});document.body.append(a);a.click();a.remove();
  toast('نزّلنا نسخة منظمة — افتحها واطبعها PDF');
 }
}

/* ================= 11. admin alerts ================= */
let admCh=null,admCount=0,admAt=0;
async function refreshAdminBadge(force){
 if(!S.me||!S.me.is_admin)return;
 if(!force&&Date.now()-admAt<60000)return;admAt=Date.now();
 try{const{count}=await sb.from('reports').select('id',{count:'exact',head:true}).eq('status','open');admCount=count||0}catch(e){return}
 paintAdminBadge();
}
function paintAdminBadge(){
 const nav=Q('.bnav');if(!nav)return;
 const btns=QA('button',nav);const b=btns[btns.length-1];if(!b)return;
 let e=b.querySelector('.mc-abadge');
 if(!admCount){if(e)e.remove();return}
 if(!e){e=h('span',{class:'mc-abadge'});b.append(e)}
 e.textContent=admCount>9?'9+':String(admCount);
}
function adminInit(){
 if(!S.me||!S.me.is_admin)return;
 refreshAdminBadge(true);
 try{
  if(admCh)sb.removeChannel(admCh);
  admCh=sb.channel('adm-alerts-'+S.me.id)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'reports'},()=>{
    admCount++;paintAdminBadge();
    toast('🚩 بلاغ جديد وصل — راجعه من لوحة الأدمن');
    if(navigator.vibrate)try{navigator.vibrate([40,60,40])}catch(e){}
   })
   .subscribe();
 }catch(e){}
}
const _viewAdmin=window.viewAdmin;
if(_viewAdmin)window.viewAdmin=async function(){
 const r=await _viewAdmin.apply(this,arguments);
 try{
  if(S.me.is_admin){refreshAdminBadge(true);
   const box=Q('#adm');
   if(box&&(S.cur.tab||'dash')==='dash'&&admCount>0&&!Q('#mc-admbar',box)){
    const bar=h('div',{class:'mc-adminbar',id:'mc-admbar'},'🚩 عندك '+admCount+' بلاغ مفتوح — دوس "البلاغات" للمراجعة');
    box.prepend(bar);
   }
   if(box&&S.cur.tab==='reports'){
    const{data:reps}=await sb.from('reports').select('id,reported_id').order('created_at',{ascending:false}).limit(50);
    const cards=QA('.card.glass',box).filter(c=>!c.closest('#v11reps'));
    (reps||[]).forEach((r,i)=>{
     const c=cards[i];if(!c||c.querySelector('[data-acc]'))return;
     const btn=h('button',{class:'chip','data-acc':'1',onclick:async ev=>{
      ev.stopPropagation();
      try{const{data:u}=await sb.from('profiles').select('*').eq('id',r.reported_id).maybeSingle();
       if(u&&window.userSheet)userSheet(u);else toast('مش لاقي الحساب')}catch(e){toast('الحساب مافتحش')}
     }},'👤 الحساب');
     const row=[...c.querySelectorAll('div')].find(d=>d.style&&d.style.display==='flex'&&d.style.gap);
     (row||c).append(btn);
    });
   }}
 }catch(e){}
 return r;
};

/* ================= 12. profile sheet: open a reported account reliably ================= */
const _userSheet=window.userSheet;
if(_userSheet)window.userSheet=async function(u){
 if(u&&u.id&&(!u.name&&!u.created_at)){
  try{const{data}=await sb.from('profiles').select('*').eq('id',u.id).maybeSingle();if(data)u=data}catch(e){}
 }
 return _userSheet.apply(this,arguments);
};

/* ================= 13. post-render decorations ================= */
function tileURL(lat,lng,z){z=z||15;const n=Math.pow(2,z);const x=Math.floor((lng+180)/360*n);const y=Math.floor((1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n);return 'https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png'}
function cardFor(m){
 if(typeof m.body!=='string')return null;
 if(m.body.startsWith(STYLE_TAG)){
  let cfg={};try{cfg=JSON.parse(m.body.slice(STYLE_TAG.length))}catch(e){}
  const pv=h('div',{class:'pv',style:{background:'linear-gradient(135deg,hsl('+(cfg.h||252)+' '+(cfg.s||70)+'% 46%),hsl('+((cfg.h||252)+26)+' '+(cfg.s||70)+'% 54%))'}},'رسالة منك');
  return h('div',{class:'mc-style'},h('div',null,'🎨 ستايل ألوان'+(cfg.name?' من '+cfg.name:'')),
   pv,
   h('button',{class:'mc-more',onclick:ev=>{ev.stopPropagation();adoptStyle(cfg)}},'استخدم الستايل ده'));
 }
 if(m.body.startsWith(LOC_TAG)||m.body.startsWith(LOCSTOP_TAG)){
  let cfg={};try{cfg=JSON.parse(m.body.replace(m.body.startsWith(LOC_TAG)?LOC_TAG:LOCSTOP_TAG,''))}catch(e){}
  const running=!!(live&&live.id===m.id&&live.exp>Date.now());
  const expired=!!(cfg.exp&&cfg.exp<Date.now());
  const stopped=m.body.startsWith(LOCSTOP_TAG)||expired||!running;
  const left=cfg.exp?Math.max(0,Math.round((cfg.exp-Date.now())/60000)):0;
  const mp=h('div',{class:'mp'},'📍',h('span',(cfg.lat?cfg.lat.toFixed(5)+', '+cfg.lng.toFixed(5):'موقعك')));
  const mapsURL=cfg.lat?('https://www.google.com/maps?q='+cfg.lat+','+cfg.lng):null;
  const preview=cfg.lat?h('div',{class:'mc-locmap',onclick:ev=>{ev.stopPropagation();window.open(mapsURL,'_blank')}},
    h('img',{src:tileURL(cfg.lat,cfg.lng),loading:'lazy',alt:''}),
    h('span',{class:'attr'},'© OpenStreetMap')):null;
  const head=running?h('span',{class:'live'},h('i'),'مشاركة موقع مباشرة · باقي '+left+' دقيقة')
   :h('b',null,expired?'📍 مشاركة موقع (خلصت)':'📍 آخر موقع معروف (متوقفة)');
  const kids=[h('div',null,head),mp];
  if(preview)kids.push(preview);
  if(cfg.lat)kids.push(h('button',{class:'mc-more',onclick:ev=>{ev.stopPropagation();window.open(mapsURL,'_blank')}},'افتح في الخرائط'));
  if(running&&m.sender_id===S.me.id)kids.push(h('button',{class:'mc-more',onclick:ev=>{ev.stopPropagation();stopLive(m.conversation_id,m.id)}},'إيقاف المشاركة'));
  return h('div',{class:'mc-loc'},...kids);
 }
 return null;
}
function decorate(){
 const cid=S.cur&&S.cur.cid;if(!cid)return;
 const box=Q('#msgs');if(!box)return;
 /* style + location cards */
 QA('.msg',box).forEach(el=>{
  if(el.dataset.mcCard)return;
  const m=msgBy(el,cid);if(!m)return;
  let card=null;try{card=cardFor(m)}catch(e){try{console.warn('card',e)}catch(_){}}if(!card)return;
  el.dataset.mcCard='1';
  el.replaceChildren(card,h('div',{class:'foot'},tm(m.created_at),m.sender_id===S.me.id&&tick(m,cid)));
 });
 /* hide typing indicator */
 if(S.settings.hideTyping){
  const sub=Q('#sub');
  if(sub&&/بيكتب|بيسجل/.test(sub.textContent||'')){
   const c=conv(cid);sub.textContent=c&&c.is_group?((S.members[cid]||[]).length+' أعضاء'):seenTxt(other(cid));
  }
 }
 /* media class */
 QA('.msg video',box).forEach(v=>v.classList.add('mc-vid'));
 paintBg();
}

/* capture-phase media click -> viewer */
function bindViewer(){
 const box=Q('#msgs');if(!box||box.dataset.mcView)return;
 box.dataset.mcView='1';
 box.addEventListener('click',ev=>{
  const t=ev.target;
  const cid=S.cur&&S.cur.cid;if(!cid)return;
  if(t&&t.tagName==='IMG'&&t.classList.contains('pic')){
   ev.preventDefault();ev.stopPropagation();
   const list=mediaList(cid);
   const mid=t.closest('.msg')&&t.closest('.msg').getAttribute('data-mid');
   const i=Math.max(0,list.findIndex(m=>m.id===mid));
   openViewer(list,i);
  }
 },true);
}

const _renderMsgs=window.renderMsgs;
window.renderMsgs=function(){
 const r=_renderMsgs.apply(this,arguments);
 try{decorate();bindViewer();flashCheck()}catch(e){}
 return r;
};

/* ================= 14. settings + info rows ================= */
const _viewSettings=window.viewSettings;
if(_viewSettings)window.viewSettings=function(){
 _viewSettings.apply(this,arguments);
 try{
  const sc=Q('.scroll');if(!sc||Q('#v21priv',sc))return;
  const old=Q('#v11font',sc);if(old)old.remove();
  const rows=[
   srow('🔐','الخصوصية','علامات القراءة ومؤشر الكتابة',h('span'),privacySheet),
   srow('🔤','الخط والوزن',(FONTS2[myFont2()]||FONTS2.sys).n+' · '+(WEIGHTS.find(w=>w[0]===myW())||WEIGHTS[1])[1],h('span'),fontSheet2),
   srow('🫧','شكل الفقاعات',(BUBBLES.find(b=>b[0]===(localStorage.getItem('mc_bubble')||'glass'))||BUBBLES[0])[1],h('span'),bubbleSheet),
   srow('💾','نسخة احتياطية للإعدادات','استرجاع إعداداتك على أي جهاز',h('span'),()=>{window.MC_BACKUP?MC_BACKUP.sheet():toast('غير متاح')})
  ];
  rows[0].id='v21priv';
  const anchor=Q('#v10apk',sc)||Q('.card',sc);
  rows.forEach(r=>{if(anchor&&anchor.parentNode)anchor.after(r)});
 }catch(e){}
};
const _viewInfo=window.viewInfo;
if(_viewInfo)window.viewInfo=function(cid){
 _viewInfo.apply(this,arguments);
 try{
  const sc=Q('.scroll');if(!sc||Q('#v21info',sc))return;
  const anchor=sc.querySelector('.card.glass');if(!anchor)return;
  const add=[
   srow('🖼️','خلفية صورة للشات','صورة من جهازك + تمويه وتغميق',h('span'),()=>wallCtl(cid)),
   srow('📄','تصدير الشات PDF','منظم وجاهز للطباعة',h('span'),()=>exportPDF(cid)),
   srow('📍','مشاركة الموقع المباشر','١٥ / ٣٠ / ٦٠ دقيقة ويقف لوحده',h('span'),()=>locSheet(cid)),
   srow('🎨','مشاركة ستايل الألوان','ابعته للطرف التاني يطبقه بضغطة',h('span'),()=>shareStyle(cid))
  ];
  add[0].id='v21info';
  add.forEach(r=>anchor.after(r));
 }catch(e){}
};

/* ================= 15. boot ================= */
function applyAll(){try{applyBubble();applyFont2(myFont2(),myW());applyLocalRead()}catch(e){}}
if(document.readyState!=='loading')setTimeout(applyAll,700);
const _boot=window.boot;
if(_boot)window.boot=async function(){
 const r=await _boot.apply(this,arguments);
 try{applyAll();adminInit()}catch(e){}
 return r;
};
const _route=window.route;
if(_route)window.route=function(){
 const r=_route.apply(this,arguments);
 try{setTimeout(()=>{paintBg();bindViewer();paintAdminBadge()},60)}catch(e){}
 return r;
};
window.addEventListener('beforeunload',()=>{try{clearLive()}catch(e){}});
const _bootLoc=window.boot;
if(_bootLoc)window.boot=async function(){
 try{clearLive()}catch(e){}   /* a reload never resumes a share */
 return _bootLoc.apply(this,arguments);
};
window.MC_V21={clearLive,liveState:()=>live?{cid:live.cid,exp:live.exp,hasWatch:live.watch!=null}:null,privacySheet,fontSheet2,bubbleSheet,wallCtl,pickWall,exportPDF,pdfHTML,shareStyle,locSheet,startLive,stopLive,openViewer,applyFont2,applyBubble,myStyle};
})();
