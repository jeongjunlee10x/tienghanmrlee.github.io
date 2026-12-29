import {parseTutor,runAI,tutorMessages,validateTutor,smallJson} from '../_grading/engine.js';
import {verifyTicket,hashText,tutorPayload} from '../_grading/tickets.js';
const legacy='https://jeongjunlee10x.github.io';
const production='https://mrlee-b6a.pages.dev';
const allowed=request=>{const origin=request.headers.get('Origin');return origin===new URL(request.url).origin||origin===legacy&&new URL(request.url).origin===production;};
const reply=(request,data,status=200)=>{
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
 if(allowed(request))headers['Access-Control-Allow-Origin']=request.headers.get('Origin');
 return Response.json(data,{status,headers});
};
export function onRequestGet({request,env}){return reply(request,{available:!!env.AI,version:3,basicDailyCap:null,provider:'workers-ai'});}
export function onRequestOptions({request}){
 if(!allowed(request))return reply(request,{},403);
 return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':request.headers.get('Origin'),'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'600','Vary':'Origin'}});
}
function providerError(error){
 const code=String(error?.code||'')+' '+String(error?.message||'');
 if(/3036|daily free allocation|account limited/i.test(code))return ['provider-quota',429];
 if(/3040|capacity temporarily exceeded/i.test(code))return ['provider-busy',503];
 return ['model-unavailable',502];
}
export const makeTutorPost=(verify=verifyTicket)=>async ({request,env})=>{
 const respond=(data,status)=>reply(request,data,status);
 if(!allowed(request))return respond({error:'origin'},403);
 if(!env.AI)return respond({error:'offline'},503);
 let p;try{p=await smallJson(request,16000)}catch{return respond({error:'invalid-input'},400)}
 if(!validateTutor(p))return respond({error:'invalid-input'},400);
 // Supabase verifies Firebase against Google; its short-lived signed capability
 // binds the request to an exact digest. Nothing calls an upstream auth server
 // from the Worker, and the client cannot mint or alter capabilities.
 const token=request.headers.get('Authorization')?.replace(/^Bearer /,'');
 if(!await verify(token,'tutor',await hashText(tutorPayload(p))))return respond({error:'auth-ticket'},401);
 try{
  const result=parseTutor(await runAI(env,tutorMessages(p),1400));
  return result?respond(result):respond({error:'invalid-output'},502);
 }catch(error){
  const [code,status]=providerError(error);
  console.warn('mrlee-ai tutor',code); // Do not log prompts, tokens, or identities.
  return respond({error:code},status);
 }
};
export const onRequestPost=makeTutorPost();
