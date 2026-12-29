// Only the public verification key is shipped. The private seed is encrypted
// inside the existing Supabase Vault and accessible solely to service_role.
const PUBLIC_KEY='9c51tettVmXlDe4mYaOXKwfUp2eIN3d33omQYyJ1NGM';
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const enc=new TextEncoder();
export async function hashText(s){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
}
export const tutorPayload=p=>JSON.stringify([p.mode,p.level,p.text,p.consent]);
export const gradePayload=p=>JSON.stringify({id:p.id,kind:p.kind,work:p.work,units:p.units});
let keyPromise;
const importPublic=x=>crypto.subtle.importKey('raw',decode(x),{name:'Ed25519'},false,['verify']);
export async function verifyTicket(token,scope,hash,publicKey=PUBLIC_KEY){
 if(typeof token!=='string'||token.length>1800||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))return false;
 try{
  const [claim,sig]=token.split('.'),p=JSON.parse(new TextDecoder().decode(decode(claim))),now=Math.floor(Date.now()/1000);
  if(p?.v!==1||p.aud!=='mrlee-ai'||p.scope!==scope||p.hash!==hash||
   !Number.isInteger(p.iat)||!Number.isInteger(p.exp)||p.iat>now+15||p.exp<=now||p.exp-p.iat!==90||
   !/^[0-9a-f-]{36}$/.test(p.nonce))return false;
  const key=await (publicKey===PUBLIC_KEY?(keyPromise??=importPublic(publicKey)):importPublic(publicKey));
  return await crypto.subtle.verify('Ed25519',key,decode(sig),enc.encode(claim));
 }catch{return false}
}
