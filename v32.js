/* Mo Chat v32 — update row. Reads the site's version.json and, when the site is
   newer than this build, offers to refresh the app in place. No APK any more:
   the web app updates itself through the service worker. */
(function(){
const SITE='https://gsgegd86.github.io/mochat-x7q3k9/';
const h=(t,p,...c)=>{const e=document.createElement(t);if(p)for(const k in p){if(k==='class')e.className=p[k];else if(k==='style')e.style.cssText=p[k];else if(k.slice(0,2)==='on')e[k]=p[k];else e.setAttribute(k,p[k])}c.flat().forEach(x=>{if(x!=null&&x!=='')e.append(x.nodeType?x:document.createTextNode(x))});return e};

async function jget(u){
 const r=await fetch(u,{cache:'no-store'});
 if(!r.ok)throw new Error('http '+r.status);
 return await r.json();
}

let localV=null;
async function localVersion(){
 if(window.MC_UPDATE_LOCAL!=null)return Number(window.MC_UPDATE_LOCAL);
 if(localV!=null)return localV;
 try{const d=await jget('version.json');localV=Number(d.version)||0}catch(e){localV=0}
 return localV;
}

/* pull the new service worker and reload with a fresh copy of the shell */
async function applyUpdate(btn){
 try{if(btn){btn.textContent='بنجهّز التحديث…';btn.disabled=true}}catch(e){}
 try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}
 try{await new Promise(x=>setTimeout(x,700))}catch(e){}
 try{location.replace(location.pathname+'?u='+Date.now()+location.hash)}catch(e){location.reload()}
}

async function build(){
 const sc=document.querySelector('#app .scroll')||document.querySelector('.scroll');
 if(!sc||document.getElementById('updRow'))return;
 let remote=null;
 try{remote=await jget(SITE+'version.json?t='+Date.now())}catch(e){return}      /* offline or blocked: stay silent */
 const local=await localVersion();
 if(!remote||!remote.version||!local)return;
 const newer=Number(remote.version)>local;
 const right=newer?h('button',{class:'chip on'},'تحديث'):h('span',{style:'font-weight:800;color:var(--acc)'},'✓');
 const sub=newer?('الإصدار '+remote.version+' جاهز · دوس للتحديث'):('أنت على آخر إصدار (v'+local+')');
 const row=h('div',{class:'row glass',id:'updRow'},h('div',{style:'font-size:22px'},newer?'🔄':'✅'),h('div',{class:'grow'},h('div',{class:'t'},'تحديث التطبيق'),h('div',{class:'s'},sub)),right);
 if(newer)row.onclick=()=>applyUpdate(right);
 sc.append(row);
 const dropLegacy=()=>{document.querySelectorAll('.row').forEach(r=>{if(r.id!=='updRow'&&/نزّل تطبيق Mo Chat|نزّل تطبيق MoChat|تنزيل التطبيق|APK/.test(r.innerText))r.remove()})};
 dropLegacy();[150,400,900].forEach(t=>setTimeout(dropLegacy,t));
}

function tryAdd(){
 if(location.hash!=='#/settings')return;
 build().catch(()=>{});
}

const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){const r=_vs.apply(this,arguments);setTimeout(tryAdd,80);return r};
if(location.hash==='#/settings')setTimeout(tryAdd,300);
window.MC_UPDATE={build,localVersion,applyUpdate};
})();
