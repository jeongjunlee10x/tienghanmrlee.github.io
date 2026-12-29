import {createRemoteJWKSet,jwtVerify} from "npm:jose@6.1.0";
import {createClient} from "npm:@supabase/supabase-js@2";
const FIREBASE_PROJECT="tieng-han-mr-lee";
const jwks=createRemoteJWKSet(new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
),{timeoutDuration:5000,cooldownDuration:30000,cacheMaxAge:3600000});
const allowedOrigins=new Set([
 "https://jeongjunlee10x.github.io",
 "https://mrlee-b6a.pages.dev"
]);
type Json=Record<string,unknown>;
function headers(req:Request) {
 const origin=req.headers.get("Origin")||"";
 return {
  "Access-Control-Allow-Origin":allowedOrigins.has(origin)?origin:"https://mrlee-b6a.pages.dev",
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Access-Control-Allow-Headers":"authorization,content-type",
  "Access-Control-Max-Age":"600",
  "Content-Type":"application/json; charset=utf-8",
  "Vary":"Origin",
  "Cache-Control":"no-store"
 };
}
function response(req:Request,status:number,obj:unknown) {
 return new Response(JSON.stringify(obj),{status,headers:headers(req)});
}
function httpError(message:string,status:number){return Object.assign(new Error(message),{status});}
function db(){
 const url=Deno.env.get("SUPABASE_URL")||"";
 const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key)
   throw httpError("Hệ thống điểm chưa được cấu hình.",503);
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
// The private seed remains inside encrypted Vault. Only the existing server
// service role can read it. Cloudflare receives the public key, never a secret.
const utf8=new TextEncoder();
const b64url=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
let signerPromise:Promise<{key:CryptoKey,x:string}>|undefined;
async function signer(){
 if(!signerPromise)signerPromise=(async()=>{
  const {data,error}=await db().rpc('mrlee_ai_ticket_seed');
  if(error||typeof data!=='string'||!/^[0-9a-f]{64}$/.test(data))throw httpError('AI signing unavailable',503);
  const bytes=(s:string)=>Uint8Array.from(s.match(/../g)!.map(x=>parseInt(x,16)));
  const key=await crypto.subtle.importKey('pkcs8',bytes('302e020100300506032b657004220420'+data),{name:'Ed25519'},true,['sign']);
  const {x}=await crypto.subtle.exportKey('jwk',key);
  if(!x||!/^[A-Za-z0-9_-]{43}$/.test(x))throw httpError('AI signing unavailable',503);
  return {key,x};
 })();
 try{return await signerPromise}catch(e){signerPromise=undefined;throw e}
}
async function digest(message:string){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(message))),x=>x.toString(16).padStart(2,'0')).join('');
}
async function signTicket(scope:'tutor'|'grade',hash:string){
 const {key}=await signer(),iat=Math.floor(Date.now()/1000);
 const claim=b64url(utf8.encode(JSON.stringify({v:1,aud:'mrlee-ai',scope,hash,iat,exp:iat+90,nonce:crypto.randomUUID()})));
 return claim+'.'+b64url(new Uint8Array(await crypto.subtle.sign('Ed25519',key,utf8.encode(claim))));
}
async function verifiedFirebaseUid(req:Request) {
 const authorization=req.headers.get("Authorization")||"";
 if(!authorization.startsWith("Bearer "))throw httpError("Vui lòng đăng nhập học viên.",401);
 const token=authorization.slice(7);
 if(token.length>6500)throw httpError("Phiên đăng nhập không hợp lệ.",401);
 try {
  const {payload}=await jwtVerify(token,jwks,{
   issuer:"https://securetoken.google.com/"+FIREBASE_PROJECT,
   audience:FIREBASE_PROJECT,algorithms:["RS256"],clockTolerance:30
  });
  const uid=payload.sub;
  const now=Math.floor(Date.now()/1000);
  if(typeof uid!=="string"||uid.length<10||uid.length>128 ||
     payload.email_verified!==true ||
     typeof payload.auth_time!=="number"||payload.auth_time>now+30||
     (payload.firebase as {sign_in_provider?:string}|undefined)?.sign_in_provider==="anonymous")
    throw new Error("Unverified Firebase account");
  return {uid,name:String(payload.name||"Học viên").trim()};
 }catch{throw httpError("Hãy đăng nhập và xác minh email Firebase.",401);}
}

const keys: Record<number,string[]> = {"102": ["21324311424141324414312322342334112314422312332144", "11441321242112123114331422343241343344324232132443"], "96": ["12231243424232443141424211231243311432433214433341", "41142411324423113142232133442433123431132312422344"], "91": ["21311223113441314112234324414432421223234414334323", "44142311423223213131341413112334224414133213422424"], "83": ["11321443313121243313344212421213424243242233143142", "12343221132214232341331413141244142442123213413324"], "64": ["21334244321231331212341123424324341124312442312411", "21441241231313342433231214344212321434132114343422"], "60": ["13443344221223142142231433113241343414121123342412", "21343432114123412333434213224213313244114244211214"], "52": ["21224412312344332443143321234431123442113213142143", "21412212131212322321443213432341344231443313414434"], "47": ["21232314141223343421234342341343213134412114142232", "34131242234112323424124341431214431432332121332441"], "41": ["21223214133213341341424412313224343421241222433114", "12212211334431344111431234323124312233423234344114"], "37": ["14422121334341233224312121241343141312414314223432", "11312411323224341324123243432413414214243131323244"], "36": ["12131344121313242322431424242431134421134231234314", "24212412313414311221242433421143432424333114332413"], "35": ["24124324131344331121224342241342124424213313311243", "34111213412314423324121331434412442244233122323214"]};

const uuid=(v:unknown)=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
const jpeg=(v:unknown)=>typeof v==='string'&&v.length<1250000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(v);
const wav=(s:string)=>{
 try{if(s.length>2590000||s.length<16000||!/^UklGR[A-Za-z0-9+/=]+$/.test(s))return false;
 const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),d=new DataView(bytes.buffer);
 return bytes.length>=12000&&bytes.length<=1760044&&d.getUint32(0)===0x52494646&&d.getUint32(8)===0x57415645&&d.getUint32(12)===0x666d7420&&d.getUint32(16,true)===16&&d.getUint16(20,true)===1&&d.getUint16(22,true)===1&&d.getUint32(24,true)===16000&&d.getUint16(34,true)===16&&d.getUint32(36)===0x64617461&&d.getUint32(40,true)===bytes.length-44;
 }catch{return false}
};
const fields='id,created_at,kind,title,status,result,teacher';
Deno.serve(async req=>{
 const reply=(s:number,v:unknown)=>response(req,s,v);
 if(req.method==='OPTIONS')return reply(200,{});
 if(req.method==='GET'&&new URL(req.url).searchParams.get('public-key')==='1'){
  try{return reply(200,{algorithm:'Ed25519',publicKey:(await signer()).x})}catch{return reply(503,{error:'signer-unavailable'})}
 }
 if(req.method!=='POST')return reply(405,{});
 const origin=req.headers.get('Origin');
 if(origin&&!allowedOrigins.has(origin))return reply(403,{});
 try{
  if(Number(req.headers.get('content-length'))>3900000)return reply(413,{});
  const raw=await req.text();
  if(raw.length>3800000)return reply(413,{});
  const p=JSON.parse(raw),table=()=>db().from('mrlee_ai_reviews');
  if(p.action==='claim'){
   if(!uuid(p.id)||!uuid(p.ticket))return reply(400,{});
   const {data}=await table().update({ticket:null}).eq('id',p.id).eq('ticket',p.ticket).eq('status','grading').gt('created_at',new Date(Date.now()-90000).toISOString()).select('id,kind,work,owner_uid').maybeSingle();
   if(!data)return reply(403,{});
   const units=['speech','interview'].includes(data.kind)?2:1;
   for(let i=0;i<units;i++){
    const q=await db().rpc('mrlee_ai_reserve',{uid:data.owner_uid});
    if(q.error||q.data!==true)return reply(429,{});
   }
   return reply(200,{ok:true,kind:data.kind,work:data.work,units})
  }
  const {uid}=await verifiedFirebaseUid(req);
  if(p.action==='tutor-ticket'){
   if(typeof p.hash!=='string'||!/^[0-9a-f]{64}$/.test(p.hash))return reply(400,{});
   return reply(200,{ticket:await signTicket('tutor',p.hash)});
  }
  if(p.action==='reserve'){
   const q=await db().rpc('mrlee_ai_reserve',{uid});
   return reply(q.error?503:q.data===true?200:429,{ok:q.data===true});
  }
  const clean=(x:any)=>({...x,teacher:x.teacher?.map(({score,feedback,at}:any)=>({score,feedback,at}))});
  if(p.action==='history'){
   const page=Number.isInteger(p.page)&&p.page>=0&&p.page<10000?p.page:0;
   const {data,error}=await table().select(fields).eq('owner_uid',uid).order('created_at',{ascending:false}).range(page*5,page*5+5);
   if(error)throw error;return reply(200,{rows:data.map(clean)})
  }
  if(p.action==='appeal'&&uuid(p.id)){
   const {data}=await table().update({status:'review'}).eq('owner_uid',uid).eq('id',p.id).eq('status','graded').select('id').maybeSingle();
   return reply(data?200:409,{ok:!!data})
  }
  const {kind,ref}=p;
  if(p.action!=='submit'||!uuid(ref)||p.consent!==true||typeof kind!=='string'||!['51','52','53','54','essay','speech','interview','listen','read'].includes(kind))return reply(400,{});
  const prior=await table().select(fields).eq('owner_uid',uid).eq('ref',ref).maybeSingle();
  if(prior.data)return reply(200,clean(prior.data));
  const quiz=['listen','read'].includes(kind),exam=Number(p.exam);
  let result:any=null,work:any,title='';
  if(quiz){
   const key=keys[exam]?.[kind==='listen'?0:1];
   if(!key||!Array.isArray(p.picks)||p.picks.length!==50||!p.picks.every((x:any)=>Number.isInteger(x)&&x>=1&&x<=4))return reply(400,{});
   const wrong=p.picks.flatMap((v:number,i:number)=>v===Number(key[i])?[]:[i+1]);
   title='TOPIK II · Kỳ '+exam+(kind==='listen'?' · Nghe':' · Đọc');
   work={picks:p.picks};result={version:'12ky-v1',score:100-2*wrong.length,max:100,feedback:wrong.length?'Câu sai: '+wrong.join(', '):'Đúng cả 50 câu.'}
  }else{
   const {prompt='',answer='',images=[],paper='',audio=''}=p;
   if(typeof answer!=='string'||answer.length>4000||typeof prompt!=='string'||prompt.length>2400||!Array.isArray(images)||images.length>4||!images.every(jpeg)||paper&&!jpeg(paper)||typeof audio!=='string')return reply(400,{});
   if(!prompt.trim()&&!paper)return reply(422,{});
   if(['speech','interview'].includes(kind)){
    if(images.length||paper||!wav(audio))return reply(422,{})
   }else if(audio||(!answer.trim()&&!images.length))return reply(422,{});
   title=kind==='essay'?'Bài viết':kind==='speech'?'Luyện nói':kind==='interview'?'Phỏng vấn':'TOPIK II · '+(keys[exam]?'Kỳ '+exam+' · ':'')+'Câu '+kind;
   work={prompt,answer,images,paper,audio};
  }
  const ticket=null;
  const {data:row,error}=await table().insert({owner_uid:uid,ref,kind,title,work,result,ticket,status:quiz?'graded':'grading'}).select(fields).single();
  if(error)return reply(error.message.includes('quota')?429:503,{});
  if(quiz)return reply(200,clean(row));
  try{
   const units=['speech','interview'].includes(kind)?2:1;
   let reserved=true;
   for(let i=0;i<units;i++){
    const q=await db().rpc('mrlee_ai_reserve',{uid});
    if(q.error||q.data!==true){reserved=false;break}
   }
   if(!reserved)result={version:'lee-1',kind,valid:false,feedback:'Đã hết hạn mức AI hoặc tạm không thể giữ lượt. Bài đã lưu để giáo viên xem.'};
   else{
    const payload={id:row.id,kind,work,units};
    const capability=await signTicket('grade',await digest(JSON.stringify(payload)));
    const r=await fetch('https://mrlee-b6a.pages.dev/api/grade-work',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,ticket:capability}),signal:AbortSignal.timeout(108000)});
    if(r.ok){const v=await r.json();if(v.version==='lee-1'&&v.kind===kind&&typeof v.feedback==='string')result=v}
    else if(r.status===429)result={version:'lee-1',kind,valid:false,feedback:'Đã hết hạn mức AI hôm nay. Bài đã lưu để giáo viên xem.'};
   }
  }catch{}
  if(!result)result={version:'lee-1',kind,valid:false,feedback:'Chưa nhận được kết quả AI. Bài đã lưu chờ giáo viên xem.'};
  const status=result?.valid===true?'graded':'review';
  const {data}=await table().update({result,status,ticket:null}).eq('status','grading').eq('id',row.id).select(fields).single();
  return reply(200,clean(data||row));
 }catch(e:any){return reply([401,503].includes(e?.status)?e.status:400,{})}
});

