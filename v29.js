/* Mo Chat v29 — "تواصل مع الدعم": ready answers first, then one button that opens the support chat.
   Route: #/settings/support (reached from the Settings row). */
(function(){
 const motionOn=()=>{
  try{if(document.documentElement.classList.contains('no-motion'))return false}catch(e){}
  try{if(window.MCMOTION&&typeof MCMOTION.on==='function'&&!MCMOTION.on())return false}catch(e){}
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return false}catch(e){}
  return true;
 };

 const FAQ=[
  ['إزاي أعمل حساب؟','من شاشة الدخول دوس "حساب جديد"، واملا الاسم واسم المستخدم (حروف إنجليزي وأرقام) والإيميل والرقم وكلمة سر 8 حروف على الأقل. كل جهاز عليه حساب واحد.'],
  ['إيميل التأكيد مجاش، أعمل إيه؟','بص في مجلد السبام (الرسائل غير المرغوب فيها). ولو لسه مش لاقيه جرّب تسجل دخول بنفس البيانات — لو الحساب اتفعّل هتدخل عادي. ولو مش نافع، كلّم الدعم من الزرار اللي تحت.'],
  ['الرسائل مش بتوصل أو بتتأخر','اتأكد إن النت شغال. لو النت قطع، الرسايل بتتحفظ على جهازك وبتتبعت لوحدها أول ما يرجع. واسحب لتحت في قايمة المحادثات عشان تحدّث.'],
  ['إزاي أشغّل الإشعارات؟','من الإعدادات > الإشعارات، ودوس "تفعيل الإشعارات". المتصفح هيسألك تسمح، اختار "سماح". في تطبيق أندرويد نفس الحكاية من جوه التطبيق.'],
  ['إزاي أنزّل تطبيق أندرويد؟','من الإعدادات > "نزّل تطبيق Mo Chat"، أو من صفحة التحميل. التطبيق بيشتغل أوفلاين، والإصدار والحجم مكتوبين تحت الزرار.'],
  ['إزاي أمسح رسالة أو أحدفها للكل؟','اضغط مطوّل على الرسالة، واختار حذف. لو "حذف للكل" متاح هتشيلها من عند الطرفين.'],
  ['الصوت مش شغال','اتأكد إن صوت الجهاز مش مكتوم، وجرّب تفتح الرسالة الصوتية تاني. أول مرة محتاج نت، وبعدها بيتشغل أوفلاين.'],
  ['إزاي أقفل التطبيق؟','الإعدادات > الأمان والخصوصية > قفل التطبيق. تقدر تخليه بصمة أو رقم سري، وبيتقفل لوحده لما تسيب التطبيق.'],
  ['إزاي أبلّغ عن رسالة أو حساب؟','اضغط مطوّل على الرسالة واختار "إبلاغ". البلاغ بيوصل للإدارة وبتراجعه.'],
  ['إزاي أخرج من الحساب؟','الإعدادات، آخر الصفحة تحت خالص، زرار "تسجيل خروج".']
 ];

 function item(q,a,i){
  const ans=h('div',{class:'s',style:{display:'none',marginTop:'8px',lineHeight:'1.7'}},a);
  const chev=h('span',{style:{fontWeight:'800',color:'var(--acc)',transition:motionOn()?'transform .18s ease':'none'}},'›');
  const row=h('div',{class:'row glass',id:'faq'+i,onclick:()=>{
   const open=ans.style.display!=='none';
   ans.style.display=open?'none':'block';
   chev.style.transform=open?'none':'rotate(90deg)';
   if(!open&&motionOn()){ans.style.opacity='0';requestAnimationFrame(()=>{ans.style.transition='opacity .16s ease';ans.style.opacity='1'})}
   try{window.mcHaptic&&mcHaptic('tap')}catch(e){}
  }},h('div',{class:'grow'},h('div',{class:'t'},q),ans),chev);
  return row;
 }

 function viewSupport(){
  const kids=[
   h('div',{class:'note',style:{margin:'2px 6px 12px'}},'اقرا السؤال اللي زي مشكلتك الأول — غالبًا الإجابة هنا. ولو لسه محتاج، تحت في زرار بيفتحلك شات مع الدعم.'),
   ...FAQ.map(([q,a],i)=>item(q,a,i)),
   h('button',{class:'btn',id:'supChat',style:{marginTop:'18px'},onclick:()=>{
    try{if(typeof supportChat==='function')return supportChat();toast('الدعم مش متاح دلوقتي')}catch(e){toast('الدعم مش متاح دلوقتي')}
   }},'كلّم الدعم في شات'),
   h('div',{class:'note',style:{textAlign:'center',margin:'12px 0 26px'}},'الرد بيجي من فريق Mo Chat الرسمي.')
  ];
  mount(topbar('تواصل مع الدعم',{back:'/settings'}),h('div',{class:'scroll',id:'sup'},kids),nav('settings'));
 }

 const _vss=window.viewSettingsSub;
 if(typeof _vss==='function'){
  window.viewSettingsSub=function(k){
   if(k==='support')return viewSupport();
   return _vss.apply(this,arguments);
  };
 }
 window.MC_SUPPORT={faq:FAQ,view:viewSupport};
})();
