/* Mo Chat v4: offline media queue, photo editor, install banner, auth polish, admin redesign */
(()=>{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* ===== A. offline media queue (IndexedDB) ===== */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('mochat-q',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbPut=async(k,v)=>{const d=await idb();return new Promise((res,rej)=>{const t=d.transaction('b','readwrite');t.objectStore('b').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})};
const idbGet=async k=>{const d=await idb();return new Promise((res,rej)=>{const r=d.transaction('b').objectStore('b').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})};
const idbDel=async k=>{const d=await idb();return new Promise(res=>{const t=d.transaction('b','readwrite');t.objectStore('b').delete(k);t.oncomplete=res})};
const LOCAL={};
const isNet=e=>!navigator.onLine||/fetch|network|load failed|timeout/i.test((e&&e.message)||String(e));
async function stage(bucket,blob,ext,type){const id=crypto.randomUUID();await idbPut(id,blob);LOCAL[id]=URL.createObjectURL(blob);toast('مفيش نت، هيتبعت أول ما النت يرجع');return 'mcq:'+[id,bucket,ext,type].join('|')}
async function realUp(bucket,blob,ext,type){const path=`${S.me.id}/${Date.now()}-${crypto.randomUUID().slice(0,8)}.${ext}`;const{error}=await sb.storage.from(bucket).upload(path,blob,{contentType:type});if(error)throw error;return bucket==='media'?sb.storage.from('media').getPublicUrl(path).data.publicUrl:path}
window.upload=async(blob,ext,type)=>{if(!navigator.onLine)return stage('media',blob,ext,type);try{return await realUp('media',blob,ext,type)}catch(e){if(isNet(e))return stage('media',blob,ext,type);toast('فشل الرفع: '+e.message);return null}};
window.upPath=async(bucket,blob,ext,type)=>{if(!navigator.onLine)return stage(bucket,blob,ext,type);try{return await realUp(bucket,blob,ext,type)}catch(e){if(isNet(e))return stage(bucket,blob,ext,type);toast('فشل الرفع: '+e.message);return null}};
const _ups=window.upsertMsg;
if(_ups)window.upsertMsg=function(m,...r){if(m&&typeof m.media_url==='string'&&m.media_url.startsWith('mcq:')){const id=m.media_url.slice(4).split('|')[0];m={...m,media_url:LOCAL[id]||''}}return _ups.call(this,m,...r)};
window.pushRow=async function(row){
 if(typeof row.media_url==='string'&&row.media_url.startsWith('mcq:')){if(!S.queue.some(q=>q.id===row.id)){S.queue.push(row);save('mc_queue',S.queue)}if(navigator.onLine)flushQueue();return}
 const{error}=await sb.from('messages').insert(row);
 if(error){if(isNet(error)){if(!S.queue.some(q=>q.id===row.id)){S.queue.push(row);save('mc_queue',S.queue)}toast('مفيش نت، الرسالة هتتبعت لما النت يرجع')}
  else{S.msgs[row.conversation_id]=(S.msgs[row.conversation_id]||[]).filter(x=>x.id!==row.id);toast('الرسالة مابعتتش: '+error.message);refreshView()}}};
let flushing=false;
window.flushQueue=async function(){if(flushing||!navigator.onLine||!S.queue.length)return;flushing=true;
 try{for(const r0 of [...S.queue]){let r={...r0};
  if(typeof r.media_url==='string'&&r.media_url.startsWith('mcq:')){const[id,bucket,ext,type]=r.media_url.slice(4).split('|');const blob=await idbGet(id);
   if(!blob){S.queue=S.queue.filter(x=>x.id!==r0.id);save('mc_queue',S.queue);continue}
   try{r.media_url=await realUp(bucket,blob,ext,type)}catch(e){continue}r._id=id}
  const _id=r._id;delete r._id;
  const{error}=await sb.from('messages').insert(r);
  if(!error||/duplicate/i.test(error.message)){S.queue=S.queue.filter(x=>x.id!==r0.id);save('mc_queue',S.queue);if(_id)idbDel(_id)}}
 await loadAll();refreshView()}finally{flushing=false}};
const _rq=window.restoreQueued;
window.restoreQueued=function(){(async()=>{for(const r of S.queue){if(typeof r.media_url==='string'&&r.media_url.startsWith('mcq:')){const id=r.media_url.slice(4).split('|')[0];if(!LOCAL[id]){try{const b=await idbGet(id);if(b)LOCAL[id]=URL.createObjectURL(b)}catch{}}}}_rq();refreshView()})()};
window.addEventListener('online',()=>setTimeout(flushQueue,300));

/* ===== B. photo editor ===== */
const EMO=['😀','😂','😍','🥰','😎','🤩','😭','😡','👍','👏','🙏','💪','🔥','❤️','💯','🎉','✨','⭐','🌹','🎂','🍕','⚽','🚀','👑','💋','🤝','👀','🙈','🌈','☀️'];
const COLS=['#ffffff','#111111','#ff3b5c','#ffb020','#ffe44d','#2bd67b','#22c7f0','#6c5ce7','#ff6fd8'];
function loadImg(file){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=URL.createObjectURL(file)})}
async function openEditor(file,title){
 let im;try{im=await loadImg(file)}catch{return file}
 return new Promise(done=>{
  const MAXD=1600;let base=document.createElement('canvas');const k=Math.min(1,MAXD/Math.max(im.width,im.height));base.width=Math.round(im.width*k);base.height=Math.round(im.height*k);base.getContext('2d').drawImage(im,0,0,base.width,base.height);
  const orig=document.createElement('canvas');orig.width=base.width;orig.height=base.height;orig.getContext('2d').drawImage(base,0,0);
  let mode='move',strokes=[],items=[],sel=null,color='#ff3b5c',pen=8,crop=null,cur=null,drag=null,hist=[];
  const cv=h('canvas',{class:'ed-cv'});const ctx=cv.getContext('2d');
  const fit=()=>{cv.width=base.width;cv.height=base.height};
  function draw(over=true){fit();ctx.drawImage(base,0,0);
   for(const s of strokes){ctx.strokeStyle=s.c;ctx.lineWidth=s.w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();s.p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));if(s.p.length===1)ctx.lineTo(s.p[0][0]+.1,s.p[0][1]);ctx.stroke()}
   for(const it of items){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';if(it.t==='t'){ctx.font='800 '+it.size+'px system-ui,"Noto Sans Arabic",sans-serif';ctx.lineWidth=it.size/7;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineJoin='round';ctx.strokeText(it.s,it.x,it.y);ctx.fillStyle=it.color;ctx.fillText(it.s,it.x,it.y)}else{ctx.font=it.size+'px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';ctx.fillText(it.s,it.x,it.y)}ctx.restore()}
   if(over&&sel&&mode==='move'){const b=bbox(sel);ctx.save();ctx.setLineDash([10,8]);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.restore()}
   if(over&&mode==='crop'&&crop){ctx.save();ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.rect(0,0,cv.width,cv.height);ctx.rect(crop.x,crop.y,crop.w,crop.h);ctx.fill('evenodd');ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(crop.x,crop.y,crop.w,crop.h);ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.5)';for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(crop.x+crop.w*i/3,crop.y);ctx.lineTo(crop.x+crop.w*i/3,crop.y+crop.h);ctx.moveTo(crop.x,crop.y+crop.h*i/3);ctx.lineTo(crop.x+crop.w,crop.y+crop.h*i/3);ctx.stroke()}ctx.fillStyle='#fff';const r=Math.max(14,cv.width/38);for(const[x,y]of[[crop.x,crop.y],[crop.x+crop.w,crop.y],[crop.x,crop.y+crop.h],[crop.x+crop.w,crop.y+crop.h]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.restore()}}
  function bbox(it){ctx.save();ctx.font=(it.t==='t'?'800 ':'')+it.size+'px system-ui,"Apple Color Emoji","Noto Color Emoji"';const w=ctx.measureText(it.s).width;ctx.restore();return{x:it.x-w/2-8,y:it.y-it.size*.65,w:w+16,h:it.size*1.3}}
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  const snap=()=>{hist.push(JSON.stringify({strokes,items}));if(hist.length>40)hist.shift()};
  const hit=(x,y)=>{for(let i=items.length-1;i>=0;i--){const b=bbox(items[i]);if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return items[i]}return null};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const[x,y]=pt(e);
   if(mode==='draw'){snap();cur={c:color,w:pen*(cv.width/600),p:[[x,y]]};strokes.push(cur);draw()}
   else if(mode==='move'){const it=hit(x,y);sel=it;if(it){snap();drag={it,dx:x-it.x,dy:y-it.y}}syncTools();draw()}
   else if(mode==='crop'){const r=Math.max(34,cv.width/18);const cs=[['nw',crop.x,crop.y],['ne',crop.x+crop.w,crop.y],['sw',crop.x,crop.y+crop.h],['se',crop.x+crop.w,crop.y+crop.h]];const c=cs.find(c=>Math.hypot(c[1]-x,c[2]-y)<r);
    if(c)drag={t:'corner',c:c[0]};else if(x>crop.x&&x<crop.x+crop.w&&y>crop.y&&y<crop.y+crop.h)drag={t:'move',dx:x-crop.x,dy:y-crop.y};else{drag={t:'new',x0:x,y0:y};crop={x,y,w:1,h:1}}}});
  cv.addEventListener('pointermove',e=>{const[x,y]=pt(e);
   if(mode==='draw'&&cur){cur.p.push([x,y]);draw()}
   else if(mode==='move'&&drag){drag.it.x=x-drag.dx;drag.it.y=y-drag.dy;draw()}
   else if(mode==='crop'&&drag){const W=cv.width,H=cv.height,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(drag.t==='move'){crop.x=cl(x-drag.dx,0,W-crop.w);crop.y=cl(y-drag.dy,0,H-crop.h)}
    else if(drag.t==='new'){const x1=cl(x,0,W),y1=cl(y,0,H);crop={x:Math.min(drag.x0,x1),y:Math.min(drag.y0,y1),w:Math.abs(x1-drag.x0),h:Math.abs(y1-drag.y0)}}
    else{let x0=crop.x,y0=crop.y,x1=crop.x+crop.w,y1=crop.y+crop.h;const c=drag.c;if(c.includes('w'))x0=cl(x,0,x1-40);else x1=cl(x,x0+40,W);if(c.includes('n'))y0=cl(y,0,y1-40);else y1=cl(y,y0+40,H);crop={x:x0,y:y0,w:x1-x0,h:y1-y0}}
    draw()}});
  const up=()=>{cur=null;drag=null;if(mode==='crop'&&crop&&(crop.w<40||crop.h<40))crop={x:0,y:0,w:cv.width,h:cv.height};draw()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  function flatten(){draw(false);const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c}
  function bake(c){base=c;strokes=[];items=[];sel=null;hist=[];draw()}
  const setMode=m=>{mode=m;if(m==='crop'){const c=flatten();bake(c);crop={x:cv.width*.06,y:cv.height*.06,w:cv.width*.88,h:cv.height*.88}}sel=null;syncTools();draw()};
  function applyCrop(){if(!crop)return;const c=document.createElement('canvas');c.width=Math.round(crop.w);c.height=Math.round(crop.h);c.getContext('2d').drawImage(base,crop.x,crop.y,crop.w,crop.h,0,0,c.width,c.height);base=c;crop=null;mode='move';syncTools();draw()}
  function ratio(r){const W=cv.width,H=cv.height;let w=W,hh=W/r;if(hh>H){hh=H;w=H*r}w*=.9;hh*=.9;crop={x:(W-w)/2,y:(H-hh)/2,w,h:hh};draw()}
  function rotate(){const c=flatten();const o=document.createElement('canvas');o.width=c.height;o.height=c.width;const x=o.getContext('2d');x.translate(o.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);bake(o);if(mode==='crop'){crop={x:o.width*.06,y:o.height*.06,w:o.width*.88,h:o.height*.88};draw()}}
  function addItem(it){snap();items.push(it);sel=it;mode='move';syncTools();draw()}
  function askText(){const inp=h('input',{class:'inp',placeholder:'اكتب النص',dir:'auto'});const bx=h('div',{class:'ed-ask'},h('div',{class:'card glass'},inp,h('div',{style:{display:'flex',gap:'8px',marginTop:'8px'}},h('button',{class:'btn',onclick:()=>{const v=inp.value.trim();bx.remove();if(v)addItem({t:'t',s:v,x:cv.width/2,y:cv.height/2,size:Math.round(cv.width/9),color})}},'تمام'),h('button',{class:'btn sec',onclick:()=>bx.remove()},'إلغاء'))));ov.append(bx);setTimeout(()=>inp.focus(),50)}
  const tb=h('div',{class:'ed-tools'}),sub=h('div',{class:'ed-sub'});
  function syncTools(){tb.replaceChildren(...[['move','✋','تحريك'],['draw','✏️','رسم'],['crop','✂️','قص'],['text','Aa','نص'],['emo','😊','ستيكر']].map(([m,i,l])=>h('button',{class:'ed-t'+((mode===m||(m==='emo'&&sub.dataset.k==='emo'))?' on':''),onclick:()=>{if(m==='text'){askText();return}if(m==='emo'){sub.dataset.k=sub.dataset.k==='emo'?'':'emo';if(mode==='crop')setMode('move');syncTools();return}sub.dataset.k='';setMode(m)}},h('b',null,i),h('span',null,l))));
   const s=[];
   if(sub.dataset.k==='emo'){s.push(h('div',{class:'ed-emo'},EMO.map(e=>h('button',{onclick:()=>{sub.dataset.k='';addItem({t:'e',s:e,x:cv.width/2,y:cv.height/2,size:Math.round(cv.width/5)})}},e))))}
   else if(mode==='draw'){s.push(h('div',{class:'ed-row'},COLS.map(c=>h('button',{class:'ed-col'+(c===color?' on':''),style:{background:c},onclick:()=>{color=c;syncTools()}})),h('input',{type:'range',min:3,max:30,value:pen,oninput:e=>pen=+e.target.value})))}
   else if(mode==='crop'){s.push(h('div',{class:'ed-row'},h('button',{class:'chip',onclick:()=>{crop={x:0,y:0,w:cv.width,h:cv.height};draw()}},'حر'),h('button',{class:'chip',onclick:()=>ratio(1)},'1:1'),h('button',{class:'chip',onclick:()=>ratio(4/3)},'4:3'),h('button',{class:'chip',onclick:()=>ratio(16/9)},'16:9'),h('button',{class:'chip',onclick:rotate},'↻ لف'),h('button',{class:'chip on',onclick:applyCrop},'✓ تطبيق القص')))}
   else if(sel){s.push(h('div',{class:'ed-row'},h('button',{class:'chip',onclick:()=>{sel.size=Math.max(20,sel.size*.85);draw()}},'− أصغر'),h('button',{class:'chip',onclick:()=>{sel.size=Math.min(cv.width,sel.size*1.18);draw()}},'+ أكبر'),sel.t==='t'&&COLS.slice(0,7).map(c=>h('button',{class:'ed-col',style:{background:c},onclick:()=>{sel.color=c;draw()}})),h('button',{class:'chip',onclick:()=>{snap();items=items.filter(i=>i!==sel);sel=null;syncTools();draw()}},'🗑️ مسح')))}
   else s.push(h('div',{class:'note',style:{textAlign:'center',color:'#ddd'}},'اضغط على ستيكر أو نص عشان تحركه'));
   sub.replaceChildren(...s)}
  const close=v=>{ov.remove();done(v)};
  const undo=()=>{const s=hist.pop();if(!s)return;const o=JSON.parse(s);strokes=o.strokes;items=o.items;sel=null;syncTools();draw()};
  const send=()=>{const c=flatten();c.toBlob(b=>close(b?new File([b],'edited.jpg',{type:'image/jpeg'}):file),'image/jpeg',.9)};
  const ov=h('div',{class:'ed-ov'},
   h('div',{class:'ed-top'},h('button',{class:'ibtn',onclick:()=>close(null),'aria-label':'إلغاء'},'✕'),h('b',null,title||'تعديل الصورة'),h('div',{style:{display:'flex',gap:'6px'}},h('button',{class:'ibtn',onclick:undo,'aria-label':'تراجع'},'↶'),h('button',{class:'ibtn',onclick:()=>{base=orig;const o=document.createElement('canvas');o.width=orig.width;o.height=orig.height;o.getContext('2d').drawImage(orig,0,0);base=o;strokes=[];items=[];hist=[];sel=null;crop=null;mode='move';syncTools();draw()},'aria-label':'إعادة'},'⟲'))),
   h('div',{class:'ed-stage'},cv),sub,tb,
   h('div',{class:'ed-send'},h('button',{class:'btn',onclick:send},'إرسال ➤')));
  document.body.append(ov);window.__edClose=close;syncTools();draw();
 })}
window.openEditor=openEditor;
const _sendImage=window.sendImage;
window.sendImage=async function(cid,file,alb){if(file.type==='image/gif'||alb)return _sendImage(cid,file,alb);const f=await openEditor(file,'تعديل الصورة');if(!f)return;return _sendImage(cid,f)};
const _sendOnce=window.sendOnceImage;
window.sendOnceImage=async function(cid,file){const f=await openEditor(file,'صورة لمرة واحدة');if(!f)return;return _sendOnce(cid,f)};

/* ===== C. install banner ===== */
let dip=null;const native=!!(window.Capacitor||/; wv\)/.test(navigator.userAgent));
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;showInstall()});
window.addEventListener('appinstalled',()=>{localStorage.setItem('mc_inst','done');$$('.inst').forEach(x=>x.remove());toast('اتثبّت 🎉')});
function showInstall(){if(/^#\/c\//.test(location.hash)||native||standalone()||localStorage.getItem('mc_inst')==='done')return;const t=+localStorage.getItem('mc_inst_t')||0;if(Date.now()-t<3*864e5)return;if($('.inst'))return;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 const b=h('div',{class:'inst glass'},h('img',{src:'icon-192.png',alt:''}),h('div',{class:'grow'},h('b',null,'ثبّت Mo Chat على جهازك'),h('span',null,ios?'اضغط مشاركة ثم "إضافة إلى الشاشة الرئيسية"':'يفتح زي أي تطبيق، وبيشتغل أوفلاين')),
  !ios&&h('button',{class:'btn sm',onclick:async()=>{if(dip){dip.prompt();const r=await dip.userChoice;dip=null;if(r.outcome==='accepted')localStorage.setItem('mc_inst','done');b.remove()}else{toast('من قائمة المتصفح ⋮ اختار "تثبيت التطبيق"')}}},'تثبيت'),
  h('button',{class:'ibtn',onclick:()=>{localStorage.setItem('mc_inst_t',Date.now());b.remove()},'aria-label':'إخفاء'},'✕'));
 document.body.append(b)}
setTimeout(()=>{if(/iphone|ipad|ipod/i.test(navigator.userAgent))showInstall()},2500);
window.mcInstall=showInstall;

/* ===== D. auth polish ===== */
const _va=window.viewAuth;
window.viewAuth=function(m){_va(m);const a=$('.auth');if(!a)return;a.dataset.v=(new URLSearchParams(location.search).get('auth')||localStorage.getItem('mc_auth')||'b');const lg=$('.logo',a);if(lg&&!$('.hero',a)){const hero=h('div',{class:'hero'},h('img',{src:'icon-192.png',alt:'Mo Chat'}));lg.before(hero)}
 const pw=$('#f_password');if(pw&&!pw.parentNode.querySelector('.eye')){pw.parentNode.classList.add('pwf');const e=h('button',{type:'button',class:'eye','aria-label':'إظهار'},'👁');e.onclick=()=>{pw.type=pw.type==='password'?'text':'password';e.style.opacity=pw.type==='password'?1:.5};pw.parentNode.append(e)}
 $$('.field',a).forEach(f=>{const i=$('input',f);if(i&&!f.dataset.ic){f.dataset.ic=1;const m={f_name:'👤',f_username:'@',f_email:'✉️',f_phone:'📞',f_password:'🔒'}[i.id];if(m)f.prepend(h('i',{class:'ficon'},m))}});
 setTimeout(showInstall,1200)};

/* ===== E. admin redesign ===== */
const ago=d=>{if(!d)return '—';const s=(Date.now()-new Date(d))/1000;if(s<90)return 'دلوقتي';if(s<3600)return Math.round(s/60)+' د';if(s<86400)return Math.round(s/3600)+' س';return Math.round(s/86400)+' يوم'};
window.viewAdmin=async function(){
 if(!S.me.is_admin)return go('/');
 mount(topbar('لوحة الأدمن'),h('div',{class:'scroll',id:'adm'},h('div',{class:'note'},'جاري التحميل...')),nav('admin'));
 const tab=S.cur.tab||'dash';
 const[{data:st},{data:users},{data:reps}]=await Promise.all([sb.rpc('admin_stats'),sb.from('profiles').select('*').order('created_at',{ascending:false}),sb.from('reports').select('*').order('created_at',{ascending:false}).limit(100)]);
 const{data:devs}=await sb.from('devices').select('user_id');const dc={};(devs||[]).forEach(d=>dc[d.user_id]=(dc[d.user_id]||0)+1);
 const U=users||[],R=reps||[];const openR=R.filter(r=>r.status==='open'||r.status==='pending'||!r.status||!['handled','dismissed'].includes(r.status));
 const tabs=[['dash','📊','الإحصائيات'],['users','👥','المستخدمين'],['support','🛟','الدعم'],['reports','🚩','البلاغات'+(openR.length?' ('+openR.length+')':'')],['bc','📣','إعلان']];
 const body=[h('div',{class:'atabs'},tabs.map(([k,i,l])=>h('button',{class:tab===k?'on':'',onclick:()=>{S.cur.tab=k;viewAdmin()}},h('b',null,i),l)))];
 if(tab==='dash'){const s7=st?.signups7||[],mx=Math.max(1,...s7.map(x=>x.n)),today=U.filter(u=>Date.now()-new Date(u.created_at)<864e5).length,banned=U.filter(u=>u.banned).length;
  const C=(g,i,l,v)=>h('div',{class:'stat2',style:{background:g}},h('em',null,i),h('b',null,v??0),h('span',null,l));
  body.push(h('div',{class:'stats2'},C('linear-gradient(135deg,#6c5ce7,#8e7bff)','👥','المستخدمين',st?.users),C('linear-gradient(135deg,#00b894,#55efc4)','🟢','أونلاين الآن',st?.online),C('linear-gradient(135deg,#0984e3,#74b9ff)','💬','الرسائل',st?.messages),C('linear-gradient(135deg,#e17055,#fab1a0)','🚩','بلاغات مفتوحة',st?.reports),C('linear-gradient(135deg,#fdcb6e,#ffeaa7)','🆕','جُدد آخر 24 ساعة',today),C('linear-gradient(135deg,#636e72,#b2bec3)','⛔','محظورين',banned)),
  h('div',{class:'card glass'},h('b',null,'التسجيلات آخر 7 أيام'),h('div',{class:'chart'},s7.map(x=>h('div',null,h('em',null,x.n),h('i',{style:{height:Math.max(4,Math.round(x.n/mx*80))+'px'}}),new Date(x.d).getDate())))),
  h('div',{class:'card glass'},h('b',null,'آخر المسجلين'),U.slice(0,5).map(u=>h('div',{class:'row',onclick:()=>userSheet(u)},av(u,'sm'),h('div',{class:'grow'},h('div',{class:'t'},u.name||u.username),h('div',{class:'s'},'@'+u.username)),h('span',{class:'s'},'من '+ago(u.created_at))))))}
 if(tab==='users'){const q=h('input',{class:'inp',placeholder:'🔍 ابحث بالاسم أو اليوزر أو الرقم',dir:'auto',value:S.cur.uq||''});const list=h('div');
  const rend=()=>{const t=q.value.trim().toLowerCase();S.cur.uq=q.value;list.replaceChildren(...U.filter(u=>!t||[u.name,u.username,u.phone].some(v=>(v||'').toLowerCase().includes(t))).map(u=>h('div',{class:'row glass',onclick:()=>userSheet(u,dc)},av(u,'sm'),h('div',{class:'grow'},h('div',{class:'t'},(u.name||u.username)+(u.is_admin?' 🛡️':'')+(u.banned?' ⛔':'')),h('div',{class:'s'},'@'+u.username+' · أجهزة: '+(dc[u.id]||0)+' · آخر ظهور '+ago(u.last_seen))),h('span',{class:'dot'+(Date.now()-new Date(u.last_seen)<12e4?' on':'')}))))};
  q.oninput=rend;body.push(q,list);rend()}
 if(tab==='support'){const dms=Object.keys(S.convs).filter(c=>!conv(c).is_group).sort((a,b)=>T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at));body.push(h('div',{class:'note'},'محادثات الدعم: '+dms.length+' · غير مقروء: '+dms.reduce((n,c)=>n+unread(c),0)));dms.forEach(c=>body.push(h('div',{class:'row glass',onclick:()=>go('/c/'+c)},cAv(c,'sm'),h('div',{class:'grow'},h('div',{class:'t'},title(c)),h('div',{class:'s'},preview(lastMsg(c)))),unread(c)>0&&h('span',{class:'badge'},unread(c)))))}
 if(tab==='reports'){if(!R.length)body.push(h('div',{class:'empty'},h('b',null,'✅'),'مفيش بلاغات'));
  R.forEach(r=>{const u=U.find(x=>x.id===r.reported_id),rp=U.find(x=>x.id===r.reporter_id),done=['handled','dismissed'].includes(r.status);
   body.push(h('div',{class:'card glass rep'+(done?' done':'')},h('div',{class:'rh'},h('b',null,'🚩 '+r.reason),h('span',{class:'pill'},done?(r.status==='handled'?'اتعالج':'اتجاهل'):'جديد')),h('div',{class:'note'},'المُبلَّغ عنه: @'+(u?.username||'؟')+' · المُبلِّغ: @'+(rp?.username||'؟')+' · من '+ago(r.created_at)),!done&&h('div',{style:{display:'flex',gap:'8px'}},u&&h('button',{class:'chip on',onclick:async()=>{if(!confirm('حظر @'+u.username+'؟'))return;await sb.rpc('admin_set_banned',{uid:u.id,b:true});await sb.from('reports').update({status:'handled'}).eq('id',r.id);viewAdmin()}},'حظر'),h('button',{class:'chip',onclick:async()=>{await sb.from('reports').update({status:'dismissed'}).eq('id',r.id);viewAdmin()}},'تجاهل'))))})}
 if(tab==='bc'){const ta=h('textarea',{class:'inp',rows:4,placeholder:'اكتب إعلان يوصل لكل المستخدمين في شات الدعم',dir:'auto'});const targets=Object.keys(S.convs).filter(c=>!conv(c).is_group);
  const bt=h('button',{class:'btn',onclick:async()=>{const t=ta.value.trim();if(!t)return toast('اكتب الإعلان الأول');if(!confirm('هيتبعت لـ '+targets.length+' مستخدم. تأكيد؟'))return;bt.disabled=true;let n=0;for(const c of targets){bt.textContent='جاري الإرسال '+(++n)+'/'+targets.length;await sendMsg(c,{kind:'text',body:'📣 '+t});await new Promise(r=>setTimeout(r,150))}ta.value='';bt.disabled=false;bt.textContent='إرسال الإعلان';toast('اتبعت لـ '+n)}},'إرسال الإعلان');
  body.push(h('div',{class:'card glass'},h('b',null,'📣 إعلان للكل'),h('div',{class:'note'},'بيوصل كرسالة من حساب الدعم الرسمي في شات كل مستخدم ('+targets.length+' حاليًا).'),ta,bt))}
 const _adm=$('#adm');if(_adm)_adm.replaceChildren(...body)};
window.userSheet=function(u,dc){dc=dc||{};const s=sheet([h('div',{style:{textAlign:'center',marginBottom:'6px'}},av(u,'lg'),h('h3',{style:{margin:'6px 0 0'}},u.name||u.username),h('div',{class:'note'},'@'+u.username+(u.phone?' · '+u.phone:'')),h('div',{class:'note'},'انضم من '+ago(u.created_at)+' · آخر ظهور '+ago(u.last_seen)+' · أجهزة: '+(dc[u.id]||0)))]);
 const run=fn=>async()=>{s.close();const{error}=await fn();toast(error?error.message:'تم');viewAdmin()};
 s.firstChild.append(opt(u.banned?'✅':'⛔',u.banned?'فك الحظر':'حظر',run(()=>sb.rpc('admin_set_banned',{uid:u.id,b:!u.banned}))),opt('📱','فك ربط الجهاز',run(()=>sb.rpc('admin_reset_device',{uid:u.id}))),!u.is_admin&&opt('🗑️','حذف الحساب',()=>{if(confirm('حذف الحساب نهائيًا؟'))run(()=>sb.rpc('admin_delete_user',{uid:u.id}))()},'red'))};
/* ===== F. push notifications + swipe to reply ===== */
const VAPID='BBT0ze983Y0kGEhOI68-Nc2hVzyOfcYsdc5MfXbF0ccT0e68qyRqEZTKgqrxVukvASB2uebRmP4nGRcS05osTHQ';
const u8=b=>{const p='='.repeat((4-b.length%4)%4),s=(b+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(s);return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
const canPush=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!native;
window.enablePush=async function(silent){
 if(!canPush()||!S.me)return false;
 try{if(Notification.permission==='default'&&!silent){const r=await Notification.requestPermission();if(r!=='granted')return false}
  if(Notification.permission!=='granted')return false;
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});
  const j=sub.toJSON();const{error}=await sb.from('push_subs').upsert({user_id:S.me.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:'endpoint'});
  if(error)throw error;localStorage.setItem('mc_push','1');return true}catch(e){console.warn('push',e&&e.message);return false}};
function pushAsk(){if(!canPush()||!S.me||Notification.permission!=='default'||localStorage.getItem('mc_push_t')&&Date.now()-localStorage.getItem('mc_push_t')<2*864e5||$('.pushask'))return;
 const b=h('div',{class:'inst pushask glass'},h('div',{style:{fontSize:'30px'}},'🔔'),h('div',{class:'grow'},h('b',null,'فعّل الإشعارات'),h('span',null,'تنبيهات فورية والتطبيق مفتوح — إشعارات والتطبيق مقفول قريبًا')),h('button',{class:'btn sm',onclick:async()=>{b.remove();const ok=await enablePush();toast(ok?'الإشعارات اشتغلت ✅':'لم يتم التفعيل')}},'تفعيل'),h('button',{class:'ibtn',onclick:()=>{localStorage.setItem('mc_push_t',Date.now());b.remove()}},'✕'));document.body.append(b)}
const _bt=window.boot;
window.boot=async function(){await _bt.apply(this,arguments);if(S.me){setTimeout(()=>{if(Notification.permission==='granted')enablePush(true);else pushAsk()},2500)}};
// swipe to reply
(()=>{let sx=0,sy=0,el=null,dx=0,moved=false;
 document.addEventListener('touchstart',e=>{const m=e.target.closest&&e.target.closest('.msg[data-mid]');if(!m||e.target.closest('.voice,input,textarea,video'))return el=null;el=m;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;moved=false},{passive:true});
 document.addEventListener('touchmove',e=>{if(!el)return;dx=e.touches[0].clientX-sx;const dy=e.touches[0].clientY-sy;if(Math.abs(dy)>Math.abs(dx)){el=null;return}if(Math.abs(dx)>12){moved=true;el.style.transform='translateX('+Math.max(-70,Math.min(70,dx))+'px)';el.style.transition='none';try{let hh=el.querySelector(':scope > .mc-swipe-hint');if(!hh){hh=document.createElement('div');hh.className='mc-swipe-hint';hh.textContent='↩';hh.style.cssText='position:absolute;top:50%;transform:translateY(-50%);font-size:17px;color:var(--acc);pointer-events:none;z-index:2;transition:opacity .08s linear';if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(hh)}hh.style[dx>0?'right':'left']='6px';hh.style[dx>0?'left':'right']='auto';hh.style.opacity=String(Math.min(1,Math.abs(dx)/55))}catch(e){} }},{passive:true});
 document.addEventListener('touchend',()=>{if(!el)return;const m=el;m.style.transition='transform .2s';m.style.transform='';try{const hh=m.querySelector(':scope > .mc-swipe-hint');if(hh)hh.remove()}catch(e){}if(moved&&Math.abs(dx)>55&&S.cur.cid){const msg=(S.msgs[S.cur.cid]||[]).find(x=>x.id===m.dataset.mid);if(msg&&!msg.deleted_for_all){S.cur.reply=msg;S.cur.edit=null;buildComposer();$('#comp textarea')&&$('#comp textarea').focus();if(navigator.vibrate)navigator.vibrate(15)}
   window.__swiped=Date.now()}el=null});
 document.addEventListener('click',e=>{if(window.__swiped&&Date.now()-window.__swiped<400&&e.target.closest&&e.target.closest('.msg')){e.stopPropagation();e.preventDefault()}},true)})();


/* once-only video via attach sheet */
const _as=window.attachSheet;
window.attachSheet=function(cid,fileI){_as(cid,fileI);const g=document.querySelector('.sheet:last-of-type > .glass')||[...document.querySelectorAll('.sheet > .glass')].pop();if(!g)return;const o=g.querySelector('.opt:nth-of-type(2)');
 const b=opt('📹','فيديو لمرة واحدة (حتى '+fmtSize(15*1024*1024)+')',()=>{g.parentNode.remove();pick('video/*',async f=>{if(f.size>15*1024*1024)return toast('الفيديو أكبر من الحد (15 ميجا)');toast('جاري الرفع...');const ext=(f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'mp4';const p=await upPath('vo',f,ext,f.type||'video/mp4');if(p)sendMsg(cid,{kind:'video',media_url:p,view_once:true,file_size:f.size,mime:f.type||''})})});
 if(o)o.after(b);else g.append(b)};

window.addEventListener('hashchange',()=>{if(/^#\/c\//.test(location.hash))$$('.inst').forEach(x=>x.remove())});
})();

/* ===== native (APK) push via FCM ===== */
(function(){
 const C=window.Capacitor;const native=C&&C.isNativePlatform&&C.isNativePlatform();if(!native)return;
 const PN=C.Plugins&&C.Plugins.PushNotifications;if(!PN)return;
 let started=false;
 async function reg(){
  if(started||!window.S||!S.me)return;started=true;
  try{
   PN.addListener('registration',async t=>{try{await sb.from('push_tokens').upsert({user_id:S.me.id,token:t.value,platform:'android'},{onConflict:'token'});localStorage.setItem('mc_fcm',t.value)}catch(e){}});
   PN.addListener('registrationError',e=>{window.MC_PUSH_ERR='تسجيل FCM: '+((e&&(e.error||e.message))||'')});
   PN.addListener('pushNotificationActionPerformed',a=>{const cid=a.notification&&a.notification.data&&a.notification.data.cid;if(cid)location.hash='/c/'+cid});
   let p=await PN.checkPermissions();
   if(p.receive!=='granted')p=await PN.requestPermissions();
   if(p.receive==='granted'){try{await PN.createChannel({id:'msgs',name:'الرسائل',description:'رسائل Mo Chat',importance:5,visibility:'public',vibration:true})}catch(e){}await PN.register()}
  }catch(e){window.MC_PUSH_ERR='FCM: '+((e&&e.message)||'')}
 }
 const _b=window.boot;
 window.boot=async function(){await _b.apply(this,arguments);if(window.S&&S.me)setTimeout(reg,2500)};
 window.mcPushNativeOff=async function(){const t=localStorage.getItem('mc_fcm');if(t){try{await sb.from('push_tokens').delete().eq('token',t)}catch(e){}}};
})();
