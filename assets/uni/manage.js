(()=>{
const open=document.querySelector('#manageSchools');
if(!open)return;
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text||'';return node};
const dialog=el('dialog'),close=el('button','Đóng ×'),search=el('input'),stats=el('p'),box=el('div'),filter=el('select');
dialog.style.cssText='width:min(900px,95vw);max-height:85vh;border:0;border-radius:18px;padding:20px;color:#113342;background:white';
search.type='search';search.placeholder='Nhập tên trường';search.setAttribute('aria-label','Tên trường');
filter.setAttribute('aria-label','Lọc thông tin còn thiếu');
const report=el('a','Tải kiểm kê từng hồ sơ');report.download='mrlee-kiem-ke-truong.json';report.href='university-audit.json';
const repo='https://github.com/jeongjunlee10x/tienghanmrlee.github.io/';
const a=(href,label)=>{const t=el('a',label);t.href=href;t.target='_blank';t.rel='noopener noreferrer';return t};
dialog.append(close,el('h2','Quản lý trường đại học'),stats,report,el('p','Dữ liệu công khai. Chỉnh sửa qua nhánh GitHub có phân quyền, kiểm tra bản dựng rồi mới hợp nhất.'),a(repo+'edit/main/assets/uni/profiles.json','Chỉnh hồ sơ qua GitHub'),el('span',' · '),a(repo+'commits/main/assets/uni/profiles.json','Lịch sử phiên bản'),el('hr'),search,filter,box);
close.onclick=()=>dialog.close();
open.onclick=async()=>{
 document.querySelector('#app').append(dialog);dialog.showModal();stats.textContent='Đang tải…';
 try{
 const data=await fetch('university-audit.json').then(r=>r.json());
 stats.textContent=data.length+' trang HTML · '+data.filter(x=>x.indexable).length+' hồ sơ trong sitemap';
 filter.replaceChildren(new Option('Tất cả',''));
 for(const label of new Set(data.flatMap(x=>x.missing)))filter.add(new Option('Thiếu '+label+' ('+data.filter(x=>x.missing.includes(label)).length+')',label));
 function render(){
  const list=data.filter(x=>(!filter.value||x.missing.includes(filter.value))&&[x.name,x.ko,x.id].join(' ').toLowerCase().includes(search.value.toLowerCase()));
  box.replaceChildren(el('p',list.length+' kết quả'));
  for(const x of list)box.append(el('hr'),a(x.path+'.html',x.name),el('span',' · '+x.ko),el('p','Cần bổ sung: '+x.missing.join(', ')));
 }
 search.oninput=filter.onchange=render;render()
 }catch{stats.textContent='Không tải được kiểm kê. Hãy mở lại để thử lại.'}
};
})();
