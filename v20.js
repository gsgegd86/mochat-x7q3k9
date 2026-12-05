/* Mo Chat v20 — نغمات قابلة للاختيار (إرسال / استقبال / إشعار) + قنوات أندرويد لكل نغمة */
(function(){
const KEY='mc_snd';
const DEF={send:'s1',recv:'r1',notify:'n1'};
const TONES={
 send:{s1:'نقرة',s2:'نقرة حادة',s3:'طقطقة'},
 recv:{r1:'نغمة قصيرة',r2:'نغمتين صاعدين',r3:'طرقة هادية'},
 notify:{n1:'نغمة أساسية',n2:'جرس',n3:'تلات نغمات',n4:'بوب'}
};
const PURP={send:'صوت الإرسال',recv:'صوت الاستقبال',notify:'صوت الإشعار'};
const SUB={send:'بيتسمع لما تبعت رسالة',recv:'لما رسالة توصل والشات مفتوح',notify:'للإشعار بره الشات'};
/* قناة لكل نغمة — أندرويد مابيسمحش بتغيير صوت قناة موجودة، فالـid جديد من الأول */
const CH={n1:['mc31_t1','mochat_notify'],n2:['mc31_t2','mochat_notify2'],n3:['mc31_t3','mochat_notify3'],n4:['mc31_t4','mochat_notify4'],off:['mc31_silent',null]};
const isNative=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const PN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;
const LN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;

function cfg(){
 let c={};try{c=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
 return {send:TONES.send[c.send]?c.send:DEF.send,
         recv:TONES.recv[c.recv]?c.recv:DEF.recv,
         notify:CH[c.notify]?c.notify:DEF.notify};
}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
function label(p,k){if(k==='off')return 'بدون صوت';return (TONES[p]||{})[k]||''}
function chanFor(k){return CH[k]||CH.n1}

function set(p,k){const c=cfg();c[p]=k;save(c);if(p==='notify'){channels();syncTone()}}

async function channels(){
 if(!isNative())return;
 for(const k of Object.keys(CH)){
  const [id,sound]=CH[k];
  const o={id:id,name:'Mo Chat · '+label('notify',k),description:'نغمة إشعارات Mo Chat',importance:5,visibility:'public'};
  if(sound)o.sound=sound;
  try{const L=LN();if(L&&L.createChannel)await L.createChannel(o)}catch(e){}
  try{const P=PN();if(P&&P.createChannel)await P.createChannel(o)}catch(e){}
 }
}

async function syncTone(){
 try{
  if(!window.sb||!window.S||!S.me)return;
  const t=localStorage.getItem('mc_fcm');if(!t)return;
  await sb.from('device_tokens').update({tone:cfg().notify}).eq('token',t);
 }catch(e){}
}

function sheetSounds(){
 const c=cfg();
 const row=p=>{
  const box=h('div',{class:'card','data-sndrow':p,style:{marginBottom:'10px'}},
   h('div',null,h('b',null,PURP[p]),h('div',{class:'s sndcur',style:{fontSize:'12.5px',opacity:'.75',margin:'2px 0 8px'}},'الحالي: '+label(p,c[p])+' · '+SUB[p])),
   h('div',{class:'tabs',style:{flexWrap:'wrap',gap:'6px'}},
    Object.keys(TONES[p]).concat(['off']).map(k=>h('button',{class:'chip'+(c[p]===k?' on':''),onclick:ev=>{
      set(p,k);
      if(k!=='off'&&window.mcSound)window.mcSound(p,k);
      const bx=ev.currentTarget.closest('[data-sndrow]');
      [...bx.querySelectorAll('.chip')].forEach(x=>x.classList.remove('on'));
      ev.currentTarget.classList.add('on');
      const l=bx.querySelector('.sndcur');if(l)l.textContent='الحالي: '+label(p,k)+' · '+SUB[p];
    }},label(p,k)))));
  return box;
 };
 sheet([h('div',null,
  h('h3',null,'🔊 الأصوات'),
  h('div',{class:'note'},'اختار نغمة لكل حالة، ودوس عليها تسمعها. الاختيار بيتحفظ على الجهاز.'),
  row('send'),row('recv'),row('notify'),
  h('div',{class:'note'},'نغمة الإشعار (والتطبيق مقفول أو في الخلفية) بتتحدد من قناة أندرويد، فبتتطبق من الإشعار اللي بعده.')
 )]);
}

window.MC_SND={cfg:cfg,set:set,label:label,sheet:sheetSounds,channels:channels,syncTone:syncTone,CH:CH};
try{Object.defineProperty(window,'MC_CHANNEL',{get(){return chanFor(cfg().notify)[0]},configurable:true})}catch(e){}
setTimeout(channels,1200);
setTimeout(channels,6000);
setTimeout(syncTone,9000);
})();
