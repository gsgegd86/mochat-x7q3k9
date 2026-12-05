/* Mo Chat v9 — honest notification row + in-app update check + app version */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const APP_VER='44';
window.MC_APP_VER=APP_VER;
const APK='https://gsgegd86.github.io/mochat-x7q3k9/mochat.apk';
const VURL=()=>window.MC_VURL||'https://gsgegd86.github.io/mochat-x7q3k9/version.json';
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

/* ---------- notifications: honest wording per platform ---------- */
const _vss=window.viewSettingsSub;
if(_vss)window.viewSettingsSub=function(k){
 _vss(k);
 if(k!=='notif')return;
 try{
  const sc=Q('.scroll');if(!sc)return;
  const rows=QA('.row',sc);
  const old=rows.find(r=>/إشعارات المتصفح/.test(r.innerText));
  if(!old)return;
  const nat=isNative();
  const webOK=('Notification' in window);
  const label=nat?'إشعارات التطبيق':(webOK?'إشعارات المتصفح':'إشعارات المتصفح');
  let state,sub,fn;
  if(nat){
   state='قيد التجهيز';
   sub='إشعارات أندرويد هتتفعل في تحديث جاي';
   fn=()=>toast('إشعارات التطبيق هتتفعل في تحديث جاي. دلوقتي الإشعارات بتوصلك والتطبيق مفتوح.');
  }else if(webOK){
   state=Notification.permission==='granted'?'مفعّلة':(Notification.permission==='denied'?'مرفوضة':'لسه مطلوبة');
   sub='إشعارات المتصفح — بتوصل والتطبيق مفتوح';
   fn=async()=>{try{const r=await Notification.requestPermission();toast(r==='granted'?'تم تفعيل الإشعارات':'الإشعارات مرفوضة من إعدادات المتصفح')}catch(e){}route()};
  }else{
   state='مش متاحة هنا';
   sub='المتصفح ده مش بيدعم الإشعارات — افتحه من كروم';
   fn=()=>{if(window.mcInstallSheet)mcInstallSheet();else toast('افتح الموقع من كروم عشان الإشعارات تشتغل')};
  }
  const row=srow('🔔',label,sub,h('span',null,state),fn);
  row.id='v9notif';
  old.replaceWith(row);
  const note=QA('.note',sc).pop();
  if(note)note.textContent=nat?'إشعارات والتطبيق مقفول محتاجة خدمة إرسال على السيرفر — هتتفعل في تحديث جاي.':'الإشعارات بتوصل والتطبيق مفتوح أو في الخلفية.';
 }catch(e){}
};

/* ---------- version row in settings ---------- */
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs();
 try{const sc=Q('.scroll');if(sc&&!Q('#v9ver',sc)){
  const n=h('div',{class:'note',id:'v9ver',style:{textAlign:'center'}},'Mo Chat · نسخة '+(window.MC_VER&&window.MC_VER.version?window.MC_VER.version:APP_VER)+(isNative()?' (تطبيق)':''));
  sc.append(n);
 }}catch(e){}
};

/* ---------- update check ---------- */
async function checkUpdate(force){
 /* v39: no update nag. Content arrives from the site on its own (the APK shell loads the live site),
    so the only thing left here is quietly asking the service worker to refresh. */
 try{ if('serviceWorker' in navigator){ const r=await navigator.serviceWorker.getRegistration(); if(r)r.update(); } }catch(e){}
}
window.mcCheckUpdate=checkUpdate;
setTimeout(()=>checkUpdate(false),6000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>checkUpdate(false),2500)});
})();
