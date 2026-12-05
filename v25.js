/* Mo Chat v25 — PIN lock UI: set / unlock / forgot. Works with no biometrics at all.
   Depends on v24.js (window.MCPIN) for storage and verification. */
(function(){
const M=window.MCPIN;
if(!M)return;
const h=(t,p,...c)=>{const e=document.createElement(t);if(p)for(const k in p){if(k==='class')e.className=p[k];else if(k==='style')e.style.cssText=p[k];else if(k.slice(0,2)==='on')e[k]=p[k];else e.setAttribute(k,p[k])}c.flat().forEach(x=>{if(x!=null&&x!=='')e.append(x.nodeType?x:document.createTextNode(x))});return e};

function dots(n,filled){
 const d=h('div',{class:'pinDots'});
 for(let i=0;i<n;i++)d.append(h('i',{class:i<filled?'on':''}));
 return d;
}

/* ---------- unlock ---------- */
function showGate(){
 const len=M.len();
 let val='', busy=false;
 const box=h('div',{class:'lock pinLock'});
 let dotsEl=dots(len,0);
 const msg=h('div',{class:'pinMsg'},'');
 const wrap=h('div',{class:'pinPad'});
 const keys=['1','2','3','4','5','6','7','8','9','','0','⌫'];
 keys.forEach(k=>{
  if(!k)return wrap.append(h('span',{class:'pinKey ghost'}));
  wrap.append(h('button',{class:'pinKey',onclick:()=>press(k)},k));
 });
 function paint(){dotsEl.replaceWith(dotsEl=dots(len,val.length))}
 async function press(k){
  if(busy)return;
  if(k==='⌫'){val=val.slice(0,-1);msg.textContent='';return paint()}
  if(val.length>=len)return;
  val+=k;paint();
  if(val.length===len){
   busy=true;
   const ok=await M.check(val);
   busy=false;
   if(ok){box.remove();return}
   msg.textContent='الرقم غلط، جرّب تاني';
   box.classList.add('shake');
   setTimeout(()=>box.classList.remove('shake'),300);
   val='';paint();
  }
 }
 function forgot(){
  /* always ends on the login screen, even if a step below fails */
  try{M.clear()}catch(e){}
  try{if(window.sb&&sb.auth)sb.auth.signOut()}catch(e){}
  try{localStorage.removeItem('mc_cred')}catch(e){}
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&/^sb-.*-auth-token$/.test(k))localStorage.removeItem(k)}}catch(e){}
  try{location.hash='/login'}catch(e){}
  try{location.reload()}catch(e){location.replace('/')}
 }
 box.append(
  h('div',{class:'logo'},'Mo Chat'),
  (()=>{const d=h('div',{class:'pinTitle'});d.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#3b2f7a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-inline-end:6px"><rect x="4" y="10.5" width="16" height="10.5" rx="2.6"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9"/></svg>ادخل الرقم السري';return d})(),
  dotsEl,
  msg,
  wrap,
  h('button',{class:'pinForgot',onclick:forgot},'نسيت الرقم؟')
 );
 document.body.append(box);
 return box;
}

/* ---------- set / change ---------- */
function sheetSet(){
 const box=h('div',{class:'pinSheet'});
 let step=1,first='',val='';
 const title=h('div',{class:'pinTitle'},'اختار رقم سري من ٤ لـ ٦ أرقام');
 let dotsEl=dots(4,0);
 const msg=h('div',{class:'pinMsg'},'');
 const pad=h('div',{class:'pinPad'});
 const okBtn=h('button',{class:'btn',style:'width:100%;margin-top:10px;opacity:.45'},'تأكيد');
 ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k=>{
  if(!k)return pad.append(h('span',{class:'pinKey ghost'}));
  pad.append(h('button',{class:'pinKey',onclick:()=>press(k)},k));
 });
 function paint(n){const len=Math.max(4,val.length);dotsEl.replaceWith(dotsEl=dots(len,val.length))}
 function press(k){
  if(k==='⌫'){val=val.slice(0,-1);return paint()}
  if(val.length>=6)return;
  val+=k;paint();
  okBtn.style.opacity=val.length>=4?1:.45;
 }
 async function done(){
  if(val.length<4)return msg.textContent='٤ أرقام على الأقل';
  if(step===1){first=val;val='';step=2;title.textContent='كرر الرقم تاني';msg.textContent='';paint();return}
  if(val!==first){msg.textContent='الرقمين مش زي بعض، من الأول';step=1;first='';val='';title.textContent='اختار رقم سري من ٤ لـ ٦ أرقام';paint();return}
  await M.set(val);
  box.remove();
  if(window.toast)toast('اتقفل التطبيق بالرقم السري ✓');
 }
 okBtn.onclick=done;
 const close=h('button',{class:'pinForgot',onclick:()=>box.remove()},'إلغاء');
 box.append(title,dotsEl,msg,pad,okBtn,close);
 document.body.append(box);
}

/* ---------- settings row ---------- */
function addRow(){
 try{
  if(location.hash!=='#/settings/security')return;   /* the PIN row belongs to the security screen only */
  const sc=document.querySelector('.scroll');if(!sc)return;
  if(document.getElementById('pinRow'))return;
  const rows=[...sc.querySelectorAll('.row')];
  const anchor=rows.find(r=>/قفل التطبيق/.test(r.innerText));
  const row=h('div',{class:'row glass',id:'pinRow'},h('div',{class:'grow'},h('div',{class:'t'},'قفل برقم سري'),h('div',{class:'s'},M.has()?'مفعّل — دوس لتغيير الرقم':'يشتغل على أي جهاز، من غير بصمة')),h('span',null,M.has()?'🔢':'➕'));
  row.onclick=sheetSet;
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(row,anchor.nextSibling);
  else sc.append(row);
 }catch(e){}
}

/* ---------- wiring ---------- */
const _gate=window.lockGate;
window.lockGate=async function(){
 try{ if(M.has()&&(localStorage.getItem('mc_cred')||localStorage.getItem('mc_me'))){showGate();return} }catch(e){}
 if(_gate)return _gate.apply(this,arguments);
};
let away=false;
document.addEventListener('visibilitychange',function(){
 try{
  if(document.visibilityState==='hidden'){away=true;return}
  if(away&&document.visibilityState==='visible'&&M.has()&&localStorage.getItem('mc_cred')){
   away=false;
   if(!document.querySelector('.pinLock'))showGate();
  }
 }catch(e){}
});
const _vss=window.viewSettingsSub;
if(_vss)window.viewSettingsSub=function(){const r=_vss.apply(this,arguments);setTimeout(addRow,60);return r};
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){const r=_vs.apply(this,arguments);setTimeout(addRow,60);return r};
window.MCPINUI={gate:showGate,set:sheetSet};
})();
