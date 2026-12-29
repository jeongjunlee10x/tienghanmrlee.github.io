// Firebase public-key verification for the same project used by the learner login.
// No service key, no personal claims in model prompts, and no anonymous AI.
const project='tieng-han-mr-lee';
const url='https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const algorithm={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'};
let keys=new Map(),expires=0,refreshAfter=0,loading;
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(decode(s)));
const now=()=>Math.floor(Date.now()/1000);
async function refresh(){
 if(loading)return loading;
 loading=(async()=>{
  const r=await fetch(url,{redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error('firebase-key-service');
  const j=await r.json();
  if(!Array.isArray(j.keys)||!j.keys.length||j.keys.length>20)throw Error('firebase-key-format');
  const next=new Map();
  for(const k of j.keys){
   if(k.kty!=='RSA'||typeof k.kid!=='string'||!k.n||!k.e||k.alg&&k.alg!=='RS256'||k.use&&k.use!=='sig')continue;
   next.set(k.kid,await crypto.subtle.importKey('jwk',k,algorithm,false,['verify']));
  }
  if(!next.size)throw Error('firebase-key-format');
  const ttl=Number(r.headers.get('Cache-Control')?.match(/max-age=(\d+)/i)?.[1]||0);
  keys=next;expires=Date.now()+Math.min(ttl,3600)*1000;refreshAfter=Date.now()+10000;
 })();
 try{await loading}finally{loading=null}
}
export async function authenticate(header){
 const m=/^Bearer ([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(header||'');
 if(!m||header.length>6500)return {ok:false,status:401};
 let h,p;try{h=json(m[1]);p=json(m[2]);}catch{return {ok:false,status:401}}
 const t=now();
 if(h?.alg!=='RS256'||typeof h.kid!=='string'||h.kid.length>128||
 p?.iss!=='https://securetoken.google.com/'+project||p?.aud!==project||
 typeof p.sub!=='string'||p.sub.length<1||p.sub.length>128||
 !Number.isInteger(p.exp)||p.exp<=t||!Number.isInteger(p.iat)||p.iat>t+30||
 !Number.isInteger(p.auth_time)||p.auth_time>t+30||
 p.email_verified!==true||p.firebase?.sign_in_provider==='anonymous')return {ok:false,status:401};
 try{if(Date.now()>=expires||!keys.has(h.kid)&&Date.now()>=refreshAfter)await refresh()}
 catch{return {ok:false,status:503}}
 const key=keys.get(h.kid);if(!key)return {ok:false,status:401};
 try{
  const ok=await crypto.subtle.verify(algorithm,key,decode(m[3]),new TextEncoder().encode(m[1]+'.'+m[2]));
  return ok?{ok:true,uid:p.sub}:{ok:false,status:401};
 }catch{return {ok:false,status:401}}
}
