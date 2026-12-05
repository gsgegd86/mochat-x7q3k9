/* Mo Chat v28 — the admin area is invisible and unreachable for anyone who is not an admin.
   Three layers: no entry point anywhere in the UI, a route guard that bounces the hash before
   anything renders, and a direct-call guard on viewAdmin itself. */
(function(){
 const isAdmin=()=>{try{return !!(typeof S!=='undefined'&&S&&S.me&&S.me.is_admin)}catch(e){return false}};
 const isAdminHash=h=>/^#\/admin(\/|$)/.test(String(h||''));
 const clean=()=>{try{[...document.querySelectorAll('#adm,.mc-adminbar')].forEach(n=>n.remove())}catch(e){}};

 function guard(){
  try{
   if(!isAdminHash(location.hash))return;
   if(isAdmin())return;
   clean();
   if(location.hash!=='#/'){location.replace('#/')}else{try{route()}catch(e){}}
  }catch(e){}
 }

 /* a direct call to viewAdmin from anywhere still bounces for a non-admin */
 try{
  const va=window.viewAdmin;
  if(typeof va==='function'){
   window.viewAdmin=function(){
    if(!isAdmin()){clean();try{go('/')}catch(e){}return}
    return va.apply(this,arguments);
   };
  }
 }catch(e){}

 window.addEventListener('hashchange',guard);
 window.addEventListener('popstate',guard);
 try{setInterval(guard,700)}catch(e){}
 guard();
 window.MC_ADMINGUARD={active:()=>isAdminHash(location.hash)&&!isAdmin(),isAdmin};
})();
