import {createRemoteJWKSet,jwtVerify} from "npm:jose@6.1.0";
import {createClient} from "npm:@supabase/supabase-js@2.119.0";
const project="tieng-han-mr-lee";
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),{timeoutDuration:5000,cooldownDuration:30000});
const origin="https://mrlee-b6a.pages.dev";
const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"authorization,content-type","access-control-allow-methods":"POST,OPTIONS","cache-control":"private,no-store","x-content-type-options":"nosniff"};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const pair=new Set(["start","check","pickUp","end","choose"]);
const ops=new Set(["join","read","connect","cancelRequest","request","accept","remove","block","unblock","privacy","rotate","rename","erase","post","comment","removeComment","audience","send","delete","like","unlike","report"]);
Deno.serve(async req=>{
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
  const testUsers=(Deno.env.get("MRLEE_SOCIAL_TEST_UIDS")||"").split(",").map(s=>s.trim());
  if(testUsers.some(Boolean)&&!testUsers.includes(uid))return reply({error:"pilot"},403);
 }catch{return reply({},401)}
 if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>40000)return reply({},400);
 try{
  const raw=await req.text();
  if(raw.length>32000)return reply({},413);
  const p=JSON.parse(raw);
  if(p?.op==="start"&&p.kind!=="quiz"&&Deno.env.get("MRLEE_AUDIO_ENABLED")!=="true")return reply({},403);
  if(!p||!(ops.has(p.op)||pair.has(p.op))||Object.values(p).some(v=>typeof v!=="string"&&typeof v!=="boolean"))return reply({},400);
  if(["send","post","comment","join","rename"].includes(p.op)){
   if(typeof p.body!=="string"||!p.body.trim())return reply({},400);
   p.body=p.body.trim().normalize("NFC");
   if(["join","rename"].includes(p.op)&&!/^([\p{L}\p{M} ._-]){2,32}$/u.test(p.body))return reply({},400);
  }
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await db.rpc(pair.has(p.op)?"mrlee_pair_v1":"mrlee_directory_v1",{actor_uid:uid,p});
  if(error)return reply({},error.code==="P0001"?403:400);
  return reply(data);
 }catch{return reply({},400)}
});
