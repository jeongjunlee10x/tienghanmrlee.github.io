
import {buildGrade,parseGrade,pending,runAI,smallJson,gradeVoice} from '../_grading/engine.js';
import {verifyTicket,hashText,gradePayload} from '../_grading/tickets.js';
const base='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-grade';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
export async function onRequestGet({env}){return reply({writing:!!env.AI,voice:!!env.AI,pronunciation:false,version:'lee-2',signed:true});}
export const makeGradePost=(verify=verifyTicket)=>async ({request,env})=>{
 try{
  if(request.headers.has('Origin'))return reply({},403);
  const p=await smallJson(request,3900000);if(!uuid(p.id))return reply({},400);
  let kind,work,units;
  if(p.work&&typeof p.kind==='string'){
   if(!['51','52','53','54','essay','speech','interview'].includes(p.kind)||p.units!==(['speech','interview'].includes(p.kind)?2:1))return reply({},400);
   if(!await verify(p.ticket,'grade',await hashText(gradePayload(p))))return reply({},403);
   ({kind,work,units}=p);
  }else{
   // Compatibility for the previous Edge deployment; signed envelopes
   // never use this round trip.
   if(!uuid(p.ticket))return reply({},400);
   const r=await fetch(base,{redirect:'error',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'claim',id:p.id,ticket:p.ticket}),signal:AbortSignal.timeout(8000)});
   if(!r.ok)return reply({},r.status===429?429:403);
   const claim=await r.json();if(!claim.ok||!claim.kind||!claim.work)return reply({},403);
   ({kind,work,units}=claim);
  }
  if(kind==='speech'||kind==='interview')return reply(await gradeVoice(env,kind,work,units));
  if(!env.AI)return reply(pending(kind,'Dịch vụ AI chưa sẵn sàng. Bài đã lưu để giáo viên xem.'));
  try{
   const result=parseGrade(kind,await runAI(env,buildGrade(kind,work),1400));
   return reply(result||pending(kind,'AI chưa đủ căn cứ để chấm. Giáo viên cần kiểm tra bài làm.'));
  }catch{return reply(pending(kind,'AI tạm thời chưa trả được kết quả đáng tin. Bài đã lưu để giáo viên xem.'))}
 }catch{return reply({},400)}
};
export const onRequestPost=makeGradePost();
