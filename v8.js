/* Mo Chat v8 — real APK link in the share sheet + verified badge (admin only) */
(function(){
const Q=(s,r=document)=>r.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
const APK='https://gsgegd86.github.io/mochat-x7q3k9/mochat.apk';
const SITE='https://gsgegd86.github.io/mochat-x7q3k9/';

/* ---------- share / install sheet (real APK link) ---------- */
window.shareSheet=function(){
 const s=sheet([
  h('h3',null,'شارك Mo Chat'),
  h('div',{class:'note',dir:'ltr',style:{wordBreak:'break-all'}},SITE),
  opt('🔗','نسخ رابط الموقع',()=>{try{navigator.clipboard.writeText(SITE)}catch(e){}toast('تم النسخ')}),
  navigator.share&&opt('📤','مشاركة',()=>navigator.share({title:'Mo Chat',text:'جرب Mo Chat',url:SITE}).catch(()=>{})),
  h('div',{class:'v8sep'},'تطبيق أندرويد'),
  h('a',{class:'v8apk',href:APK,download:'MoChat.apk',rel:'noopener'},'⬇️ نزّل تطبيق Mo Chat (APK)'),
  h('div',{class:'note',dir:'ltr',style:{wordBreak:'break-all',fontSize:'12px'}},APK),
  opt('🔗','نسخ رابط التطبيق',()=>{try{navigator.clipboard.writeText(APK)}catch(e){}toast('تم نسخ رابط التطبيق')}),
  h('div',{class:'note'},'بعد التحميل افتح الملف، ولو الجهاز طلب تفعيل "التثبيت من مصدر غير معروف" اعمله وكمّل التثبيت.')
 ]);
 return s;
};

/* ---------- verified badge ---------- */
function badge(big){return h('span',{class:'vbadge'+(big?' lg':''),title:'حساب موثّق','aria-label':'حساب موثّق'},'✓')}
const isV=p=>!!(p&&p.verified);
function nameOf(cid){try{return (title(cid)||'').replace(/^📌\s*/,'').trim()}catch(e){return ''}}
function profileForRow(row){
 const t=row.querySelector('.t');if(!t)return null;
 const txt=(t.innerText||'').split('\n')[0].replace(/^📌\s*/,'').trim();
 const cid=row.getAttribute('data-cid');
 if(cid){const c=conv(cid);if(c&&!c.is_group)return other(cid)}
 const id=Object.keys(S.convs||{}).find(c=>nameOf(c)===txt);
 if(id){const c=conv(id);if(c&&!c.is_group)return other(id)}
 for(const k in (S.profiles||{})){const p=S.profiles[k];if(!p)continue;if(p.name===txt||('@'+p.username)===txt||p.username===txt)return p}
 return null;
}
function decorate(){
 try{
  QA('#app .row').forEach(r=>{
   if(r.dataset.vb)return;r.dataset.vb='1';
   const p=profileForRow(r);if(!isV(p))return;
   const t=r.querySelector('.t');if(t)t.append(badge());
  });
  QA('#app .msg .who').forEach(w=>{
   if(w.dataset.vb)return;w.dataset.vb='1';
   const el=w.closest('.msg'),id=el&&el.getAttribute('data-mid');if(!id)return;
   const m=(S.msgs[S.cur&&S.cur.cid]||[]).find(x=>x.id===id);if(!m)return;
   const p=S.profiles[m.sender_id];if(isV(p))w.append(badge());
  });
  const hd=Q('#app .top h1');
  if(hd&&!hd.dataset.vb){
   hd.dataset.vb='1';
   const mm=(location.hash||'').match(/^#\/(c|info)\/([^/?]+)/);
   if(mm){const c=conv(mm[2]);if(c&&!c.is_group){const o=other(mm[2]);if(isV(o))hd.insertBefore(badge(),hd.querySelector('.sub')||null)}}
  }
  if((location.hash||'')==='#/me'&&isV(S.me)){
   const card=Q('#app .card');if(card&&!Q('.vchip',card)){
    const box=card.querySelector('div[style*="justify-content:center"]')||card;
    box.append(h('div',{class:'vchip'},badge(true),'حساب موثّق'));
   }
  }
 }catch(e){}
}
let raf=0;
const kick=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;decorate()})};
new MutationObserver(kick).observe(document.documentElement,{childList:true,subtree:true});
const _rl=window.renderList;if(_rl)window.renderList=function(){const r=_rl.apply(this,arguments);kick();return r};
const _rm=window.renderMsgs;if(_rm)window.renderMsgs=function(){const r=_rm.apply(this,arguments);kick();return r};
const _mount=window.mount;if(_mount)window.mount=function(){const r=_mount.apply(this,arguments);kick();return r};
setTimeout(kick,1200);

/* ---------- admin: verify / unverify ---------- */
const _us=window.userSheet;
if(_us)window.userSheet=function(u){
 _us(u);
 try{
  const sh=[...document.querySelectorAll('.sheet')].pop();
  if(!sh||!sh.firstChild)return;
  const box=sh.firstChild;
  const btn=opt(u.verified?'🚫':'✅',u.verified?'إلغاء التوثيق':'توثيق الحساب (علامة زرقاء)',async()=>{
   sh.remove();
   const{error}=await sb.rpc('admin_set_verified',{uid:u.id,val:!u.verified});
   if(error)return toast(/not_admin/.test(error.message)?'مش من صلاحياتك':error.message);
   toast(u.verified?'اتلغى التوثيق':'تم توثيق الحساب ✓');
   try{await loadProfiles([u.id],true)}catch(e){}
   viewAdmin();
  });
  box.insertBefore(btn,box.children[1]||null);
 }catch(e){}
};
})();
