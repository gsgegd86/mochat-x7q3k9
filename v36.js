/* Mo Chat v36 — fonts across the whole app: self-hosted (works offline), Arabic + Persian,
   plus a genuinely thick face. Also asks Chrome for persistent storage so the offline copy
   is not evicted when the device runs low on space. */
(function(){
const KEY='mc_font3',WKEY='mc_fw3';
const F={
 sys:{n:'خط النظام',css:'system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif',sub:'خط الجهاز الافتراضي'},
 vazir:{n:'فازيرماتن',css:'"Vazirmatn",system-ui,sans-serif',sub:'عربي وفارسي · واضح ومريح'},
 cairo:{n:'القاهرة',css:'"Cairo",system-ui,sans-serif',sub:'عربي حديث · مناسب للعرض'},
 naskh:{n:'نسخ',css:'"Noto Naskh Arabic",serif',sub:'خط نسخ تقليدي للقراءة الطويلة'},
 lalezar:{n:'عريض جدًا',css:'"Lalezar",system-ui,sans-serif',sub:'خط تخين وواضح · عربي وفارسي'}
};
const WEIGHTS=[[300,'رفيع'],[400,'عادي'],[600,'نص عريض'],[700,'عريض'],[800,'أعرض']];
const cur=()=>localStorage.getItem(KEY)||'sys';
const curW=()=>+(localStorage.getItem(WKEY)||400);

function apply(){
 try{
  const id=cur(),f=F[id]||F.sys,w=curW();
  let st=document.getElementById('v36f');
  if(!st){st=document.createElement('style');st.id='v36f';document.head.append(st)}
  st.textContent='html{--mc-font:'+f.css+' !important;--mc-fw:'+String(w)+' !important}';
  /* v21 owns --mc-font through Google Fonts; keep it parked on the system stack so the
     old list can never fight this one, and so nothing tries to download a font offline */
  try{localStorage.setItem('mc_font','sys');localStorage.setItem('mc_fw','400')}catch(e){}
  window.MC_FONT3=id;
 }catch(e){}
}

function fontSheet(){
 let id=cur(),w=curW();
 const sample=()=>h('div',{class:'card glass',id:'v36prev'},
  h('div',{style:{fontSize:'18px',fontFamily:(F[id]||F.sys).css,fontWeight:String(w)}},'أبجد هوز حطي كلمن — Mo Chat 123'),
  h('div',{style:{fontSize:'15px',marginTop:'6px',fontFamily:(F[id]||F.sys).css,fontWeight:String(w)}},'فارسي: پ چ ژ گ ک ی'),
  h('div',{class:'note'},'ده شكل الخط على الكلام العادي والوزن اللي اخترته.'));
 const prevBox=h('div',null,sample());
 const list=h('div',null),wrow=h('div',{class:'mcfw'});
 function paint(){
  list.replaceChildren(...Object.entries(F).map(([k,f])=>h('div',{class:'row glass',onclick:()=>{id=k;localStorage.setItem(KEY,k);apply();paint()}},
   h('div',{class:'grow'},h('div',{class:'t',style:{fontFamily:f.css,fontWeight:String(w)}},f.n),
    h('div',{class:'s',style:{fontFamily:f.css,fontWeight:String(w)}},'أبجد هوز — پ چ ژ گ — 123')),
   h('span',{style:{fontWeight:800,color:'var(--acc)'}},id===k?'✓':''))));
  wrow.replaceChildren(...WEIGHTS.map(([v,n])=>h('button',{class:'chip'+(w===v?' on':''),onclick:()=>{w=v;localStorage.setItem(WKEY,String(v));apply();paint()}},n)));
  prevBox.replaceChildren(sample());
 }
 const s=sheet([h('h3',null,'🔤 الخط والوزن'),
  h('div',{class:'note'},'الخطوط دي جوه التطبيق نفسه — بتشتغل من غير نت، وبتدعم العربي والفارسي.'),
  prevBox,h('div',{class:'note'},'الوزن'),wrow,h('div',{class:'note'},'الخط'),list,
  opt('↩️','رجّع الافتراضي',()=>{localStorage.setItem(KEY,'sys');localStorage.setItem(WKEY,'400');apply();s.close();toast('رجع الخط الافتراضي ✓')})]);
 paint();
 return s;
}
window.MC_FONTS3={list:F,apply,sheet:fontSheet};

/* settings row: replaces v21's Google-Fonts row */
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 const r=_vs.apply(this,arguments);
 setTimeout(()=>{try{
  const sc=document.querySelector('#app .scroll');if(!sc||document.getElementById('v36font'))return;
  [...sc.querySelectorAll('.row')].forEach(x=>{if(/الخط والوزن/.test(x.innerText))x.remove()});
  const f=F[cur()]||F.sys;
  const row=srow('🔤','الخط والوزن',f.n+' · '+(WEIGHTS.find(x=>x[0]===curW())||WEIGHTS[1])[1],h('span'),fontSheet);
  row.id='v36font';
  const anchor=document.getElementById('v21priv');
  if(anchor&&anchor.parentNode)anchor.after(row);else sc.prepend(row);
 }catch(e){}},90);
 return r;
};
if(location.hash==='#/settings')setTimeout(()=>{try{window.viewSettings&&window.viewSettings()}catch(e){}},400);

apply();
document.addEventListener('hashchange',apply);
setTimeout(apply,1500);
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
/* a new service worker taking over must not leave the open tab on old files */
try{
 navigator.serviceWorker&&navigator.serviceWorker.addEventListener('controllerchange',()=>{
  try{if(sessionStorage.getItem('mc_sw_reloaded'))return;sessionStorage.setItem('mc_sw_reloaded','1')}catch(e){}
  setTimeout(()=>{try{location.reload()}catch(e){}},200);
 });
}catch(e){}
setTimeout(()=>{try{sessionStorage.removeItem('mc_sw_reloaded')}catch(e){}},20000);

})();
