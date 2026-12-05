/* Mo Chat v15 — Web Push for the site/PWA (VAPID), status in Settings */
(function(){
const Q=(s,r=document)=>r.querySelector(s);
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const FN='https://jusgkuhhjjfpzapjbunh.supabase.co/functions/v1/push';
const AK='sb_publishable_kL2KOyf6WC94jVA708Pjzg_4zvNVfXJ';
window.MC_WEBPUSH=window.MC_WEBPUSH||'unknown';

function b64ToU8(b){
 const pad='='.repeat((4-b.length%4)%4);
 const s=(b+pad).replace(/-/g,'+').replace(/_/g,'/');
 const raw=atob(s);const out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out;
}
async function vapidKey(){
 if(window.__vapid)return window.__vapid;
 const r=await fetch(FN,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+AK},body:JSON.stringify({action:'vapid'})});
 const j=await r.json();
 window.__vapid=j&&j.publicKey;
 return window.__vapid;
}
async function subscribe(force){
 if(isNative()){window.MC_WEBPUSH='native';return}
 if(!('serviceWorker' in navigator)||!('PushManager' in window)){window.MC_WEBPUSH='unsupported';refresh();return}
 try{
  window.MC_WEBPUSH='working';refresh();
  const perm=await Notification.requestPermission();
  if(perm!=='granted'){window.MC_WEBPUSH='denied';refresh();return}
  const reg=await navigator.serviceWorker.ready;
  const key=await vapidKey();
  if(!key){window.MC_WEBPUSH='error';refresh();return}
  let sub=await reg.pushManager.getSubscription();
  if(!sub||force){
   if(sub){try{await sub.unsubscribe()}catch(e){}}
   sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(key)});
  }
  const j=sub.toJSON();
  await sb.from('push_subscriptions').upsert({
   endpoint:j.endpoint,user_id:S.me.id,
   p256dh:(j.keys&&j.keys.p256dh)||'',auth:(j.keys&&j.keys.auth)||'',
   ua:(navigator.userAgent||'').slice(0,180)
  });
  window.MC_WEBPUSH='subscribed';refresh();
  return true;
 }catch(e){window.MC_WEBPUSH='error';window.MC_WEBPUSH_ERR=e.message||String(e);refresh()}
}
window.mcWebPush=subscribe;

function label(){
 const s=window.MC_WEBPUSH;
 if(s==='subscribed')return{t:'مفعّلة ✅',s:'إشعارات الموقع شغالة — حتى لو الصفحة مقفولة'};
 if(s==='denied')return{t:'مرفوضة',s:'فعّل الإشعارات من إعدادات المتصفح'};
 if(s==='unsupported')return{t:'غير متاحة',s:'المتصفح ده مش بيدعم الإشعارات'};
 if(s==='working')return{t:'جاري التفعيل',s:'استنى لحظة'};
 if(s==='error')return{t:'خطأ',s:(window.MC_WEBPUSH_ERR||'حاول تاني')};
 if(s==='native')return{t:'التطبيق',s:'إشعارات الموقع للتطبيق مش محتاجة'};
 return{t:'لسه',s:'دوس لتفعيل إشعارات الموقع'};
}
function refresh(){
 const row=document.getElementById('v15push');if(!row)return;
 const L=label();const t=Q('.t',row),s=Q('.s',row),v=Q('.v',row);
 if(t)t.textContent='🔔 إشعارات الموقع';
 if(s)s.textContent=L.s;if(v)v.textContent=L.t;
}
const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs.apply(this,arguments);
 try{
  if(isNative())return;
  const sc=Q('.scroll');if(!sc||document.getElementById('v15push'))return;
  const L=label();
  const row=srow('🔔','إشعارات الموقع',L.s,h('span',{class:'v'},L.t),async()=>{toast('بنجرب تفعيل الإشعارات...');await subscribe(true);refresh();if(window.MC_WEBPUSH==='subscribed')toast('إشعارات الموقع اتفعّلت ✅')});
  row.id='v15push';
  const anchor=document.getElementById('v11font')||document.getElementById('v10apk');
  if(anchor&&anchor.parentNode)anchor.after(row);else sc.prepend(row);
 }catch(e){}
};

/* auto-subscribe if already granted */
async function boot(){
 if(isNative())return;
 try{
  if(!('serviceWorker' in navigator)||!('PushManager' in window)){window.MC_WEBPUSH='unsupported';return}
  if(typeof Notification==='undefined'){window.MC_WEBPUSH='unsupported';return}
  if(Notification.permission==='granted'){await subscribe(false)}
  else window.MC_WEBPUSH=Notification.permission==='denied'?'denied':'idle';
 }catch(e){}
}
setTimeout(boot,4000);

/* open the chat when the service worker says so */
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{
 try{const cid=e.data&&e.data.mochat_open;if(cid){loadAll().then(()=>go('/c/'+cid)).catch(()=>{})}}catch(_){}
});
})();
