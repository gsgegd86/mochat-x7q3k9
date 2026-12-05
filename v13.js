/* Mo Chat v13 — foreground notifications (sound + system banner while the app is open) */
(function(){
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const LN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
const PN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;
let ready=false,nid=1;

async function setup(){
 const L=LN();
 if(!isNative()||!L)return;
 try{
  let p=await L.checkPermissions();
  if(p.display!=='granted')p=await L.requestPermissions();
  if(p.display!=='granted')return;
  try{await L.createChannel({id:'mochat_v2',name:'Mo Chat',description:'رسايل Mo Chat',importance:5,visibility:'public',sound:'default'})}catch(e){}
  ready=true;
  window.MC_LOCAL=1;
 }catch(e){window.MC_LOCAL=0}
}

async function pop(title,body,data){
 const L=LN();
 if(!isNative()||!L)return;
 if(!ready)await setup();
 if(!ready)return;
 try{
  await L.schedule({notifications:[{id:nid++,title:title||'Mo Chat',body:body||'رسالة جديدة',channelId:(window.MC_CHANNEL||'mochat_v2'),smallIcon:'ic_stat_icon_config_sample',extra:data||{}}]});
 }catch(e){try{await L.schedule({notifications:[{id:nid++,title:title||'Mo Chat',body:body||'رسالة جديدة',extra:data||{}}]})}catch(_){}}
}
window.mcPop=pop;

/* push arriving while the app is open */
try{
 const P=PN();
 if(P&&P.addListener)P.addListener('pushNotificationReceived',n=>{try{pop(n.title,n.body,n.data)}catch(e){}});
}catch(e){}

/* in-app realtime messages: banner + sound even when the chat is not open */
const _notify=window.notify;
if(_notify)window.notify=function(m){
 _notify.apply(this,arguments);
 try{
  if(document.hidden)return;
  const t=S.settings&&S.settings.hideNotif?'Mo Chat':title(m.conversation_id);
  const b=S.settings&&S.settings.hideNotif?'رسالة جديدة':preview(m);
  pop(t,b,{conversation_id:m.conversation_id,message_id:m.id});
 }catch(e){}
};

/* tap on a local notification opens the chat */
try{
 const L=LN();
 if(L&&L.addListener)L.addListener('localNotificationActionPerformed',a=>{try{
  const c=a&&a.notification&&a.notification.extra&&a.notification.extra.conversation_id;
  if(c){loadAll().then(()=>go('/c/'+c)).catch(()=>{})}
 }catch(e){}});
}catch(e){}


/* clear a chat's notifications when that chat is opened */
async function clearFor(cid){
 const L=LN();
 try{ if(L&&isNative()){
   const d=await L.getDeliveredNotifications();
   const ids=(d&&d.notifications||[]).filter(n=>n.extra&&n.extra.conversation_id===cid).map(n=>n.id);
   if(ids.length)await L.removeDeliveredNotifications({notifications:ids});
 }}catch(e){}
 try{ const P=PN(); if(P&&P.removeAllDeliveredNotifications&&isNative())await P.removeAllDeliveredNotifications() }catch(e){}
}
window.mcClearFor=clearFor;
function watchHash(){
 const m=/^#\/c\/(.+)$/.exec(location.hash||'');
 if(m)setTimeout(()=>clearFor(m[1]),400);
}
window.addEventListener('hashchange',watchHash);watchHash();

setTimeout(setup,2500);
setTimeout(setup,7000);
})();
