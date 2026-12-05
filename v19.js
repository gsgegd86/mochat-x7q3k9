/* Mo Chat v19 — رسائل مؤقتة في قائمة + مع مدة مخصصة (س:د) */
(function(){
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const AR='٠١٢٣٤٥٦٧٨٩';
function lbl(sec){
 if(!sec)return 'إيقاف';
 if(sec<60)return sec+' ثانية';
 if(sec<3600){const m=Math.round(sec/60);return m+' دقيقة'}
 if(sec%86400===0)return (sec/86400)+' يوم';
 const h=Math.floor(sec/3600),m=Math.round((sec%3600)/60);
 return m?h+':'+String(m).padStart(2,'0')+' ساعة':h+' ساعة';
}
function parse(t){
 t=String(t||'').trim().replace(/[٠-٩]/g,d=>String(AR.indexOf(d))).replace(/[٫،]/g,'.');
 if(!t)return null;
 if(/[:.]/.test(t)){
  const p=t.split(/[:.]/),h=parseInt(p[0]||'0',10),m=parseInt(p[1]||'0',10);
  if(isNaN(h)||isNaN(m)||m>59)return null;
  const s=h*3600+m*60;return s>0?s:null;
 }
 const n=parseInt(t,10);
 if(isNaN(n)||n<=0)return null;
 return n*60;
}
async function setDis(cid,sec){
 const c=conv(cid);
 const{error}=await sb.from('conversations').update({disappearing_secs:sec||null}).eq('id',cid);
 if(error){toast('مش قادر أحفظ: '+error.message);return false}
 c.disappearing_secs=sec||null;return true;
}
function disSheet(cid){
 const c=conv(cid),cur=c.disappearing_secs||0;
 const chips=[[10,'١٠ ثواني'],[300,'٥ دقايق'],[3600,'ساعة'],[86400,'يوم']];
 const box=h('div',null,
  h('h3',null,'⏳ رسائل مؤقتة'),
  h('div',{class:'note'},'الحالي: '+lbl(cur)+' · بتسري على الرسائل الجديدة بس'),
  h('div',{class:'tabs'},chips.map(([v,t])=>h('button',{class:'chip'+(cur===v?' on':''),onclick:async()=>{
    if(await setDis(cid,v)){s.close();toast('الرسائل هتختفي بعد '+lbl(v));route()}}},t))),
  h('div',{class:'card'},h('b',null,'مدة مخصصة'),
   h('div',{class:'note',style:{margin:'6px 0'}},'اكتب 12:30 يعني ١٢ ساعة و٣٠ دقيقة، أو رقم لوحده يعني دقايق (45 = ٤٥ دقيقة)'),
   h('input',{id:'disinp',class:'ta',inputmode:'text',placeholder:'12:30',style:{width:'100%',padding:'10px',borderRadius:'12px',border:'1px solid rgba(120,110,190,.35)',background:'transparent',color:'inherit',fontSize:'17px'}}),
   h('div',{style:{height:'8px'}}),
   h('button',{class:'btn',onclick:async()=>{
     const v=parse(document.getElementById('disinp').value);
     if(!v)return toast('اكتب مدة صح، مثال 12:30 أو 45');
     if(v<60)return toast('أقل مدة دقيقة — للثواني اختار ١٠ ثواني من اللي فوق');
     if(v>2592000)return toast('أقصى مدة ٣٠ يوم');
     if(await setDis(cid,v)){s.close();toast('الرسائل هتختفي بعد '+lbl(v));route()}
   }},'تطبيق المدة')),
  opt('🚫','إيقاف الرسائل المؤقتة',async()=>{if(await setDis(cid,null)){s.close();toast('اتوقفت');route()}})
 );
 const s=sheet([box]);
}
window.MC_DIS={lbl,parse,disSheet,setDis};
const orig=window.attachSheet;
window.attachSheet=function(cid,fileI){
 if(orig)orig(cid,fileI);
 const s=[...document.querySelectorAll('.sheet')].pop();
 if(!s||!conv(cid))return;
 const row=opt('⏳','رسائل مؤقتة: '+lbl(conv(cid).disappearing_secs||0),()=>{s.close();disSheet(cid)});
 row.id='disrow';
 (s.querySelector('.glass')||s).prepend(row);
};
window.MC_APP_VER='32';
})();
