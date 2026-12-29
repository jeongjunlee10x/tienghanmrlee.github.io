
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {firebaseConfig} from '../../../firebase-config.js';
export const auth=getAuth(getApps()[0]||initializeApp(firebaseConfig));
export const edge='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-grade';
export const base=new URL('../../../',import.meta.url);
export const site=p=>p==='api/ai-learn'&&base.origin==='https://jeongjunlee10x.github.io'?'https://mrlee-b6a.pages.dev/api/ai-learn':new URL(p,base).href;
export function observeAuth(fn){return onAuthStateChanged(auth,fn);}
export async function call(url,body){
 const u=auth.currentUser;if(!u?.emailVerified)throw Error('Vui lòng đăng nhập bằng tài khoản đã xác minh.');
 let credential=await u.getIdToken();
 if(new URL(url).pathname.endsWith('/api/ai-learn')){
  const canonical=JSON.stringify([body.mode,body.level,body.text,body.consent]);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical))),x=>x.toString(16).padStart(2,'0')).join('');
  const issued=await call(edge,{action:'tutor-ticket',hash});
  if(auth.currentUser?.uid!==u.uid||typeof issued.ticket!=='string')throw Error('Không tạo được phiên AI hợp lệ.');
  credential=issued.ticket;
 }
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(135000),cache:'no-store'});
 if(!r.ok){
  const detail=await r.json().catch(()=>({}));
  const specific={
   'provider-quota':'AI trực tuyến đã hết tài nguyên miễn phí hôm nay. Bạn vẫn có thể dùng Tra cứu miễn phí.',
   'provider-busy':'Mô hình AI đang bận. Hãy thử lại sau hoặc tra cứu miễn phí.',
   'auth-service':'Máy chủ chưa xác minh được kết nối Firebase. Hãy thử lại sau.',
   'auth-ticket':'Phiên AI không hợp lệ hoặc đã hết hạn. Hãy gửi lại câu hỏi.',
   'model-unavailable':'Mô hình AI chưa trả lời được. Hãy thử lại hoặc dùng Tra cứu miễn phí.',
   'invalid-output':'AI trả kết quả không đúng định dạng. Hãy thử câu hỏi ngắn hơn.',
   'offline':'Cloudflare chưa kết nối mô hình AI. Tra cứu miễn phí vẫn hoạt động.'
  };
  throw Error(specific[detail.error]||([401,403].includes(r.status)?'Phiên đăng nhập hoặc quyền truy cập không hợp lệ.':r.status===429?'Đã hết lượt AI hôm nay. Hãy thử lại sau.':r.status===413?'Tệp quá lớn. Hãy chọn ảnh hoặc ghi âm ngắn hơn.':r.status===422||r.status===400?'Dữ liệu chưa đầy đủ hoặc không đúng định dạng.':'Dịch vụ chưa sẵn sàng. Hãy thử lại sau.'));
 }
 if(auth.currentUser?.uid!==u.uid)throw Error('Phiên đăng nhập đã thay đổi.');
 return r.json();
}
export const grade=(kind,work,ref=crypto.randomUUID())=>call(edge,{action:'submit',kind,ref,consent:true,...work});
export const history=(page=0)=>call(edge,{action:'history',page});
export const appeal=id=>call(edge,{action:'appeal',id});
export function resultText(row){
 const r=row.result||{},t=row.teacher?.at(-1);
 const state=({grading:'Đang chấm',review:'Chờ giáo viên kiểm tra',graded:'Điểm luyện tập',approved:'Giáo viên đã duyệt'})[row.status]||'Chưa có kết quả';
 const score=t?.score??r.score,max=r.max??({'51':10,'52':10,'53':30,'54':50}[row.kind]||100);
 return [state,Number.isFinite(score)?(row.status==='review'?'Ước tính: ':'')+score+'/'+max:'Chưa có điểm',r.rubric||(['listen','read'].includes(row.kind)?'Điểm luyện tập: 2 điểm/câu đúng, không quy đổi chính thức TOPIK.':''),...((r.criteria||[]).map(c=>c.name+': '+c.score+'/'+c.max)),r.transcript?'Bản nhận dạng: '+r.transcript:'',r.feedback,t?.feedback?'Giáo viên: '+t.feedback:''].filter(Boolean).join('\n');
}
export async function jpeg(file){
 if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12000000)throw Error('Chọn ảnh JPG, PNG hoặc WebP dưới 12 MB.');
 const bitmap=await createImageBitmap(file);try{
  const scale=Math.min(1,1500/Math.max(bitmap.width,bitmap.height));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
  const out=c.toDataURL('image/jpeg',.76);if(out.length>1000000)throw Error('Ảnh quá nặng. Vui lòng cắt phần bài làm.');return out;
 }finally{bitmap.close()}
}
export async function wav(blob){
 if(!blob||blob.size>12000000)throw Error('Chọn bản ghi âm dưới 12 MB.');
 const ctx=new AudioContext();
 try{
  const a=await ctx.decodeAudioData(await blob.arrayBuffer());
  if(a.duration<.3||a.duration>55)throw Error('Bản ghi âm cần dài 0,3–55 giây.');
  const n=Math.floor(a.duration*16000),offline=new OfflineAudioContext(1,n,16000),src=offline.createBufferSource();src.buffer=a;src.connect(offline.destination);src.start();
  const data=(await offline.startRendering()).getChannelData(0),b=new ArrayBuffer(44+n*2),v=new DataView(b);
  const str=(p,s)=>[...s].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
  str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,data[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
  const bytes=new Uint8Array(b);let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw);
 }finally{await ctx.close()}
}

