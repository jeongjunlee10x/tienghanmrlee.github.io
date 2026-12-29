export function setup({db,list,active,lock}){
 const dialog=document.createElement('dialog');
 dialog.id='leeStudent';document.body.append(dialog);
 const tabs={summary:'Hồ sơ',study:'Bài đã học',activity:'Hoạt động',scores:'Điểm thi',topik:'TOPIK',interview:'Phỏng vấn',login:'Điểm danh',points:'Điểm tuần',game:'Ví Game',ai:'Bài chấm AI'};
 const node=(tag,label)=>{const el=document.createElement(tag);el.textContent=label??'—';return el};
 const button=(text,fn)=>{const el=node('button',text);el.type='button';el.onclick=fn;return el};
 let seq=0,last=Date.now(),checking=false;
 const erase=()=>{seq++;dialog.close();dialog.replaceChildren();document.querySelector('#questManage + dialog')?.close()};
 dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()};
 async function show(s,section='summary',start=0){
  if(!s||!active())return;
  const version=++seq;
  const header=node('header',''),nav=node('nav',''),content=node('section','Đang tải…');
  header.append(node('h2',s.full_name),button('Đóng',()=>dialog.close()));
  for(const [key,label] of Object.entries(tabs)){
   const item=button(label,()=>show(s,key));item.setAttribute('aria-pressed',String(key===section));nav.append(item)
  }
  dialog.replaceChildren(header,nav,content);if(!dialog.open)dialog.showModal();
  try{
   if(section==='ai'){
    if(!s.firebase_uid){content.textContent='Hồ sơ chưa liên kết Firebase.';return}
    await aiReviews(s,content,start,version);return;
   }
   const {data,error}=await db().rpc('mrlee_admin_student_detail',{sid:s.id,section,start_at:start});
   if(!active()||seq!==version||!dialog.open)return;
   if(error)throw error;
   content.replaceChildren();
   if(section==='summary'){
    const dl=node('dl','');
    for(const [k,v] of [['Email',s.email],['Điện thoại',s.phone],['Trình độ',s.level],['Trạng thái',s.status],['Hoạt động',data.events],['Bài thi',data.tests],['Điểm tuần',data.points],['Bài tuần này',data.lessons],['Ngày học tuần này',data.days],['Chuỗi điểm danh',data.streak],['Vàng',data.gold],['Ghi chú',s.notes]])dl.append(node('dt',k),node('dd',v));
    content.append(dl);if(!s.firebase_uid)content.append(node('p','Hồ sơ chưa liên kết Firebase. Chưa có dữ liệu nhiệm vụ từ tài khoản.'));return
   }
   if(!data.length)content.append(node('p','Chưa có bản ghi.'));
   for(const row of data.slice(0,6)){
    const el=node('div','');el.className='leeRecord';
    el.append(node('time',new Date(row.t).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})),node('strong',row.label),node('span',row.val));content.append(el)
   }
   const pages=node('nav','');
   if(start)pages.append(button('Trước',()=>show(s,section,start-6)));
   pages.append(node('span','Trang '+(1+start/6)));
   if(data.length>6)pages.append(button('Sau',()=>show(s,section,start+6)));content.append(pages)
  }catch{if(seq===version)content.textContent='Không tải được dữ liệu. Kiểm tra kết nối và quyền quản trị.'}
 }

 async function aiReviews(s,content,start,v){
  const {data,error}=await db().from('mrlee_ai_reviews').select('id,created_at,kind,title,status,result,teacher').eq('owner_uid',s.firebase_uid).order('created_at',{ascending:false}).range(start,start+6);
  if(!active()||v!==seq||!dialog.open)return;
  if(error)throw error;content.replaceChildren();
  if(!data.length)content.append(node('p','Chưa có bài nộp AI.'));
  for(const r of data.slice(0,6)){
   const el=node('div','');el.className='leeRecord';
   el.append(node('strong',r.title),node('time',new Date(r.created_at).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})),node('p',({grading:'Đang chấm',graded:'AI đã chấm',review:'Chờ giáo viên',approved:'Đã duyệt'})[r.status]),button('Xem bài và duyệt',()=>aiDetail(s,r,content,v,start)));
   content.append(el);
  }
  const nav=node('nav','');
  if(start)nav.append(button('Trước',()=>show(s,'ai',Math.max(0,start-6))));
  if(data.length>6)nav.append(button('Sau',()=>show(s,'ai',start+6)));content.append(nav)
 }
 async function aiDetail(s,r,content,v,start){
  content.textContent='Đang tải bài làm…';
  try{
   const {data,error}=await db().from('mrlee_ai_reviews').select('id,work,result,teacher,status,kind,title').eq('owner_uid',s.firebase_uid).eq('id',r.id).single();
   if(!active()||seq!==v||!dialog.open)return;if(error)throw error;
   content.replaceChildren(button('Quay lại danh sách',()=>show(s,'ai',start)),node('h3',data.title));
   const work=data.work||{},result=data.result||{},prior=data.teacher?.at(-1);
   const addText=(label,value)=>{if(!value)return;const h=node('h4',label),p=node('p',String(value));p.style.whiteSpace='pre-wrap';content.append(h,p)};
   addText('Đề',work.prompt);addText('Bài viết',work.answer);
   if(Array.isArray(work.picks))addText('Phiếu trả lời',work.picks.map((p,i)=>(i+1)+': '+p).join(' · '));
   for(const x of [work.paper,...(work.images||[])]){
    if(typeof x==='string'&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(x)){const img=document.createElement('img');img.src=x;img.alt='Ảnh đề hoặc bài làm';img.style.cssText='display:block;max-width:100%;max-height:50vh;object-fit:contain;margin:8px 0';content.append(img)}
   }
   if(typeof work.audio==='string'&&/^UklGR[A-Za-z0-9+/=]+$/.test(work.audio)){const audio=document.createElement('audio');audio.controls=true;audio.src='data:audio/wav;base64,'+work.audio;audio.style.maxWidth='100%';content.append(audio)}
   if(!Object.keys(work).length)addText('Bài gốc','Đã hết thời gian lưu bài hoặc chưa có dữ liệu.');
   addText('AI',Number.isFinite(result.score)?result.score+'/'+result.max:'Chưa có điểm tự động');
   addText('Tiêu chí',(result.criteria||[]).map(c=>c.name+' '+c.score+'/'+c.max).join('\n'));addText('Bản nhận dạng AI (cần đối chiếu âm thanh)',result.transcript);addText('Nhận xét AI',result.feedback);
   if(prior)addText('Duyệt gần nhất',prior.score+' điểm · '+prior.feedback);
   if(data.status==='grading')return;
   const max=({'51':10,'52':10,'53':30,'54':50})[data.kind]||100;
   const form=node('form',''),score=document.createElement('input'),note=document.createElement('textarea'),save=node('button','Duyệt điểm luyện tập');
   score.type='number';score.required=true;score.min='0';score.max=String(max);score.step='1';score.value=prior?.score??result.score??'';score.setAttribute('aria-label','Điểm duyệt tối đa '+max);
   note.required=true;note.minLength=3;note.maxLength=1500;note.placeholder='Nhận xét của giáo viên';note.value=prior?.feedback||'';note.setAttribute('aria-label','Nhận xét giáo viên');
   save.type='submit';form.append(node('p','Điểm luyện tập / '+max+' (không thay đổi điểm tuần)'),score,note,save);
   const status=node('p','');status.setAttribute('role','status');form.append(status);content.append(form);
   form.onsubmit=async e=>{e.preventDefault();if(!active()||seq!==v||!dialog.open||!form.reportValidity())return;
    if(!confirm('Duyệt kết quả luyện tập này cho học viên? Không thay đổi điểm tuần.'))return;
    save.disabled=true;
    const {error}=await db().rpc('mrlee_ai_review_save',{job:r.id,mark:Number(score.value),note:note.value.trim()});
    if(!active()||seq!==v||!dialog.open)return;
    if(error){status.textContent='Chưa lưu được. Kiểm tra quyền quản trị.';save.disabled=false}else aiDetail(s,r,content,v,start)
   }
  }catch{if(seq===v)content.textContent='Không mở được bài làm. Kiểm tra quyền và kết nối.'}
 }
 document.addEventListener('click',e=>{
  const tr=e.target.closest('[data-learner]');
  if(tr&&!e.target.closest('[data-action]'))show(list().find(s=>String(s.id)===tr.dataset.learner))
 });
 const idle=15*60*1000;
 function touch(e){if(!e.isTrusted||!active())return;if(Date.now()-last>=idle){lock();return}last=Date.now()}
 for(const event of ['pointerdown','keydown','wheel','touchstart'])window.addEventListener(event,touch,{capture:true,passive:true});
 async function check(){
  if(!active()||checking)return;
  if(Date.now()-last>=idle)return lock();
  checking=true;
  try{
   const client=db(),user=active();
   const {data,error}=await client.from('mrlee_admins').select('user_id').eq('user_id',user.id).maybeSingle();
   if(active()===user&&(error||!data))lock()
  }finally{checking=false}
 }
 setInterval(check,60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('pageshow',e=>{if(e.persisted)check()});
 return {erase,begin(){last=Date.now()},byUid(uid){const s=list().find(x=>x.firebase_uid===uid);if(s)show(s);else alert('Chưa có hồ sơ liên kết với tài khoản này.')}};
}