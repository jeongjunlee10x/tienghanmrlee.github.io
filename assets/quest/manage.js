export function mount(client,profile){
 if(document.getElementById('questManage'))return;
 const btn=document.createElement('button');btn.id='questManage';btn.className='btn sm white';btn.textContent='Nhiệm vụ và điểm tuần';const anchor=document.querySelector('[data-nav="students"]');
 if(anchor){anchor.after(btn);btn.textContent='Bảng xếp hạng tuần'}else document.getElementById('logout').before(btn);
 const modal=document.createElement('dialog');modal.style.cssText='width:min(1150px,95vw);max-height:92vh;border:0;border-radius:20px';btn.after(modal);
 const root=modal.attachShadow?document.createElement('div'):null;modal.append(root);
 const ui=root.attachShadow({mode:'open'}),$=s=>ui.querySelector(s);
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let data,week,uid,busy=false,page=0;
 async function call(action='admin',p={}){
 if(busy)return;busy=true;
 try{
 const {data:{session}}=await client.auth.getSession();
 if(!session)throw Error('Đăng nhập lại.');
 const r=await fetch('https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-quest',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,p:{week,uid,...p}})});
 const d=await r.json();if(!r.ok)throw Error(d.error||'Không có quyền');
 if(!modal.open)return;data=d;week=d.week;render()
 }catch(e){alert(e.message)}finally{busy=false}
 }
 btn.onclick=()=>{week=uid=undefined;page=0;modal.showModal();call()};
 modal.onclose=()=>{ui.replaceChildren();data=null};
 document.getElementById('logout').addEventListener('click',()=>modal.close());
 function render(){
 const rows=data.rows||[],selected=rows.find(x=>x.uid===uid),tasks=data.tasks||[];
 ui.innerHTML='<link rel="stylesheet" href="'+new URL('./quest.css',import.meta.url)+'"><article><header><h2>Điểm tuần · '+week+'</h2><button class="go" data-a="close">Đóng</button></header><nav><button data-a="back">← Tuần trước</button><button data-a="now">Tuần này</button><button data-a="next">Tuần sau →</button><button data-a="csv">Xuất CSV cho Excel</button><button data-a="print">In / PDF</button></nav>'+
 '<details><summary>Giao nhiệm vụ và chỉnh sửa nhiệm vụ chưa bắt đầu</summary><form><nav><input name="title" placeholder="Tên nhiệm vụ" required minlength="2" maxlength="90"><select name="kind"><option value="all">Hoạt động</option><option value="work">Workbook</option><option value="interview">Phỏng vấn</option><option value="test">Kiểm tra</option><option value="hangul">Hangul</option><option value="read">Đọc TOPIK</option></select><label>Mục tiêu <input name="goal" type="number" min="1" max="100" value="1" required></label><label>Thưởng <input name="reward" type="number" min="0" max="5" value="1" required></label><label>Từ <input type="date" name="from" min="'+data.today+'" value="'+data.today+'" required></label><label>Đến <input name="until" type="date" min="'+data.today+'" value="'+data.today+'" required></label><select name="level">'+['Tất cả cấp','Hangul','Sơ cấp 1','Sơ cấp 2','Trung cấp 1','Trung cấp 2','Cao cấp 1','Cao cấp 2'].map((x,i)=>'<option value="'+(i-1)+'">'+x+'</option>').join('')+'</select><select name="uid"><option value="">Cả nhóm</option>'+rows.map(x=>'<option value="'+esc(x.uid)+'">'+esc(x.name)+'</option>').join('')+'</select><select name="penalty"><option value="0">Không phạt</option><option value="2">Bài tập bắt buộc −2</option><option value="3">Thi / phỏng vấn bắt buộc −3</option></select><button class="go">Lưu nhiệm vụ</button></nav></form><small>Chọn ngày trong cùng một tuần. Chỉ phạt nhiệm vụ giao đích danh, chọn tất cả cấp. Bài tập nộp muộn trong tuần được hoàn 1 điểm.</small>'+
 tasks.map((t,i)=>'<p>'+esc(t.title)+' · '+t.fromday+' → '+t.until+' · +'+t.reward+(t.fromday>data.today?' <button data-edit="'+i+'">Sửa</button>':'')+'</p>').join('')+'</details>'+
 (selected?'<h3>'+esc(selected.name)+'</h3><p>'+esc(selected.request||'')+' '+esc(selected.reason||'')+'</p><nav>'+(week<=data.today&&new Date(week).getTime()+604800000>Date.parse(data.today)?'<button data-a="adjust">Điều chỉnh</button><button data-a="fraud">Ghi nhận gian lận đã xác minh</button>':selected.eligible?'<button data-a="approved">Duyệt</button><button data-a="rejected">Từ chối</button><button data-a="awarded">Đã trao thưởng</button>':'')+'</nav><details open><summary>Nhật ký điểm</summary><div style="max-height:210px;overflow:auto">'+(data.log||[]).map(x=>'<p>'+new Date(x.ts).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' · '+esc(x.note)+' · '+x.pts+'</p>').join('')+'</div></details>':'')+
 '<h3>'+rows.filter(x=>x.eligible).length+' học viên đủ điều kiện</h3><nav><button data-a="prevPage" '+(!page?'disabled':'')+'>Trước</button> Trang '+(page+1)+' <button data-a="nextPage" '+((page+1)*8>=rows.length?'disabled':'')+'>Sau</button></nav>'+rows.slice(page*8,page*8+8).map((x,i)=>'<div class="row"><button data-profile="'+i+'">#'+x.rank+' '+esc(x.name)+'</button><div>'+x.points+' điểm · '+x.lessons+' bài · '+x.days+' ngày '+(x.request?'✉':'')+'</div>'+esc(({pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối',awarded:'Đã trao'})[x.review]||(x.eligible?'Đủ điều kiện':'—'))+' <button data-row="'+i+'">Xem</button></div>').join('')+'</article>';
 const f=$('form');
 f.onsubmit=e=>{e.preventDefault();call('adminTask',{...Object.fromEntries(new FormData(f)),id:f.dataset.edit||null})};
 $('article').onclick=e=>{
 const {a,row,edit}=e.target.dataset;
 if(e.target.dataset.profile!=null){profile?.(rows[page*8+Number(e.target.dataset.profile)].uid);return}
 if(a==='prevPage'||a==='nextPage'){page+=a==='prevPage'?-1:1;render();return}
 if(row!=null){uid=rows[page*8+Number(row)].uid;call();modal.scrollTop=0;return}
 if(edit!=null){const t=tasks[edit];for(const [k,v] of Object.entries({...t,from:t.fromday,uid:t.recipient||''}))if(f.elements.namedItem(k))f.elements.namedItem(k).value=v;f.dataset.edit=t.id;return}
 if(!a)return;
 if(a==='close')return modal.close();
 if(['next','back','now'].includes(a)){page=0;week=a==='now'?undefined:new Date(Date.parse(week)+(a==='next'?1:-1)*604800000).toISOString().slice(0,10);uid=undefined;return call()}
 if(a==='print'){const w=window.open('','_blank');if(w){w.document.body.innerHTML='<h1>MR LEE · Tuần '+week+'</h1>'+rows.map(r=>'<p>'+r.rank+'. '+esc(r.name)+' · '+r.points+' điểm · '+r.lessons+' bài · '+r.days+' ngày · '+(r.eligible?'Đủ điều kiện':'—')+'</p>').join('');w.print()}return}
 if(a==='csv'){const text=[['Hạng','Tên','Điểm','Bài','Ngày','Đủ điều kiện','Duyệt'],...rows.map(x=>[x.rank,x.name,x.points,x.lessons,x.days,x.eligible,x.review])].map(r=>r.map(v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');const b=document.createElement('a');b.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv'}));b.download='MRLee-'+week+'.csv';b.click();setTimeout(()=>URL.revokeObjectURL(b.href),5000);return}
 const reason=prompt('Lý do xử lý với '+selected.name+' (ít nhất 4 ký tự)');if(!reason||reason.trim().length<4)return;
 const id=crypto.randomUUID();
 if(a==='adjust'){const delta=Number(prompt('Số điểm cộng hoặc trừ'));if(Number.isInteger(delta)&&delta)call('adminAdjust',{id,delta,reason})}
 else if(a==='fraud'){if(confirm('Xác nhận đã kiểm tra bằng chứng gian lận của '+selected.name+'?'))call('adminFraud',{id,reason})}
 else call('adminReview',{state:a,reason})
 }
 }
}