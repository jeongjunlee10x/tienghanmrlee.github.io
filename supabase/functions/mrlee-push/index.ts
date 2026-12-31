import {createRemoteJWKSet,jwtVerify} from "npm:jose@6.1.0";
import {createClient} from "npm:@supabase/supabase-js@2.119.0";
const project="tieng-han-mr-lee";
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),{timeoutDuration:5000,cooldownDuration:30000});
const origin="https://mrlee-b6a.pages.dev";
const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"authorization,content-type","access-control-allow-methods":"POST,OPTIONS","cache-control":"private,no-store","x-content-type-options":"nosniff"};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});

// @deno-types="npm:@types/web-push@3.6.4"
import webpush from 'npm:web-push@3.6.7';
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
type Device={endpoint:string,keys:{auth:string,p256dh:string}};
type Job=Device & {id:number,kind:string,peer?:string};
function valid(device:Device){
 const u=new URL(device.endpoint);
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&
  ['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(u.hostname)&&
  /^[A-Za-z0-9_-]{22}$/.test(device.keys?.auth)&&/^[A-Za-z0-9_-]{87}$/.test(device.keys?.p256dh);
}
async function signing(create=false){
 const {data,error}=await db.rpc('mrlee_vapid_v1',{candidate:create?webpush.generateVAPIDKeys():null});
 if(error||!data?.privateKey)throw Error();
 return data;
}
async function send(device:Device,kind:string,signer:{publicKey:string,privateKey:string},peer?:string){
 try{
  if(!valid(device))return 400;
  const request=webpush.generateRequestDetails(device,JSON.stringify({kind,peer}),{
    TTL:300,vapidDetails:{subject:origin,...signer}
  });
  const headers=new Headers();
  for(const [k,v] of Object.entries(request.headers))if(k.toLowerCase()!=='content-length')headers.set(k,String(v));
  const result=await fetch(device.endpoint,{method:'POST',headers,body:new Uint8Array(request.body!),redirect:'error',signal:AbortSignal.timeout(7000)});
  await result.body?.cancel();
  return result.status;
 }catch{return 503}
}
Deno.serve(async req=>{
 if(req.method==='POST'&&req.headers.has('x-mrlee-worker')){
  const secret=Deno.env.get('MRLEE_PUSH_WORKER');
  if(!secret||secret.length<32||secret!==req.headers.get('x-mrlee-worker'))return reply({},403);
  try{
   const signer=await signing();
   const {data,error}=await db.rpc('mrlee_push_batch_v1');
   if(error)throw Error();
   await Promise.all((data as Job[]).map(async j=>{
    const code=await send(j,j.kind,signer,j.peer);
    const {error}=await db.rpc('mrlee_push_result_v1',{job:j.id,code});
    if(error)throw Error();
   }));
   return reply({processed:data.length});
  }catch{return reply({},503)}
 }
 if(req.headers.get("origin")!==origin)return reply({},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({},405);
 const token=req.headers.get("authorization")||"";
 if(!token.startsWith("Bearer ")||token.length>6500)return reply({},401);
 let uid:string;
 try{
  const {payload}=await jwtVerify(token.slice(7),keys,{issuer:"https://securetoken.google.com/"+project,audience:project,algorithms:["RS256"],requiredClaims:["exp","iat","auth_time","sub"]});
  if(!payload.sub||payload.sub.length<8||payload.sub.length>128||payload.email_verified!==true||
   typeof payload.auth_time!=="number"||payload.auth_time>Date.now()/1000+30||
   (payload.firebase as {sign_in_provider?:string})?.sign_in_provider==="anonymous")return reply({},401);
  uid=payload.sub;
 }catch{return reply({},401)}
 if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>6000)return reply({},400);
 try{
  const raw=await req.text();
  if(raw.length>5000)return reply({},413);
  const p=JSON.parse(raw);
  if(p.op==='key')return reply({key:(await signing(true)).publicKey});
  if(!['subscribe','off','test','status'].includes(p.op)||typeof p.endpoint!=='string')return reply({},400);
  if(p.op==='subscribe'&&(!valid(p)||typeof p.messages!=='boolean'||![0,3,5].includes(p.reminders)))return reply({},400);
  const {data,error}=await db.rpc('mrlee_device_v1',{actor_uid:uid,p});
  if(error)return reply({},error.message==='limit'?429:400);
  if(p.op==='test'){
   const status=await send(data,'test',await signing());
   return reply({accepted:status>=200&&status<300},status>=200&&status<300?200:502);
  }
  return reply(data);
 }catch{return reply({},400)}
});
