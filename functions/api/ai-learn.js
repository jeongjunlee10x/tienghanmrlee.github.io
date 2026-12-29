import {parseTutor,runAI,tutorMessages,validateTutor,smallJson} from '../_grading/engine.js';
import {authenticate} from '../_grading/firebase.js';
const legacy='https://jeongjunlee10x.github.io';
const production='https://mrlee-b6a.pages.dev';
const allowed=request=>{const origin=request.headers.get('Origin');return origin===new URL(request.url).origin||origin===legacy&&new URL(request.url).origin===production;};
const reply=(request,data,status=200)=>{
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
 if(allowed(request))headers['Access-Control-Allow-Origin']=request.headers.get('Origin');
 return Response.json(data,{status,headers});
};
export function onRequestGet({request,env}){return reply(request,{available:!!env.AI,version:2,basicDailyCap:null,provider:'workers-ai'});}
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
export async function onRequestPost({request,env}){
 const respond=(data,status)=>reply(request,data,status);
 if(!allowed(request))return respond({error:'origin'},403);
 if(!env.AI)return respond({error:'offline'},503);
 let p;try{p=await smallJson(request,16000)}catch{return respond({error:'invalid-input'},400)}
 if(!validateTutor(p))return respond({error:'invalid-input'},400);
 // Tutor does not write scores or use the grading reservation RPC. Firebase
 // verification at this boundary is mandatory; Workers Free enforces its own
 // account-wide free neuron allocation. No fixed per-student daily chat cap.
 const auth=await authenticate(request.headers.get('Authorization'));
 if(!auth.ok)return respond({error:auth.status===503?'auth-service':'auth'},auth.status);
 try{
  const result=parseTutor(await runAI(env,tutorMessages(p),1400));
  return result?respond(result):respond({error:'invalid-output'},502);
 }catch(error){
  const [code,status]=providerError(error);
  console.warn('mrlee-ai tutor',code); // Do not log prompts, tokens, or identities.
  return respond({error:code},status);
 }
}
