/* Mo Chat v7 — the 9 upgrades
   1 smooth transitions  2 haptics  3 skeleton loaders  4 message animations
   5 glass depth  6 profile/story ring  7 faster list  8 image lazy-load  9 less data */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const M=window.MC7={haptics:true,anim:true,loading:false,seen:new Set(),delta:true,build:'v7'};
try{const c=JSON.parse(localStorage.getItem('mc_v7')||'{}');if(c.haptics===false)M.haptics=false}catch(e){}
const saveV7=()=>{try{localStorage.setItem('mc_v7',JSON.stringify({haptics:M.haptics}))}catch(e){}};

/* ---------- 2. haptics ---------- */
window.mcHaptic=function(k){
 if(!M.haptics)return;
 try{const p={tap:8,pick:14,send:[12],ok:[10,30,14],warn:[26,50,26]}[k]||10;if(navigator.vibrate)navigator.vibrate(p)}catch(e){}
};
document.addEventListener('click',ev=>{
 const t=ev.target&&ev.target.closest&&ev.target.closest('.bnav button,.chip,.ibtn,.fab,.opt,.send');
 if(t)mcHaptic('tap');
},true);

/* ---------- 3. skeleton loaders ---------- */
function skelList(n){
 return h('div',{class:'v7-skel',id:'v7skel'},Array.from({length:n||8},()=>h('div',{class:'v7-srow'},
  h('div',{class:'v7-sav sk'}),
  h('div',{class:'v7-sg'},h('div',{class:'sk v7-sline',style:{width:'62%'}}),h('div',{class:'sk v7-sline',style:{width:'38%'}})))));
}
function skelBubbles(n){
 return Array.from({length:n||6},(_,i)=>h('div',{class:'msg '+(i%2?'me':'ot')+' v7-sbub'},h('div',{class:'sk v7-sline',style:{width:(i%2?'58%':'72%')}}),h('div',{class:'sk v7-sline',style:{width:'30%'}})));
}
const _boot=window.boot;
window.boot=async function(){
 M.loading=true;M.t0=Date.now();
 try{const me=load('mc_me',null);
  if(me){try{mount(h('div',{class:'top glass'},h('h1',null,'Mo Chat'),h('div',{class:'sub'},'بيحمّل...')),h('div',{class:'scroll'},skelList(8)))}catch(e){}}}
 catch(e){}
 try{await _boot()}finally{M.loading=false;M.t1=Date.now()}
};

/* ---------- 1. smooth transitions ---------- */
const _mount=window.mount;
window.mount=function(...kids){
 _mount(...kids);
 const app=document.getElementById('app');if(!app)return;
 if(!M.anim||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let tops=[...app.children];
 if(tops.length===1&&tops[0].classList&&tops[0].classList.contains('mc2'))tops=[...tops[0].children];
 tops.forEach(el=>{
  if(!el||!el.classList)return;
  el.classList.remove('v7-in');void el.offsetWidth;el.classList.add('v7-in');
 });
};

/* ---------- 4. message animations ---------- */
function animMsgs(box,first){
 if(!M.anim||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const all=[...box.querySelectorAll('.msg[data-mid]')];
 let fresh=[];
 for(const el of all){const id=el.dataset.mid;if(!M.seen.has(id)){M.seen.add(id);fresh.push(el)}}
 if(M.seen.size>4000)M.seen=new Set(all.map(e=>e.dataset.mid));
 if(!fresh.length)return;
 if(first||fresh.length>8)fresh=fresh.slice(-3);
 fresh.forEach((el,i)=>{
  el.classList.add('v7-pop');
  el.style.animationDelay=(i*45)+'ms';
  el.addEventListener('animationend',()=>{el.classList.remove('v7-pop');el.style.animationDelay=''},{once:true});
 });
}

/* ---------- 8. image lazy-load ---------- */
let io=null;
function watchImg(img){
 const done=()=>{img.classList.remove('v7-wait');img.classList.add('v7-loaded')};
 if(img.complete&&img.naturalWidth)done();
 else{img.addEventListener('load',done,{once:true});img.addEventListener('error',()=>img.classList.remove('v7-wait'),{once:true})}
}
function lazyImgs(root){
 if(!root||!root.querySelectorAll)return;
 const vh=window.innerHeight||800;
 QA('img',root).forEach(img=>{
  if(img.dataset.v7)return;
  img.dataset.v7='1';img.decoding='async';img.loading='lazy';img.classList.add('v7-img');
  const src=img.getAttribute('src');if(!src)return;
  const r=img.getBoundingClientRect();
  if(r.top<vh*1.6&&r.bottom>-vh*0.6){watchImg(img);return}
  img.setAttribute('data-v7src',src);img.removeAttribute('src');img.classList.add('v7-wait');
  if(!io)io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);const s=t.getAttribute('data-v7src');if(s){t.setAttribute('src',s);watchImg(t)}})},{rootMargin:'500px'});
  io.observe(img);
 });
}

/* ---------- chat render hook: skeletons + animation + lazy ---------- */
const _rm=window.renderMsgs;
window.renderMsgs=function(first){
 _rm(first);
 const cid=S.cur&&S.cur.cid,box=Q('#msgs');
 if(!box)return;
 if(M.loading&&!(S.msgs[cid]||[]).length){box.replaceChildren(...skelBubbles(6));return}
 animMsgs(box,first);
 lazyImgs(box);
};

/* ---------- 6. profile / story polish ---------- */
function unseenFor(uid){
 try{return (S.stories||[]).some(s=>s.user_id===uid&&!S.seenStories.has(s.id)&&uid!==S.me.id)}catch(e){return false}
}
const _cAv=window.cAv;
window.cAv=function(cid,cls){
 const el=_cAv(cid,cls);
 try{
  const c=conv(cid);
  if(c&&!c.is_group){const o=other(cid);if(o&&unseenFor(o.id))el.classList.add('v7-ring')}
  else if(c&&c.is_group){const ms=(S.members[cid]||[]).filter(x=>x.user_id!==S.me.id);if(ms.some(x=>unseenFor(x.user_id)))el.classList.add('v7-ring')}
 }catch(e){}
 return el;
};
const _strip=window.storyStrip;
if(_strip)window.storyStrip=function(){
 const el=_strip();
 try{
  QA('.av',el).forEach(a=>{
   if(a.style.borderStyle==='dashed')return;
   a.classList.add('v7-ring');
   const bc=getComputedStyle(a).borderTopColor||'';
   if(/184,\s*182,\s*211/.test(bc))a.classList.add('v7-ring-seen');
  });
 }catch(e){}
 return el;
};
const _me=window.viewMe;
if(_me)window.viewMe=function(){
 _me();
 try{const avEl=Q('.card .av.lg');if(avEl)avEl.classList.add('v7-ring','v7-ring-big')}catch(e){}
};

/* ---------- haptics on actions ---------- */
const _send=window.sendMsg;
window.sendMsg=async function(cid,o,fid){const r=await _send(cid,o,fid);mcHaptic('send');return r};
const _react=window.react;
window.react=async function(m,e){const r=await _react(m,e);mcHaptic('pick');return r};
const _menu=window.msgMenu;
if(_menu)window.msgMenu=function(m,cid){mcHaptic('pick');return _menu(m,cid)};

/* ---------- settings row for haptics ---------- */
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs();
 try{
  const sc=Q('.scroll');
  if(sc&&!Q('#v7hapt',sc)){
   const row=srow('📳','اهتزاز عند اللمس','اهتزاز خفيف مع الإرسال والتفاعل',sw(M.haptics,v=>{M.haptics=v;saveV7();if(v)mcHaptic('ok')}));
   row.id='v7hapt';
   const call=QA('.row',sc).find(r=>r.innerText.indexOf('المكالمات')>=0);
   if(call)sc.insertBefore(row,call);else sc.append(row);
  }
 }catch(e){}
};

/* ---------- 9. less data: delta sync ---------- */
async function loadAllV7(){
 const{data:mem}=await sb.from('members').select('*, conversations(*)').eq('user_id',S.me.id);
 S.convs={};S.myMem={};(mem||[]).forEach(m=>{S.myMem[m.conversation_id]=m;S.convs[m.conversation_id]=m.conversations});
 const cids=Object.keys(S.convs);S.members={};
 let keep=null,since=null;
 if(M.delta&&S.msgs&&cids.length){
  let ok=true,minMax=null;
  for(const cid of cids){const a=S.msgs[cid];if(!a||!a.length){ok=false;break}const mx=T(a[a.length-1].created_at);if(minMax===null||mx<minMax)minMax=mx}
  if(ok&&minMax){keep=S.msgs;since=new Date(minMax).toISOString()}
 }
 let mq;
 if(!cids.length)mq=Promise.resolve({data:[]});
 else{mq=sb.from('messages').select('*').in('conversation_id',cids);if(keep)mq=mq.gt('created_at',since);mq=mq.order('created_at',{ascending:false}).limit(keep?200:500)}
 const[allR,msR,stR,hdR,ctR,blR]=await Promise.all([
  cids.length?sb.from('members').select('*').in('conversation_id',cids):Promise.resolve({data:[]}),
  mq,
  sb.from('stars').select('message_id'),sb.from('hidden_messages').select('message_id'),
  sb.from('contacts').select('contact_id'),sb.from('blocks').select('blocked_id')]);
 (allR.data||[]).forEach(m=>(S.members[m.conversation_id]??=[]).push(m));
 if(keep){
  (msR.data||[]).forEach(m=>{const a=(S.msgs[m.conversation_id]??=[]);const i=a.findIndex(x=>x.id===m.id);if(i>=0)a[i]=m;else a.push(m)});
  for(const c in S.msgs)S.msgs[c].sort((x,y)=>T(x.created_at)-T(y.created_at));
  S.reacts=S.reacts||{};
 }else{
  S.msgs={};(msR.data||[]).reverse().forEach(m=>(S.msgs[m.conversation_id]??=[]).push(m));S.reacts={};
 }
 const ids=(msR.data||[]).map(m=>m.id);
 if(ids.length){const{data:r}=await sb.from('reactions').select('*').in('message_id',ids);
  (r||[]).forEach(x=>{const a=(S.reacts[x.message_id]??=[]).filter(y=>y.user_id!==x.user_id);a.push(x);S.reacts[x.message_id]=a})}
 S.stars=new Set((stR.data||[]).map(x=>x.message_id));S.hidden=new Set((hdR.data||[]).map(x=>x.message_id));
 S.contacts=new Set((ctR.data||[]).map(x=>x.contact_id));S.blocks=new Set((blR.data||[]).map(x=>x.blocked_id));
 await loadProfiles((allR.data||[]).map(m=>m.user_id),true);
 await loadProfiles([...S.contacts]);
 cacheBoot();markDelivered();
 if(window.afterLoad)await afterLoad();
}
window.loadAll=loadAllV7;


/* ---------- 9b. smaller uploads (images ~30% lighter) ---------- */
const _cmp=window.compress;
if(_cmp)window.compress=function(file,max,q){
 const m=Math.min(max||1080,1080), qq=Math.min(q||.72,.72);
 return _cmp(file,m,qq);
};

/* ---------- test hook ---------- */
window.mcLazyImgs=lazyImgs;

/* ---------- 7. list render hook: keep scroll + lazy avatars ---------- */
const _rl=window.renderList;
if(_rl)window.renderList=function(soft){
 const sc=Q('.scroll');const top=sc?sc.scrollTop:0;
 _rl(soft);
 if(soft&&sc)sc.scrollTop=top;
};
})();
