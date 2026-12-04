/* Mo Chat v16 — three sounds: send tick, receive-in-open-chat, notification (channel mochat_v2) */
(function(){
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const A={};
function preload(){['send','recv','notify'].forEach(k=>{try{const a=new Audio('snd-'+k+'.mp3');a.preload='auto';a.volume=k==='send'?0.5:0.7;A[k]=a}catch(e){}})}
function play(k){
 const a=A[k];if(!a)return;
 try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}
}
window.mcSound=play;
preload();

/* send sound */
const _send=window.sendMsg;
if(_send)window.sendMsg=async function(){
 try{play('send')}catch(e){}
 return _send.apply(this,arguments);
};

/* receive while the chat is open */
const _upsert=window.upsertMsg;
if(_upsert)window.upsertMsg=function(m){
 let isNew=false;
 try{isNew=!(S.msgs[m.conversation_id]||[]).some(x=>x.id===m.id)}catch(e){}
 const r=_upsert.apply(this,arguments);
 try{
  if(isNew&&m.sender_id!==S.me.id){
   const open=(S.cur&&S.cur.cid)===m.conversation_id&&!document.hidden;
   if(open)play('recv');
  }
 }catch(e){}
 return r;
};

/* custom notification channel (new id because a channel's sound is fixed once created) */
const PN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;
const LN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
async function channel(){
 if(!isNative())return;
 try{
  const L=LN();
  if(L&&L.createChannel)await L.createChannel({id:'mochat_v2',name:'Mo Chat',description:'رسايل Mo Chat',importance:5,visibility:1,sound:'mochat_notify'});
 }catch(e){}
 try{
  const P=PN();
  if(P&&P.createChannel)await P.createChannel({id:'mochat_v2',name:'Mo Chat',description:'رسايل Mo Chat',importance:5,visibility:1,sound:'mochat_notify'});
 }catch(e){}
}
window.mcChannel=channel;
setTimeout(channel,1500);
setTimeout(channel,6000);

/* local notifications should use the new channel */
window.MC_CHANNEL='mochat_v2';
})();
