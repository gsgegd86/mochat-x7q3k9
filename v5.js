/* ===== v5: mute durations, saved chat, rec status, chat look, links, sticker pack ===== */
(function(){
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 /* ---- mute ---- */
 window.isMuted=function(mm){return !!mm&&(!!mm.muted||(!!mm.muted_until&&new Date(mm.muted_until).getTime()>Date.now()))};
 window.muteLbl=function(mm){if(mm.muted)return 'مكتوم للأبد';if(mm.muted_until&&new Date(mm.muted_until).getTime()>Date.now()){const d=new Date(mm.muted_until);return 'مكتوم لحد '+d.toLocaleString('ar-EG',{weekday:'short',hour:'numeric',minute:'2-digit'})}return 'شغّال'};
 window.muteSheet=function(cid){
  const mm=S.myMem[cid];
  const set=async(forever,hours)=>{const u=hours?new Date(Date.now()+hours*36e5).toISOString():null;mm.muted=!!forever;mm.muted_until=u;
   const{error}=await sb.from('members').update({muted:!!forever,muted_until:u}).eq('conversation_id',cid).eq('user_id',S.me.id);
   if(error)toast('حصل خطأ: '+error.message);else toast(forever?'اتكتم للأبد 🔇':hours?'اتكتم '+(hours>=24?(hours/24)+' يوم':hours+' ساعة'):'الإشعارات رجعت 🔔');route()};
  const s=sheet([h('h3',null,'كتم الإشعارات'),
   opt('⏱️','ساعة واحدة',()=>{s.close();set(false,1)}),opt('🌙','٨ ساعات',()=>{s.close();set(false,8)}),opt('📅','٢٤ ساعة',()=>{s.close();set(false,24)}),opt('🗓️','أسبوع',()=>{s.close();set(false,168)}),opt('🔇','للأبد',()=>{s.close();set(true,0)}),
   isMuted(mm)&&opt('🔔','إلغاء الكتم',()=>{s.close();set(false,0)})])};
 /* ---- saved messages ---- */
 window.openSaved=async function(){
  const{data,error}=await sb.rpc('saved_chat');if(error)return toast('المحفوظات مافتحتش: '+error.message);
  if(!S.convs[data]){await loadAll()}go('/c/'+data)};
 const _nc=window.newChatSheet;
 window.newChatSheet=function(){_nc();const sh=$$('.sheet').pop();const box=sh&&sh.firstChild;if(!box||!box.append)return;
  const b=opt('🔖','رسائلي المحفوظة (شات ليك لوحدك)',()=>{sh.remove?sh.remove():0;openSaved()});box.append(b)};
 /* ---- recording status ---- */
 (function(){const st=MediaRecorder&&MediaRecorder.prototype.start,sp=MediaRecorder.prototype.stop;let iv=null;
  MediaRecorder.prototype.start=function(){const r=location.hash.match(/^#\/c\/([^/?]+)/);if(r&&window.sendTyping){const cid=r[1];sendTyping(cid,'rec');clearInterval(iv);iv=setInterval(()=>{sendTyping.t=0;sendTyping(cid,'rec')},1500)}return st.apply(this,arguments)};
  MediaRecorder.prototype.stop=function(){clearInterval(iv);iv=null;return sp.apply(this,arguments)};
 })();
 /* ---- per chat look ---- */
 const KEY=cid=>'mc_cw_'+cid;
 window.chatLook=function(cid){try{return JSON.parse(localStorage.getItem(KEY(cid))||'{}')}catch(e){return {}}};
 const ACC=[['افتراضي','',''],['بنفسجي','#7b6cf6','#4cc9f0'],['وردي','#ff5fa2','#ffb86c'],['أخضر','#12b886','#74c0fc'],['أحمر','#fa5252','#ff922b'],['أزرق','#228be6','#66d9e8'],['ذهبي','#f59f00','#ff6b6b'],['ليلي','#3b2d8f','#6741d9']];
 const WN=['بدون','وردي وأزرق','نعناع','ليلي','شمس'];
 window.chatLookSheet=function(cid){
  const cur=chatLook(cid);const save=o=>{localStorage.setItem(KEY(cid),JSON.stringify(Object.assign({},chatLook(cid),o)));route()};
  const s=sheet([h('h3',null,'شكل الشات (عندك بس)'),h('div',{class:'note'},'الخلفية'),
   h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',padding:'4px 0 10px'}},WALLS.map((w,i)=>h('button',{class:'chip'+((cur.wall??S.settings.wall)===i?' on':''),onclick:()=>{s.close();save({wall:i})}},WN[i]||('خلفية '+i)))),
   h('div',{class:'note'},'لون رسايلك'),
   h('div',{style:{display:'flex',gap:'10px',flexWrap:'wrap',padding:'6px 0 10px'}},ACC.map(([n,a,b])=>h('button',{title:n,style:{width:'44px',height:'44px',borderRadius:'50%',border:(cur.a1||'')===a?'3px solid #1d1b3a':'2px solid #fff',background:a?`linear-gradient(135deg,${a},${b})`:'linear-gradient(135deg,#7b6cf6,#4cc9f0)',position:'relative'},onclick:()=>{s.close();save({a1:a,a2:b})}},a?'':'↺'))),
   opt('🧹','رجّع الافتراضي',()=>{s.close();localStorage.removeItem(KEY(cid));route()})])};
 /* ---- info screen additions ---- */
 const _vi=window.viewInfo;
 window.viewInfo=function(cid){_vi(cid);if(!conv(cid))return;const sc=document.querySelector('.scroll');if(!sc)return;
  const rows=$$('.row',sc);const anchor=rows.find(r=>r.innerText.includes('كتم'));
  const look=srow('🎨','شكل الشات','خلفية ولون الرسايل',h('span'),()=>chatLookSheet(cid));
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(look,anchor.nextSibling);else sc.append(look);
  /* links gallery */
  const urls=[];(S.msgs[cid]||[]).forEach(m=>{if(m.kind==='text'&&!m.deleted_for_all){(m.body.match(/https?:\/\/[^\s]+/g)||[]).forEach(u=>urls.push({u,t:m.created_at}))}});
  const card=h('div',{class:'card glass'},h('b',null,'الروابط ('+urls.length+')'),urls.length?urls.slice(-30).reverse().map(x=>h('div',{class:'row',style:{padding:'8px 0'},onclick:()=>window.open(x.u,'_blank')},h('div',{style:{fontSize:'22px'}},'🔗'),h('div',{class:'grow',style:{direction:'ltr',textAlign:'left',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},x.u))):h('div',{class:'note'},'مفيش روابط لسه'));
  const media=$$('.card',sc).find(c=>c.innerText.includes('الوسائط'));
  if(media&&media.nextSibling)sc.insertBefore(card,media.nextSibling.nextSibling||null);else sc.append(card)};
 /* ---- Mo AI bot ---- */
 (function(){
  const BOTTITLE='__ai__';
  window.aiOpen=async function(){
   try{const{data,error}=await sb.rpc('ai_chat');if(error)throw new Error(error.message);
    if(!S.convs[data])await loadAll();go('/c/'+data)}catch(e){toast('Mo AI مافتحش: '+e.message)}
  };
  const _nc2=window.newChatSheet;
  window.newChatSheet=function(){_nc2();if(!(S.settings&&S.settings.aiBot))return;const sh=[...document.querySelectorAll('.sheet')].pop();const box=sh&&sh.firstChild;if(!box||!box.append)return;
   if(window.MC_SHOW_AI)box.append(opt('🤖','Mo AI — مساعد ذكي',()=>{sh.remove?sh.remove():0;aiOpen()}))};
  window.aiThink=function(cid,on){
   let el=document.getElementById('aithink');
   if(on){if(!el){el=document.createElement('div');el.id='aithink';el.className='msg ot aith';
     el.innerHTML='<span class="dots"><i></i><i></i><i></i></span><span class="aithlbl">Mo AI بيفكر...</span>';
     const box=document.getElementById('msgs');if(box){box.append(el);box.scrollTop=box.scrollHeight}}}
   else if(el)el.remove();
  };
  window.aiAsk=async function(cid){
   S.aiBusy=S.aiBusy||{};if(S.aiBusy[cid])return;S.aiBusy[cid]=true;
   aiThink(cid,true);
   try{
    const{data,error}=await sb.functions.invoke('ai',{body:{conversation_id:cid}});
    if(error)throw new Error(error.message||'خطأ في الاتصال');
    if(data&&data.error)throw new Error(data.message||data.error);
   }catch(e){toast('Mo AI: '+e.message)}
   aiThink(cid,false);S.aiBusy[cid]=false;
  };
  const _rm=window.renderMsgs;
  window.renderMsgs=function(first){_rm(first);try{const cid=S.cur&&S.cur.cid;if(cid&&S.aiBusy&&S.aiBusy[cid]&&!document.getElementById('aithink'))aiThink(cid,true)}catch(e){}};
  const _sm=window.sendMsg;
  window.sendMsg=async function(cid,o,fid){
   const r=await _sm(cid,o,fid);
   try{const c=conv(cid);if(c&&c.title===BOTTITLE&&(!o||!o.kind||o.kind==='text'))aiAsk(cid)}catch(e){}
   return r;
  };
 })();
/* ---- APK download ---- */
 (function(){
  const APK='mochat.apk';
  window.apkBtn=function(){return h('a',{class:'btn',href:APK,download:'MoChat.apk',style:{display:'block',textAlign:'center',textDecoration:'none',margin:'10px 0'}},'⬇️ نزّل تطبيق أندرويد (APK)')};
  const _va5=window.viewAuth;
  window.viewAuth=function(m){_va5(m);const a=document.querySelector('.auth');if(!a||a.querySelector('.apkdl'))return;
   const w=h('div',{class:'apkdl'},apkBtn(),h('div',{class:'note',style:{textAlign:'center'}},'بعد التحميل افتح الملف وفعّل "التثبيت من مصدر غير معروف" لو طلب منك.'));a.append(w)};
  const _sh=window.showInstall;window.showInstall=function(){};
 })();
/* ---- voice transcript (Groq) ---- */
 (function(){
  const _ve=window.voiceEl;
  window.voiceEl=function(m){
   const v=_ve(m);
   const out=h('div',{class:'trtext'});
   const cached=localStorage.getItem('mc_tr_'+m.id);
   if(cached){out.textContent=cached;out.style.display='block'}
   const btn=h('button',{class:'trbtn'},'نص');
   btn.onclick=async ev=>{ev.stopPropagation();if(btn.disabled)return;
    btn.disabled=true;btn.textContent='...';
    try{
     const{data,error}=await sb.functions.invoke('transcribe',{body:{message_id:m.id}});
     if(error)throw new Error(error.message||'خطأ في الاتصال');
     if(!data||data.error)throw new Error((data&&data.error)||'التحويل ماحصلش');
     const t=(data.text||'').trim();
     out.textContent=t||'(مفيش كلام مفهوم)';out.style.display='block';
     if(t)localStorage.setItem('mc_tr_'+m.id,t);
     btn.textContent='✓';btn.classList.add('done');
    }catch(e){btn.disabled=false;btn.textContent='نص';toast('تحويل الصوت ماشتغلش: '+e.message)}
   };
   const row=h('div',{class:'trrow'},btn,out);
   return h('div',{class:'vwrap'},v,row);
  };
 })();
/* ---- Mo sticker pack (original art) ---- */
 const COL={blue:['#6c5ce7','#a29bfe'],cyan:['#00b8d9','#74e3f5'],pink:['#ff5fa2','#ffb3d1'],yellow:['#ffb300','#ffe082'],green:['#12b886','#8ce99a'],red:['#fa5252','#ffa8a8'],orange:['#ff922b','#ffd8a8'],gray:['#868e96','#ced4da']};
 const BLOB='M80 14c35 0 65 20 70 51 4 24-7 37-2 55 4 15-9 34-35 38-15 2-24-4-35-4-13 0-22 9-40 4-29-8-38-43-28-73 7-21-4-32 6-52 10-20 35-19 64-19z';
 const E={
  happy:['<circle cx="58" cy="76" r="9" fill="#2d2250"/><circle cx="102" cy="76" r="9" fill="#2d2250"/><path d="M56 102q24 26 48 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/>','blue'],
  laugh:['<path d="M46 76q12-14 24 0M90 76q12-14 24 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M52 98h56q-4 30-28 30t-28-30z" fill="#2d2250"/><path d="M62 118q18 10 36 0" fill="#ff7b9c"/><path d="M28 92q-6 12 0 22M132 92q6 12 0 22" stroke="#4cc9f0" stroke-width="6" fill="none" stroke-linecap="round"/>','yellow'],
  love:['<path d="M58 88c-14-12-18-22-10-30 6-6 12-2 10 4 2-6 10-10 16-4 8 8 2 18-16 30z" fill="#e5484d" transform="translate(-6 -2)"/><path d="M102 88c-14-12-18-22-10-30 6-6 12-2 10 4 2-6 10-10 16-4 8 8 2 18-16 30z" fill="#e5484d" transform="translate(6 -2)"/><path d="M60 104q20 20 40 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/>','pink'],
  cool:['<rect x="36" y="64" width="88" height="26" rx="13" fill="#1d1b3a"/><rect x="40" y="68" width="34" height="8" rx="4" fill="#fff" opacity=".35"/><path d="M62 108q18 14 38 -4" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/>','cyan'],
  cry:['<circle cx="58" cy="76" r="9" fill="#2d2250"/><circle cx="102" cy="76" r="9" fill="#2d2250"/><path d="M52 110q28-24 56 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M54 90q-8 20 0 26q8-6 0-26zM106 90q-8 20 0 26q8-6 0-26z" fill="#4cc9f0"/>','blue'],
  angry:['<path d="M42 62l30 12M118 62l-30 12" stroke="#2d2250" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="84" r="8" fill="#2d2250"/><circle cx="100" cy="84" r="8" fill="#2d2250"/><path d="M58 114q22-16 44 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/>','red'],
  sleepy:['<path d="M46 80q12 10 24 0M90 80q12 10 24 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="80" cy="106" rx="10" ry="8" fill="#2d2250"/><text x="118" y="46" font-size="26" font-weight="800" fill="#6c5ce7" font-family="sans-serif">z</text><text x="132" y="30" font-size="20" font-weight="800" fill="#6c5ce7" font-family="sans-serif">z</text>','gray'],
  wink:['<circle cx="58" cy="76" r="9" fill="#2d2250"/><path d="M90 78q12-12 24 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56 102q24 26 48 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M120 60l6-10 6 10-6 10z" fill="#fff" opacity=".9"/>','green'],
  wow:['<circle cx="58" cy="72" r="12" fill="#fff"/><circle cx="102" cy="72" r="12" fill="#fff"/><circle cx="58" cy="74" r="6" fill="#2d2250"/><circle cx="102" cy="74" r="6" fill="#2d2250"/><ellipse cx="80" cy="110" rx="11" ry="15" fill="#2d2250"/>','orange'],
  think:['<circle cx="58" cy="78" r="9" fill="#2d2250"/><circle cx="102" cy="78" r="9" fill="#2d2250"/><path d="M60 110h36" stroke="#2d2250" stroke-width="7" stroke-linecap="round"/><path d="M40 56l32 -8" stroke="#2d2250" stroke-width="6" stroke-linecap="round"/><circle cx="132" cy="38" r="6" fill="#fff"/><circle cx="142" cy="22" r="9" fill="#fff"/>','cyan'],
  party:['<path d="M52 20l28-14 28 14z" fill="#ff5fa2"/><circle cx="80" cy="8" r="6" fill="#ffd43b"/><circle cx="58" cy="78" r="9" fill="#2d2250"/><circle cx="102" cy="78" r="9" fill="#2d2250"/><path d="M52 100q28 30 56 0z" fill="#2d2250"/><circle cx="30" cy="40" r="4" fill="#ff5fa2"/><circle cx="132" cy="50" r="4" fill="#12b886"/><circle cx="24" cy="86" r="4" fill="#ffd43b"/>','pink'],
  kiss:['<circle cx="58" cy="76" r="9" fill="#2d2250"/><path d="M90 78q12-12 24 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M72 104c-6-6-4-12 3-12 3 0 5 2 5 4 0-2 2-4 5-4 7 0 9 6 3 12l-8 6z" fill="#e5484d"/>','pink'],
  sick:['<path d="M44 74l22 6M116 74l-22 6" stroke="#2d2250" stroke-width="7" stroke-linecap="round"/><path d="M58 108q10-8 20 0t20 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="84" y="50" width="30" height="12" rx="6" fill="#fff" transform="rotate(-20 99 56)"/>','green'],
  shy:['<path d="M46 76q12-12 24 0M90 76q12-12 24 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="98" rx="12" ry="8" fill="#ff5fa2" opacity=".6"/><ellipse cx="118" cy="98" rx="12" ry="8" fill="#ff5fa2" opacity=".6"/><path d="M68 108q12 10 24 0" stroke="#2d2250" stroke-width="6" fill="none" stroke-linecap="round"/>','pink'],
  ok:['<circle cx="58" cy="72" r="9" fill="#2d2250"/><circle cx="102" cy="72" r="9" fill="#2d2250"/><path d="M58 98q22 20 44 0" stroke="#2d2250" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M118 118l10 12 20-26" stroke="#12b886" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>','blue'],
  fire:['<path d="M80 18c10 22 34 34 34 70 0 24-16 40-34 40S46 112 46 90c0-16 8-24 14-34 2 12 8 16 12 16-2-20 2-38 8-54z" fill="url(#g1)"/><path d="M80 70c6 12 18 18 18 34 0 12-8 20-18 20s-18-8-18-20c0-10 6-14 10-22 2 6 4 8 8 8z" fill="#ffe066"/>','__fire'],
  star:['<path d="M80 14l20 42 46 6-34 32 9 46-41-23-41 23 9-46-34-32 46-6z" fill="url(#g1)"/><circle cx="68" cy="74" r="5" fill="#2d2250"/><circle cx="92" cy="74" r="5" fill="#2d2250"/><path d="M68 90q12 10 24 0" stroke="#2d2250" stroke-width="5" fill="none" stroke-linecap="round"/>','__star'],
  heart:['<path d="M80 140C20 100 14 56 40 40c18-10 34 0 40 14 6-14 22-24 40-14 26 16 20 60-40 100z" fill="url(#g1)"/><path d="M44 54q8-10 20-6" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>','__heart'],
  rocket:['<path d="M80 12c24 20 30 56 22 84H58c-8-28-2-64 22-84z" fill="#fff"/><circle cx="80" cy="58" r="12" fill="#00b8d9"/><path d="M58 84L38 108l24-4zM102 84l20 24-24-4z" fill="#6c5ce7"/><path d="M68 98h24l-12 36z" fill="#ffb300"/>','__rocket'],
  thumb:['<path d="M44 68h24l14-44c12 0 18 10 14 22l-4 22h30c10 0 16 8 12 18l-10 40c-3 10-10 14-18 14H44z" fill="url(#g1)"/><rect x="26" y="68" width="22" height="88" rx="8" fill="#6c5ce7"/>','__thumb'],
  clap:['<path d="M34 100l30-50c6-8 16-2 12 8l-8 22 34-36c8-8 18 2 10 10L84 94l22-14c8-6 16 4 8 10L96 108l14-6c8-4 14 6 6 12l-30 22c-20 14-44 8-56-14z" fill="url(#g1)"/><path d="M118 28l4 10M132 40l-8 6M140 58l-10 2" stroke="#ffb300" stroke-width="5" stroke-linecap="round"/>','__thumb'],
  moon:['<path d="M104 18a62 62 0 1 0 38 100A54 54 0 0 1 104 18z" fill="url(#g1)"/><circle cx="130" cy="30" r="4" fill="#ffe066"/><circle cx="146" cy="56" r="3" fill="#ffe066"/><circle cx="120" cy="12" r="3" fill="#fff"/>','__moon'],
  coffee:['<path d="M32 60h84v44c0 22-18 38-42 38s-42-16-42-38z" fill="#fff"/><path d="M116 72h12c14 0 14 28 0 28h-12" stroke="#fff" stroke-width="9" fill="none"/><path d="M52 74h44v8H52z" fill="#8d5524" opacity=".8"/><path d="M62 40q-8-12 0-22M82 40q-8-12 0-22M102 40q-8-12 0-22" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>','__coffee'],
 };
 const GR={__fire:['#ff922b','#fa5252'],__star:['#ffe066','#ffb300'],__heart:['#ff5fa2','#e5484d'],__rocket:['#6c5ce7','#00b8d9'],__thumb:['#ffd8a8','#ffa94d'],__moon:['#ffe066','#ffa94d'],__coffee:['#a9703c','#6f4518']};
 const cache={};
 window.MC_STICKERS=Object.keys(E);
 window.mcSticker=function(id){if(cache[id])return cache[id];const d=E[id];if(!d)return '';let c=d[1],g1,g2;
  if(c.startsWith('__')){[g1,g2]=GR[c]}else{[g1,g2]=COL[c]}
  const body=c.startsWith('__')?'':`<g filter="url(#sh)"><path d="${BLOB}" fill="url(#g1)"/></g><ellipse cx="52" cy="40" rx="28" ry="12" fill="#fff" opacity=".35" transform="rotate(-24 52 40)"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g2}"/><stop offset="1" stop-color="${g1}"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1d0f6e" flood-opacity=".28"/></filter></defs>${body}${d[0]}</svg>`;
  return cache[id]='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)))};
 /* per-emotion reactions: body class + overlay effects */
 const EMO={happy:'e-happy',laugh:'e-laugh',love:'e-love',heart:'e-love',kiss:'e-love',cry:'e-cry',angry:'e-angry',wow:'e-wow',thumb:'e-thumb',ok:'e-thumb',sleepy:'e-sleep',moon:'e-sleep',party:'e-party',fire:'e-fire',shy:'e-shy',clap:'e-clap',star:'e-star',rocket:'e-rocket',think:'e-think'};
 const FX={
  laugh:'<circle class="d1" cx="34" cy="88" r="5" fill="#4cc9f0"/><circle class="d2" cx="126" cy="88" r="5" fill="#4cc9f0"/><circle class="d3" cx="26" cy="72" r="4" fill="#4cc9f0"/>',
  cry:'<path class="d1" d="M58 88c-5 8-8 12 0 17 8-5 5-9 0-17z" fill="#4cc9f0"/><path class="d2" d="M102 88c-5 8-8 12 0 17 8-5 5-9 0-17z" fill="#4cc9f0"/><path class="d3" d="M80 92c-4 6-6 10 0 14 6-4 4-8 0-14z" fill="#74d3f7"/>',
  love:'<g transform="translate(112,44)"><path class="d1" d="M0 0c-6-5-8-9-4-12 2-2 5-1 4 2 0-3 2-4 4-2 4 3 2 7-4 12z" fill="#ff5fa2"/></g><g transform="translate(30,58)"><path class="d2" d="M0 0c-5-4-6-7-3-9 2-2 4-1 3 1 0-2 1-3 3-1 3 2 1 5-3 9z" fill="#ff8fb8"/></g><g transform="translate(126,76)"><path class="d3" d="M0 0c-4-3-5-6-2-8 1-1 3-1 2 1 0-2 1-2 2-1 2 2 1 4-2 8z" fill="#ff5fa2"/></g>',
  angry:'<g transform="translate(44,24)"><circle class="d1" r="7" fill="#9aa4c0"/></g><g transform="translate(80,14)"><circle class="d2" r="6" fill="#9aa4c0"/></g><g transform="translate(116,24)"><circle class="d3" r="7" fill="#9aa4c0"/></g>',
  wow:'<g transform="translate(128,26)"><path class="d1" d="M0 0v16" stroke="#ffb300" stroke-width="8" stroke-linecap="round"/><circle class="d2" cx="0" cy="28" r="5" fill="#ffb300"/></g><g transform="translate(30,44)"><path class="d3" d="M0 -8l2.5 5.5L8 0 2.5 2.5 0 8-2.5 2.5-8 0-2.5-5.5z" fill="#ffd43b"/></g>',
  thumb:'<g transform="translate(122,40)"><path class="d1" d="M0 -9l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#ffd43b"/></g><g transform="translate(34,52)"><path class="d2" d="M0 -6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#ffd43b"/></g>',
  party:'<circle class="d1" cx="30" cy="30" r="4" fill="#ff5fa2"/><circle class="d2" cx="130" cy="26" r="4" fill="#12b886"/><rect class="d3" x="126" y="58" width="7" height="7" rx="2" fill="#ffd43b"/>',
  fire:'<circle class="d1" cx="52" cy="46" r="3" fill="#ffe066"/><circle class="d2" cx="110" cy="36" r="2.5" fill="#ff922b"/><circle class="d3" cx="80" cy="26" r="2.5" fill="#ffe066"/>'
 };
 let un=0;
 window.mcStickerEl=function(id,cls){
  const d=E[id];if(!d)return h('div',{class:'big'},'');
  let c=d[1],g1,g2;if(c.startsWith('__')){[g1,g2]=GR[c]}else{[g1,g2]=COL[c]}
  const u='g'+(++un);
  const body=c.startsWith('__')?'':`<g filter="url(#s${u})"><path d="${BLOB}" fill="url(#${u})"/></g><ellipse cx="52" cy="40" rx="28" ry="12" fill="#fff" opacity=".35" transform="rotate(-24 52 40)"/>`;
  const parts=(d[0]||'').replace(/url\(#g1\)/g,'url(#'+u+')').replace(/url\(#sh\)/g,'url(#s'+u+')').replace(/<circle ([^>]*?)fill="#2d2250"([^>]*?)\/>/g,'<g class="eyes"><circle $1fill="#2d2250"$2/></g>');
  const idx=MC_STICKERS.indexOf(id),v=EMO[id]||('b'+(idx%3+1));
  const fx=FX[id]?'<g class="fx">'+FX[id]+'</g>':'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="mcs"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g2}"/><stop offset="1" stop-color="${g1}"/></linearGradient><filter id="s${u}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1d0f6e" flood-opacity=".28"/></filter></defs><g class="mcb">${body}${parts}</g>${fx}</svg>`;
  const w=document.createElement('div');w.className='mcst '+v+(cls?' '+cls:'');w.style.setProperty('--d',(-(idx%7)*0.37).toFixed(2)+'s');w.innerHTML=svg;return w};
 const _ss=window.stickerSheet;
 window.stickerSheet=function(cid,stkI){
  const s=sheet([h('h3',null,'ستيكرات Mo'),h('div',{class:'grid mcgrid'},MC_STICKERS.map(id=>h('button',{onclick:()=>{s.close();sendMsg(cid,{kind:'sticker',body:'mc:'+id})}},mcStickerEl(id,'sm')))),
   opt('😀','ستيكر إيموجي / صورتك / GIF',()=>{s.close();_ss(cid,stkI)})])};
})();
