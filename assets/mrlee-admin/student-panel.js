export function setup({db,list,active,lock}){
 const dialog=document.createElement('dialog');
 dialog.id='leeStudent';document.body.append(dialog);
 const tabs={summary:'Hồ sơ',study:'Bài đã học',activity:'Hoạt động',scores:'Điểm thi',topik:'TOPIK',interview:'Phỏng vấn',login:'Điểm danh',points:'Điểm tuần',game:'Ví Game'};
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