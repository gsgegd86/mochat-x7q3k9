/* Mo Chat v24 — PIN lock: 4-6 digits, hashed locally, works on any device with no biometrics.
   Storage: localStorage key "mc_pin" = {v,salt,it,hash,len}. Only a PBKDF2-SHA256 hash + random
   salt is stored; the PIN itself is never kept, never sent to the server, never logged. */
(function(){
const KEY='mc_pin';
const IT=150000;
const enc=new TextEncoder();
const b64=b=>{let s='';const a=new Uint8Array(b);for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

async function derive(pin,salt,it){
 const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},k,256);
 return new Uint8Array(bits);
}
async function setPin(pin){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const h=await derive(pin,salt,IT);
 localStorage.setItem(KEY,JSON.stringify({v:1,salt:b64(salt),it:IT,hash:b64(h),len:String(pin).length}));
}
function hasPin(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return !!(o&&o.hash)}catch(e){return false}}
function pinLen(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o?(parseInt(o.len,10)||4):4}catch(e){return 4}}
async function checkPin(pin){
 try{
  const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(!o||!o.hash)return false;
  const h=b64(await derive(String(pin),ub64(o.salt),o.it||IT));
  if(h.length!==o.hash.length)return false;
  let d=0; for(let i=0;i<h.length;i++)d|=h.charCodeAt(i)^o.hash.charCodeAt(i);
  return d===0;
 }catch(e){return false}
}
function clearPin(){try{localStorage.removeItem(KEY)}catch(e){}}

window.MCPIN={set:setPin,has:hasPin,check:checkPin,clear:clearPin,len:pinLen};
})();
