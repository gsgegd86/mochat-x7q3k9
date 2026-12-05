'use strict';
const SB_URL='https://jusgkuhhjjfpzapjbunh.supabase.co',SB_KEY='sb_publishable_kL2KOyf6WC94jVA708Pjzg_4zvNVfXJ';
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const $=(s,r=document)=>r.querySelector(s);
function h(tag,a,...kids){const e=document.createElement(tag);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style'&&typeof v==='object')Object.assign(e.style,v);else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(9)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c))}return e}
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const S={me:null,profiles:{},convs:{},myMem:{},members:{},msgs:{},reacts:{},stars:new Set(),hidden:new Set(),contacts:new Set(),blocks:new Set(),
 settings:Object.assign({dark:false,themeMode:null,aiBot:false,wall:0,datasaver:false,hideNotif:false,dnd:false,mentionsOnly:false,lock:false},load('mc_settings',{})),
 queue:load('mc_queue',[]),cur:{},typing:{}};
const WALLS=['','linear-gradient(180deg,#ffd6e8aa,#d6e4ffaa)','linear-gradient(180deg,#c9f7e4aa,#d6f0ffaa)','linear-gradient(180deg,#2b2160cc,#10325acc)','radial-gradient(circle at 20% 20%,#ffe29a88,transparent 50%),radial-gradient(circle at 80% 70%,#ff9ad588,transparent 50%)'];
const EMO=['👍','❤️','😂','😮','😢','🙏'];
const STICKERS=['😀','😂','🤣','😍','🥰','😎','🤩','😭','😡','🥳','🤔','🙄','👍','👏','🙏','💪','🔥','💯','🎉','❤️','💔','😴','🤝','🫶','🍕','☕','⚽','🌙','⭐','🚀'];
const T=s=>new Date(s).getTime();
const tm=s=>new Date(s).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
const dayLbl=s=>{const d=new Date(s),n=new Date();const y=new Date(n-864e5);return d.toDateString()===n.toDateString()?'النهاردة':d.toDateString()===y.toDateString()?'امبارح':d.toLocaleDateString('ar-EG',{day:'numeric',month:'long'})};
function themeMode(){return S.settings.themeMode||(S.settings.dark?'dark':'light')}
function isDark(){const m=themeMode();return m==='dark'||(m==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function applyTheme(){const d=isDark();document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.dataset.mode=themeMode();const b=document.getElementById('themebtn');if(b)b.textContent=d?'☀️':'🌙'}
function saveSettings(){save('mc_settings',S.settings);applyTheme()}
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themeMode()==='auto')applyTheme()});
function themeSheet(){const cur=themeMode();const opts=[['light','☀️','فاتح','أبيض هادي'],['dark','🌙','داكن','مريح للعين بالليل'],['auto','🌓','تلقائي','بيتبع وضع الجهاز']];
 const s=sheet([h('h3',null,'مظهر التطبيق'),...opts.map(([k,ic,lb,sub])=>h('div',{class:'row glass',id:'th_'+k,onclick:()=>{S.settings.themeMode=k;S.settings.dark=k==='dark';saveSettings();s.close();if(location.hash===''||location.hash==='#/')route()}},h('div',{style:{fontSize:'22px'}},ic),h('div',{class:'grow'},h('div',{class:'t'},lb),h('div',{class:'s'},sub)),h('span',{style:{fontWeight:'800',color:'var(--acc)'}},cur===k?'✓':'')))]);}
function toast(t){const e=h('div',{class:'toast glass'},t);document.body.append(e);setTimeout(()=>e.remove(),3000)}
function device(){let d=localStorage.getItem('mc_device');if(!d){d=crypto.randomUUID();localStorage.setItem('mc_device',d)}return d}
const hue=s=>{let x=0;for(const c of s||'?')x=(x*31+c.charCodeAt(0))%360;return x};
function av(p,cls=''){p=p||{};const n=(p.name||p.username||'?').trim();const e=h('div',{class:'av '+cls});if(p.avatar_url)e.style.backgroundImage=`url("${p.avatar_url}")`;else{e.style.background=`linear-gradient(135deg,hsl(${hue(n)} 70% 60%),hsl(${(hue(n)+50)%360} 70% 55%))`;e.textContent=[...n][0]||'?'}return e}
function conv(cid){return S.convs[cid]}
function other(cid){const m=(S.members[cid]||[]).find(x=>x.user_id!==S.me.id);return m&&S.profiles[m.user_id]}
function isSaved(cid){const c=conv(cid);return !!c&&!c.is_group&&c.title==='__saved__'}
function title(cid){const c=conv(cid);if(isSaved(cid))return '🔖 رسائلي المحفوظة';if(c.is_group)return c.title||'مجموعة';const o=other(cid);return o?(o.name||o.username):'...'}
function cAv(cid,cls){const c=conv(cid);if(isSaved(cid))return av({name:'🔖'},cls);return c.is_group?av({name:c.title,avatar_url:c.avatar_url},cls):av(other(cid),cls)}
const iAmOnline=p=>p&&!p.hide_last_seen&&Date.now()-T(p.last_seen)<120000;
function seenTxt(p){if(!p||p.hide_last_seen)return '';if(iAmOnline(p))return 'فاتح حالياً';return 'آخر ظهور '+dayLbl(p.last_seen)+' '+tm(p.last_seen)}
function vis(cid){const hid=S.hidden;const now=Date.now();return(S.msgs[cid]||[]).filter(m=>!hid.has(m.id)&&(!m.expires_at||T(m.expires_at)>now))}
function lastMsg(cid){const a=vis(cid);return a[a.length-1]}
function unread(cid){const lr=T(S.myMem[cid].last_read_at);return vis(cid).filter(m=>m.sender_id!==S.me.id&&m.kind!=='system'&&T(m.created_at)>lr).length}
function preview(m){if(!m)return 'ابدأ المحادثة';if(m.deleted_for_all)return '🚫 تم حذف الرسالة';return({text:m.body,voice:'🎤 رسالة صوتية',image:'🖼️ صورة',sticker:'🙂 ستيكر',system:m.body})[m.kind]||m.body}
function tick(m,cid){if(m._pending)return h('span',{class:'tk'},'🕓');const o=(S.members[cid]||[]).filter(x=>x.user_id!==S.me.id);const t=T(m.created_at);if(o.length&&o.every(x=>T(x.last_read_at)>=t))return h('span',{class:'tk read'},'✓✓');if(o.length&&o.every(x=>T(x.last_delivered_at)>=t))return h('span',{class:'tk'},'✓✓');return h('span',{class:'tk'},'✓')}
function sheet(content,onclose){const s=h('div',{class:'sheet',onclick:e=>{if(e.target===s){s.remove();onclose&&onclose()}}},h('div',{class:'glass'},content));document.body.append(s);s.close=()=>s.remove();return s}
function opt(icon,label,fn,cls=''){return h('button',{class:'opt '+cls,onclick:fn},h('span',null,icon),h('span',null,label))}
function sw(on,fn){const e=h('div',{class:'sw'+(on?' on':''),role:'switch','aria-checked':!!on,onclick:()=>{on=!on;e.classList.toggle('on',on);fn(on)}});return e}
function srow(icon,label,sub,right,fn){return h('div',{class:'row glass',onclick:fn},h('div',{style:{fontSize:'22px'}},icon),h('div',{class:'grow'},h('div',{class:'t'},label),sub&&h('div',{class:'s'},sub)),right)}
const app=()=>$('#app');
function mount(...kids){const sp=document.getElementById('splash');if(sp)sp.remove();app().replaceChildren(...kids.flat(9).filter(x=>x&&x.nodeType))}
function topbar(t,{back,sub,actions}={}){return h('div',{class:'top glass'},back&&h('button',{class:'ibtn',onclick:()=>typeof back==='string'?go(back):history.back(),'aria-label':'رجوع'},'➜'),h('h1',null,t,sub&&h('div',{class:'sub'},sub)),actions)}
function go(x){if(location.hash==='#'+x)route();else location.hash=x}
function nav(active){const b=(k,i,l,href)=>h('button',{class:active===k?'on':'',onclick:()=>go(href)},h('b',null,i),l);return h('div',{class:'bnav glass'},b('chats','💬','الشات','/'),b('contacts','👥','الناس','/contacts'),b('settings','⚙️','الإعدادات','/settings'),S.me.is_admin&&b('admin','🛡️','الأدمن','/admin'))}

/* ---------- data ---------- */
async function loadProfiles(ids,force){ids=[...new Set(ids)].filter(i=>force||!S.profiles[i]);if(!ids.length)return;const{data}=await sb.from('profiles').select('*').in('id',ids);(data||[]).forEach(p=>S.profiles[p.id]=p)}
async function loadAll(){
 const{data:mem}=await sb.from('members').select('*, conversations(*)').eq('user_id',S.me.id);
 S.convs={};S.myMem={};(mem||[]).forEach(m=>{S.myMem[m.conversation_id]=m;S.convs[m.conversation_id]=m.conversations});
 const cids=Object.keys(S.convs);S.members={};
 const [allR,msR,stR,hdR,ctR,blR]=await Promise.all([
  cids.length?sb.from('members').select('*').in('conversation_id',cids):Promise.resolve({data:[]}),
  cids.length?sb.from('messages').select('*').in('conversation_id',cids).order('created_at',{ascending:false}).limit(500):Promise.resolve({data:[]}),
  sb.from('stars').select('message_id'),sb.from('hidden_messages').select('message_id'),
  sb.from('contacts').select('contact_id'),sb.from('blocks').select('blocked_id')]);
 (allR.data||[]).forEach(m=>(S.members[m.conversation_id]??=[]).push(m));
 /* never wipe loaded messages because a fetch failed: a flaky network used to
    empty every conversation and leave an open chat blank */
 if(msR&&msR.error){try{console.warn('messages fetch failed',msR.error.message)}catch(e){}}
 else{S.msgs={};(msR&&msR.data||[]).reverse().forEach(m=>(S.msgs[m.conversation_id]??=[]).push(m));}
 const ids=(msR.data||[]).map(m=>m.id);S.reacts={};
 if(ids.length){const{data:r}=await sb.from('reactions').select('*').in('message_id',ids);(r||[]).forEach(x=>(S.reacts[x.message_id]??=[]).push(x))}
 S.stars=new Set((stR.data||[]).map(x=>x.message_id));S.hidden=new Set((hdR.data||[]).map(x=>x.message_id));
 S.contacts=new Set((ctR.data||[]).map(x=>x.contact_id));S.blocks=new Set((blR.data||[]).map(x=>x.blocked_id));
 await loadProfiles((allR.data||[]).map(m=>m.user_id),true);
 await loadProfiles([...S.contacts]);
 cacheBoot();
 markDelivered();
 if(window.afterLoad)await afterLoad();
}
function cacheBoot(){try{const trim={};for(const c in S.msgs)trim[c]=S.msgs[c].slice(-40);
 save('mc_boot',{uid:S.me.id,at:Date.now(),convs:S.convs,myMem:S.myMem,members:S.members,profiles:S.profiles,msgs:trim,
  stars:[...S.stars],contacts:[...S.contacts],hidden:[...S.hidden],blocks:[...S.blocks]})}catch(e){}}
function hydrateBoot(p){try{const c=load('mc_boot',null);if(!c||c.uid!==p.id)return false;
 S.convs=c.convs||{};S.myMem=c.myMem||{};S.members=c.members||{};S.profiles=Object.assign({},c.profiles,{[p.id]:p});S.msgs=c.msgs||{};
 S.stars=new Set(c.stars||[]);S.contacts=new Set(c.contacts||[]);S.hidden=new Set(c.hidden||[]);S.blocks=new Set(c.blocks||[]);return true}catch(e){return false}}
let dTimer;function markDelivered(){clearTimeout(dTimer);dTimer=setTimeout(async()=>{const now=new Date().toISOString();for(const cid in S.myMem){const l=lastMsg(cid);if(l&&T(l.created_at)>T(S.myMem[cid].last_delivered_at)){S.myMem[cid].last_delivered_at=now;await sb.from('members').update({last_delivered_at:now}).eq('conversation_id',cid).eq('user_id',S.me.id)}}},300)}
async function markRead(cid){const l=lastMsg(cid);const mm=S.myMem[cid];if(!mm)return;if(unread(cid)>0||!l){const now=new Date().toISOString();mm.last_read_at=now;mm.last_delivered_at=now;await sb.from('members').update({last_read_at:now,last_delivered_at:now}).eq('conversation_id',cid).eq('user_id',S.me.id)}}
function upsertMsg(m){const a=(S.msgs[m.conversation_id]??=[]);const i=a.findIndex(x=>x.id===m.id);if(i>=0)a[i]=m;else{a.push(m);a.sort((x,y)=>T(x.created_at)-T(y.created_at))}}

/* ---------- realtime ---------- */
let rt;
function startRealtime(){
 if(rt)sb.removeChannel(rt);
 rt=sb.channel('db-'+S.me.id)
 .on('postgres_changes',{event:'*',schema:'public',table:'messages'},async p=>{
  const m=p.new;if(!m||!m.id)return;
  if(!S.convs[m.conversation_id]){await loadAll();refreshView();return}
  const isNew=!(S.msgs[m.conversation_id]||[]).some(x=>x.id===m.id);
  upsertMsg(m);
  if(p.eventType==='INSERT'&&isNew&&m.sender_id!==S.me.id){markDelivered();notify(m);if(S.cur.cid===m.conversation_id&&!document.hidden)markRead(m.conversation_id)}
  refreshView();
 })
 .on('postgres_changes',{event:'*',schema:'public',table:'reactions'},p=>{
  const r=p.new&&p.new.message_id?p.new:p.old;if(!r)return;
  if(p.eventType==='DELETE'){for(const k in S.reacts)S.reacts[k]=S.reacts[k].filter(x=>!(x.message_id===r.message_id&&x.user_id===r.user_id))}
  else{const a=(S.reacts[r.message_id]??=[]).filter(x=>x.user_id!==r.user_id);a.push(p.new);S.reacts[r.message_id]=a}
  refreshView()})
 .on('postgres_changes',{event:'*',schema:'public',table:'members'},async p=>{
  if(p.eventType==='UPDATE'){const a=S.members[p.new.conversation_id];if(a){const i=a.findIndex(x=>x.user_id===p.new.user_id);if(i>=0)a[i]=p.new;refreshView()}}
  else{await loadAll();refreshView()}})
 .on('postgres_changes',{event:'UPDATE',schema:'public',table:'conversations'},p=>{if(S.convs[p.new.id]){Object.assign(S.convs[p.new.id],p.new);refreshView()}})
 .on('postgres_changes',{event:'UPDATE',schema:'public',table:'profiles'},p=>{const u=p.new;if(u&&u.id){S.profiles[u.id]=Object.assign(S.profiles[u.id]||{},u);try{refreshView()}catch(e){}}})
 .on('broadcast',{event:'typing'},({payload})=>{if(payload.uid===S.me.id)return;S.typing[payload.cid]=Date.now();(S.typingK=S.typingK||{})[payload.cid]=payload.k||'';refreshView();setTimeout(refreshView,3200)})
 .subscribe();
 startTypingChannel();
}
let tch;
function startTypingChannel(){
 if(tch)sb.removeChannel(tch);
 tch=sb.channel('typing-shared',{config:{broadcast:{self:false}}});
 tch.on('broadcast',{event:'typing'},({payload})=>{if(!payload||!payload.cid||payload.uid===S.me.id)return;S.typing[payload.cid]=Date.now();(S.typingK=S.typingK||{})[payload.cid]=payload.k||'';refreshView();setTimeout(refreshView,3200)}).subscribe();
}
function sendTyping(cid,k){if(tch&&Date.now()-(sendTyping.t||0)>(k?1000:2000)){sendTyping.t=Date.now();tch.send({type:'broadcast',event:'typing',payload:{cid,uid:S.me.id,k:k||''}})}}
function refreshView(){const r=(location.hash.slice(1)||'/');if(r.startsWith('/c/'))renderMsgs();else if(r==='/'||r==='')renderList(true);else if(r.startsWith('/info/'))route()}
function notify(m){
 const c=conv(m.conversation_id),mine=(m.mentions||[]).includes(S.me.id);
 if(isMuted(S.myMem[m.conversation_id])&&!mine)return;
 if(S.settings.dnd)return;
 if(S.settings.mentionsOnly&&c.is_group&&!mine)return;
 if(S.cur.cid===m.conversation_id&&!document.hidden)return;
 const body=S.settings.hideNotif?'رسالة جديدة':preview(m);
 const t=S.settings.hideNotif?'Mo Chat':title(m.conversation_id);
 toast('🔔 '+t+': '+body);
 try{if(Notification.permission==='granted'&&document.hidden)new Notification(t,{body,icon:'icon.svg',tag:m.conversation_id})}catch{}
}

/* ---------- sending / offline queue ---------- */
async function sendMsg(cid,o,fid){
 const id=fid||crypto.randomUUID(),c=conv(cid);
 if(fid){
  const arr=S.msgs[cid]||[];
  if(arr.some(x=>x.id===fid))return;
  if(S._sending&&S._sending.has(fid))return;
  (S._sending=S._sending||new Set()).add(fid);
  setTimeout(()=>{try{S._sending.delete(fid)}catch(e){}},60000);
 }
 const row={id,conversation_id:cid,sender_id:S.me.id,kind:o.kind||'text',body:o.body||'',view_once:!!o.view_once,file_size:o.file_size||null,mime:o.mime||null,media_url:o.media_url||null,duration:o.duration||null,reply_to:o.reply_to||null,mentions:o.mentions||[],forwarded:!!o.forwarded,expires_at:c.disappearing_secs?new Date(Date.now()+c.disappearing_secs*1000).toISOString():null};
 const _p=pushRow(row);
 upsertMsg({...row,created_at:new Date().toISOString(),_pending:true});refreshView();
 await _p;
}
async function pushRow(row){
 const{error}=await sb.from('messages').insert(row);
 if(error){
  if(!navigator.onLine||/fetch|network|load failed/i.test(error.message)){if(!S.queue.some(q=>q.id===row.id)){S.queue.push(row);save('mc_queue',S.queue)}toast('مفيش نت، الرسالة هتتبعت لما النت يرجع')}
  else if(/duplicate/i.test(error.message)){const arr=S.msgs[row.conversation_id]||[];const i=arr.findIndex(x=>x.id===row.id);if(i>=0)arr[i]={...arr[i],_pending:false};refreshView()}
  else{S.msgs[row.conversation_id]=(S.msgs[row.conversation_id]||[]).filter(x=>x.id!==row.id);toast('الرسالة مابعتتش: '+error.message);refreshView()}
 }
}
async function flushQueue(){if(!navigator.onLine||!S.queue.length)return;const q=[...S.queue];for(const r of q){const{error}=await sb.from('messages').insert(r);if(!error||/duplicate/i.test(error.message)){S.queue=S.queue.filter(x=>x.id!==r.id);save('mc_queue',S.queue)}}await loadAll();refreshView()}
window.addEventListener('online',()=>{flushQueue();route()});window.addEventListener('offline',route);
function restoreQueued(){S.queue.forEach(r=>{if(S.convs[r.conversation_id]&&!(S.msgs[r.conversation_id]||[]).some(x=>x.id===r.id))upsertMsg({...r,created_at:new Date().toISOString(),_pending:true})})}

/* ---------- media ---------- */
async function upload(blob,ext,type){const path=`${S.me.id}/${Date.now()}-${crypto.randomUUID().slice(0,8)}.${ext}`;const{error}=await sb.storage.from('media').upload(path,blob,{contentType:type});if(error){toast('فشل الرفع: '+error.message);return null}return sb.storage.from('media').getPublicUrl(path).data.publicUrl}
function compress(file,max,q){return new Promise(res=>{if(file.type==='image/gif')return res(file);const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>res(b||file),'image/jpeg',q)};im.onerror=()=>res(file);im.src=URL.createObjectURL(file)})}
async function sendImage(cid,file,alb){toast('جاري رفع الصورة...');const ds=S.settings.datasaver;const b=await compress(file,ds?800:1280,ds?.5:.75);const gif=file.type==='image/gif';const url=await upload(b,gif?'gif':'jpg',gif?'image/gif':'image/jpeg');if(url)sendMsg(cid,{kind:'image',media_url:url,body:alb||''})}
function stickerFromImage(file){return new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.beginPath();x.roundRect(8,8,496,496,90);x.clip();const k=Math.max(512/im.width,512/im.height);x.drawImage(im,(512-im.width*k)/2,(512-im.height*k)/2,im.width*k,im.height*k);x.strokeStyle='#fff';x.lineWidth=14;x.stroke();c.toBlob(res,'image/png')};im.src=URL.createObjectURL(file)})}
const Rec={busy:false,once:false,chunks:[],pausedMs:0,pauseT0:0,stopT0:0,t0:0};
async function recStart(){
 if(!window.MediaRecorder){toast('جهازك مش بيدعم التسجيل');return false}
 try{Rec.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1,sampleRate:48000}})}catch(e){toast('محتاج إذن المايك');return false}
 let src=Rec.stream;Rec.ctx=null;
 try{const ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:48000});const s0=ctx.createMediaStreamSource(Rec.stream);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=85;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=14000;const cm=ctx.createDynamicsCompressor();cm.threshold.value=-26;cm.knee.value=24;cm.ratio.value=3;cm.attack.value=.005;cm.release.value=.2;const d=ctx.createMediaStreamDestination();s0.connect(hp);hp.connect(lp);lp.connect(cm);cm.connect(d);src=d.stream;Rec.ctx=ctx}catch(e){src=Rec.stream}
 const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/webm','audio/mp4'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
 try{Rec.mr=new MediaRecorder(src,mime?{mimeType:mime,audioBitsPerSecond:S.settings.datasaver?24000:48000}:undefined)}
 catch(e){toast('التسجيل مابدأش');try{Rec.stream.getTracks().forEach(t=>t.stop())}catch(_){};return false}
 Rec.chunks=[];Rec.pausedMs=0;Rec.pauseT0=0;Rec.stopT0=0;Rec.busy=true;
 Rec.mr.ondataavailable=e=>{if(e.data&&e.data.size)Rec.chunks.push(e.data)};
 try{Rec.mr.start(250)}catch(e){toast('التسجيل مابدأش');try{Rec.stream.getTracks().forEach(t=>t.stop())}catch(_){};Rec.busy=false;return false}
 Rec.t0=Date.now();return true}
function recElapsed(){const pz=(Rec.mr&&Rec.mr.state==='paused'&&Rec.pauseT0)?(Date.now()-Rec.pauseT0):0;return (Date.now()-Rec.t0-(Rec.pausedMs||0)-pz)/1000}
async function deliverVoice(mr,send,cid){
 const blob=new Blob(Rec.chunks||[],{type:(mr&&mr.mimeType)||'audio/webm'});
 try{Rec.stream&&Rec.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 try{Rec.ctx&&Rec.ctx.close()}catch(e){}
 if(!send)return;
 if(!blob.size){toast('التسجيل فاضي، جرب تاني');return}
 const dur=Math.max(1,Math.round(((Rec.stopT0||Date.now())-Rec.t0-(Rec.pausedMs||0))/1000));
 if(!navigator.onLine){toast('محتاج نت لإرسال الصوت');return}
 toast('بيتبعت الصوت...');
 const mt=(mr&&mr.mimeType)||'audio/webm';const ext=/mp4|m4a/.test(mt)?'m4a':'webm';
 let url=null;
 try{url=await Promise.race([upload(blob,ext,mt.split(';')[0]),new Promise(r=>setTimeout(()=>r('__t'),25000))])}catch(e){url=null}
 if(url==='__t'){toast('الرفع خد وقت طويل، جرب تاني');return}
 if(!url)return;
 if(Rec.once){const p2=await upPath('vo',blob,ext,mt.split(';')[0]);if(p2)await sendMsg(cid,{kind:'voice',media_url:p2,duration:dur,view_once:true});return}
 await sendMsg(cid,{kind:'voice',media_url:url,duration:dur,reply_to:S.cur.reply?.id});
}
function recStop(send,cid){return new Promise(res=>{const mr=Rec.mr;Rec.stopT0=Date.now();
 if(!mr||mr.state==='inactive'){Rec.busy=false;return deliverVoice(mr,send,cid).then(res,res)}
 let fired=false;const once=()=>{if(fired)return;fired=true;clearTimeout(tm);Rec.busy=false;deliverVoice(mr,send,cid).then(res,res)};
 const tm=setTimeout(once,5000);
 mr.onstop=once;mr.onerror=once;
 try{if(mr.state==='recording'&&mr.requestData)mr.requestData()}catch(e){}
 try{mr.stop()}catch(e){once()}
})}
function recCancel(){try{Rec.stream&&Rec.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 const mr=Rec.mr;try{if(mr&&mr.state!=='inactive'){mr.onstop=null;mr.stop()}}catch(e){}
 Rec.busy=false;Rec.mr=null;toast('تم إلغاء التسجيل')}

/* ---------- auth ---------- */
const pwScore=p=>{let s=0;if(p.length>=8)s++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p)||p.length>=12)s++;return s};
function viewAuth(mode){
 const isSign=mode==='signup';const f={};const err=h('div',{class:'err'});
 const fld=(k,l,type='text',ph='',extra={})=>h('label',{class:'field'},h('span',null,l),f[k]=h('input',{class:'inp',type,placeholder:ph,autocomplete:extra.ac||'off',dir:extra.dir||'auto',id:'f_'+k}));
 const bar=h('i');const barw=h('div',{class:'bar'},bar);
 const btn=h('button',{class:'btn',id:'authbtn'},isSign?'إنشاء حساب':'دخول');
 btn.onclick=async()=>{err.textContent='';btn.disabled=true;const t0=btn.textContent;btn.textContent=isSign?'جاري إنشاء حسابك...':'جاري الدخول...';try{isSign?await doSignup(f):await doLogin(f)}catch(e){err.textContent=e.message||String(e)}btn.disabled=false;btn.textContent=t0};
 mount(h('div',{class:'auth'},h('div',{class:'logo'},'Mo Chat'),h('div',{class:'note',style:{textAlign:'center'}},isSign?'اعمل حسابك وكلّم أهلك وصحابك':'أهلاً بيك تاني'),
  h('div',{class:'card glass'},
   isSign&&fld('name','الاسم','text','اسمك'),isSign&&fld('username','اسم المستخدم','text','مثال: mo_123',{dir:'ltr'}),
   fld('email',isSign?'الإيميل (Gmail)':'الإيميل أو اسم المستخدم','text','name@gmail.com',{dir:'ltr',ac:'username'}),
   isSign&&fld('phone','رقم التليفون','tel','+20 10 0000 0000',{dir:'ltr'}),
   isSign&&h('div',{class:'note'},'الرقم بيظهر في بروفايلك وبيساعد الناس تضيفك، وهو غير مؤكد بـSMS.'),
   fld('password','كلمة السر','password','',{ac:isSign?'new-password':'current-password'}),
   isSign&&barw,isSign&&h('div',{class:'note'},'حساب واحد لكل إيميل ولكل رقم ولكل جهاز.'),
   !isSign&&h('div',{class:'note'},'🔒 حسابك مرتبط بجهازك. لو دخلت من جهاز جديد هتتسجل كجهاز تاني لنفس الحساب.'),
   err,btn),
  h('button',{class:'btn sec',onclick:()=>go(isSign?'/login':'/signup')},isSign?'عندي حساب':'حساب جديد')));
 if(isSign)f.password.addEventListener('input',()=>{const s=pwScore(f.password.value);bar.style.width=s*25+'%';bar.style.background=['#e5484d','#e5484d','#f59e0b','#2bb673','#2bb673'][s]})
}
const bad={username:'اسم المستخدم ده مستخدم قبل كده',phone:'الرقم ده مسجل بحساب تاني',email:'الإيميل ده مسجل قبل كده',device:'الجهاز ده فيه حساب بالفعل (حساب واحد لكل جهاز)'};
async function doSignup(f){
 const name=f.name.value.trim(),username=f.username.value.trim().toLowerCase(),email=f.email.value.trim(),phone=f.phone.value.trim(),pw=f.password.value;
 if(!name||!username||!email||!pw)throw new Error('املا كل الخانات');
 if(!/^[a-z0-9_]{3,20}$/.test(username))throw new Error('اسم المستخدم: حروف إنجليزي وأرقام و _ من 3 لـ20');
 if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('الإيميل غير صحيح');
 if(pw.length<8)throw new Error('كلمة السر لازم 8 حروف على الأقل');
 const{data:chk,error:ce}=await sb.rpc('check_signup',{p_username:username,p_phone:phone,p_email:email,p_device:device()});
 if(ce)throw ce;if(chk!=='ok')throw new Error(bad[chk]);
 const{data,error}=await sb.auth.signUp({email,password:pw,options:{data:{name,username,phone,device:device()}}});
 if(error)throw error;
 if(!data.session)throw new Error('اتبعتلك إيميل تأكيد. أكده وبعدين سجل دخول.');
 await boot();
}
async function doLogin(f){
 let email=f.email.value.trim();const pw=f.password.value;if(!email||!pw)throw new Error('املا كل الخانات');
 if(!email.includes('@')){const{data}=await sb.rpc('email_for_username',{p_username:email});if(!data)throw new Error('اسم المستخدم غير موجود');email=data}
 const{error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw new Error(/invalid/i.test(error.message)?'بيانات الدخول غلط':error.message);
 await boot();
}
async function logout(){await sb.auth.signOut();S.me=null;go('/login');location.reload()}

/* ---------- boot ---------- */
async function boot(){
 const{data:{session}}=await sb.auth.getSession();
 if(!session){S.me=null;return viewAuth(location.hash==='#/signup'?'signup':'login')}
 let p=null,perr=null;try{const r=await sb.from('profiles').select('*').eq('id',session.user.id).single();p=r.data;perr=r.error}catch(e){perr=e}
 if(!p&&perr&&perr.code!=='PGRST116'){const c=load('mc_me',null);if(c&&c.id===session.user.id)p=c}
 if(!p){if(perr&&perr.code==='PGRST116'){await sb.auth.signOut()}return viewAuth('login')}
 if(p.banned){await sb.auth.signOut();viewAuth('login');$('.err')&&($('.err').textContent='الحساب ده اتحظر');return}
 try{const{error}=await sb.rpc('register_device',{p_device:device()});
 if(error&&/device_taken/.test(error.message)){await sb.auth.signOut();viewAuth('login');$('.err').textContent='الجهاز ده مربوط بحساب تاني';return}}catch(e){}
 save('mc_me',p);
 S.me=p;S.profiles[p.id]=p;saveSettings();
 const hydrated=hydrateBoot(p);
 if(hydrated){try{restoreQueued();const pj0=localStorage.getItem('mc_join');if(!pj0){if(!location.hash||location.hash==='#/login'||location.hash==='#/signup')location.hash='/';else route()}}catch(e){}}
 await loadAll();restoreQueued();startRealtime();flushQueue();
 if(hydrated){try{refreshView()}catch(e){}}
 setInterval(()=>{if(!S.me)return;sb.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',S.me.id)},60000);
 sb.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',S.me.id);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.cur.cid){markRead(S.cur.cid);refreshView()}});
 const pj=localStorage.getItem('mc_join');if(pj){localStorage.removeItem('mc_join');location.hash='/join/'+pj;return}
 if(!location.hash||location.hash==='#/login'||location.hash==='#/signup')location.hash='/';else route();
}

/* ---------- router ---------- */
async function route(){
 if(!S.me)return viewAuth(location.hash==='#/signup'?'signup':'login');const r=location.hash.slice(1)||'/';S.cur={};
 const off=!navigator.onLine;
 if(r==='/'||r==='')return renderList();
 if(r==='/contacts')return viewContacts();
 if(r==='/add')return viewAdd();
 if(r==='/group/new')return viewNewGroup();
 if(r==='/settings')return viewSettings();
 if(r==='/me')return viewMe();
 if(r.startsWith('/settings/'))return viewSettingsSub(r.split('/')[2]);
 if(r==='/starred')return viewStarred();
 if(r==='/admin')return viewAdmin();
 if(r.startsWith('/c/'))return renderChat(r.split('/')[2]);
 if(r.startsWith('/info/'))return viewInfo(r.split('/')[2]);
 renderList();
}
window.addEventListener('hashchange',()=>{if(Rec.busy&&Rec.cid)saveVoiceDraft(Rec.cid).then(ok=>{if(ok)toast('اتحفظت مسودة الصوت')}).catch(()=>{});route()});

/* ---------- chat list ---------- */
function renderList(soft){
 if(soft&&!$('#clist'))return;
 const q=(S.cur.q||'').toLowerCase();const filt=S.cur.filter||'all';
 const ids=Object.keys(S.convs).filter(cid=>title(cid).toLowerCase().includes(q)&&(filt==='all'||(filt==='unread'&&unread(cid)>0)||(filt==='groups'&&conv(cid).is_group)));
 ids.sort((a,b)=>(S.myMem[b].pinned-S.myMem[a].pinned)||(T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at)));
 const list=h('div',{id:'clist'},ids.length?ids.map(cid=>{const l=lastMsg(cid),u=unread(cid),mm=S.myMem[cid];
  return h('div',{class:'row glass',onclick:()=>go('/c/'+cid),'data-cid':cid},cAv(cid),h('div',{class:'grow'},h('div',{class:'t'},(mm.pinned?'📌 ':'')+title(cid)),h('div',{class:'s'},l&&l.sender_id===S.me.id&&!l.deleted_for_all&&l.kind!=='system'?tick(l,cid):'',' ',preview(l))),
   h('div',{class:'meta'},h('span',null,l?tm(l.created_at):''),h('span',null,isMuted(mm)?'🔇':''),u>0&&h('span',{class:'badge'},u)))}):h('div',{class:'note',style:{textAlign:'center',marginTop:'60px'}},'مفيش محادثات لسه. دوس + وابدأ شات.'));
 if(soft){const cl=$('#clist');if(cl)cl.replaceWith(list);return}
 const s=h('input',{class:'inp search',placeholder:'🔍 ابحث',value:S.cur.q||'',id:'q',oninput:e=>{S.cur.q=e.target.value;renderListBody()}});
 const chip=(k,l)=>h('button',{class:'chip'+(filt===k?' on':''),onclick:()=>{S.cur.filter=k;renderList()}},l);
 mount(!navigator.onLine&&h('div',{class:'off'},'أنت أوفلاين'),topbar('Mo Chat',{actions:[h('button',{class:'ibtn',id:'themebtn',onclick:()=>themeSheet(),'aria-label':'المظهر'},isDark()?'☀️':'🌙'),h('button',{class:'ibtn',onclick:()=>go('/starred'),'aria-label':'المميزة'},'⭐'),h('button',{class:'ibtn',onclick:()=>go('/me'),'aria-label':'بروفايلي'},av(S.me,'sm'))]}),s,h('div',{class:'tabs'},chip('all','الكل'),chip('unread','غير مقروء'),chip('groups','مجموعات')),h('div',{class:'scroll'},list),h('button',{class:'fab',onclick:newChatSheet,'aria-label':'محادثة جديدة'},'＋'),nav('chats'));
}
function renderListBody(){const el=$('#clist');if(el){const y=S.cur.q;renderList(true)}}
function newChatSheet(){const s=sheet([opt('💬','محادثة جديدة مع جهة اتصال',()=>{s.close();go('/contacts')}),opt('👥','مجموعة جديدة',()=>{s.close();go('/group/new')}),opt('➕','إضافة جهة اتصال',()=>{s.close();go('/add')})])}

/* ---------- chat view ---------- */
function renderChat(cid){
 if(!conv(cid))return go('/');
 S.cur={cid};const c=conv(cid);
 const sub=h('div',{class:'sub',id:'sub'});
 const head=h('div',{class:'top glass'},h('button',{class:'ibtn',onclick:()=>go('/'),'aria-label':'رجوع'},'➜'),h('div',{style:{display:'flex',alignItems:'center',gap:'10px',flex:1,minWidth:0,cursor:'pointer'},onclick:()=>go('/info/'+cid)},cAv(cid,'sm'),h('h1',null,title(cid),sub)),h('button',{class:'ibtn',onclick:()=>chatSearch(),'aria-label':'بحث في المحادثة'},'🔍'),h('button',{class:'ibtn',onclick:()=>go('/info/'+cid),'aria-label':'معلومات'},'ℹ️'));
 mount(!navigator.onLine&&h('div',{class:'off'},'أنت أوفلاين. الرسائل هتتبعت لما النت يرجع'),head,h('div',{id:'pinbox'}),h('div',{id:'sbar'}),c.disappearing_secs&&h('div',{class:'banner glass'},'⏳ الرسائل بتختفي بعد '+disLbl(c.disappearing_secs)),h('div',{class:'chat'},h('div',{class:'msgs',id:'msgs'}),h('div',{id:'replybox'}),h('div',{id:'mentions',class:'tabs'}),h('div',{id:'comp'})));
 buildComposer();renderMsgs(true);markRead(cid).then(()=>renderMsgs()).catch(()=>{});
}
function msgBy(el,cid){const id=el&&el.getAttribute&&el.getAttribute('data-mid');if(!id)return null;return (S.msgs[cid]||[]).find(x=>x.id===id)}
function albumize(box,cid){const kids=[...box.children];let i=0;
 while(i<kids.length){const m=msgBy(kids[i],cid);
  if(m&&m.kind==='image'&&(m.body||'').startsWith('album:')){const tag=m.body;const grp=[kids[i]];let j=i+1;
   while(j<kids.length){const m2=msgBy(kids[j],cid);if(m2&&m2.kind==='image'&&m2.body===tag){grp.push(kids[j]);j++}else break}
   if(grp.length>1){const w=document.createElement('div');w.className='album '+(grp[0].classList.contains('me')?'me':'ot');box.insertBefore(w,grp[0]);grp.forEach(g=>{g.classList.add('alb');w.append(g)});i=j;continue}}
  i++}}
const disLbl=s=>(window.MC_DIS&&MC_DIS.lbl)?MC_DIS.lbl(s):(s>=604800?'أسبوع':s>=86400?'يوم':s>=3600?'ساعة':'دقيقة');
function renderMsgs(first){
 const cid=S.cur.cid;const box=$('#msgs');if(!box||!conv(cid))return;
 const c=conv(cid);const nearBottom=first||box.scrollHeight-box.scrollTop-box.clientHeight<140;
 const sub=$('#sub');if(sub){const typ=Date.now()-(S.typing[cid]||0)<3000;sub.textContent=typ?((S.typingK||{})[cid]==='rec'?'🎤 بيسجل رسالة صوتية...':'بيكتب...'):c.is_group?(S.members[cid]||[]).length+' أعضاء':seenTxt(other(cid))}
 const pb=$('#pinbox');if(pb){pb.replaceChildren();const pm=c.pinned_message_id&&(S.msgs[cid]||[]).find(m=>m.id===c.pinned_message_id);if(pm)pb.append(h('div',{class:'pin glass',onclick:()=>{const e=$('[data-mid="'+pm.id+'"]');e&&e.scrollIntoView({behavior:'smooth',block:'center'})}},'📌 ',h('span',{style:{flex:1,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}},preview(pm))))}
 {const cw=window.chatLook?chatLook(cid):{};box.style.background=WALLS[cw.wall!=null?cw.wall:S.settings.wall]||'';box.style.setProperty('--me1',cw.a1||'');box.style.setProperty('--me2',cw.a2||'');if(!cw.a1){box.style.removeProperty('--me1');box.style.removeProperty('--me2')}}
 const els=[];let lastDay='';
 for(const m of vis(cid).filter(findFilter)){
  const d=dayLbl(m.created_at);if(d!==lastDay){lastDay=d;els.push(h('div',{class:'day glass'},d))}
  if(m.kind==='system'){els.push(h('div',{class:'sysm'},m.body));continue}
  try{els.push(msgEl(m,cid))}catch(err){try{console.warn('msg render',err)}catch(e){}els.push(h('div',{class:'msg ot'},'⚠️ رسالة مش قادرة تتعرض'))}
 }
 box.replaceChildren(...els);try{albumize(box,cid)}catch(e){}
 if(nearBottom){box.scrollTop=box.scrollHeight;box.querySelectorAll('img,video').forEach(i=>{if(!i.complete)i.addEventListener('load',()=>{box.scrollTop=box.scrollHeight},{once:true})});setTimeout(()=>{box.scrollTop=box.scrollHeight},350)}
}
function bodyEl(t,m){const mem=(S.members[m.conversation_id]||[]).map(x=>S.profiles[x.user_id]).filter(Boolean);return t.split(/(@[A-Za-z0-9_]+)/).map(p=>p.startsWith('@')&&(p.toLowerCase()==='@all'||mem.some(x=>x.username===p.slice(1).toLowerCase()))?h('span',{class:'mention'},p):p)}
function msgEl(m,cid){
 const mine=m.sender_id===S.me.id,c=conv(cid),p=S.profiles[m.sender_id];
 const stk=!m.deleted_for_all&&m.kind==='sticker';
 const e=h('div',{class:'msg '+(mine?'me':'ot')+(stk?' stk':''),'data-mid':m.id});
 if(c.is_group&&!mine)e.append(h('div',{class:'who'},p?(p.name||p.username):''));
 if(m.forwarded&&!m.deleted_for_all)e.append(h('div',{class:'note',style:{margin:0,color:'inherit'}},'↪ محوّلة'));
 if(m.reply_to){const r=(S.msgs[cid]||[]).find(x=>x.id===m.reply_to);e.append(h('div',{class:'quote'},r?preview(r):'رسالة محذوفة'))}
 if(m.deleted_for_all)e.append(h('i',null,'🚫 تم حذف الرسالة'));
 else if(m.view_once||m.kind==='file'||m.kind==='video')e.append(extraBody(m,cid));
 else if(m.kind==='image')e.append(h('img',{class:'pic',src:m.media_url,loading:'lazy',onclick:ev=>{ev.stopPropagation();window.open(m.media_url)}}));
 else if(m.kind==='sticker')e.append(m.media_url?h('img',{src:m.media_url}):(m.body||'').startsWith('mc:')&&window.mcStickerEl?mcStickerEl(m.body.slice(3)):(m.body||'').startsWith('mc:')&&window.mcSticker?h('img',{src:mcSticker(m.body.slice(3)),class:'mcst'}):h('div',{class:'big'},m.body));
 else if(m.kind==='voice')e.append(voiceEl(m));
 else e.append(h('span',null,bodyEl(m.body,m)));
 const rx=S.reacts[m.id]||[];if(rx.length&&!m.deleted_for_all){const g={};rx.forEach(r=>g[r.emoji]=(g[r.emoji]||0)+1);e.append(h('div',{class:'rx'},Object.entries(g).map(([k,v])=>h('span',null,k+(v>1?' '+v:'')))))}
 e.append(h('div',{class:'foot'},S.stars.has(m.id)&&'⭐',m.edited_at&&!m.deleted_for_all&&'معدّلة',m.expires_at&&'⏳',tm(m.created_at),mine&&tick(m,cid)));
 let lp;e.addEventListener('contextmenu',ev=>{ev.preventDefault();msgMenu(m,cid)});
 e.addEventListener('click',ev=>{if(ev.target.closest('.voice')||ev.target.tagName==='IMG')return;msgMenu(m,cid)});
 return e;
}
function voiceEl(m){
 const a=new Audio();a.preload=S.settings.datasaver?'none':'metadata';a.src=m.media_url;let sp=1;
 const pl=h('div',{class:'pl',role:'button','aria-label':'تشغيل'},'▶'),bar=h('i'),spb=h('button',{class:'sp'},'1x');
 const lbl=h('span',{style:{fontSize:'12px'}},fmtDur(m.duration||0));
 pl.onclick=ev=>{ev.stopPropagation();if(a.paused){document.querySelectorAll('audio').forEach(x=>x.pause());a.play().catch(()=>toast('الصوت ماشتغلش'))}else a.pause()};
 a.onplay=()=>pl.textContent='⏸';a.onpause=()=>pl.textContent='▶';a.onended=()=>{pl.textContent='▶';bar.style.width='0'};
 a.ontimeupdate=()=>{const d=m.duration||a.duration||1;bar.style.width=Math.min(100,a.currentTime/d*100)+'%';lbl.textContent=fmtDur(a.currentTime)};
 spb.onclick=ev=>{ev.stopPropagation();sp=sp===1?1.5:sp===1.5?2:1;a.playbackRate=sp;spb.textContent=sp+'x'};
 return h('div',{class:'voice'},pl,h('div',{class:'wv'},bar),lbl,spb);
}
const fmtDur=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function msgMenu(m,cid){
 if(m._pending)return;const mine=m.sender_id===S.me.id,c=conv(cid),del=m.deleted_for_all;
 const s=sheet([]);const box=s.firstChild;box.replaceChildren(
  !del&&h('div',{class:'rbar'},EMO.map(e=>h('button',{onclick:()=>{s.close();react(m,e)}},e))),
  !del&&opt('↩️','رد',()=>{s.close();S.cur.reply=m;S.cur.edit=null;buildComposer();$('#comp textarea')?.focus()}),
  !del&&m.kind==='text'&&opt('📋','نسخ',()=>{s.close();navigator.clipboard?.writeText(m.body);toast('تم النسخ')}),
  mine&&!del&&m.kind==='text'&&opt('✏️','تعديل',()=>{s.close();S.cur.edit=m;S.cur.reply=null;buildComposer();$('#comp textarea').value=m.body}),
  !del&&opt('↪️','تحويل',()=>{s.close();forwardSheet(m)}),
  !del&&((!c.is_group)||['owner','admin'].includes(S.myMem[cid].role))&&opt('📌',c.pinned_message_id===m.id?'إلغاء التثبيت':'تثبيت',async()=>{s.close();await sb.from('conversations').update({pinned_message_id:c.pinned_message_id===m.id?null:m.id}).eq('id',cid);c.pinned_message_id=c.pinned_message_id===m.id?null:m.id;renderMsgs()}),
  !del&&opt('⭐',S.stars.has(m.id)?'إلغاء التمييز':'تمييز',async()=>{s.close();if(S.stars.has(m.id)){S.stars.delete(m.id);await sb.from('stars').delete().eq('message_id',m.id).eq('user_id',S.me.id)}else{S.stars.add(m.id);await sb.from('stars').insert({user_id:S.me.id,message_id:m.id})}renderMsgs()}),
  mine&&opt('ℹ️','معلومات الرسالة',()=>{s.close();readInfo(m,cid)}),
  opt('🗑️','حذف عندي',async()=>{s.close();S.hidden.add(m.id);await sb.from('hidden_messages').insert({user_id:S.me.id,message_id:m.id});renderMsgs()},'red'),
  mine&&!del&&opt('🗑️','حذف للكل',async()=>{s.close();m.deleted_for_all=true;renderMsgs();await sb.from('messages').update({deleted_for_all:true,body:''}).eq('id',m.id)},'red'),
  !mine&&opt('🚩','إبلاغ',()=>{s.close();reportSheet(m.sender_id,m.id)},'red'));
}
async function react(m,e){const mine=(S.reacts[m.id]||[]).find(r=>r.user_id===S.me.id);
 if(mine&&mine.emoji===e){S.reacts[m.id]=S.reacts[m.id].filter(r=>r!==mine);renderMsgs();await sb.from('reactions').delete().eq('message_id',m.id).eq('user_id',S.me.id)}
 else{S.reacts[m.id]=(S.reacts[m.id]||[]).filter(r=>r.user_id!==S.me.id).concat({message_id:m.id,user_id:S.me.id,emoji:e});renderMsgs();await sb.from('reactions').upsert({message_id:m.id,user_id:S.me.id,emoji:e})}}
function readInfo(m,cid){const o=(S.members[cid]||[]).filter(x=>x.user_id!==S.me.id);const t=T(m.created_at);
 sheet([h('h3',null,'معلومات الرسالة'),h('div',{class:'note'},'أُرسلت '+tm(m.created_at)),...o.map(x=>{const p=S.profiles[x.user_id];return h('div',{class:'row'},av(p,'sm'),h('div',{class:'grow'},h('div',{class:'t'},p?.name||p?.username),h('div',{class:'s'},T(x.last_read_at)>=t?'✓✓ اتقرت '+tm(x.last_read_at):T(x.last_delivered_at)>=t?'✓✓ وصلت':'✓ اتبعتت')))})])}
function forwardSheet(m){const s=sheet([h('h3',null,'تحويل إلى')]);Object.keys(S.convs).forEach(cid=>s.firstChild.append(h('div',{class:'row',onclick:async()=>{s.close();await sendMsg(cid,{kind:m.kind,body:m.body,media_url:m.media_url,duration:m.duration,forwarded:true});toast('تم التحويل')}},cAv(cid,'sm'),h('div',{class:'t'},title(cid)))))}
function reportSheet(uid,mid){const s=sheet([h('h3',null,'إبلاغ'),...['رسائل مزعجة','محتوى مسيء','انتحال شخصية','سبب آخر'].map(r=>opt('🚩',r,async()=>{s.close();const{error}=await sb.from('reports').insert({reporter_id:S.me.id,reported_id:uid,message_id:mid||null,reason:r});toast(error?error.message:'تم إرسال البلاغ للأدمن')}))])}

/* ---------- drafts (text per chat + voice draft) ---------- */
const DKEY='mc_drafts';
function draftsMap(){return load(DKEY,{})}
function saveDraft(cid,text){const d=draftsMap();if(text&&text.trim())d[cid]={text,at:Date.now()};else delete d[cid];save(DKEY,d)}
function getDraft(cid){const d=draftsMap()[cid];return (d&&d.text)||''}
function idbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open('mc_vd',1);r.onupgradeneeded=()=>{try{if(!r.result.objectStoreNames.contains('v'))r.result.createObjectStore('v')}catch(e){}};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function vdPut(cid,rec){try{const db=await idbOpen();return await new Promise((res,rej)=>{const t=db.transaction('v','readwrite');t.objectStore('v').put(rec,cid);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error)})}catch(e){return false}}
async function vdGet(cid){try{const db=await idbOpen();return await new Promise(res=>{const t=db.transaction('v','readonly');const q=t.objectStore('v').get(cid);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){return null}}
async function vdDel(cid){try{const db=await idbOpen();return await new Promise(res=>{const t=db.transaction('v','readwrite');t.objectStore('v').delete(cid);t.oncomplete=()=>res(true);t.onerror=()=>res(false)})}catch(e){return false}}
async function saveVoiceDraft(cid){
 const mr=Rec.mr;if(!mr)return false;
 Rec.busy=false;try{Rec.stream&&Rec.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 try{mr.onstop=null;mr.stop()}catch(e){}
 const blob=new Blob(Rec.chunks||[],{type:mr.mimeType||'audio/webm'});
 if(!blob.size)return false;
 const dur=Math.max(1,Math.round(((Date.now()-Rec.t0)-(Rec.pausedMs||0))/1000));
 const ok=await vdPut(cid,{blob,dur,type:mr.mimeType||'audio/webm',at:Date.now()});
 Rec.mr=null;return ok;
}
function voiceDraftBar(cid){
 return h('div',{class:'vdraft glass',id:'vdraft'},h('span',null,'🎤 مسودة صوت'),
  h('button',{class:'chip on',id:'vdsend',onclick:async()=>{const d=await vdGet(cid);if(!d)return;const b=document.getElementById('vdsend');if(b)b.disabled=true;toast('بيتبعت الصوت...');
    const mt=d.type||'audio/webm';const ext=/mp4|m4a/.test(mt)?'m4a':'webm';const url=await upload(d.blob,ext,mt.split(';')[0]);
    if(url){await sendMsg(cid,{kind:'voice',media_url:url,duration:d.dur});await vdDel(cid);toast('اتبعتت المسودة')}else if(b)b.disabled=false;buildComposer()}},'إرسال'),
  h('button',{class:'chip',id:'vddel',onclick:async()=>{await vdDel(cid);buildComposer()}},'حذف'));
}
/* composer */
function buildComposer(){
 const cid=S.cur.cid,box=$('#comp');if(!box)return;const rb=$('#replybox');
 rb.replaceChildren();const ref=S.cur.reply||S.cur.edit;
 if(ref)rb.append(h('div',{class:'replybar glass'},h('span',{style:{overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}},(S.cur.edit?'✏️ تعديل: ':'↩️ ')+preview(ref)),h('button',{onclick:()=>{S.cur.reply=S.cur.edit=null;buildComposer()},'aria-label':'إلغاء'},'✕')));
 const c=conv(cid);const blocked=!c.is_group&&other(cid)&&S.blocks.has(other(cid).id);
 if(blocked){box.replaceChildren(h('div',{class:'comp glass',style:{justifyContent:'center'}},h('button',{class:'chip',onclick:async()=>{await sb.from('blocks').delete().eq('blocked_id',other(cid).id);S.blocks.delete(other(cid).id);buildComposer()}},'محظور. دوس لإلغاء الحظر')));return}
 const ta=h('textarea',{rows:1,placeholder:'اكتب رسالة',id:'ta'});
 const _dr=getDraft(cid);if(_dr)ta.value=_dr;
 ta.addEventListener('input',()=>{clearTimeout(ta._dt);ta._dt=setTimeout(()=>saveDraft(cid,ta.value),400)});
 const sendB=h('button',{class:'send',id:'sendb','aria-label':'إرسال'},'➤'),mic=h('button',{class:'send',id:'mic','aria-label':'تسجيل صوت'},'🎤');
 const fileI=h('input',{type:'file',accept:'image/*',multiple:true,style:{display:'none'},onchange:async e=>{const fs=[...e.target.files].slice(0,10);e.target.value='';const alb=fs.length>1?('album:'+crypto.randomUUID().slice(0,8)):'';for(const f of fs)await sendImage(cid,f,alb)}});
 const stkI=h('input',{type:'file',accept:'image/*',style:{display:'none'},onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const b=await stickerFromImage(f);const u=await upload(b,'png','image/png');if(u)sendMsg(cid,{kind:'sticker',media_url:u})}});
 const swap=()=>{const has=ta.value.trim().length>0;sendB.style.display=has?'':'none';mic.style.display=has?'none':''};
 ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(120,ta.scrollHeight)+'px';swap();sendTyping(cid);mentionHints(ta)};
 const doSend=async()=>{const t=ta.value.trim();if(!t)return;
  if(S.cur.edit){const m=S.cur.edit;S.cur.edit=null;m.body=t;m.edited_at=new Date().toISOString();ta.value='';buildComposer();renderMsgs();await sb.from('messages').update({body:t,edited_at:m.edited_at}).eq('id',m.id);return}
  const mem=c.is_group?(S.members[cid]||[]).map(x=>S.profiles[x.user_id]).filter(p=>p&&t.toLowerCase().includes('@'+p.username)).map(p=>p.id):[];
  if(c.is_group&&/(^|\s)@(all|الكل)(\s|$)/i.test(t)){(S.members[cid]||[]).forEach(x=>{if(x.user_id!==S.me.id&&!mem.includes(x.user_id))mem.push(x.user_id)})}
  const rep=S.cur.reply?.id;S.cur.reply=null;saveDraft(cid,'');ta.value='';ta.style.height='auto';swap();$('#replybox').replaceChildren();$('#mentions').replaceChildren();
  await sendMsg(cid,{body:t,reply_to:rep,mentions:mem})};
 sendB.onclick=doSend;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&innerWidth>700){e.preventDefault();doSend()}};
 /* mic: tap = record + controls (pause / send), hold = record (release sends) */
 let downAt=0,sx=0,sy=0,state='';
 const docOff=()=>{document.removeEventListener('pointerup',onDocUp,true);document.removeEventListener('pointercancel',onDocUp,true);document.removeEventListener('pointermove',onDocMove,true)};
 const onDocMove=e=>{if(state!=='hold')return;const dx=Math.abs(e.clientX-sx),dy=sy-e.clientY;
  if(dy>60){state='locked';recUI('locked')}
  else if(dx>100){state='';docOff();recCancel();buildComposer()}};
 const onDocUp=()=>{if(state!=='hold')return;const held=Date.now()-downAt;docOff();
  if(held<400){state='locked';recUI('locked')}else{state='';recStop(true,cid).then(()=>{if(S.cur.cid===cid)buildComposer()})}};
 mic.onpointerdown=async e=>{e.preventDefault();if(Rec.busy)return;Rec.cid=cid;
  downAt=Date.now();sx=e.clientX;sy=e.clientY;state='hold';
  document.addEventListener('pointerup',onDocUp,true);document.addEventListener('pointercancel',onDocUp,true);document.addEventListener('pointermove',onDocMove,true);
  const ok=await recStart();
  if(!ok){state='';docOff();return}
  if(state===''){recCancel();return}
  recUI(state)};
 function recUI(mode){
  const timer=h('span',null,'0:00'),lbl=h('span',{class:'note',style:{margin:0}},'');
  const iv=setInterval(()=>{if(!Rec.busy){clearInterval(iv);return}timer.textContent=fmtDur(recElapsed())},250);
  const clean=()=>clearInterval(iv);
  if(mode==='hold'){box.replaceChildren(h('div',{class:'comp glass'},h('div',{class:'rec'},h('span',{class:'dot'}),timer,h('span',{class:'note',style:{margin:0}},'لفوق للقفل · سيب لإرسال · شمال للإلغاء')),h('button',{class:'send',style:{background:'var(--danger)'},id:'rhold'},'🎤')));return}
  const pbtn=h('button',{class:'ibtn',id:'rpause','aria-label':'إيقاف مؤقت'},'⏸');
  pbtn.onclick=()=>{const mr=Rec.mr;if(!mr)return;
   if(mr.state==='recording'){try{mr.pause()}catch(e){}Rec.pauseT0=Date.now();pbtn.textContent='▶';lbl.textContent='متوقف مؤقتًا · دوس ▶ تكمل'}
   else if(mr.state==='paused'){try{mr.resume()}catch(e){}Rec.pausedMs+=(Date.now()-Rec.pauseT0||0);Rec.pauseT0=0;pbtn.textContent='⏸';lbl.textContent=''}};
  const sbtn=h('button',{class:'send',id:'rsend','aria-label':'إيقاف وإرسال'},'➤');
  sbtn.onclick=async()=>{if(!Rec.busy||sbtn.dataset.busy)return;sbtn.dataset.busy='1';clean();sbtn.textContent='…';state='';await recStop(true,cid);if(S.cur.cid===cid)buildComposer()};
  const cbtn=h('button',{class:'ibtn',id:'rcancel','aria-label':'إلغاء التسجيل'},'🗑️');
  cbtn.onclick=()=>{clean();state='';recCancel();buildComposer()};
  box.replaceChildren(h('div',{class:'comp glass'},h('div',{class:'rec'},h('span',{class:'dot'}),timer,lbl),cbtn,pbtn,sbtn));
 }

 const stk=h('button',{class:'ibtn',onclick:()=>stickerSheet(cid,stkI),'aria-label':'ستيكرات'},'😊');
 box.replaceChildren(h('div',{class:'comp glass'},stk,h('button',{class:'ibtn',onclick:()=>attachSheet(cid,fileI),'aria-label':'إرفاق'},'＋'),ta,sendB,mic,fileI,stkI));
 if(ta.value)swap();
 vdGet(cid).then(d=>{if(!d||!d.blob)return;if(S.cur.cid!==cid)return;const cc=document.getElementById('comp');if(!cc||document.getElementById('vdraft'))return;cc.append(voiceDraftBar(cid))});
}
function mentionHints(ta){const c=conv(S.cur.cid),box=$('#mentions');if(!box)return;box.replaceChildren();if(!c.is_group)return;const m=ta.value.match(/@([A-Za-z0-9_]*)$/);if(!m)return;
 if('all'.startsWith(m[1].toLowerCase()))box.append(h('button',{class:'chip',onclick:()=>{ta.value=ta.value.replace(/@([A-Za-z0-9_]*)$/,'@all ');ta.focus();box.replaceChildren()}},'@all — الكل'));
 (S.members[c.id]||[]).map(x=>S.profiles[x.user_id]).filter(p=>p&&p.id!==S.me.id&&p.username.startsWith(m[1].toLowerCase())).forEach(p=>box.append(h('button',{class:'chip',onclick:()=>{ta.value=ta.value.replace(/@([A-Za-z0-9_]*)$/,'@'+p.username+' ');box.replaceChildren();ta.focus()}},'@'+p.username)))}
function stickerSheet(cid,stkI){const s=sheet([h('div',{class:'grid'},STICKERS.map(e=>h('button',{onclick:()=>{s.close();sendMsg(cid,{kind:'sticker',body:e})}},e))),opt('🖼️','اعمل ستيكر من صورتك',()=>{s.close();stkI.click()}),opt('🎞️','ارسل GIF',()=>{s.close();const f=h('input',{type:'file',accept:'image/gif',onchange:e=>e.target.files[0]&&sendImage(cid,e.target.files[0])});f.click()})])}

/* ---------- info ---------- */
function viewInfo(cid){
 if(!conv(cid))return go('/');const c=conv(cid),mm=S.myMem[cid],o=other(cid);
 const me=mm.role,isAdm=['owner','admin'].includes(me);
 const imgs=(S.msgs[cid]||[]).filter(m=>m.kind==='image'&&!m.deleted_for_all);
 const disOpts=[[0,'إيقاف'],[3600,'ساعة'],[86400,'يوم'],[604800,'أسبوع']];
 const kids=[topbar(c.is_group?'معلومات المجموعة':'معلومات الشات',{back:'/c/'+cid}),h('div',{class:'scroll'},
  h('div',{class:'card glass',style:{textAlign:'center'}},h('div',{style:{display:'flex',justifyContent:'center'}},cAv(cid,'lg')),h('h2',null,title(cid)),c.is_group?h('div',{class:'note'},(S.members[cid]||[]).length+' أعضاء'):h('div',null,h('div',{class:'note'},'@'+o?.username),o?.phone&&h('div',{class:'note',dir:'ltr'},o.phone+' (غير مؤكد)'),o?.bio&&h('div',null,o.bio))),
  c.is_group&&isAdm&&srow('✏️','تغيير اسم المجموعة','',h('span'),async()=>{const n=prompt('اسم المجموعة',c.title);if(n){await sb.from('conversations').update({title:n}).eq('id',cid);c.title=n;route()}}),
  srow('🔔','كتم الإشعارات',muteLbl(mm),h('span'),()=>muteSheet(cid)),
  srow('🗄️','أرشفة الشات','',sw(!!mm.archived,async v=>{mm.archived=v;await sb.from('members').update({archived:v}).eq('conversation_id',cid).eq('user_id',S.me.id)})),
  srow('📞','مكالمات','قريبًا',h('span'),()=>toast('المكالمات قريبًا')),
  srow('📌','تثبيت الشات في القايمة','',sw(mm.pinned,async v=>{mm.pinned=v;await sb.from('members').update({pinned:v}).eq('conversation_id',cid).eq('user_id',S.me.id)})),
  window.MC_ANIM_ROW?window.MC_ANIM_ROW(cid):null,
  
  h('div',{class:'card glass'},h('b',null,'الوسائط'),h('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'6px',marginTop:'8px'}},imgs.length?imgs.map(m=>h('img',{src:m.media_url,style:{width:'100%',aspectRatio:'1',objectFit:'cover',borderRadius:'12px'},onclick:()=>window.open(m.media_url)})):h('div',{class:'note'},'مفيش وسائط'))),
  filesCard(cid),
 )];
 const sc=kids[1];
 if(c.is_group){
  sc.append(inviteCard(cid));
  sc.append(h('div',{class:'card glass'},h('b',null,'الأعضاء'),isAdm&&h('button',{class:'chip',style:{marginInlineStart:'10px'},onclick:()=>addMemberSheet(cid)},'+ إضافة'),(S.members[cid]||[]).map(x=>{const p=S.profiles[x.user_id];return h('div',{class:'row',onclick:()=>memberSheet(cid,x)},av(p,'sm'),h('div',{class:'grow'},h('div',{class:'t'},(p?.name||p?.username)+(x.user_id===S.me.id?' (أنت)':'')),h('div',{class:'s'},'@'+p?.username)),h('span',{class:'chip'},{owner:'المالك',admin:'مشرف',member:'عضو'}[x.role]))})));
  sc.append(h('button',{class:'btn danger',onclick:async()=>{if(!confirm('تخرج من المجموعة؟'))return;await sb.from('members').delete().eq('conversation_id',cid).eq('user_id',S.me.id);await loadAll();go('/')}},'خروج من المجموعة'));
 }else if(o){
  const bl=S.blocks.has(o.id);
  sc.append(h('button',{class:'btn sec',id:'blockb',onclick:async()=>{if(bl){await sb.from('blocks').delete().eq('blocked_id',o.id);S.blocks.delete(o.id)}else{await sb.from('blocks').insert({blocker_id:S.me.id,blocked_id:o.id});S.blocks.add(o.id)}route()}},bl?'إلغاء الحظر':'🚫 حظر'),h('button',{class:'btn danger',onclick:()=>reportSheet(o.id)},'🚩 إبلاغ'));
 }
 mount(kids);
}
function memberSheet(cid,x){if(x.user_id===S.me.id)return;const me=S.myMem[cid].role;const p=S.profiles[x.user_id];const s=sheet([h('h3',null,p?.name||p?.username),opt('💬','شات خاص',async()=>{s.close();const{data}=await sb.rpc('start_dm',{other:x.user_id});await loadAll();go('/c/'+data)})]);
 const act=(fn)=>async()=>{s.close();const{error}=await fn();if(error)toast(error.message);await loadAll();route()};
 if(me==='owner'&&x.role!=='owner')s.firstChild.append(opt('⭐',x.role==='admin'?'إلغاء الإشراف':'ترقية لمشرف',act(()=>sb.rpc('group_set_role',{cid,uid:x.user_id,p_role:x.role==='admin'?'member':'admin'}))));
 if(['owner','admin'].includes(me)&&x.role!=='owner'&&!(me==='admin'&&x.role==='admin')){s.firstChild.append(opt('➖','إزالة من المجموعة',act(()=>sb.rpc('group_remove',{cid,uid:x.user_id,p_ban:false})),'red'),opt('⛔','حظر من المجموعة',act(()=>sb.rpc('group_remove',{cid,uid:x.user_id,p_ban:true})),'red'))}}
function addMemberSheet(cid){const have=new Set((S.members[cid]||[]).map(x=>x.user_id));const s=sheet([h('h3',null,'إضافة عضو')]);[...S.contacts].filter(i=>!have.has(i)).forEach(i=>{const p=S.profiles[i];if(p)s.firstChild.append(h('div',{class:'row',onclick:async()=>{s.close();const{error}=await sb.rpc('group_add',{cid,uid:i});if(error)toast(error.message);await loadAll();route()}},av(p,'sm'),h('div',{class:'t'},p.name||p.username)))});if(s.firstChild.children.length<2)s.firstChild.append(h('div',{class:'note'},'مفيش جهات اتصال متاحة. ضيف ناس الأول.'))}

/* ---------- contacts ---------- */
function viewContacts(){
 const list=[...S.contacts].map(i=>S.profiles[i]).filter(Boolean);
 mount(topbar('الناس',{actions:h('button',{class:'ibtn',onclick:()=>go('/add'),'aria-label':'إضافة جهة اتصال'},'➕')}),h('div',{class:'scroll'},
  list.length?list.map(p=>h('div',{class:'row glass',onclick:async()=>{const{data,error}=await sb.rpc('start_dm',{other:p.id});if(error)return toast(error.message);await loadAll();go('/c/'+data)}},av(p),h('div',{class:'grow'},h('div',{class:'t'},p.name||p.username),h('div',{class:'s'},'@'+p.username+(p.phone?' · '+p.phone:''))),h('span',null,'💬'))):h('div',{class:'note',style:{textAlign:'center',marginTop:'60px'}},'مفيش جهات اتصال. دوس ➕ وضيف حد برقمه أو اسم المستخدم.'),
  h('button',{class:'btn sec',onclick:()=>go('/group/new')},'👥 مجموعة جديدة')),nav('contacts'));
}
function viewAdd(){
 const res=h('div',{id:'res'});const inp=h('input',{class:'inp',id:'q',placeholder:'رقم التليفون أو @اسم المستخدم',dir:'ltr'});
 const sug=h('div',{id:'sug'});
 const found=p=>h('div',{class:'row glass'},av(p),h('div',{class:'grow'},h('div',{class:'t'},p.name||p.username),h('div',{class:'s'},'@'+p.username+(p.phone?' · '+p.phone+' (غير مؤكد)':''))),S.contacts.has(p.id)?h('span',{class:'chip'},'مضاف'):h('button',{class:'chip on addb',onclick:async e=>{await sb.from('contacts').insert({owner_id:S.me.id,contact_id:p.id});S.contacts.add(p.id);S.profiles[p.id]=p;toast('تمت الإضافة');viewAdd()}},'إضافة'),h('button',{class:'chip',onclick:async()=>{const{data}=await sb.rpc('start_dm',{other:p.id});await loadAll();go('/c/'+data)}},'شات'));
 const go1=h('button',{class:'btn',id:'findb',onclick:async()=>{res.replaceChildren();const{data,error}=await sb.rpc('find_user',{q:inp.value.trim()});if(error)return toast(error.message);if(!data.length)res.append(h('div',{class:'note',style:{textAlign:'center'}},'مفيش حد بالبيانات دي'));data.forEach(p=>{S.profiles[p.id]=p;res.append(found(p))})}},'بحث');
 mount(topbar('إضافة جهة اتصال',{back:'/contacts'}),h('div',{class:'scroll'},h('div',{class:'card glass'},inp,go1,h('div',{class:'note'},'اكتب رقم الشخص (بصيغة دولية) أو اسم المستخدم بتاعه.')),res,h('div',{class:'note'},'ناس ممكن تعرفهم'),sug));
 sb.from('profiles').select('*').neq('id',S.me.id).eq('banned',false).limit(8).then(({data})=>{(data||[]).filter(p=>!S.contacts.has(p.id)).forEach(p=>{S.profiles[p.id]=p;sug.append(found(p))})}).catch(()=>{});
}
function viewNewGroup(){
 const sel=new Set();const name=h('input',{class:'inp',id:'gname',placeholder:'اسم المجموعة'});
 const rows=[...S.contacts].map(i=>S.profiles[i]).filter(Boolean).map(p=>{const r=h('div',{class:'row glass',onclick:()=>{sel.has(p.id)?sel.delete(p.id):sel.add(p.id);r.style.outline=sel.has(p.id)?'2px solid var(--acc)':'';}},av(p,'sm'),h('div',{class:'t'},p.name||p.username));return r});
 mount(topbar('مجموعة جديدة',{back:'/contacts'}),h('div',{class:'scroll'},h('div',{class:'card glass'},name),rows.length?rows:h('div',{class:'note'},'ضيف جهات اتصال الأول.'),h('button',{class:'btn',id:'mkgroup',onclick:async()=>{if(!name.value.trim())return toast('اكتب اسم المجموعة');const{data,error}=await sb.rpc('create_group',{p_title:name.value.trim(),p_users:[...sel]});if(error)return toast(error.message);await loadAll();go('/c/'+data)}},'إنشاء')));
}
function viewStarred(){
 const all=[];Object.keys(S.convs).forEach(cid=>vis(cid).filter(m=>S.stars.has(m.id)).forEach(m=>all.push([cid,m])));
 mount(topbar('الرسائل المميزة',{back:'/'}),h('div',{class:'scroll'},all.length?all.map(([cid,m])=>h('div',{class:'row glass',onclick:()=>go('/c/'+cid)},cAv(cid,'sm'),h('div',{class:'grow'},h('div',{class:'t'},title(cid)),h('div',{class:'s'},preview(m))))):h('div',{class:'note',style:{textAlign:'center',marginTop:'60px'}},'مفيش رسائل مميزة')));
}

/* ---------- profile & settings ---------- */
function viewMe(){
 const p=S.me;const name=h('input',{class:'inp',id:'pname',value:p.name}),un=h('input',{class:'inp',id:'puser',value:p.username,dir:'ltr'}),bio=h('input',{class:'inp',id:'pbio',value:p.bio||''}),ph=h('input',{class:'inp',id:'pphone',value:p.phone||'',dir:'ltr'});
 const fi=h('input',{type:'file',accept:'image/*',style:{display:'none'},onchange:async e=>{const f=e.target.files[0];if(!f)return;const b=await compress(f,512,.8);const u=await upload(b,'jpg','image/jpeg');if(u){await sb.from('profiles').update({avatar_url:u}).eq('id',p.id);S.me.avatar_url=u;S.profiles[p.id]=S.me;viewMe()}}});
 const f=(l,i)=>h('label',{class:'field'},h('span',null,l),i);
 mount(topbar('بروفايلي',{back:'/'}),h('div',{class:'scroll'},h('div',{class:'card glass',style:{textAlign:'center'}},h('div',{style:{display:'flex',justifyContent:'center'},onclick:()=>fi.click()},av(p,'lg')),h('button',{class:'chip',onclick:()=>fi.click(),style:{marginTop:'8px'}},'تغيير الصورة'),fi),
  h('div',{class:'card glass'},f('الاسم',name),f('اسم المستخدم',un),f('النبذة',bio),f('رقم التليفون (غير مؤكد بـSMS)',ph),
   h('div',{class:'note'},'🔒 الحساب مرتبط بجهازك. الإدارة تقدر تفك الربط لو غيرت جهازك.'),
   h('button',{class:'btn',id:'psave',onclick:async()=>{const u={name:name.value.trim(),username:un.value.trim().toLowerCase(),bio:bio.value.trim(),phone:ph.value.replace(/[^0-9+]/g,'')||null};if(!/^[a-z0-9_]{3,20}$/.test(u.username))return toast('اسم المستخدم غير صالح');const{error}=await sb.from('profiles').update(u).eq('id',p.id);if(error)return toast(/duplicate|unique/i.test(error.message)?'اسم المستخدم أو الرقم مستخدم':error.message);Object.assign(S.me,u);toast('تم الحفظ')}},'حفظ')),
  h('button',{class:'btn danger',onclick:logout},'تسجيل خروج')));
}
function viewSettings(){
 const st=S.settings;
 mount(topbar('الإعدادات'),h('div',{class:'scroll'},
  srow('👤','بروفايلي',S.me.name+' · @'+S.me.username,av(S.me,'sm'),()=>go('/me')),
  window.MC_THEME_ROW?window.MC_THEME_ROW():null,
  srow('🌙','مظهر التطبيق','فاتح · داكن · تلقائي',h('span',null,themeMode()==='auto'?'تلقائي':(themeMode()==='dark'?'داكن':'فاتح')),()=>themeSheet()),
  srow('🖼️','خلفية الشات','',h('span'),()=>{const s=sheet([h('h3',null,'اختار خلفية'),...WALLS.map((w,i)=>h('div',{class:'row glass',onclick:()=>{st.wall=i;saveSettings();s.close()}},h('div',{style:{width:'60px',height:'40px',borderRadius:'10px',background:w||'var(--glass2)'}}),h('div',null,i===0?'بدون':'خلفية '+i)))])}),
  srow('🔐','الأمان والخصوصية','قفل التطبيق، آخر ظهور',h('span'),()=>go('/settings/security')),
  srow('📶','توفير البيانات','ضغط الصور والصوت',sw(st.datasaver,v=>{st.datasaver=v;saveSettings()})),
  srow('🔔','الإشعارات','عدم الإزعاج، المنشن فقط',h('span'),()=>go('/settings/notif')),
  srow('🔊','الأصوات','نغمة الإرسال والاستقبال والإشعار',h('span'),()=>{window.MC_SND?MC_SND.sheet():toast('الأصوات مش متاحة')}),
  srow('🛟','تواصل مع الدعم','أسئلة وأجوبة، وكلّم الدعم',h('span'),()=>go('/settings/support')),
  srow('🤖','مساعد Mo AI','المساعد الرسمي — افتحه من هنا',h('span'),()=>{window.aiOpen?aiOpen():toast('المساعد مش متاح دلوقتي')}),
  srow('👁️','إظهار Mo AI في المحادثات الجديدة','مخفي افتراضيًا',sw(!!st.aiBot,v=>{st.aiBot=v;saveSettings()})),
  srow('📲','شارك التطبيق وثبّته','رابط، تثبيت على الشاشة',h('span'),()=>shareSheet()),
  srow('⭐','الرسائل المميزة','',h('span'),()=>go('/starred')),
  srow('📞','المكالمات','قريبًا',h('span'),()=>toast('المكالمات قريبًا')),
  h('div',{class:'note',style:{textAlign:'center'}},'Mo Chat'),
 ),nav('settings'));
}
function viewSettingsSub(k){
 const st=S.settings;
 if(k==='security')return mount(topbar('الأمان والخصوصية',{back:'/settings'}),h('div',{class:'scroll'},
  srow('👆','قفل التطبيق بالبصمة','للأجهزة اللي فيها بصمة أو قفل شاشة',sw(!!st.lock,async v=>{if(v){const ok=await enrollLock();if(!ok){toast('الجهاز مش بيدعم القفل ده');st.lock=false;route();return}}else localStorage.removeItem('mc_cred');st.lock=v;saveSettings()})),
 (()=>{const drop=()=>{document.querySelectorAll('.scroll .row').forEach(r=>{if(/قفل التطبيق بالبصمة/.test(r.innerText))r.remove()})};try{if(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable){PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(ok=>{if(!ok)drop()}).catch(()=>{})}else setTimeout(drop,50)}catch(e){}return null})(),
  srow('🙈','إخفاء آخر ظهور','',sw(S.me.hide_last_seen,async v=>{S.me.hide_last_seen=v;await sb.from('profiles').update({hide_last_seen:v}).eq('id',S.me.id)})),
  srow('🔕','إخفاء محتوى الإشعارات','',sw(st.hideNotif,v=>{st.hideNotif=v;saveSettings()})),
  h('div',{class:'note'},'حظر لقطات الشاشة غير متاح في المتصفح. هيتوفر في تطبيق الموبايل.')));
 if(k==='notif')return mount(topbar('الإشعارات',{back:'/settings'}),h('div',{class:'scroll'},
  srow('🌙','عدم الإزعاج','',sw(st.dnd,v=>{st.dnd=v;saveSettings()})),
  srow('@','منشن المجموعات فقط','',sw(st.mentionsOnly,v=>{st.mentionsOnly=v;saveSettings()})),
srow('🔔','تفعيل إشعارات المتصفح',(function(){if(!('Notification' in window))return 'المتصفح ده مش بيدعمه';const p=Notification.permission;return p==='granted'?'مفعّلة ✓':p==='denied'?'مرفوضة من المتصفح':'مش مفعّلة بعد'})(),h('span'),async()=>{
 if(!('Notification' in window)){toast('المتصفح ده مش بيدعم إشعارات');return}
 if(Notification.permission==='denied'){toast('المتصفح رافض الإشعارات — تقدر تسمح بيها من إعدادات الموقع');return}
 let r='timeout';
 try{r=await Promise.race([Notification.requestPermission(),new Promise(res=>setTimeout(()=>res('timeout'),12000))])}catch(e){r='error'}
 if(r!=='granted'){toast(r==='denied'?'المتصفح رفض الإشعارات — تقدر تسمح بيها من إعدادات الموقع':'المتصفح مردّش على طلب الإذن — جرّب من إعدادات الموقع');return route()}
 let ok=false;try{ok=await window.enablePush()}catch(e){}
 toast(ok?'الإشعارات اتفعّلت ✓':'الإذن اتقبل بس الاشتراك ما تمّش — جرّب تاني');
 route();
}),
  h('div',{class:'note'},'الإشعارات بتوصل وأنت فاتح التطبيق أو في الخلفية. إشعارات والتطبيق مقفول محتاجة خدمة سيرفر وهتتضاف لاحقًا.')));
 go('/settings');
}
async function enrollLock(){try{if(!window.PublicKeyCredential)return false;const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Mo Chat'},user:{id:new TextEncoder().encode(S.me.id.slice(0,16)),name:S.me.username,displayName:S.me.name},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});localStorage.setItem('mc_cred',btoa(String.fromCharCode(...new Uint8Array(cred.rawId))));return true}catch{return false}}
async function lockGate(){const id=localStorage.getItem('mc_cred');if(!S.settings.lock||!id)return;const ov=h('div',{class:'lock'},h('div',{class:'logo'},'Mo Chat'),h('div',null,'🔒 التطبيق مقفول'),h('button',{class:'btn',style:{width:'220px'},onclick:tryU},'افتح بالبصمة'));document.body.append(ov);
 async function tryU(){try{await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:Uint8Array.from(atob(id),c=>c.charCodeAt(0))}],userVerification:'required',timeout:60000}});ov.remove()}catch{toast('فشل التحقق')}}tryU()}

/* ---------- admin ---------- */
async function viewAdmin(){
 if(!S.me.is_admin)return go('/');
 mount(topbar('لوحة الأدمن'),h('div',{class:'scroll',id:'adm'},h('div',{class:'note'},'جاري التحميل...')),nav('admin'));
 const tab=S.cur.tab||'dash';
 const[{data:st},{data:users},{data:reps}]=await Promise.all([sb.rpc('admin_stats'),sb.from('profiles').select('*').order('created_at',{ascending:false}),sb.from('reports').select('*').order('created_at',{ascending:false}).limit(50)]);
 const{data:devs}=await sb.from('devices').select('user_id');const dc={};(devs||[]).forEach(d=>dc[d.user_id]=(dc[d.user_id]||0)+1);
 const mx=Math.max(1,...(st?.signups7||[]).map(x=>x.n));
 const ch=(k,l)=>h('button',{class:'chip'+(tab===k?' on':''),onclick:()=>{S.cur.tab=k;viewAdmin()}},l);
 const body=[h('div',{class:'tabs',style:{padding:0,marginBottom:'6px'}},ch('dash','الإحصائيات'),ch('users','المستخدمين'),ch('support','الدعم'),ch('reports','البلاغات ('+(st?.reports||0)+')'))];
 if(tab==='support'){const dms=Object.keys(S.convs).filter(c=>!conv(c).is_group).sort((a,b)=>T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at));body.push(h('div',{class:'note'},'محادثات الدعم: '+dms.length+' · غير مقروء: '+dms.reduce((n,c)=>n+unread(c),0)));dms.forEach(c=>body.push(h('div',{class:'row glass',onclick:()=>go('/c/'+c)},cAv(c,'sm'),h('div',{class:'grow'},h('div',{class:'t'},title(c)),h('div',{class:'s'},preview(lastMsg(c)))),unread(c)>0&&h('span',{class:'badge'},unread(c)))))}
 if(tab==='dash')body.push(h('div',{class:'stats'},[['👥','المستخدمين',st.users],['🟢','أونلاين',st.online],['💬','الرسائل',st.messages],['🚩','بلاغات مفتوحة',st.reports]].map(([i,l,v])=>h('div',{class:'stat glass'},h('b',null,v),h('span',null,i+' '+l)))),h('div',{class:'card glass'},h('b',null,'التسجيلات آخر 7 أيام'),h('div',{class:'chart'},(st.signups7||[]).map(x=>h('div',null,h('i',{style:{height:Math.round(x.n/mx*80)+'px'}}),new Date(x.d).getDate())))));
 if(tab==='users')users.forEach(u=>body.push(h('div',{class:'row glass',onclick:()=>userSheet(u)},av(u,'sm'),h('div',{class:'grow'},h('div',{class:'t'},(u.name||u.username)+(u.is_admin?' 🛡️':'')+(u.banned?' ⛔':'')),h('div',{class:'s'},'@'+u.username+' · أجهزة: '+(dc[u.id]||0))))));
 if(tab==='reports'){if(!reps.length)body.push(h('div',{class:'note'},'مفيش بلاغات'));reps.forEach(r=>{const u=users.find(x=>x.id===r.reported_id),rp=users.find(x=>x.id===r.reporter_id);body.push(h('div',{class:'card glass'},h('div',null,'🚩 '+r.reason+' ('+r.status+')'),h('div',{class:'note'},'المُبلَّغ عنه: @'+(u?.username||'؟')+' · المُبلِّغ: @'+(rp?.username||'؟')),h('div',{style:{display:'flex',gap:'8px'}},u&&h('button',{class:'chip on',onclick:async()=>{if(!confirm('حظر @'+u.username+'؟'))return;await sb.rpc('admin_set_banned',{uid:u.id,b:true});await sb.from('reports').update({status:'handled'}).eq('id',r.id);viewAdmin()}},'حظر'),h('button',{class:'chip',onclick:async()=>{await sb.from('reports').update({status:'dismissed'}).eq('id',r.id);viewAdmin()}},'تجاهل'))))})}
 const admEl=$('#adm');if(admEl)admEl.replaceChildren(...body);
}
function userSheet(u){const s=sheet([h('h3',null,'@'+u.username)]);const run=fn=>async()=>{s.close();const{error}=await fn();toast(error?error.message:'تم');viewAdmin()};
 s.firstChild.append(opt(u.banned?'✅':'⛔',u.banned?'فك الحظر':'حظر',run(()=>sb.rpc('admin_set_banned',{uid:u.id,b:!u.banned}))),opt('📱','فك ربط الجهاز',run(()=>sb.rpc('admin_reset_device',{uid:u.id}))),!u.is_admin&&opt('🗑️','حذف الحساب',()=>{if(confirm('حذف الحساب نهائيًا؟'))run(()=>sb.rpc('admin_delete_user',{uid:u.id}))()},'red'))}

/* ---------- start ---------- */
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
saveSettings();
sb.auth.onAuthStateChange(()=>{});
window.addEventListener('load',async()=>{await lockGate();await boot()});
