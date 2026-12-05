/* Mo Chat v31 — swipe a message to reply. Horizontal drag with a small hint that grows,
   release past the threshold and the composer opens in reply mode, exactly like the
   long-press "رد" option. Vertical scrolling is never blocked. */
(function(){
 const THRESH=56;
 const motionOn=()=>{
  try{if(document.documentElement.classList.contains('no-motion'))return false}catch(e){}
  try{if(window.MCMOTION&&typeof MCMOTION.on==='function'&&!MCMOTION.on())return false}catch(e){}
  return true;
 };
 let st=null;

 function hint(msg,dir,p){
  let el=msg.querySelector(':scope > .mc-swipe-hint');
  if(!el){
   el=document.createElement('div');
   el.className='mc-swipe-hint';
   el.textContent='↩';
   el.style.cssText='position:absolute;top:50%;transform:translateY(-50%);font-size:18px;color:var(--acc);opacity:0;pointer-events:none;z-index:2;transition:opacity .08s linear';
   msg.appendChild(el);
  }
  el.style[dir>0?'right':'left']='6px';
  el.style[dir>0?'left':'right']='auto';
  el.style.opacity=String(Math.min(1,Math.abs(p)/THRESH));
  return el;
}
 function clearHint(msg){
  try{const el=msg&&msg.querySelector(':scope > .mc-swipe-hint');if(el)el.remove()}catch(e){}
 }

 document.addEventListener('touchstart',e=>{
  try{
   const msg=e.target&&e.target.closest&&e.target.closest('#msgs .msg[data-mid]');
   if(!msg||!e.touches||!e.touches[0])return;
   const t=e.touches[0];
   st={msg,x:t.clientX,y:t.clientY,id:msg.dataset.mid,dx:0,active:false};
  }catch(err){}
 },{passive:true});

 document.addEventListener('touchmove',e=>{
  if(!st)return;
  try{
   const t=e.touches&&e.touches[0];if(!t)return;
   const dx=t.clientX-st.x,dy=t.clientY-st.y;
   if(!st.active){
    if(Math.abs(dx)<10)return;
    if(Math.abs(dx)<=Math.abs(dy)*1.2)return;
    st.active=true;
    if(motionOn())st.msg.style.transition='none';
   }
   const d=Math.max(-96,Math.min(96,dx));
   st.dx=d;
   if(motionOn())st.msg.style.transform='translateX('+d+'px)';
   hint(st.msg,d>0?1:-1,d);
  }catch(err){}
 },{passive:true});

 function finish(){
  if(!st)return;
  const s=st;st=null;
  try{
   if(motionOn()){s.msg.style.transition='transform .18s cubic-bezier(.2,.7,.2,1)';s.msg.style.transform=''}
   clearHint(s.msg);
   if(Math.abs(s.dx)<THRESH)return;
   const cid=(typeof S!=='undefined'&&S.cur&&S.cur.cid)||null;
   const m=cid?((S.msgs[cid]||[]).find(x=>x.id===s.id)):null;
   if(!m)return;
   S.cur.reply=m;S.cur.edit=null;
   try{if(typeof buildComposer==='function')buildComposer()}catch(e){}
   try{window.mcHaptic&&mcHaptic('pick')}catch(e){}
  }catch(err){}
 }
 document.addEventListener('touchend',finish,{passive:true});
 document.addEventListener('touchcancel',finish,{passive:true});

 window.MC_SWIPE={threshold:THRESH,state:()=>st&&{id:st.id,dx:st.dx,active:st.active}};
})();
