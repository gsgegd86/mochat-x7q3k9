/* Mo Chat v14 — in-app update: download inside the app with progress, then the Android installer */
(function(){
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const UP=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.MochatUpdater;
const APK='https://gsgegd86.github.io/mochat-x7q3k9/mochat.apk';
const VURL='https://gsgegd86.github.io/mochat-x7q3k9/version.json';
const APP_VER=window.MC_APP_VER||'0';
if(isNative())window.MC_VURL='no-version.json'; /* stop v9's browser-style prompt on the app */

const mb=n=>{n=Number(n)||0;return (n/1048576).toFixed(1)+' م.ب'};
let listenerOn=false;

function ui(){
 const bar=h('div',{style:{height:'10px',borderRadius:'8px',background:'rgba(255,255,255,.35)',overflow:'hidden',margin:'12px 0'}});
 const fill=h('div',{style:{height:'100%',width:'0%',borderRadius:'8px',background:'linear-gradient(90deg,var(--acc),var(--acc2))',transition:'width .25s ease'}});
 bar.append(fill);
 const pct=h('div',{style:{fontWeight:800,fontSize:'18px',textAlign:'center'}},'0%');
 const info=h('div',{class:'note',style:{textAlign:'center'}},'بنجهّز التحديث...');
 const act=h('div',{style:{marginTop:'6px'}});
 const s=sheet([h('h3',null,'⬇️ تحديث Mo Chat'),h('div',{class:'note'},'التحديث بينزل جوه التطبيق — مش هيحتاج متصفح.'),bar,pct,info,act]);
 return {s,fill,pct,info,act};
}

function step(o,txt,p){if(p!=null){o.fill.style.width=p+'%';o.pct.textContent=p+'%'}if(txt)o.info.textContent=txt}

async function run(){
 const P=UP();
 if(!P)return toast('التحديث مش متاح في النسخة دي — نزّل من الموقع');
 const o=ui();
 try{
  if(!listenerOn){
   listenerOn=true;
   try{P.addListener('progress',d=>{try{step(o,(mb(d.bytes)+' من '+mb(d.total)),d.percent||0)}catch(e){}})}
   catch(e){}   /* a progress listener is optional: never let it block the download */
  }
  step(o,'بدأ التنزيل...',0);
  let r=await P.download({url:APK,fileName:'mochat-update.apk'});
  const exp=Number((window.__mcVer||{}).size||0);
  if(exp>0&&Math.abs((r.bytes||0)-exp)>2048){
   step(o,'الملف نزل ناقص — بنعيد التنزيل',0);
   r=await P.download({url:APK+'?r='+Date.now(),fileName:'mochat-update.apk'});
  }
  if(exp>0&&Math.abs((r.bytes||0)-exp)>2048){
   step(o,'الملف نزل ناقص تاني ('+mb(r.bytes)+' من '+mb(exp)+'). نزّله من المتصفح.',0);
   o.act.replaceChildren(h('button',{class:'btn sec',onclick:()=>{o.s.remove();window.open(APK,'_blank')}},'نزّل من المتصفح'));
   return;
  }
  step(o,'التنزيل خلص ('+mb(r.bytes)+') — بنفتح المثبّت',100);
  await new Promise(x=>setTimeout(x,600));
  await install(P,r.path,o);
 }catch(e){
  const msg=String(e&&e.message||e);
  if(/unknown_sources/.test(msg)){
   step(o,'اسمح لـ Mo Chat بتثبيت التطبيقات من الإعدادات اللي فتحناها، وبعدين دوس "كمّل التسطيب".',100);
   o.act.replaceChildren(h('button',{class:'btn',onclick:()=>install(P,window.__mcPath||'',o)},'كمّل التسطيب'));
  }else{
   step(o,'التنزيل جوه التطبيق مش ماشي ('+msg+') — بننزّله من المتصفح',0);
   o.act.replaceChildren(h('button',{class:'btn sec',onclick:()=>{o.s.remove();window.open(APK,'_blank')}},'نزّل من المتصفح بدل كده'));
   try{setTimeout(()=>{try{window.open(APK,'_blank')}catch(_){}},900)}catch(_){}
  }
 }
}

async function install(P,path,o){
 if(!path)return toast('الملف مش موجود');
 window.__mcPath=path;
 try{await P.install({path})}catch(e){
  const msg=String(e&&e.message||e);
  if(/unknown_sources/.test(msg)){
   step(o,'اسمح لـ Mo Chat بتثبيت التطبيقات من الإعدادات اللي فتحناها، وبعدين دوس "كمّل التسطيب".',100);
   o.act.replaceChildren(h('button',{class:'btn',onclick:()=>install(P,path,o)},'كمّل التسطيب'));
  }else{step(o,'تعذر فتح المثبّت: '+msg,100)}
 }
}

async function check(){
 if(!isNative()||!UP())return;
 try{
  const r=await fetch(VURL+'?t='+Date.now(),{cache:'no-store'});
  if(!r.ok)return;
  const v=await r.json();
  window.__mcVer=v;
  const srv=parseInt(v.version||0,10);
  if(!srv||srv<=parseInt(APP_VER,10))return;
  if(localStorage.getItem('mc_upd')===String(srv))return;
  if(document.getElementById('v14upd'))return;
  document.querySelectorAll('.inst').forEach(e=>e.remove());
  const s=sheet([
   h('h3',null,'فيه تحديث جديد ✨'),
   h('div',{class:'note'},'نسخة جديدة من Mo Chat ('+srv+') جاهزة. بتنزل جوه التطبيق على طول، وبياناتك بتفضل زي ما هي.'),
   h('button',{class:'btn',onclick:()=>{try{localStorage.setItem('mc_upd',String(srv))}catch(e){};s.close();run()}},'⬇️ نزّل التسطيب'),
   opt('⏰','بعدين',()=>{try{localStorage.setItem('mc_upd',String(srv))}catch(e){};s.close()})
  ]);
  s.id='v14upd';
 }catch(e){}
}
window.mcUpdateNow=run;
setTimeout(check,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(check,2500)});

/* settings row: manual check */
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs.apply(this,arguments);
 try{
  const sc=document.querySelector('.scroll');if(!sc||document.getElementById('v14row')||!isNative())return;
  const row=srow('⬇️','تحديث التطبيق','نسخة '+APP_VER+' · دوس للتحقق',h('span'),async()=>{
   const r=await fetch(VURL+'?t='+Date.now(),{cache:'no-store'}).then(x=>x.json()).catch(()=>null);
   const srv=r&&parseInt(r.version||0,10);
   if(srv&&srv>parseInt(APP_VER,10)){localStorage.removeItem('mc_upd');check()}
   else toast('انت على أحدث نسخة ✓');
  });
  row.id='v14row';
  const anchor=document.getElementById('v12push')||document.getElementById('v11font');
  if(anchor&&anchor.parentNode)anchor.after(row);else sc.prepend(row);
 }catch(e){}
};
})();
