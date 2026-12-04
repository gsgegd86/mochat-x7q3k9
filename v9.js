/* Mo Chat v9 — honest notification row + in-app update check + app version */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const APP_VER='19';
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
   sub='المتصفح ده مش بيدعم الإشعارات — نزّل تطبيق Mo Chat';
   fn=()=>{if(window.shareSheet)shareSheet();else window.open(APK,'_blank')};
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
  const n=h('div',{class:'note',id:'v9ver',style:{textAlign:'center'}},'Mo Chat · نسخة '+APP_VER+(isNative()?' (تطبيق)':''));
  sc.append(n);
 }}catch(e){}
};

/* ---------- update check ---------- */
async function checkUpdate(force){
 try{
  const r=await fetch(VURL()+(VURL().includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
  if(!r.ok)return;
  const v=await r.json();
  const srv=parseInt(v.version||v.v||0,10);
  if(!srv||srv<=parseInt(APP_VER,10))return;
  if(!force&&localStorage.getItem('mc_upd')===String(srv))return;
  if(Q('#v9upd'))return;
  QA('.inst').forEach(e=>e.remove());
  const s=sheet([
   h('h3',null,'فيه تحديث جديد ✨'),
   h('div',{class:'note'},'نسخة جديدة من Mo Chat ('+srv+') جاهزة. نزّلها وسطّبها — بياناتك ومحادثاتك بتفضل زي ما هي.'),
   h('a',{class:'v8apk',href:v.apk||APK,download:'MoChat.apk',rel:'noopener',onclick:()=>{try{localStorage.setItem('mc_upd',String(srv))}catch(e){};setTimeout(()=>s.close(),400)}},'⬇️ نزّل التحديث وسطّبه'),
   opt('⏰','بعدين',()=>{try{localStorage.setItem('mc_upd',String(srv))}catch(e){};s.close()})
  ]);
 }catch(e){}
}
window.mcCheckUpdate=checkUpdate;
setTimeout(()=>checkUpdate(false),6000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>checkUpdate(false),2500)});
})();
