/* Mo Chat v27 — branded boot loading state + settle-from-top entrance
   1) a branded cover stays up until the first real data is on screen (never an artificial wait)
   2) the chat list then settles down from the top: transform + opacity only, under 600ms total
   Respects the motion switch (mc_motion=0), prefers-reduced-motion, and offline cached boot. */
(function(){
 const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 const motionOn=()=>{
  if(RM)return false;
  try{if(window.MCMOTION&&typeof MCMOTION.on==='function'&&!MCMOTION.on())return false}catch(e){}
  try{if(document.documentElement.classList.contains('no-motion'))return false}catch(e){}
  return true;
 };
 const now=()=>((window.performance&&performance.now)?performance.now():Date.now());
 const T0=now();
 let ended=false,bootDone=false;

 const CSS='#mcLoad{position:fixed;inset:0;z-index:99998;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;'+
  'background:linear-gradient(160deg,#eef1ff,#fbf3ff 45%,#e6f7ff);font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;'+
  'transition:opacity .18s ease;opacity:1}'+
  '[data-theme=dark] #mcLoad{background:linear-gradient(160deg,#14122b,#0b1d33 60%,#2a0f2d)}'+
  '#mcLoad .lg{width:86px;height:86px;border-radius:26px;background:linear-gradient(135deg,#6c5ce7,#00b8d9);display:grid;place-items:center;'+
  'box-shadow:0 14px 34px rgba(90,70,180,.28);color:#fff;font-weight:800;font-size:34px}'+
  '#mcLoad .nm{font-size:20px;font-weight:800;color:#3b2f7a;letter-spacing:.3px}'+
  '[data-theme=dark] #mcLoad .nm{color:#e8e6ff}'+
  '#mcLoad .bar{width:120px;height:4px;border-radius:2px;background:rgba(120,110,190,.22);overflow:hidden}'+
  '#mcLoad .bar i{display:block;height:100%;width:40%;border-radius:2px;background:linear-gradient(90deg,#6c5ce7,#00b8d9);animation:mcRun 1.1s ease-in-out infinite}'+
  '#mcLoad.out{opacity:0;pointer-events:none}'+
  '@keyframes mcRun{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}'+
  '@keyframes mcSettle{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}'+
  '.mc-settle{animation:mcSettle .34s cubic-bezier(.2,.7,.2,1) both}'+
  '@media (prefers-reduced-motion:reduce){#mcLoad .bar i{animation:none}.mc-settle{animation:none}}';

 try{const st=document.createElement('style');st.id='mcLoadCss';st.textContent=CSS;document.head.appendChild(st)}catch(e){}

 function cover(){
  if(document.getElementById('mcLoad'))return;
  try{
   const el=document.createElement('div');el.id='mcLoad';
   el.innerHTML='<div class="lg">Mo</div><div class="nm">Mo Chat</div><div class="bar"><i></i></div>';
   (document.body||document.documentElement).appendChild(el);
  }catch(e){}
 }

 /* the list settles from the top, once, only when we actually reveal it */
 let settled=false;
 function settle(tries){
  if(settled||!motionOn())return;
  let rows=[];
  try{rows=[...document.querySelectorAll('#clist .row')].slice(0,12)}catch(e){}
  if(!rows.length){                       /* rows can land a tick after the reveal */
   if((tries||0)<8)setTimeout(()=>settle((tries||0)+1),50);
   return;
  }
  settled=true;
  const fast=(now()-T0)<400;               /* data beat the animation: keep it very short */
  const step=fast?10:22, dur=fast?240:340;
  rows.forEach((el,i)=>{
   el.style.animationDuration=dur+'ms';
   el.style.animationDelay=(i*step)+'ms';
   el.classList.add('mc-settle');
   el.addEventListener('animationend',()=>{
    el.classList.remove('mc-settle');el.style.animationDelay='';el.style.animationDuration='';
   },{once:true});
  });
 }

 function end(){
  if(ended)return;ended=true;
  const el=document.getElementById('mcLoad');
  settle();
  if(!el)return;
  el.classList.add('out');
  setTimeout(()=>{try{el.remove()}catch(e){}},220);
 }

 function realContentOnScreen(){
  try{
   if(document.querySelector('#clist .row'))return true;            /* real rows: cached boot or fresh */
   if(document.querySelector('#app .auth'))return true;              /* login / signup */
   if(document.querySelector('#app #msgs'))return true;              /* deep link straight into a chat */
   if(bootDone&&document.querySelector('#clist'))return true;        /* fetch finished, even if the list is empty */
  }catch(e){}
  return false;
 }

 cover();
 try{const sp=document.getElementById('splash');if(sp)sp.style.visibility='hidden'}catch(e){}

 /* boot finished = first data resolved (success or failure); it is a signal, never a delay */
 try{
  const b=window.boot;
  if(typeof b==='function'){
   window.boot=async function(){
    try{return await b.apply(this,arguments)}
    finally{bootDone=true}
   };
  }
 }catch(e){}

 /* reveal as soon as real content exists; safety net so a broken boot never traps him behind a cover */
 let tries=0;
 const iv=setInterval(()=>{
  tries++;
  if(realContentOnScreen()||tries>90){clearInterval(iv);end()}
 },50);
 setTimeout(()=>{clearInterval(iv);end()},4500);

 window.MC_LOAD={end:end,ready:()=>ended};
})();
