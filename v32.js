/* Mo Chat v32 — update notice. Reads the site's version.json, compares it with the
   version bundled in this build, and offers the download. Nothing automatic. */
(function(){
const SITE='https://gsgegd86.github.io/mochat-x7q3k9/';
const h=(t,p,...c)=>{const e=document.createElement(t);if(p)for(const k in p){if(k==='class')e.className=p[k];else if(k==='style')e.style.cssText=p[k];else if(k.slice(0,2)==='on')e[k]=p[k];else e.setAttribute(k,p[k])}c.flat().forEach(x=>{if(x!=null&&x!=='')e.append(x.nodeType?x:document.createTextNode(x))});return e};
const mb=n=>(n/1048576).toFixed(1)+' ميجا';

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

async function build(){
 const sc=document.querySelector('#app .scroll')||document.querySelector('.scroll');
 if(!sc||document.getElementById('updRow'))return;
 let remote=null;
 try{remote=await jget(SITE+'version.json?t='+Date.now())}catch(e){return}      /* offline or blocked: stay silent */
 const local=await localVersion();
 if(!remote||!remote.version||!local)return;
 const newer=Number(remote.version)>local;
 const right=newer?h('button',{class:'chip on'},'تحميل'):h('span',{style:'font-weight:800;color:var(--acc)'},'✓');
 const sub=newer?('الإصدار الجديد v'+remote.version+' · '+mb(remote.size||0)):('أنت على آخر إصدار (v'+local+')');
 const row=h('div',{class:'row glass',id:'updRow'},h('div',{style:'font-size:22px'},newer?'⬇️':'✅'),h('div',{class:'grow'},h('div',{class:'t'},'تحديث التطبيق'),h('div',{class:'s'},sub)),right);
 if(newer)row.onclick=()=>{try{window.open(remote.apk||(SITE+'mochat.apk'),'_blank')}catch(e){}};
 sc.append(row);
 /* the old static APK row is superseded by this one */
 const dropLegacy=()=>{document.querySelectorAll('.row').forEach(r=>{if(r.id!=='updRow'&&/نزّل تطبيق Mo Chat|نزّل تطبيق MoChat|تنزيل التطبيق/.test(r.innerText))r.remove()})};
 dropLegacy();[150,400,900].forEach(t=>setTimeout(dropLegacy,t));
}

function tryAdd(){
 if(location.hash!=='#/settings')return;
 build().catch(()=>{});
}

const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){const r=_vs.apply(this,arguments);setTimeout(tryAdd,80);return r};
if(location.hash==='#/settings')setTimeout(tryAdd,300);
window.MC_UPDATE={build,localVersion};
})();
