
import {parseTutor,runAI,tutorMessages,validateTutor,smallJson} from '../_grading/engine.js';
const base='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-grade';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function onRequestGet({env}){return reply({available:!!env.AI,version:1});}
export async function onRequestPost({request,env}){
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply({},403);
 if(!env.AI)return reply({error:'offline'},503);
 const token=request.headers.get('Authorization')||'';
 if(!/^Bearer [A-Za-z0-9_.-]{10,6500}$/.test(token))return reply({},401);
 try{
  if(Number(request.headers.get('content-length'))>16000)return reply({},413);
  const p=await smallJson(request,16000);if(!validateTutor(p))return reply({},400);
  const r=await fetch(base,{method:'POST',redirect:'error',headers:{Authorization:token,'Content-Type':'application/json'},body:JSON.stringify({action:'reserve'}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return reply({error:r.status===429?'quota':'unavailable'},[401,429].includes(r.status)?r.status:503);
  if(!(await r.json()).ok)return reply({},503);
  const result=parseTutor(await runAI(env,tutorMessages(p),1200));
  return result?reply(result):reply({error:'invalid-output'},502);
 }catch{return reply({error:'unavailable'},502);}
}
