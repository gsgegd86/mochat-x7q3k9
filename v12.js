/* Mo Chat v12 — push status row + retry (diagnostics) */
(function(){
const Q=(s,r=document)=>r.querySelector(s);
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const plug=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;
window.MC_PUSH_STATE=window.MC_PUSH_STATE||'unknown';

function label(){
 const s=window.MC_PUSH_STATE;
 if(!isNative())return {t:'الموقع',s:'الإشعارات دي للتطبيق بس'};
 if(s==='registered')return {t:'مسجّل ✅',s:'هتوصلك إشعارات والتطبيق مقفول'};
 if(s==='denied')return {t:'مرفوض',s:'فعّل الإشعارات من إعدادات الجهاز'};
 if(s==='unsupported')return {t:'غير متاح',s:'الجهاز مش بيدعم الإشعارات'};
 if(s==='error')return {t:'خطأ',s:(window.MC_PUSH_ERR||'حاول تاني')};
 if(s==='registering')return {t:'جاري التسجيل',s:'استنى لحظة'};
 return {t:'لسه',s:'دوس لتجربة التسجيل'};
}

async function register(force){
 const P=plug();
 if(!isNative()||!P){window.MC_PUSH_STATE='unsupported';return}
 try{
  window.MC_PUSH_STATE='registering';refresh();
  let perm=await P.checkPermissions();
  if(perm.receive!=='granted')perm=await P.requestPermissions();
  if(perm.receive!=='granted'){window.MC_PUSH_STATE='denied';refresh();return}
  P.addListener('registration',async t=>{
   window.MC_PUSH_STATE='registered';window.MC_PUSH_TOKEN=(t.value||'').slice(0,12);
   try{await sb.from('device_tokens').upsert({user_id:S.me.id,token:t.value,platform:'android',updated_at:new Date().toISOString()})}catch(e){window.MC_PUSH_ERR='حفظ التوكن: '+e.message}
   refresh();
  });
  P.addListener('registrationError',e=>{window.MC_PUSH_STATE='error';window.MC_PUSH_ERR=(e&&e.error)||'registration error';refresh()});
  await P.register();
 }catch(e){window.MC_PUSH_STATE='error';window.MC_PUSH_ERR=e.message||String(e);refresh()}
}
window.mcPushRetry=()=>register(true);

function refresh(){
 const sc=Q('.scroll');if(!sc)return;
 const row=document.getElementById('v12push');
 if(!row)return;
 const L=label();
 const t=Q('.t',row),s=Q('.s',row),v=Q('.v',row);
 if(t)t.textContent='🔔 إشعارات التطبيق';
 if(s)s.textContent=L.s;
 if(v)v.textContent=L.t;
}

const _vs=window.viewSettings;
if(_vs)window.viewSettings=function(){
 _vs.apply(this,arguments);
 try{
  const sc=Q('.scroll');if(!sc||document.getElementById('v12push'))return;
  const L=label();
  const row=srow('🔔','إشعارات التطبيق',L.s,h('span',{class:'v'},L.t),()=>{register(true);toast('بنجرب تسجيل الإشعارات...')});
  row.id='v12push';
  const anchor=document.getElementById('v11font')||document.getElementById('v10apk')||Q('.card',sc);
  if(anchor&&anchor.parentNode)anchor.after(row);else sc.prepend(row);
 }catch(e){}
};
setTimeout(()=>{try{register(false)}catch(e){}},3000);
})();
