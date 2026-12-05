/* Mo Chat v6: media download + download-all, contact & PDF sharing, tablet two-pane */
(function(){
const Q=(s,r=document)=>r.querySelector(s);
const QA=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- files ---------- */
function crc32(u8){let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}
 let crc=0xFFFFFFFF;for(let i=0;i<u8.length;i++)crc=t[(crc^u8[i])&0xFF]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0}
function zipStore(files){
 const enc=new TextEncoder(),chunks=[],central=[];let offset=0;
 const u16=n=>[n&255,(n>>8)&255],u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255];
 for(const f of files){
  const nameB=enc.encode(f.name),crc=crc32(f.data),size=f.data.length;
  const lh=[...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(size),...u32(size),...u16(nameB.length),...u16(0)];
  chunks.push(new Uint8Array(lh),nameB,f.data);
  central.push({nameB,crc,size,offset});offset+=lh.length+nameB.length+size;
 }
 let cdSize=0;const cdStart=offset,cd=[];
 for(const c of central){
  const h2=[...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(c.crc),...u32(c.size),...u32(c.size),...u16(c.nameB.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(c.offset)];
  cd.push(new Uint8Array(h2),c.nameB);cdSize+=h2.length+c.nameB.length;
 }
 const eocd=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(central.length),...u16(central.length),...u32(cdSize),...u32(cdStart),...u16(0)]);
 return new Blob([...chunks,...cd,eocd],{type:'application/zip'});
}
function saveBlob(b,name){const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},12000)}
function extOf(url,type){const m=(url.split('?')[0].match(/\.([a-z0-9]{2,5})$/i)||[])[1];if(m)return m;const t=(type||'').split('/')[1]||'jpg';return t.replace(/[^a-z0-9]/gi,'')||'jpg'}
async function grab(url){const r=await fetch(url,{mode:'cors'});if(!r.ok)throw new Error('http '+r.status);return await r.blob()}
async function dl(url,name){
 if(!url)return toast('مفيش ملف');
 try{const b=await grab(url);saveBlob(b,name||('mochat-'+Date.now()+'.'+extOf(url,b.type)));toast('تم التحميل ✅')}
 catch(e){window.open(url,'_blank');toast('فتحت الملف في تاب جديد عشان التحميل')}
}

/* ---------- viewer ---------- */
function lightbox(url,o={}){
 if(!url)return;
 const isPdf=o.pdf||/\.pdf(\?|$)/i.test(url)||/pdf/i.test(o.mime||'');
 const ov=h('div',{class:'mcov'});
 const bar=h('div',{class:'mcov-bar'},
  h('button',{class:'mcb',onclick:()=>dl(url,o.name)},'⬇️ تحميل'),
  h('button',{class:'mcb',onclick:()=>window.open(url,'_blank','noopener')},'↗ فتح'),
  h('button',{class:'mcb x',onclick:()=>ov.remove()},'✕'));
 let media;
 if(isPdf)media=h('iframe',{class:'mcov-pdf',src:url+'#view=FitH',title:o.name||'PDF'});
 else if(o.video)media=h('video',{class:'mcov-img',src:url,controls:true,autoplay:true,playsinline:true,muted:true});
 else media=h('img',{class:'mcov-img',src:url,alt:''});
 ov.append(bar,media);
 ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});
 document.body.append(ov);
 return ov;
}
window.mcLightbox=lightbox;window.mcDownload=dl;

/* tap an image or a profile photo -> viewer with download */
document.addEventListener('click',ev=>{
 const t=ev.target;
 if(!t||!t.closest)return;
 const img=t.closest('img.pic,.mc-media img');
 if(img&&img.src&&!img.closest('.mcov')){ev.stopPropagation();ev.preventDefault();return lightbox(img.src)}
 const big=t.closest('.av.lg,.mc-avdl');
 if(big){const m=(big.style.backgroundImage||'').match(/url\(["']?(.*?)["']?\)/);if(m&&m[1]){ev.stopPropagation();ev.preventDefault();return lightbox(m[1])}}
},true);

/* ---------- message menu: download ---------- */
const _menu=window.msgMenu;
window.msgMenu=function(m,cid){
 if(_menu)_menu(m,cid);
 try{
  if(!m||!m.media_url||m.deleted_for_all)return;
  const sheets=QA('.sheet');const box=sheets.length&&sheets[sheets.length-1].firstChild;
  if(!box)return;
  const b=opt('⬇️','تحميل',()=>{QA('.sheet').forEach(s=>s.remove());dl(m.media_url,m.kind==='file'?m.body:null)});
  const first=box.children[1]||null;box.insertBefore(b,first);
 }catch(e){}
};

/* ---------- chat-list preview text ---------- */
const _preview=window.preview;
if(_preview)window.preview=function(m){
 try{if(m&&!m.deleted_for_all&&m.kind==='contact'){let c={};try{c=JSON.parse(m.body||'{}')}catch(_){}return '👤 '+(c.name||'جهة اتصال')}
  if(m&&!m.deleted_for_all&&m.kind==='file'&&/pdf/i.test(m.mime||''))return '📕 '+m.body}catch(e){}
 return _preview(m);
};

/* ---------- contact card + pdf preview inside messages ---------- */
const _msgEl=window.msgEl;
window.msgEl=function(m,cid){
 const e=_msgEl(m,cid);
 try{
  if(m.deleted_for_all)return e;
  if(m.kind==='contact'){
   let c={};try{c=JSON.parse(m.body||'{}')}catch(_){}
   QA('span',e).forEach(s=>{if(s.textContent===m.body)s.remove()});
   const vcf='BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+(c.name||'')+'\r\nTEL;TYPE=CELL:'+(c.phone||'')+'\r\nEND:VCARD\r\n';
   const tel=(c.phone||'').replace(/[^\d+]/g,'');
   e.append(h('div',{class:'mccard'},
    h('div',{class:'av sm'},(c.name||'?').trim()[0]||'?'),
    h('div',{class:'grow'},h('div',{class:'mcn'},c.name||'جهة اتصال'),h('div',{class:'mcp',dir:'ltr'},c.phone||'')),
    h('div',{class:'mcr'},
     h('button',{class:'mcb',title:'حفظ جهة الاتصال',onclick:ev=>{ev.stopPropagation();saveBlob(new Blob([vcf],{type:'text/vcard'}),((c.name||'contact').replace(/[^\w\u0600-\u06FF -]/g,'')||'contact')+'.vcf');toast('تم حفظ الملف، افتحه لإضافته')}},'💾'),
     tel&&h('a',{class:'mcb',href:'tel:'+tel,onclick:ev=>ev.stopPropagation()},'📞'))));
  }
  if(m.kind==='file'&&/pdf/i.test(m.mime||'')){
   const f=Q('.file',e);
   if(f){QA('a',f).forEach(a=>a.remove());
    f.append(h('div',{class:'mcrow'},
     h('button',{class:'mcb',onclick:ev=>{ev.stopPropagation();lightbox(m.media_url,{pdf:true,name:m.body})}},'👁️ معاينة'),
     h('button',{class:'mcb',onclick:ev=>{ev.stopPropagation();dl(m.media_url,m.body)}},'⬇️ تحميل')));}
  }
 }catch(err){}
 return e;
};

/* ---------- contacts share ---------- */
function sendContact(cid,c){
 if(!c||!c.name&&!c.phone)return;
 sendMsg(cid,{kind:'contact',body:JSON.stringify({name:c.name||'',phone:c.phone||''})});
}
function manualContact(cid){
 const name=h('input',{class:'inp',placeholder:'الاسم',style:{marginBottom:'8px'}});
 const phone=h('input',{class:'inp',type:'tel',dir:'ltr',placeholder:'+20 1XX XXX XXXX',style:{marginBottom:'8px'}});
 const s=sheet([h('h3',null,'إرسال جهة اتصال'),name,phone,
  opt('📤','إرسال',()=>{if(!phone.value.trim()&&!name.value.trim())return toast('اكتب اسم أو رقم');s.close();sendContact(cid,{name:name.value.trim(),phone:phone.value.trim()})})]);
 setTimeout(()=>name.focus(),80);
}
async function contactSheet(cid){
 try{
  if(navigator.contacts&&navigator.contacts.select){
   const list=await navigator.contacts.select(['name','tel'],{multiple:true});
   if(list&&list.length){list.forEach(c=>sendContact(cid,{name:(c.name||[])[0]||'',phone:(c.tel||[])[0]||''}));toast('تم إرسال '+list.length+' جهة اتصال');return}
   return;
  }
 }catch(e){}
 manualContact(cid);
}
const _att=window.attachSheet;
if(_att)window.attachSheet=function(cid,fileI){
 _att(cid,fileI);
 try{const sh=QA('.sheet').pop();if(!sh)return;const box=sh.firstChild;
  box.append(opt('👤','جهة اتصال',()=>{sh.remove();contactSheet(cid)}));
 }catch(e){}
};

/* ---------- info view: photo download + download all ---------- */
async function dlAll(cid,btn){
 const ms=(S.msgs[cid]||[]).filter(m=>m.media_url&&!m.deleted_for_all&&['image','voice','file','video'].includes(m.kind));
 if(!ms.length)return toast('مفيش ميديا في الشات');
 const files=[];let i=0;
 if(btn){btn.disabled=true}
 for(const m of ms){
  i++;if(btn)btn.textContent='⬇️ جاري التحضير '+i+'/'+ms.length;
  try{
   const b=await grab(m.media_url);
   const arr=new Uint8Array(await b.arrayBuffer());
   const base=m.kind==='file'&&m.body?m.body:('mo-'+m.kind+'-'+String(i).padStart(3,'0')+'.'+extOf(m.media_url,b.type));
   files.push({name:String(i).padStart(3,'0')+'-'+base.replace(/[/\\:*?"<>|]/g,'_'),data:arr});
  }catch(e){}
 }
 if(btn){btn.disabled=false;btn.textContent='⬇️ تحميل كل الميديا'}
 if(!files.length)return toast('مقدرتش أجيب الملفات');
 const zip=zipStore(files);
 saveBlob(zip,'mochat-'+(title(cid)||'chat').replace(/[^\w\u0600-\u06FF -]/g,'')+'-'+Date.now()+'.zip');
 toast('تم تحميل '+files.length+' ملف 📦');
}
const _info=window.viewInfo;
if(_info)window.viewInfo=function(cid){
 _info(cid);
 try{
  const app=document.getElementById('app');if(!app)return;
  QA('img',app).forEach(im=>{if(/^https?:/.test(im.src)){im.style.cursor='zoom-in';im.onclick=ev=>{ev.stopPropagation();lightbox(im.src)}}});
  const big=Q('.card .av.lg',app);
  if(big){const m=(big.style.backgroundImage||'').match(/url\(["']?(.*?)["']?\)/);
   big.style.cursor='zoom-in';
   big.onclick=()=>{m&&m[1]?lightbox(m[1]):toast('مفيش صورة للملف الشخصي')};}
  const card=Q('.card.glass',app);
  if(card&&!Q('.mc-catset',card)){
   const cur=catOf(cid);const lab=(CATS.find(x=>x[0]===cur)||[null,'بدون تصنيف'])[1];
   const row=srow('🏷️','تصنيف الشات',lab,h('span'),()=>{
    const sh=sheet([h('h3',null,'تصنيف الشات'),
     opt('🚫','بدون تصنيف',async()=>{sh.close();await sb.from('members').update({category:null}).eq('conversation_id',cid).eq('user_id',S.me.id);S.myMem[cid].category=null;viewInfo(cid)}),
     ...CATS.map(([k,l])=>opt('🏷️',l,async()=>{sh.close();await sb.from('members').update({category:k}).eq('conversation_id',cid).eq('user_id',S.me.id);S.myMem[cid].category=k;viewInfo(cid)}))]);
   });
   row.classList.add('mc-catset');
   card.after(row);
  }
  const lbl=QA('b',app).find(x=>x.textContent.trim()==='الوسائط');
  if(lbl&&lbl.parentElement&&!Q('.mc-dlall',lbl.parentElement)){
   const btn=h('button',{class:'chip mc-dlall',style:{marginTop:'10px',width:'100%'},onclick:()=>dlAll(cid,btn)},'⬇️ تحميل كل الميديا');
   lbl.parentElement.append(btn);
  }
 }catch(e){}
};


/* ---------- chat categories ---------- */
const CATS=[['family','عائلة'],['friends','أصدقاء'],['work','شغل']];
const catOf=cid=>((S.myMem||{})[cid]||{}).category||'';
function catRows(){
 const want=S.cur.filter.slice(4);
 const ids=Object.keys(S.convs||{}).filter(cid=>catOf(cid)===want)
  .sort((a,b)=>T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at));
 if(!ids.length)return h('div',{class:'note',style:{textAlign:'center',marginTop:'50px'}},'مفيش شاتات في التصنيف ده. افتح معلومات أي شات واختار التصنيف.');
 return ids.map(sideRow);
}
const _rl=window.renderList;
if(_rl)window.renderList=function(soft){
 _rl(soft);
 try{
  const app=document.getElementById('app');if(!app)return;
  const tabs=Q('.tabs',app);
  if(tabs&&!Q('.mc-cat',tabs)){
   const cur=String(S.cur.filter||'all');
   CATS.forEach(([k,l])=>{
    const on=cur==='cat:'+k;
    tabs.append(h('button',{class:'chip mc-cat'+(on?' on':''),onclick:()=>{S.cur.filter='cat:'+k;renderList()}},l));
   });
  }
  if(String(S.cur.filter||'').startsWith('cat:')){const cl=Q('#clist');if(cl)cl.replaceChildren(...catRows())}
 }catch(e){}
};


/* ---------- profile photo crop ---------- */
function cropSheet(file,cb){
 const url=URL.createObjectURL(file),im=new Image();
 const D=300,N=600;
 const cv=h('canvas',{class:'mccrop-cv',width:N,height:N,style:{width:D+'px',height:D+'px'}});
 const zoom=h('input',{type:'range',min:'1',max:'4',step:'0.01',value:'1',class:'mccrop-zoom'});
 const st={s:1,ox:0,oy:0};
 const paint=(c,size)=>{
  c.clearRect(0,0,size,size);c.save();c.beginPath();c.arc(size/2,size/2,size/2,0,7);c.clip();
  const k=st.s*Math.max(size/im.width,size/im.height),w=im.width*k,hh=im.height*k,sc=size/N;
  c.drawImage(im,(size-w)/2+st.ox*sc,(size-hh)/2+st.oy*sc,w,hh);c.restore();
 };
 const draw=()=>paint(cv.getContext('2d'),N);
 const clamp=()=>{const k=st.s*Math.max(N/im.width,N/im.height),w=im.width*k,hh=im.height*k;
  const mx=Math.max(0,(w-N)/2),my=Math.max(0,(hh-N)/2);
  st.ox=Math.max(-mx,Math.min(mx,st.ox));st.oy=Math.max(-my,Math.min(my,st.oy))};
 im.onload=()=>{clamp();draw()};im.onerror=()=>toast('الصورة مش مقروءة');im.src=url;
 let drag=null;
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!drag)return;st.ox=drag.ox+(e.clientX-drag.x);st.oy=drag.oy+(e.clientY-drag.y);clamp();draw()});
 cv.addEventListener('pointerup',()=>drag=null);
 cv.addEventListener('pointercancel',()=>drag=null);
 zoom.oninput=()=>{st.s=parseFloat(zoom.value)||1;clamp();draw()};
 const done=()=>{
  const out=document.createElement('canvas');out.width=out.height=512;
  paint(out.getContext('2d'),512);
  out.toBlob(b=>{ov.remove();URL.revokeObjectURL(url);if(b)cb(b);else toast('مقدرتش أجهز الصورة')},'image/jpeg',.92);
 };
 const ov=h('div',{class:'mcov'},h('div',{class:'mccrop-box'},
  h('div',{class:'mccrop-title'},'ظبط صورتك'),
  cv,zoom,
  h('div',{class:'mcrow'},h('button',{class:'mcb',onclick:()=>{ov.remove();URL.revokeObjectURL(url)}},'إلغاء'),
   h('button',{class:'mcb',onclick:done},'استخدام'))));
 document.body.append(ov);
}
window.mcCrop=cropSheet;
const _me=window.viewMe;
if(_me)window.viewMe=function(){
 _me();
 try{
  const fi=Q('#app input[type=file]');
  if(!fi)return;
  fi.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
   cropSheet(f,async blob=>{
    toast('جاري الرفع...');
    const u=await upload(blob,'jpg','image/jpeg');
    if(!u)return;
    const{error}=await sb.from('profiles').update({avatar_url:u}).eq('id',S.me.id);
    if(error)return toast(error.message);
    S.me.avatar_url=u;S.profiles[S.me.id]=S.me;viewMe();toast('تم تحديث صورتك ✅');
   });
  };
 }catch(e){}
};


/* ---------- stories with music ---------- */
function pickMusicStory(){
 const sh=[...document.querySelectorAll('.sheet')].pop();
 if(sh)sh.remove();
 pick('image/*',async f=>{
  toast('جاري رفع الصورة...');
  const b=await compress(f,1080,.75);const u=await upload(b,'jpg','image/jpeg');
  if(!u)return;
  pick('audio/*',async a=>{
   toast('جاري رفع الموسيقى...');
   const ext=(a.name.split('.').pop()||'mp3').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'mp3';
   const mu=await upload(a,ext,a.type||'audio/mpeg');
   const{error}=await sb.from('stories').insert({kind:'image',media_url:u,music_url:mu||null});
   if(error)return toast(error.message);
   await loadStories();renderList();toast('تم نشر الحالة (24 ساعة) 🎵');
  });
 });
}
const _addStory=window.addStory;
if(_addStory)window.addStory=function(){
 _addStory();
 try{const sh=[...document.querySelectorAll('.sheet')].pop();if(!sh||!sh.firstChild)return;
  sh.firstChild.append(opt('🎵','حالة بصورة وموسيقى',pickMusicStory));
 }catch(e){}
};
const _viewStories=window.viewStories;
if(_viewStories)window.viewStories=function(uid){
 _viewStories(uid);
 try{
  const groups=typeof storyGroups==='function'?storyGroups():{};
  const list=(groups&&groups[uid])||[];
  const withMusic=list.filter(s=>s&&s.music_url);
  if(!withMusic.length)return;
  const ov=Q('.vov');if(!ov)return;
  let aud=null,muted=false;
  const start=url=>{
   if(aud&&aud.dataset.u===url)return;
   if(aud){try{aud.pause()}catch(_){}}
   aud=new Audio(url);aud.loop=true;aud.dataset.u=url;aud.volume=.9;aud.muted=muted;
   aud.play().catch(()=>{});
  };
  const pickStory=()=>{const t=ov.innerText.slice(0,120);return withMusic.find(s=>t.includes(tm(s.created_at)))||withMusic[0]};
  start(pickStory().music_url);
  const btn=h('button',{class:'mcb mc-music',onclick:e=>{e.stopPropagation();muted=!muted;if(aud)aud.muted=muted;btn.textContent=muted?'🔇 موسيقى':'🎵 موسيقى'}},'🎵 موسيقى');
  ov.append(btn);
  const mo=new MutationObserver(()=>{const st=pickStory();if(st&&st.music_url&&(!aud||aud.dataset.u!==st.music_url))start(st.music_url)});
  mo.observe(ov,{childList:true});
  const w=setInterval(()=>{if(!document.body.contains(ov)){clearInterval(w);mo.disconnect();if(aud){try{aud.pause()}catch(_){}aud=null}}},800);
 }catch(e){}
};


/* ---------- admin: suspected duplicate accounts ---------- */
async function renderSus(){
 const adm=Q('#adm');if(!adm)return;
 if(adm)adm.replaceChildren(h('div',{class:'note'},'جاري التحميل...'));
 const{data,error}=await sb.rpc('admin_dup_signups');
 if(error){if(adm)adm.replaceChildren(h('div',{class:'note'},error.message));return}
 const box=[];
 const row=u=>h('div',{class:'row glass'},av({name:u.name||u.username},'sm'),
  h('div',{class:'grow'},h('div',{class:'t'},(u.name||u.username)+(u.banned?' ⛔':'')),h('div',{class:'s'},'@'+u.username+' · '+tm(u.created_at))),
  h('button',{class:'chip',onclick:async()=>{if(!confirm((u.banned?'فك حظر ':'حظر ')+'@'+u.username+'؟'))return;await sb.rpc('admin_set_banned',{uid:u.id,b:!u.banned});viewAdmin()}},u.banned?'فك الحظر':'حظر'));
 const group=(title,hint,arr,label)=>{
  box.push(h('div',{class:'card glass'},h('b',null,title),h('div',{class:'note'},hint)));
  if(!arr.length){box.push(h('div',{class:'note'},'مفيش اشتباه هنا')) ;return}
  arr.forEach(g=>{
   box.push(h('div',{class:'note',dir:'ltr',style:{marginTop:'6px'}},(label?label+': ':'')+String(g.key).slice(0,46)+' — '+g.n));
   g.users.forEach(u=>box.push(row(u)));
  });
 };
 group('🕵️ نفس الجهاز','أكتر من حساب مسجل من نفس الجهاز',data.by_device||[],'device');
 group('🌐 نفس الشبكة','أكتر من حساب من نفس IP',data.by_ip||[],'ip');
 box.push(h('div',{class:'card glass'},h('b',null,'آخر محاولات التسجيل')));
 (data.recent||[]).forEach(r=>box.push(h('div',{class:'row'},h('div',{class:'grow'},h('div',{class:'t'},r.username||'-'),
   h('div',{class:'s',dir:'ltr'},(r.result||'')+' · '+(r.ip||'-')+' · '+String(r.device||'-').slice(0,10))),h('span',{class:'s'},tm(r.at)))));
 if(adm)adm.replaceChildren(...box);
}
const _admin=window.viewAdmin;
if(_admin)window.viewAdmin=async function(){
 await _admin();
 try{
  const tabs=Q('#adm .atabs')||Q('#app .atabs')||Q('#app .tabs');if(!tabs)return;
  const on=(S.cur.tab==='sus');
  if(!Q('.mc-sus',tabs))tabs.append(h('button',{class:'chip mc-sus'+(on?' on':''),onclick:()=>{S.cur.tab='sus';viewAdmin()}},'🕵️ مشتبه فيهم'));
  if(on)await renderSus();
 }catch(e){}
};

/* ---------- tablet: two panes ---------- */
function sideRow(cid){
 const l=lastMsg(cid),u=unread(cid),mm=S.myMem[cid]||{},cur=(location.hash||'').includes(cid);
 return h('div',{class:'row glass'+(cur?' mc-cur':''),onclick:()=>go('/c/'+cid)},
  cAv(cid,'sm'),
  h('div',{class:'grow'},h('div',{class:'t'},(mm.pinned?'📌 ':'')+title(cid)),h('div',{class:'s'},preview(l))),
  h('div',{class:'meta'},h('span',null,l?tm(l.created_at):''),u>0&&h('span',{class:'badge'},u)));
}
function sidePane(){
 const ids=Object.keys(S.convs||{}).sort((a,b)=>T((lastMsg(b)||conv(b)).created_at)-T((lastMsg(a)||conv(a)).created_at));
 return h('div',{class:'mc-side-in'},
  h('div',{class:'mc-side-top'},h('div',{class:'mc-brand'},'Mo Chat'),
   h('button',{class:'ibtn',onclick:()=>go('/'),'aria-label':'الرئيسية'},'🏠'),
   h('button',{class:'ibtn',onclick:()=>newChatSheet(),'aria-label':'محادثة جديدة'},'＋')),
  h('div',{class:'mc-side-list'},ids.length?ids.map(sideRow):h('div',{class:'note'},'مفيش محادثات')));
}
const _mount=window.mount;
window.mount=function(...kids){
 const wide=false; /* v36: single centred column everywhere (Amr: no split screen on the Tab A7) */
 const rh=(location.hash||'').replace(/^#/,'');
 const inChat=/^\/(c|info)\//.test(rh);
 if(!wide||!inChat||typeof S==='undefined'||!S.convs){
  _mount(...kids);
  const app=document.getElementById('app');if(app)app.classList.toggle('mc-wide',false);
  return;
 }
 const app=document.getElementById('app');if(!app)return _mount(...kids);
 const sp=document.getElementById('splash');if(sp)sp.remove();
 const main=h('div',{class:'mc-main'});main.append(...kids.flat(9).filter(x=>x&&x.nodeType));
 app.classList.add('mc-wide');
 app.replaceChildren(h('div',{class:'mc2'},h('div',{class:'mc-side'},sidePane()),main));
};

/* refresh the side pane whenever the chat re-renders */
const _refresh=window.refreshView;
if(_refresh)window.refreshView=function(){
 _refresh();
 try{const side=Q('.mc-side');if(side)side.replaceChildren(sidePane())}catch(e){}
};
})();
