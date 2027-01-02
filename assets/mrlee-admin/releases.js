const names={web:'Website / PWA',book:'Giáo trình',speech:'Nghe và nói',cards:'Flashcard',topik:'TOPIK',workbook:'Workbook',app:'Trang tải ứng dụng',ai:'Giao diện AI'};
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
const short=s=>s?.slice(0,10)||'—';
const stamp=s=>s?new Date(s).toLocaleString('vi-VN'):'—';
const get=async url=>{
 const res=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error(url+' · HTTP '+res.status);
 return res;
};
async function catalog(){
 const data=await (await get('/mr-updates.json')).json();
 if(data.schema!==1)throw Error('Không tương thích phiên bản danh mục');
 return data;
}
async function verify(entry){
 const items=Object.entries(entry.files);
 if(!items.length||await hash(new TextEncoder().encode(JSON.stringify(entry.files)))!==entry.digest)throw Error('Sai mã danh mục');
 async function next(){
  while(items.length){
   const [path,expected]=items.pop();
   if(!/^[\w-][\w./-]*$/.test(path)||path.includes('..'))throw Error('Đường dẫn không hợp lệ');
   const file=await get(path==='index.html'?'/':'/'+path.replace(/\.html$/,''));
   if(await hash(await file.arrayBuffer())!==expected)throw Error('Sai SHA-256 · '+path);
  }
 }
 const results=await Promise.allSettled(Array.from({length:4},next));
 const err=results.find(r=>r.status==='rejected');
 if(err)throw err.reason;
}
function node(parent,tag,text=''){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
export function mount(root,client,canPublish){
 root.replaceChildren();
 const start=node(root,'button','CẬP NHẬT TOÀN BỘ HỆ THỐNG');
 start.className='btn';start.style.whiteSpace='normal';
 node(root,'p','Kiểm tra tệp đã triển khai và công bố các thay đổi cho thiết bị khi có mạng. Phiên bản hiện tại là bản đã công bố. Việc cài đặt trên từng máy cần xác nhận riêng.');
 const status=node(root,'p');status.role='status';
 const wrap=node(root,'div');wrap.style.overflow='auto';
 const table=node(wrap,'table'),head=node(table,'tr');
 for(const t of ['Ứng dụng','Hiện tại','Bản trên web','Trạng thái','Công bố','Chi tiết'])node(head,'th',t);
 const rows=node(table,'tbody');
 const history=node(root,'details');node(history,'summary','20 lần công bố gần nhất');
 const list=node(history,'ol');
 function row(...values){
  const tr=node(rows,'tr');
  const show=(...cells)=>{tr.replaceChildren();for(const c of cells)node(tr,'td',c)};
  show(...values);return show;
 }
 let busy=false;
 async function run(update){
  if(busy)return;
  busy=start.disabled=true;
  rows.replaceChildren();list.replaceChildren();
  status.textContent='Đang tải danh mục…';
  try{
   const data=await catalog();
   const {data:current,error}=await client.from('mrlee_release_current').select('*');
   if(error)throw Error('Chưa đọc được nhật ký Supabase');
   const pending=[];
   for(const [key,name] of Object.entries(names)){
    const old=current.find(r=>r.component===key),entry=data.components[key];
    const same=old?.digest===entry?.digest&&!!entry;
    const draw=row(name,short(old?.digest),short(entry?.digest),!entry?'Không tương thích':same?'Đã đồng bộ':'Có bản cập nhật',stamp(old?.published_at),'');
    if(update&&entry)pending.push(async()=>{
     const paint=(state,detail)=>draw(name,short(old?.digest),short(entry.digest),state,stamp(old?.published_at),detail);
     paint('Đang cập nhật','Kiểm tra SHA-256');
     try{
      await verify(entry);
      if(!root.contains(start))return;
      if(same)return paint('Đã đồng bộ','SHA-256 khớp');
      if(!canPublish())return paint('Chờ thao tác bên ngoài','Chỉ công bố tại trang ADMIN chính thức');
      if((await catalog()).components[key]?.digest!==entry.digest)throw Error('Bản web đã thay đổi. Hãy thử lại.');
      const result=await client.from('mrlee_release_log').insert({component:key,digest:entry.digest,predecessor:old?.id||0}).select().single();
      if(result.error)throw Error('Ghi thất bại hoặc đã có người công bố. Tải lại để kiểm tra.');
      const check=await client.from('mrlee_release_current').select('*').eq('component',key).single();
      if(check.data?.id!==result.data.id||check.data.digest!==entry.digest)throw Error('Chưa xác minh được bản vừa ghi');
      draw(name,short(entry.digest),short(entry.digest),'Đã đồng bộ',stamp(check.data.published_at),'Đã kiểm tra '+Object.keys(entry.files).length+' tệp');
     }catch(e){paint('Cập nhật thất bại',e.message)}
    });
   }
   for(const p of data.packages){
    row(p.type==='exe'?'Windows':'Android','Chưa kiểm tra được',p.version,'Chờ thao tác bên ngoài','—',p.type==='exe'?'EXE chưa ký · SHA-256 '+short(p.digest):'APK · SHA-256 '+short(p.digest));
   }
   row('iOS','—','—','Chưa kiểm tra được','—','Chưa xác minh gói iOS');
   let i=0;
   for(const task of pending){
    if(!root.contains(start))return;
    status.textContent='Kiểm tra nhóm '+(++i)+' / '+pending.length;
    await task();
   }
   const logs=await client.from('mrlee_release_log').select('*').order('id',{ascending:false}).limit(20);
   for(const r of logs.data||[])node(list,'li',stamp(r.published_at)+' · '+names[r.component]+' · '+short(r.digest));
   status.textContent=logs.error?'Không đọc được lịch sử':update?'Đã chạy xong. Xem kết quả từng nhóm.':'Đã đọc danh mục và nhật ký.';
  }catch(e){status.textContent=e.message}
  finally{busy=start.disabled=false}
 }
 start.onclick=()=>run(true);
 node(root,'a','Tải ứng dụng và xem SHA-256 đầy đủ').href='/tai-ung-dung';
 return run(false);
}
