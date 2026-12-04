const APK_URL=''; /* set to the APK download link only after the owner approves hosting it */
'use strict';
/* Mo Chat extras: voice quality, video notes, view-once, files, stories, invites, archive, search, share */
const FILE_MAX=15*1024*1024;
const fmtSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
S.viewed=S.viewed||new Set();S.mviews=S.mviews||new Set();S.stories=[];S.seenStories=new Set();
const _preview=preview;
window.preview=function(m){if(m&&!m.deleted_for_all){if(m.kind==='file')return '📎 '+m.body;if(m.kind==='video')return '🎥 فيديو دائري';if(m.view_once)return m.kind==='voice'?'🎤 صوت لمرة واحدة':'📷 صورة لمرة واحدة'}return _preview(m)};
const _route=route;
window.route=async function(){const r=location.hash.slice(1);
 if(r.startsWith('/join/')){const code=r.split('/')[2];if(!S.me){localStorage.setItem('mc_join',code);return viewAuth('login')}
  const{data,error}=await sb.rpc('join_group',{p_code:code});if(error){toast(/full/.test(error.message)?'المجموعة وصلت للحد الأقصى':/banned/.test(error.message)?'انت محظور من المجموعة':'الرابط غير صالح');return go('/')}
  await loadAll();return go('/c/'+data)}
 return _route()};
window.afterLoad=async function(){
 try{
  const[v,mv]=await Promise.all([sb.from('message_views').select('message_id,user_id'),Promise.resolve()]);
  S.viewed=new Set((v.data||[]).filter(x=>x.user_id===S.me.id).map(x=>x.message_id));S.mviews=new Set((v.data||[]).filter(x=>x.user_id!==S.me.id).map(x=>x.message_id));
  await loadStories();
  if(!S.adminDm){S.adminDm=true;const{data}=await sb.rpc('ensure_admin_dm');if(data&&!S.convs[data])await loadAll()}
 }catch(e){console.warn('afterLoad',e)}
};
/* ----- members refresh for receipts ----- */
async function refreshMembers(cid){const{data}=await sb.from('members').select('*').eq('conversation_id',cid);if(data){S.members[cid]=data;const mine=data.find(x=>x.user_id===S.me.id);if(mine)Object.assign(S.myMem[cid],{muted:mine.muted,pinned:mine.pinned,archived:mine.archived})}}
setInterval(async()=>{if(S.me&&S.cur.cid&&document.visibilityState==='visible'){await refreshMembers(S.cur.cid);renderMsgs()}},4000);

/* ----- voice recording: clean capture ----- */
window.recStart=async function(){
 try{Rec.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1,sampleRate:48000}})}catch{toast('محتاج إذن المايك');return false}
 let src=Rec.stream;Rec.ctx=null;
 try{const ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:48000});const s=ctx.createMediaStreamSource(Rec.stream);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=85;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=14000;const cm=ctx.createDynamicsCompressor();cm.threshold.value=-26;cm.knee.value=24;cm.ratio.value=3;cm.attack.value=.005;cm.release.value=.2;const d=ctx.createMediaStreamDestination();s.connect(hp);hp.connect(lp);lp.connect(cm);cm.connect(d);src=d.stream;Rec.ctx=ctx}catch{src=Rec.stream}
 const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/webm','audio/mp4'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
 Rec.once=false;Rec.mr=new MediaRecorder(src,mime?{mimeType:mime,audioBitsPerSecond:S.settings.datasaver?24000:48000}:undefined);Rec.chunks=[];Rec.mr.ondataavailable=e=>e.data.size&&Rec.chunks.push(e.data);Rec.mr.start(250);Rec.t0=Date.now();return true};
window.recStop=function(send,cid){return new Promise(res=>{const mr=Rec.mr;if(!mr||mr.state==='inactive')return res();mr.onstop=async()=>{Rec.stream.getTracks().forEach(t=>t.stop());try{Rec.ctx&&Rec.ctx.close()}catch{}
 const dur=Math.max(1,Math.round((Date.now()-Rec.t0)/1000));
 if(send){if(dur<1)return res();const blob=new Blob(Rec.chunks,{type:mr.mimeType});if(false){}else{const ext=mr.mimeType.includes('mp4')?'m4a':mr.mimeType.includes('ogg')?'ogg':'webm';const type=mr.mimeType.split(';')[0];
  if(Rec.once){const p=await upPath('vo',blob,ext,type);if(p)await sendMsg(cid,{kind:'voice',media_url:p,duration:dur,view_once:true})}
  else{const url=await upload(blob,ext,type);if(url)await sendMsg(cid,{kind:'voice',media_url:url,duration:dur,reply_to:S.cur.reply?.id})}}}
 res()};mr.stop()})};
async function upPath(bucket,blob,ext,type){const path=`${S.me.id}/${Date.now()}-${crypto.randomUUID().slice(0,8)}.${ext}`;const{error}=await sb.storage.from(bucket).upload(path,blob,{contentType:type});if(error){toast('فشل الرفع: '+error.message);return null}return path}

/* ----- attach sheet ----- */
function pick(accept,fn){const f=h('input',{type:'file',accept,style:{display:'none'},onchange:e=>{const x=e.target.files[0];if(x)fn(x);f.remove()}});document.body.append(f);f.click()}
window.attachSheet=function(cid,fileI){const s=sheet([h('h3',null,'إرفاق'),
 opt('🖼️','صورة / GIF',()=>{s.close();fileI.click()}),
 opt('①','صورة لمرة واحدة',()=>{s.close();pick('image/*',f=>sendOnceImage(cid,f))}),
 opt('📄','ملف (الحد الأقصى '+fmtSize(FILE_MAX)+')',()=>{s.close();pick('*/*',f=>sendFile(cid,f))}),
 opt('🎥','فيديو دائري (حتى دقيقة)',()=>{s.close();videoNote(cid)}),
 opt('⚡','ردود سريعة',()=>{s.close();quickSheet()}),
 opt('🎙️','إملاء (صوت لنص)',()=>{s.close();dictate()}),
 h('div',{class:'note'},'الصوت لمرة واحدة: افتح التسجيل بالقفل (اسحب لفوق) وادوس ①')])};
async function sendFile(cid,f){if(f.size>FILE_MAX)return toast('الملف '+fmtSize(f.size)+' أكبر من الحد الأقصى '+fmtSize(FILE_MAX));toast('جاري الرفع...');
 const ext=(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'bin';const url=await upload(f,ext,f.type||'application/octet-stream');if(url)sendMsg(cid,{kind:'file',body:f.name,media_url:url,file_size:f.size,mime:f.type||''})}
async function sendOnceImage(cid,f){toast('جاري الرفع...');const b=await compress(f,S.settings.datasaver?800:1280,.75);const p=await upPath('vo',b,'jpg','image/jpeg');if(p)sendMsg(cid,{kind:'image',media_url:p,view_once:true})}
const fileIcon=m=>/pdf/.test(m)?'📕':/^image/.test(m)?'🖼️':/^audio/.test(m)?'🎵':/^video/.test(m)?'🎞️':/zip|rar|7z/.test(m)?'🗜️':/word|text|sheet|excel|presentation/.test(m)?'📝':'📄';
window.extraBody=function(m,cid){
 if(m.view_once){const mine=m.sender_id===S.me.id,done=mine?S.mviews.has(m.id):S.viewed.has(m.id),lab=m.kind==='voice'?'صوت':'صورة';
  if(mine)return h('div',{class:'vo'},'①  '+lab+' لمرة واحدة'+(done?' · تم الفتح':' · لسه ما اتفتحتش'));
  if(done)return h('div',{class:'vo'},'🔓 '+lab+' اتفتحت');
  return h('button',{class:'vobtn',onclick:ev=>{ev.stopPropagation();openViewOnce(m)}},'① اضغط لعرض ال'+lab+' (مرة واحدة)')}
 if(m.kind==='file'){const isPdf=/pdf/.test(m.mime||''),isImg=/^image/.test(m.mime||'');
  return h('div',{class:'file'},isImg&&h('img',{class:'pic',src:m.media_url,loading:'lazy'}),h('div',{style:{display:'flex',gap:'10px',alignItems:'center'}},h('div',{style:{fontSize:'30px'}},fileIcon(m.mime||'')),h('div',{style:{flex:1,minWidth:0}},h('div',{style:{fontWeight:600,wordBreak:'break-all'}},m.body),h('div',{style:{fontSize:'12px',opacity:.8}},fmtSize(m.file_size||0)+' · الحد الأقصى '+fmtSize(FILE_MAX)))),
   h('a',{class:'chip',style:{display:'inline-block',marginTop:'6px',color:'#222',textDecoration:'none'},href:m.media_url,target:'_blank',rel:'noopener',download:m.body,onclick:ev=>ev.stopPropagation()},isPdf?'معاينة / فتح':'فتح / تحميل'))}
 if(m.kind==='video'){const v=h('video',{src:m.media_url,playsinline:true,preload:S.settings.datasaver?'none':'metadata',class:'vnote',loop:true});v.onclick=ev=>{ev.stopPropagation();if(v.paused){document.querySelectorAll('video').forEach(x=>x.pause());v.play()}else v.pause()};return h('div',{class:'vwrap'},v,h('div',{class:'vdur'},fmtDur(m.duration||0)))}
 return h('span')};
window.filesCard=function(cid){const fs=(S.msgs[cid]||[]).filter(m=>m.kind==='file'&&!m.deleted_for_all);const vs=(S.msgs[cid]||[]).filter(m=>m.kind==='voice'&&!m.view_once&&!m.deleted_for_all);
 return h('div',{class:'card glass'},h('b',null,'الملفات والصوتيات'),fs.length||vs.length?[...fs.map(m=>h('div',{class:'row'},h('span',null,fileIcon(m.mime||'')),h('div',{class:'grow'},h('div',{class:'t'},m.body),h('div',{class:'s'},fmtSize(m.file_size||0))),h('a',{href:m.media_url,target:'_blank',rel:'noopener'},'فتح'))),...vs.map(m=>h('div',{class:'row'},h('span',null,'🎤'),h('div',{class:'grow'},'رسالة صوتية '+fmtDur(m.duration||0)),h('span',{class:'s'},tm(m.created_at))))]:h('div',{class:'note'},'مفيش ملفات'))};

/* ----- view once (strongest web protections) ----- */
async function openViewOnce(m){
 const{data:path,error}=await sb.rpc('open_view_once',{mid:m.id});
 if(error){toast(/already/.test(error.message)?'اتفتحت قبل كده':error.message);S.viewed.add(m.id);return refreshView()}
 S.viewed.add(m.id);refreshView();
 const{data:su,error:e2}=await sb.storage.from('vo').createSignedUrl(path,30);if(e2)return toast('تعذر التحميل');
 let blob;try{blob=await(await fetch(su.signedUrl,{cache:'no-store'})).blob()}catch{return toast('تعذر التحميل')}
 try{sb.storage.from('vo').remove([path])}catch{}
 const url=URL.createObjectURL(blob);let timer,closed=false;
 const ov=h('div',{class:'vov',oncontextmenu:e=>e.preventDefault(),ondragstart:e=>e.preventDefault()});
 const cover=h('div',{class:'vcover'},'🔒 المحتوى مخفي');
 const close=()=>{if(closed)return;closed=true;clearInterval(timer);URL.revokeObjectURL(url);ov.remove();document.removeEventListener('visibilitychange',vis);window.removeEventListener('blur',blur);document.removeEventListener('keydown',key,true);document.body.classList.remove('noprint');refreshView()};
 const vis=()=>{if(document.hidden)close()},blur=()=>close(),key=e=>{const k=e.key;if(k==='PrintScreen'||(e.ctrlKey||e.metaKey)&&['s','p','c'].includes(k.toLowerCase())||(e.metaKey&&e.shiftKey)){e.preventDefault();try{navigator.clipboard.writeText('')}catch{}close();toast('تم إغلاق العرض لحماية المحتوى')}};
 document.addEventListener('visibilitychange',vis);window.addEventListener('blur',blur);document.addEventListener('keydown',key,true);document.body.classList.add('noprint');
 const wm=(c)=>{const x=c.getContext('2d');const t='@'+S.me.username+' · '+S.me.id.slice(0,6)+' · '+new Date().toLocaleString('ar-EG');x.save();x.font='bold '+Math.max(16,Math.round(c.width/18))+'px sans-serif';for(const[ang,al,col]of[[-.5,.28,'255,255,255'],[.5,.2,'0,0,0']]){x.save();x.rotate(ang);x.fillStyle='rgba('+col+','+al+')';const st=Math.round(c.width/7);for(let y=-c.height;y<c.height*2;y+=st)for(let xx=-c.width;xx<c.width*2;xx+=c.width*.9)x.fillText(t,xx+((y/st)%2)*c.width*.4,y);x.restore()}x.restore()};
 const protect=cv=>{cv.style.pointerEvents='none';cv.oncontextmenu=e=>e.preventDefault()};
 window.addEventListener('pagehide',()=>close(),{once:true});document.addEventListener('freeze',()=>close(),{once:true});
 const bar=h('div',{class:'vbar'},h('span',null,'① تُعرض مرة واحدة'),h('span',{id:'vcd'}),h('button',{class:'ibtn',onclick:close,'aria-label':'إغلاق'},'✕'));
 ov.append(bar);
 if(m.kind==='image'){const im=new Image();im.onload=()=>{const c=h('canvas');const k=Math.min(innerWidth/im.width,(innerHeight-80)/im.height,1);c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);wm(c);c.className='vcan';protect(c);ov.append(c);URL.revokeObjectURL(url);let n=15;timer=setInterval(()=>{n--;const e=$('#vcd');if(e)e.textContent=n+' ث';if(n<=0)close()},1000)};im.src=url}
 else if(m.kind==='video'){const v=document.createElement('video');v.src=url;v.playsInline=true;v.muted=false;v.disablePictureInPicture=true;v.setAttribute('controlsList','nodownload noremoteplayback');const c=h('canvas');c.className='vcan';protect(c);ov.append(c);v.onloadedmetadata=()=>{const k=Math.min(innerWidth/v.videoWidth,(innerHeight-80)/v.videoHeight,1);c.width=v.videoWidth*k;c.height=v.videoHeight*k;const x=c.getContext('2d');const draw=()=>{if(closed)return;x.drawImage(v,0,0,c.width,c.height);wm(c);requestAnimationFrame(draw)};v.play().then(draw).catch(()=>toast('تعذر التشغيل'));v.onended=close};}
 else{const a=new Audio(url);ov.append(h('div',{class:'vcan',style:{fontSize:'70px',textAlign:'center',marginTop:'30vh'}},'🎤'));a.onended=close;a.play().catch(()=>toast('تعذر التشغيل'));timer=setInterval(()=>{const e=$('#vcd');if(e)e.textContent=fmtDur(a.currentTime)},500)}
 ov.append(cover);cover.style.display='none';document.body.append(ov);
}

/* ----- round video note ----- */
async function videoNote(cid){
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:480,height:480},audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}catch{return toast('محتاج إذن الكاميرا والمايك')}
 const mime=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
 const v=h('video',{autoplay:true,muted:true,playsinline:true,class:'vnote big'});v.srcObject=stream;
 let mr=null,chunks=[],t0=0,iv;const lab=h('div',{style:{color:'#fff',fontSize:'20px',margin:'10px'}},'0:00');
 const stop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(iv);ov.remove()};
 const rec=h('button',{class:'send',style:{width:'70px',height:'70px'},id:'vrec','aria-label':'تسجيل'},'●');
 rec.onclick=()=>{if(!mr){mr=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:700000,audioBitsPerSecond:48000});mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.start(500);t0=Date.now();rec.textContent='■';rec.style.background='var(--danger)';iv=setInterval(()=>{const d=(Date.now()-t0)/1000;lab.textContent=fmtDur(d);if(d>=60)rec.click()},300)}
  else{const dur=Math.round((Date.now()-t0)/1000);mr.onstop=async()=>{const blob=new Blob(chunks,{type:mime});stop();if(dur<1)return;toast('جاري الإرسال...');const ext=mime.includes('mp4')?'mp4':'webm';const url=await upload(blob,ext,mime.split(';')[0]);if(url)sendMsg(cid,{kind:'video',media_url:url,duration:dur})};mr.stop()}};
 const ov=h('div',{class:'vov',style:{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}},h('div',{class:'vbar',style:{position:'absolute',top:0}},h('span',null,'🎥 فيديو دائري'),h('button',{class:'ibtn',onclick:stop,'aria-label':'إغلاق'},'✕')),v,lab,rec);document.body.append(ov);
}

/* ----- quick replies + dictation ----- */
const QR_DEF=['تمام','ثواني وأرد عليك','شكرًا ❤️','أنا في الطريق','مشغول دلوقتي، هكلمك بعدين'];
const getQR=()=>load('mc_qr',QR_DEF);
function quickSheet(){const s=sheet([h('h3',null,'ردود سريعة')]);const draw=()=>{s.firstChild.replaceChildren(h('h3',null,'ردود سريعة'),...getQR().map((t,i)=>h('div',{class:'row'},h('div',{class:'grow t',onclick:()=>{s.close();const ta=$('#ta');if(ta){ta.value=t;ta.dispatchEvent(new Event('input'));ta.focus()}}},t),h('button',{class:'chip',onclick:()=>{const q=getQR();q.splice(i,1);save('mc_qr',q);draw()}},'حذف'))),h('button',{class:'btn sec',onclick:()=>{const t=prompt('اكتب الرد السريع');if(t){save('mc_qr',[...getQR(),t]);draw()}}},'+ إضافة رد'))};draw()}
function dictate(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('الإملاء مش مدعوم في المتصفح ده. جرب Chrome');const r=new SR();r.lang='ar-EG';r.interimResults=true;const ta=$('#ta');if(!ta)return;const base=ta.value;r.onresult=e=>{ta.value=(base?base+' ':'')+[...e.results].map(x=>x[0].transcript).join('');ta.dispatchEvent(new Event('input'))};r.onerror=()=>toast('تعذر الإملاء');r.onend=()=>toast('خلص الإملاء');toast('🎙️ اتكلم...');r.start()}

/* ----- in-chat search ----- */
window.findFilter=m=>!S.cur.find||(m.body||'').toLowerCase().includes(S.cur.find.toLowerCase());
window.chatSearch=function(){const b=$('#sbar');if(!b)return;if(b.firstChild){b.replaceChildren();S.cur.find='';return renderMsgs()}
 const i=h('input',{class:'inp',id:'findin',placeholder:'ابحث في المحادثة',style:{margin:'0 10px 4px',width:'calc(100% - 20px)'},oninput:e=>{S.cur.find=e.target.value;renderMsgs()}});b.append(i);i.focus()};

/* ----- invite link / max members ----- */
window.inviteCard=function(cid){const c=conv(cid),adm=['owner','admin'].includes(S.myMem[cid].role);const link=location.origin+location.pathname+'#/join/'+c.invite_code;
 return h('div',{class:'card glass'},h('b',null,'رابط الدعوة'),h('div',{class:'note',dir:'ltr',style:{wordBreak:'break-all'},id:'invlink'},link),
  h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap'}},h('button',{class:'chip on',onclick:()=>{navigator.clipboard?.writeText(link);toast('تم نسخ الرابط')}},'نسخ'),navigator.share&&h('button',{class:'chip',onclick:()=>navigator.share({title:c.title,url:link}).catch(()=>{})},'مشاركة'),adm&&h('button',{class:'chip',onclick:async()=>{const{data,error}=await sb.rpc('regen_invite',{cid});if(error)return toast(error.message);c.invite_code=data;route()}},'رابط جديد')),
  h('div',{class:'note'},'الأعضاء: '+(S.members[cid]||[]).length+' / '+c.max_members+' (الحد الأقصى)'),
  adm&&h('button',{class:'chip',onclick:async()=>{const n=parseInt(prompt('الحد الأقصى للأعضاء',c.max_members),10);if(!n||n<2||n>256)return;await sb.from('conversations').update({max_members:n}).eq('id',cid);c.max_members=n;route()}},'تغيير الحد الأقصى'))};

/* ----- share / install ----- */
let deferredInstall=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
window.shareSheet=function(){const link=location.origin+location.pathname;const s=sheet([h('h3',null,'شارك Mo Chat'),h('div',{class:'note',dir:'ltr',style:{wordBreak:'break-all'}},link),
 opt('🔗','نسخ الرابط',()=>{navigator.clipboard?.writeText(link);toast('تم النسخ')}),
 navigator.share&&opt('📤','مشاركة',()=>navigator.share({title:'Mo Chat',text:'جرب Mo Chat',url:link}).catch(()=>{})),
 deferredInstall?opt('📲','تثبيت التطبيق على الجهاز',async()=>{s.close();deferredInstall.prompt();deferredInstall=null}):h('div',{class:'note'},'للتثبيت: من قايمة المتصفح اختار "إضافة للشاشة الرئيسية" (آيفون: زر المشاركة ثم إضافة للشاشة الرئيسية).'),
 (window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())?null:opt('🤖','تحميل نسخة الأندرويد (APK)',()=>{if(APK_URL)window.open(APK_URL,'_blank');else toast('نسخة الأندرويد جاهزة وهتتفعل قريبًا')}),
 h('div',{class:'note'},'الرابط ده مؤقت لحد ما التطبيق يتنشر.')])};

/* ----- stories ----- */
async function loadStories(){const{data}=await sb.from('stories').select('*').order('created_at');S.stories=data||[];const{data:v}=await sb.from('story_views').select('story_id').eq('user_id',S.me.id);S.seenStories=new Set((v||[]).map(x=>x.story_id));await loadProfiles(S.stories.map(x=>x.user_id))}
const storyGroups=()=>{const g={};S.stories.forEach(s=>(g[s.user_id]??=[]).push(s));return g};
const BGS=['linear-gradient(135deg,#7b6cf6,#4cc9f0)','linear-gradient(135deg,#ff6b9a,#ffb36b)','linear-gradient(135deg,#2bb673,#00b8d9)','linear-gradient(135deg,#1d1b3a,#6c5ce7)'];
function storyStrip(){const g=storyGroups();const mine=g[S.me.id];const ring=(uid)=>(g[uid]||[]).every(s=>S.seenStories.has(s.id)||s.user_id===S.me.id)?'3px solid #b8b6d3':'3px solid var(--acc)';
 const item=(p,lbl,onclick,ringStyle,plus)=>h('div',{class:'stry',onclick},h('div',{style:{border:ringStyle,borderRadius:'50%',padding:'2px',position:'relative'}},av(p,'sm'),plus&&h('b',{class:'plus'},'+')),h('span',null,lbl));
 const others=Object.keys(g).filter(u=>u!==S.me.id);
 return h('div',{class:'strip',id:'strip'},item(S.me,'حالتي',()=>mine?storyMine():addStory(),mine?ring(S.me.id):'3px dashed #b8b6d3',!mine),others.map(u=>item(S.profiles[u],S.profiles[u]?.name||'',()=>viewStories(u),ring(u))))}
function addStory(){const s=sheet([h('h3',null,'حالة جديدة'),opt('✍️','حالة نصية',()=>{s.close();textStory()}),opt('🖼️','حالة بصورة',()=>{s.close();pick('image/*',async f=>{toast('جاري الرفع...');const b=await compress(f,1080,.75);const u=await upload(b,'jpg','image/jpeg');if(u){await sb.from('stories').insert({kind:'image',media_url:u});await loadStories();renderList();toast('تم نشر الحالة (24 ساعة)')}})}),h('div',{class:'note'},'الحالات بتختفي بعد 24 ساعة.')])}
function textStory(){let bg=0;const ta=h('textarea',{class:'inp',id:'stext',rows:4,placeholder:'اكتب حالتك',style:{background:'transparent',color:'#fff',border:0,fontSize:'24px',textAlign:'center'}});
 const ov=h('div',{class:'vov',style:{background:BGS[0],display:'flex',flexDirection:'column',justifyContent:'center',padding:'20px',gap:'14px'}},ta,h('div',{style:{display:'flex',gap:'10px',justifyContent:'center'}},BGS.map((b,i)=>h('button',{style:{width:'34px',height:'34px',borderRadius:'50%',background:b,border:'2px solid #fff'},onclick:()=>{bg=i;ov.style.background=b}}))),h('div',{style:{display:'flex',gap:'10px'}},h('button',{class:'btn sec',onclick:()=>ov.remove()},'إلغاء'),h('button',{class:'btn',id:'spost',onclick:async()=>{const t=ta.value.trim();if(!t)return;await sb.from('stories').insert({kind:'text',body:t,bg:BGS[bg]});ov.remove();await loadStories();renderList();toast('تم نشر الحالة (24 ساعة)')}},'نشر')));document.body.append(ov)}
function storyMine(){const s=sheet([opt('👁️','عرض حالتي',()=>{s.close();viewStories(S.me.id)}),opt('➕','إضافة حالة',()=>{s.close();addStory()})])}
async function viewStories(uid){const list=(storyGroups()[uid]||[]);if(!list.length)return;let i=list.findIndex(s=>!S.seenStories.has(s.id));if(i<0||uid===S.me.id)i=0;let timer;
 const ov=h('div',{class:'vov',style:{display:'flex',flexDirection:'column'}});const p=S.profiles[uid];
 const close=()=>{clearTimeout(timer);ov.remove();renderList(true)};
 const draw=async()=>{clearTimeout(timer);const s=list[i];if(!s)return close();
  if(uid!==S.me.id&&!S.seenStories.has(s.id)){S.seenStories.add(s.id);sb.from('story_views').insert({story_id:s.id,user_id:S.me.id}).then(()=>{})}
  const bars=h('div',{style:{display:'flex',gap:'4px',padding:'10px 10px 4px'}},list.map((_,k)=>h('div',{style:{flex:1,height:'3px',borderRadius:'2px',background:k<=i?'#fff':'rgba(255,255,255,.35)'}})));
  const head=h('div',{class:'vbar'},h('div',{style:{display:'flex',alignItems:'center',gap:'8px'}},av(p,'sm'),h('span',null,(p?.name||'')+' · '+tm(s.created_at))),h('button',{class:'ibtn',onclick:close,'aria-label':'إغلاق'},'✕'));
  const body=s.kind==='text'?h('div',{class:'sbody',style:{background:s.bg||BGS[0]}},s.body):h('div',{class:'sbody'},h('img',{src:s.media_url,style:{maxWidth:'100%',maxHeight:'100%'}}));
  body.onclick=e=>{const x=e.clientX/innerWidth;(x<.35?(i=Math.max(0,i-1)):(i++));draw()};
  let foot;
  if(uid===S.me.id){const{data:vw}=await sb.from('story_views').select('user_id,created_at').eq('story_id',s.id);const{data:rx}=await sb.from('story_reactions').select('user_id,emoji').eq('story_id',s.id);await loadProfiles([...(vw||[]).map(x=>x.user_id),...(rx||[]).map(x=>x.user_id)]);
   foot=h('div',{class:'sfoot'},h('button',{class:'chip',id:'viewers',onclick:()=>{clearTimeout(timer);const sh=sheet([h('h3',null,'👁️ المشاهدات ('+(vw||[]).length+')'),...(vw||[]).map(x=>{const r=(rx||[]).find(y=>y.user_id===x.user_id);return h('div',{class:'row'},av(S.profiles[x.user_id],'sm'),h('div',{class:'grow t'},S.profiles[x.user_id]?.name||'؟'),h('span',null,r?r.emoji:''),h('span',{class:'s'},tm(x.created_at)))}),!(vw||[]).length&&h('div',{class:'note'},'لسه محدش شاف')],()=>draw())}},'👁️ '+(vw||[]).length+' مشاهدة'),h('button',{class:'chip',onclick:async()=>{await sb.from('stories').delete().eq('id',s.id);await loadStories();list.splice(i,1);i=0;if(!list.length)close();else draw()}},'🗑️ حذف'))}
  else{const inp=h('input',{class:'inp',id:'sreply',placeholder:'رد على الحالة...',style:{flex:1}});inp.onfocus=()=>clearTimeout(timer);
   const sendR=async()=>{const t=inp.value.trim();if(!t)return;const{data:cid,error}=await sb.rpc('start_dm',{other:uid});if(error)return toast(error.message);await loadAll();await sendMsg(cid,{body:'↩️ رد على حالتك: '+t+(s.kind==='text'?'\n«'+s.body.slice(0,60)+'»':'')});inp.value='';toast('تم إرسال الرد')};
   foot=h('div',{class:'sfoot'},h('div',{class:'rbar',style:{padding:0,fontSize:'22px'}},EMO.map(e=>h('button',{'data-e':e,onclick:async()=>{await sb.from('story_reactions').upsert({story_id:s.id,user_id:S.me.id,emoji:e});toast('تم التفاعل '+e)}},e))),h('div',{style:{display:'flex',gap:'6px'}},inp,h('button',{class:'send',id:'sreplysend',onclick:sendR},'➤')))}
  ov.replaceChildren(bars,head,body,foot);timer=setTimeout(()=>{i++;draw()},6000)};
 document.body.append(ov);draw()}

/* ----- chat list with stories, archive, message search ----- */
window.renderList=function(soft){
 if(soft&&!$('#clist'))return;
 const q=(S.cur.q||'').toLowerCase();const filt=S.cur.filter||'all';
 const matchMsg=cid=>q.length>1&&vis(cid).some(m=>(m.body||'').toLowerCase().includes(q));
 const ids=Object.keys(S.convs).filter(cid=>{const arch=!!S.myMem[cid].archived;if(filt==='archived')return arch&&(title(cid).toLowerCase().includes(q)||matchMsg(cid));if(arch)return false;return (title(cid).toLowerCase().includes(q)||matchMsg(cid))&&(filt==='all'||(filt==='unread'&&unread(cid)>0)||(filt==='groups'&&conv(cid).is_group))});
 ids.sort((a,b)=>(S.myMem[b].pinned-S.myMem[a].pinned)||(T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at)));
 const list=h('div',{id:'clist'},ids.length?ids.map(cid=>{const l=lastMsg(cid),u=unread(cid),mm=S.myMem[cid];
  const hit=q.length>1&&!title(cid).toLowerCase().includes(q)?vis(cid).filter(m=>(m.body||'').toLowerCase().includes(q)).pop():null;
  return h('div',{class:'row glass',onclick:()=>go('/c/'+cid),'data-cid':cid},cAv(cid),h('div',{class:'grow'},h('div',{class:'t'},(mm.pinned?'📌 ':'')+title(cid)),h('div',{class:'s'},hit?('🔍 '+hit.body):[l&&l.sender_id===S.me.id&&!l.deleted_for_all&&l.kind!=='system'?tick(l,cid):'',' ',preview(l)])),
   h('div',{class:'meta'},h('span',null,l?tm(l.created_at):''),h('span',null,isMuted(mm)?'🔇':''),u>0&&h('span',{class:'badge'},u)))}):h('div',{class:'note',style:{textAlign:'center',marginTop:'60px'}},filt==='archived'?'الأرشيف فاضي':'مفيش محادثات لسه. دوس + وابدأ شات.'));
 if(soft){$('#clist').replaceWith(list);const st=$('#strip');if(st)st.replaceWith(storyStrip());return}
 const s=h('input',{class:'inp search',placeholder:'🔍 ابحث في المحادثات والرسائل',value:S.cur.q||'',id:'q',oninput:e=>{S.cur.q=e.target.value;renderList(true)}});
 const chip=(k,l)=>h('button',{class:'chip'+(filt===k?' on':''),onclick:()=>{S.cur.filter=k;renderList()}},l);
 mount(!navigator.onLine&&h('div',{class:'off'},'أنت أوفلاين'),topbar('Mo Chat',{actions:[h('button',{class:'ibtn',onclick:()=>go('/starred'),'aria-label':'المميزة'},'⭐'),h('button',{class:'ibtn',onclick:()=>go('/me'),'aria-label':'بروفايلي'},av(S.me,'sm'))]}),s,storyStrip(),h('div',{class:'tabs'},chip('all','الكل'),chip('unread','غير مقروء'),chip('groups','مجموعات'),chip('archived','الأرشيف')),h('div',{class:'scroll'},list),h('button',{class:'fab',onclick:newChatSheet,'aria-label':'محادثة جديدة'},'＋'),nav('chats'));
};

/* ----- offline: snapshot cache (IndexedDB) + offline boot ----- */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('mochat',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbSet(k,v){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function idbGet(k){const d=await idb();return new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
let snapT;function saveSnap(){clearTimeout(snapT);snapT=setTimeout(()=>{if(!S.me||S.offline)return;const msgs={};for(const c in S.msgs)msgs[c]=S.msgs[c].filter(m=>!m._pending).slice(-200);
 idbSet('snap',{me:S.me,profiles:S.profiles,convs:S.convs,myMem:S.myMem,members:S.members,msgs,reacts:S.reacts,stars:[...S.stars],hidden:[...S.hidden],contacts:[...S.contacts],blocks:[...S.blocks],viewed:[...S.viewed],mviews:[...S.mviews],stories:S.stories,seen:[...S.seenStories],at:Date.now()}).catch(()=>{})},800)}
const _afterLoad=window.afterLoad;window.afterLoad=async function(){await _afterLoad();saveSnap()};
const _refreshView=refreshView;window.refreshView=function(){_refreshView();saveSnap()};
async function offlineBoot(){const sn=await idbGet('snap').catch(()=>null);if(!sn||!sn.me)return false;
 S.me=sn.me;S.profiles=sn.profiles;S.convs=sn.convs;S.myMem=sn.myMem;S.members=sn.members;S.msgs=sn.msgs;S.reacts=sn.reacts;S.stars=new Set(sn.stars);S.hidden=new Set(sn.hidden);S.contacts=new Set(sn.contacts);S.blocks=new Set(sn.blocks);S.viewed=new Set(sn.viewed||[]);S.mviews=new Set(sn.mviews||[]);S.stories=sn.stories||[];S.seenStories=new Set(sn.seen||[]);
 S.offline=true;saveSettings();restoreQueued();if(!location.hash||location.hash==='#/login'||location.hash==='#/signup')location.hash='/';else route();return true}
const _boot=boot;
window.boot=async function(){
 if(!navigator.onLine){if(await offlineBoot())return}
 try{await _boot()}catch(e){console.warn('boot failed',e);if(!S.me&&await offlineBoot())return;throw e}
 if(!S.me&&!navigator.onLine&&await offlineBoot())return;
};
window.addEventListener('online',()=>{if(S.offline)location.reload()});
window.addEventListener('offline',()=>{if(S.me)route()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.me&&navigator.onLine&&!S.offline)flushQueue()});

/* ----- official support account (the admin) ----- */
const _title=title;window.title=function(cid){const t=_title(cid);const c=conv(cid);if(!c.is_group){const o=other(cid);if(o&&o.is_admin)return t+' ✔'}return t};
const _seenTxt=seenTxt;window.seenTxt=function(p){return p&&p.is_admin?'الدعم الرسمي ✔ موثّق':_seenTxt(p)};
window.supportChat=async function(){if(S.me.is_admin)return toast('انت حساب الدعم');const{data,error}=await sb.rpc('ensure_admin_dm');if(error||!data)return toast('الدعم مش متاح دلوقتي');if(!S.convs[data])await loadAll();go('/c/'+data)};
