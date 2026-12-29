
import {buildGrade,parseGrade,pending,runAI,smallJson} from '../_grading/engine.js';
const base='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-grade';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
export async function onRequestGet({env}){return reply({writing:!!env.AI,voice:false,version:'lee-1'});}
export async function onRequestPost({request,env}){
 try{
  if(request.headers.has('Origin'))return reply({},403);
  if(Number(request.headers.get('content-length'))>512)return reply({},413);
  const {id,ticket}=await smallJson(request,512);if(!uuid(id)||!uuid(ticket))return reply({},400);
  const r=await fetch(base,{redirect:'error',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'claim',id,ticket}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return reply({},r.status===429?429:403);
  const {kind,work,ok}=await r.json();if(!ok||!kind||!work)return reply({},403);
  if(kind==='speech'||kind==='interview')return reply(pending(kind,'Đã nhận ghi âm; cần giáo viên nghe và chấm. Dịch vụ phân tích phát âm chưa được kết nối, không tự tạo điểm.'));
  if(!env.AI)return reply(pending(kind,'Dịch vụ AI chưa sẵn sàng. Bài đã lưu để giáo viên xem.'));
  try{
   const result=parseGrade(kind,await runAI(env,buildGrade(kind,work),1400));
   return reply(result||pending(kind,'AI chưa đủ căn cứ để chấm. Giáo viên cần kiểm tra bài làm.'));
  }catch{return reply(pending(kind,'AI tạm thời chưa trả được kết quả đáng tin. Bài đã lưu để giáo viên xem.'))}
 }catch{return reply({},400)}
}
