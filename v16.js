/* Mo Chat v16 — الأصوات: إرسال، استقبال جوه الشات، وإشعار (النغمة بتتختار من v20) */
(function(){
const FILES={send:{s1:'snd-send.mp3',s2:'snd-send2.mp3',s3:'snd-send3.mp3'},
 recv:{r1:'snd-recv.mp3',r2:'snd-recv2.mp3',r3:'snd-recv3.mp3'},
 notify:{n1:'snd-notify.mp3',n2:'snd-notify2.mp3',n3:'snd-notify3.mp3',n4:'snd-notify4.mp3'}};
const DEF={send:'s1',recv:'r1',notify:'n1'};
const A={};
function cfg(){try{return JSON.parse(localStorage.getItem('mc_snd')||'{}')||{}}catch(e){return{}}}
function pick(k,key){const m=FILES[k]||{};const c=key||cfg()[k]||DEF[k];if(c==='off')return null;return m[c]||m[DEF[k]]||null}
function get(f){if(!f)return null;if(!A[f]){try{const a=new Audio(f);a.preload='auto';a.volume=0.7;A[f]=a}catch(e){return null}}return A[f]}
function play(k,key){const a=get(pick(k,key));if(!a)return;try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
window.mcSound=play;
window.mcSoundPick=pick;
window.mcSoundFiles=FILES;
function preload(){['send','recv','notify'].forEach(k=>get(pick(k)))}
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

/* القناة بقت بتتحدد من v20 حسب النغمة المختارة */
window.MC_CHANNEL='mochat_v2';
})();
