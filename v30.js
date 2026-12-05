/* Mo Chat v30 — shared-element avatar: tapping an avatar in a chat header flies it into the
   big avatar on the info screen instead of the screen just swapping. Transform/opacity only,
   and off when the motion switch or reduced motion says so. */
(function(){
 const motionOn=()=>{
  try{if(document.documentElement.classList.contains('no-motion'))return false}catch(e){}
  try{if(window.MCMOTION&&typeof MCMOTION.on==='function'&&!MCMOTION.on())return false}catch(e){}
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return false}catch(e){}
  return true;
 };

 let pending=null;

 function grab(av){
  const r=av.getBoundingClientRect();
  if(!r.width)return;
  const cs=getComputedStyle(av);
  pending={x:r.left,y:r.top,w:r.width,h:r.height,
   bg:cs.backgroundImage&&cs.backgroundImage!=='none'?cs.backgroundImage:cs.backgroundColor,
   color:cs.color,text:(av.textContent||'').trim().slice(0,2),font:cs.fontWeight+' '+Math.round(r.height*0.42)+'px '+cs.fontFamily};
 }

 function morph(){
  if(!pending)return;
  const dest=document.querySelector('#app .av.lg')||document.querySelector('.av.lg');
  if(!dest)return;
  const d=dest.getBoundingClientRect();
  if(!d.width){return}
  const p=pending;pending=null;
  if(!motionOn())return;
  let ghost;
  try{
   ghost=document.createElement('div');
   ghost.className='mc-morph';
   ghost.textContent=p.text||'';
   Object.assign(ghost.style,{position:'fixed',left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px',
    borderRadius:'50%',zIndex:'9998',background:p.bg,backgroundSize:'cover',backgroundPosition:'center',
    color:p.color||'#fff',font:p.font,display:'flex',alignItems:'center',justifyContent:'center',
    pointerEvents:'none',willChange:'transform,width,height',transition:'none',opacity:'1'});
   document.body.appendChild(ghost);
   dest.style.visibility='hidden';
   requestAnimationFrame(()=>{
    ghost.style.transition='left .26s cubic-bezier(.2,.7,.2,1),top .26s cubic-bezier(.2,.7,.2,1),width .26s cubic-bezier(.2,.7,.2,1),height .26s cubic-bezier(.2,.7,.2,1)';
    ghost.style.left=d.left+'px';ghost.style.top=d.top+'px';ghost.style.width=d.width+'px';ghost.style.height=d.height+'px';
   });
   setTimeout(()=>{try{ghost.remove()}catch(e){};try{dest.style.visibility=''}catch(e){}},300);
  }catch(e){try{ghost&&ghost.remove()}catch(_){};try{dest.style.visibility=''}catch(_){}}
 }

 /* capture the avatar before the header's own click handler navigates */
 document.addEventListener('click',e=>{
  try{
   const av=e.target&&e.target.closest&&e.target.closest('.top .av');
   if(!av)return;
   grab(av);
   setTimeout(morph,50);
   setTimeout(morph,200);
  }catch(err){}
 },true);

 window.MC_MORPH={pending:()=>!!pending,morph};
})();
