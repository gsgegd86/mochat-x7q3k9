/* Mo Chat v26 — motion pack wiring: motion switch, image fade, header shrink,
   tab indicator, long-press origin, badge pulse. All guarded, never breaks the app. */
(function(){
const MKEY='mc_motion';
function motionOff(){try{return localStorage.getItem(MKEY)==='0'}catch(e){return false}}
function applyMotion(){try{document.documentElement.classList.toggle('no-motion',motionOff())}catch(e){}}
applyMotion();

const q=(s,r=document)=>r.querySelector(s);
const qa=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---- 3. image fade-in ---- */
function wireImg(img){
 if(!img||img.dataset.moWired)return;
 img.dataset.moWired='1';
 if(img.complete&&img.naturalWidth){img.classList.add('ld');return}
 img.addEventListener('load',()=>img.classList.add('ld'),{once:true});
 img.addEventListener('error',()=>img.classList.add('ld'),{once:true});
}
function sweepImgs(){try{qa('.msg img').forEach(wireImg)}catch(e){}}

/* ---- 4. header shrink on scroll ---- */
function wireScroll(sc){
 if(!sc||sc.dataset.moScroll)return;
 sc.dataset.moScroll='1';
 let last=0;
 sc.addEventListener('scroll',()=>{
  try{
   const y=sc.scrollTop, top=q('.top');
   if(!top)return;
   if(y>28&&y>last+2)top.classList.add('mini');
   else if(y<last-2||y<=10)top.classList.remove('mini');
   last=y;
  }catch(e){}
 },{passive:true});
}

/* ---- 8. bottom tab indicator ---- */
function placeInd(){
 try{
  const nav=q('.bnav'); if(!nav)return;
  let ind=q('.bnavInd',nav);
  if(!ind){ind=document.createElement('i');ind.className='bnavInd';nav.append(ind)}
  const on=q('button.on',nav); if(!on)return;
  const nr=nav.getBoundingClientRect(), br=on.getBoundingClientRect();
  const w=Math.min(br.width*.52,46);
  ind.style.width=w+'px';
  ind.style.transform='translateX('+(br.left-nr.left+(br.width-w)/2)+'px)';
 }catch(e){}
}

/* ---- 6. badge pulse when the count changes ---- */
function watchBadges(){
 try{
  qa('.badge').forEach(b=>{
   if(b.dataset.moB)return; b.dataset.moB='1';
   const txt=b.textContent;
   const mo=new MutationObserver(()=>{
    if(b.textContent!==txt&&b.textContent.trim()){
     b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
    }
   });
   mo.observe(b,{childList:true,characterData:true,subtree:true});
  });
 }catch(e){}
}

/* ---- 9. long-press menu grows from the touch point ---- */
['pointerdown','touchstart'].forEach(ev=>document.addEventListener(ev,function(e){
 try{
  const t=(e.touches&&e.touches[0])||e;
  const x=t.clientX||0,y=t.clientY||0;
  document.documentElement.style.setProperty('--ox',x+'px');
  document.documentElement.style.setProperty('--oy',y+'px');
 }catch(_){}
},{passive:true,capture:true}));

/* ---- 10. voice waveform follows playback ---- */
function wireVoices(){
 try{
  qa('.voice').forEach(v=>{
   if(v.dataset.moV)return; v.dataset.moV='1';
   const btn=q('button',v)||v;
   v.addEventListener('click',()=>{
    const a=q('audio',v)||document.querySelector('audio.playing');
    setTimeout(()=>{
     const playing=a?(!a.paused&&!a.ended):v.classList.contains('playing');
     v.classList.toggle('playing',!!playing);
     const w=q('.wv',v); if(w)w.classList.toggle('playing',!!playing);
    },120);
   },true);
  });
 }catch(e){}
}

/* ---- settings switch ---- */
function addRow(){
 try{
  const sc=q('.scroll'); if(!sc||document.getElementById('moRow'))return;
  if(!/الإعدادات/.test(document.body.innerText.slice(0,80)))return;
  const row=document.createElement('div');
  row.className='row glass'; row.id='moRow';
  const on=!motionOff();
  row.innerHTML='<div class="grow"><div class="t">الحركة والأنيميشن</div><div class="s">'+(on?'مفعّلة':'مقفولة — كل حاجة بتظهر على طول')+'</div></div><span>'+(on?'✨':'⏸')+'</span>';
  row.onclick=function(){
   try{localStorage.setItem(MKEY,motionOff()?'1':'0')}catch(e){}
   applyMotion(); row.remove(); addRow();
  };
  const rows=qa('.row',sc);
  const anchor=rows.find(r=>/قفل برقم سري|قفل التطبيق/.test(r.innerText));
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(row,anchor.nextSibling);
  else sc.append(row);
 }catch(e){}
}

/* ---- boot + observe ---- */
function boot(){
 sweepImgs(); qa('.scroll').forEach(wireScroll); placeInd(); watchBadges(); wireVoices(); addRow();
 try{
  const mo=new MutationObserver(()=>{
   sweepImgs(); qa('.scroll').forEach(wireScroll); placeInd(); watchBadges(); wireVoices();
  });
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){}
 try{
  const navMo=new MutationObserver(()=>placeInd());
  const nav=q('.bnav'); if(nav)navMo.observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
 }catch(e){}
 window.addEventListener('resize',placeInd);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,400));
else setTimeout(boot,400);
setTimeout(boot,1600);

const _vss=window.viewSettingsSub;
if(_vss)window.viewSettingsSub=function(){const r=_vss.apply(this,arguments);setTimeout(addRow,80);return r};
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){const r=_vs.apply(this,arguments);setTimeout(addRow,80);return r};
window.MCMOTION={apply:applyMotion,on:()=>!motionOff()};
})();
