(()=>{'use strict';
const f=document.getElementById('mrleeConsultForm'),stat=document.getElementById('mrleeConsultStatus'),submit=document.getElementById('mrleeConsultSubmit'),under=document.getElementById('mrleeUnder18'),guardian=document.getElementById('mrleeGuardian'),grow=document.getElementById('mrleeGuardianRow');
document.querySelectorAll('.mrlee-theme-switch button').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.theme==='future'?'future':'fresh';document.documentElement.dataset.mrleeTheme=mode;try{localStorage.setItem('MRLEE.THEME.V1',mode)}catch(_){}update()}));
function update(){document.querySelectorAll('.mrlee-theme-switch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===document.documentElement.dataset.mrleeTheme)))}update();
const $=id=>document.getElementById(id);
// Preserve the site's native contact options without covering the form.
window.addEventListener('DOMContentLoaded',()=>{
 const contact=$('mrleeContactNative');
 if(contact){
   contact.style.removeProperty('position');
   document.querySelector('#advisor footer').before(contact);
 }
});
const panels=Array.from(f.querySelectorAll('[data-step]'));
const topics=[...f.querySelectorAll('[name=program]')];
const field=name=>f.elements.namedItem(name);
const plans=[
 ['Chọn lớp vừa sức','Nếu chưa đọc được 한글, hãy bắt đầu với âm và ghép chữ. Nếu đã học, thử bài đầu vào để tránh học lại phần đã biết.','Bạn muốn dùng tiếng Hàn trong tình huống nào?','Ví dụ: Em đọc được chữ nhưng chưa nghe kịp khi giao tiếp. Em rảnh ba tối mỗi tuần.','Kiểm tra đầu vào','kiem-tra-dau-vao'],
 ['Lập kế hoạch ôn thi','Bắt đầu từ điểm thi gần nhất hoặc một bài làm thử. So sánh kết quả từng kỹ năng với cấp bạn muốn đạt.','Bạn nhắm đến cấp mấy, khi nào thi và phần nào khó nhất?','Ví dụ: Em cần TOPIK 3 trong sáu tháng, còn yếu phần viết.','Xem lộ trình TOPIK','lo-trinh-topik'],
 ['Cân nhắc khóa tiếng','Cùng xem thời điểm tốt nghiệp, mục tiêu sau khóa tiếng và khoản chi dự kiến cho học phí, chỗ ở, sinh hoạt.','Sau khi học tiếng, bạn dự định làm gì?','Ví dụ: Em muốn học tiếng trước khi vào ngành thiết kế. Em chưa chọn thành phố.','Xem lộ trình du học','tuyen-sinh'],
 ['So sánh chương trình học','Chọn ngành trước, sau đó so sánh trường theo ngôn ngữ giảng dạy, điều kiện đầu vào, chi phí và kỳ tuyển sinh.','Tiêu chí nào quan trọng nhất khi chọn trường?','Ví dụ: Em muốn học điều dưỡng, cần so sánh học phí và ký túc xá.','Tìm hiểu các trường','ban-do-dai-hoc-han-quoc'],
 ['Xác định hướng chuyên môn','Hãy ghi lại chuyên ngành đã học, đề tài bạn quan tâm và ngôn ngữ muốn sử dụng khi nghiên cứu.','Bạn định học thạc sĩ hay tiến sĩ, theo hướng nào?','Ví dụ: Em học quản trị và muốn nghiên cứu về hành vi người tiêu dùng.','Tìm hiểu học bổng','hoc-bong-han-quoc'],
 ['Luyện nói từ hồ sơ thật','Thử trả lời ngắn gọn vì sao bạn chọn ngành, chọn trường và sẽ học thế nào. Câu trả lời cần khớp với hồ sơ của bạn.','Bạn sắp phỏng vấn ở đâu và cần luyện phần nào?','Ví dụ: Em sắp phỏng vấn với trường và khó trình bày kế hoạch học tập.','Luyện phỏng vấn','on-luyen-phong-van'],
 ['Bắt đầu từ điều bạn muốn làm','Chưa chọn trường cũng không sao. Hãy mô tả điều bạn muốn làm trong một năm tới và trở ngại lớn nhất hiện tại.','Bạn đang phân vân giữa những lựa chọn nào?','Ví dụ: Em đang học lớp 12, chưa biết nên học tiếng ở Việt Nam bao lâu trước khi đi.','Xem các hướng học','hoc-tieng-han']
];
let step=0,widget,locked=false;
const dob=field('dossier_date_of_birth');
const today=new Date();
dob.max=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
function syncAge(){
 const minor=!dob.disabled&&dob.value&&Number(dob.value.replaceAll('-',''))>Number(dob.max.replaceAll('-',''))-180000;
 if(minor)under.checked=true;else if(under.disabled)under.checked=false;
 under.disabled=Boolean(minor);
 grow.hidden=!under.checked;
 guardian.required=under.checked;
 if(!under.checked)guardian.checked=false;
}
under.addEventListener('change',syncAge);
dob.addEventListener('change',syncAge);
function syncEmail(){
 const required=field('preferred_contact').value==='email';
 field('email').required=required;
 $('emailLabel').textContent=required?'Email *':'Email (tùy chọn)';
}
field('preferred_contact').addEventListener('change',syncEmail);
function choose(){
 const i=topics.findIndex(t=>t.checked);
 if(i<0)return;

 const [title,tip,question,hint,link,url]=plans[i];
 $('guideTitle').textContent=title;
 $('guideText').textContent=tip;
 $('question').textContent=question;
 $('prompt').textContent=topics[i].value+' · Bạn có thể bỏ qua bước này.';
 $('summary').textContent=topics[i].value;
 $('resource').href=url+'.html';
 $('resource').textContent=link+' ↗';
 field('message').placeholder=hint;
 const abroad=i>=2&&i<=5;
 $('more').hidden=!abroad;
 for(const el of f.querySelectorAll('[name^=dossier_]')){
  let show=abroad;
  if(el.name==='dossier_korean_level')show=true;
  if(el.name==='dossier_topik_score')show=abroad||i===1;
  if(el.name==='dossier_academic_level')show=abroad||i===6;
  if(el.name==='dossier_target_major')show=abroad&&i!==2;
  el.disabled=!show;
  el.closest('label').hidden=!show;
 }
 syncAge();
 status('');
}
topics.forEach(t=>t.addEventListener('change',choose));
function verify(){
 if(step!==2||widget!==undefined||locked)return;
 if(!window.turnstile){status('Đang chờ xác minh. Nếu khung không hiện, hãy kiểm tra kết nối và thử lại.');return}
 const node=f.querySelector('.cf-turnstile');
 widget=window.turnstile.render(node,{sitekey:node.dataset.sitekey,size:'flexible',
 callback:()=>status(''), 'error-callback':()=>{status('Không thể xác minh. Hãy kiểm tra kết nối và thử lại.');return true}});
}
window.addEventListener('load',verify);
document.querySelector('script[src*="challenges.cloudflare.com"]')?.addEventListener('load',verify);
function display(n,focus=true){
 step=n;
 $('guide').classList.toggle('chosen',n!==0);
 panels.forEach((p,i)=>p.hidden=i!==n);
 [...$('steps').children].forEach((el,i)=>el.setAttribute('aria-current',i===n?'step':'false'));
 $('prev').hidden=n===0;
 $('next').hidden=n===2;
 submit.hidden=n!==2;
 $('next').textContent=n===0?'Tiếp tục →':'Đến phần liên hệ →';
 status('');
 if(focus){panels[n].querySelector('h2').focus({preventScroll:true});(n===1&&matchMedia('(max-width:920px)').matches?$('guideTitle'):$('steps')).scrollIntoView({block:'start'})}
 if(n===2){syncAge();syncEmail();verify()}
}
function validate(n){
 for(const x of panels[n].querySelectorAll('input,select,textarea')){
  if(x.disabled)continue;
  if(x.name==='full_name')x.setCustomValidity(x.value.trim().length<2?'Vui lòng nhập họ tên.':'');
  if(x.name==='phone')x.setCustomValidity(/^\+?[\d ().-]+$/.test(x.value.trim())&&/^\d{9,15}$/.test(x.value.replace(/\D/g,''))?'':'Vui lòng nhập số điện thoại gồm 9 đến 15 chữ số.');
  if(!x.checkValidity()){
   if(step!==n)display(n);
   if(x.closest('details'))x.closest('details').open=true;
   status(n===0?'Hãy chọn mục tiêu bạn muốn trao đổi.':'Vui lòng kiểm tra mục được đánh dấu.');
   x.reportValidity();return false;
  }
 }
 return true;
}
function advance(){if(!locked&&step<2&&validate(step))display(step+1)}
$('next').onclick=advance;
$('prev').onclick=()=>{if(!locked)display(step-1)};
$('edit').onclick=()=>{if(!locked)display(0)};
f.addEventListener('input',e=>e.target.setCustomValidity?.(''));
choose();syncEmail();display(0,false);
function status(t,success=false){stat.textContent=t;stat.className='mrlee-form-status'+(success?' success':'')}
f.addEventListener('submit',async e=>{
e.preventDefault();if(locked)return;
if(step<2){advance();return}
syncAge();syncEmail();
if(![0,1,2].every(validate))return;
if(!f.reportValidity()){status('Vui lòng kiểm tra các trường bắt buộc.');return}
if(under.checked&&!guardian.checked){status('Cần có sự đồng ý của phụ huynh/người giám hộ trước khi gửi yêu cầu.');return}
const token=f.querySelector('[name="cf-turnstile-response"]')?.value||'';
if(!token){verify();if(widget===undefined){status('Chưa tải được khung xác minh. Hãy kiểm tra kết nối hoặc dùng nút Liên hệ ở cuối trang.');return}status('Hãy hoàn thành xác minh Cloudflare trước khi gửi.');return}
const data=Object.fromEntries(new FormData(f).entries());delete data['cf-turnstile-response'];
for(const key of Object.keys(data))data[key]=data[key].trim();
const profile_details={};for(const [key,value] of Object.entries(data)){if(key.startsWith('dossier_')){const name=key.slice(8);if(String(value).trim())profile_details[name]=String(value).trim();delete data[key];}}data.profile_details=profile_details;
data.consent=document.getElementById('mrleeConsultConsent').checked;data.under18=under.checked;data.guardian=guardian.checked;data.turnstileToken=token;
locked=true;f.inert=true;submit.disabled=true;submit.textContent='Đang lưu yêu cầu...';status('Đang gửi phiếu an toàn đến hệ thống.');
try{
const r=await fetch('https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-consultation-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:window.AbortSignal?.timeout?.(25000)});
const result=await r.json();if(!r.ok||!result?.ok)throw Error(result?.error||'Không thể lưu yêu cầu.');
// Receipt is required; never show success without an actual server-issued reference.
if(typeof result.requestId!=='string'||!/^[A-Za-z0-9_-]{8,100}$/.test(result.requestId))throw Error('Hệ thống chưa trả về mã phiếu hợp lệ. Vui lòng liên hệ bộ phận tư vấn để kiểm tra trước khi gửi lại.');
$('steps').hidden=true;f.hidden=true;
$('mrleeConsultReceipt').hidden=false;
$('mrleeConsultReceipt').querySelector('h2').focus();document.getElementById('mrleeConsultReceiptId').textContent=result.requestId;
document.getElementById('mrleeConsultReceiptText').textContent=result.message||'Yêu cầu của bạn đã được tiếp nhận; hãy lưu mã phiếu.';
status('✓ Phiếu đã được lưu. Bạn có thể lưu lại mã yêu cầu để đối chiếu.',true);f.querySelectorAll('input,select,textarea').forEach(x=>{if(x.type!=='hidden'&&!x.closest('.cf-turnstile'))x.disabled=true});submit.hidden=true;
}catch(err){locked=false;status(err instanceof TypeError||err.name==='TimeoutError'||err instanceof SyntaxError?'Chưa xác nhận được kết quả. Hãy kiểm tra kết nối và liên hệ MR LEE trước khi gửi lại.':err.message);if(window.turnstile?.reset)window.turnstile.reset(widget)}
finally{f.inert=false;submit.disabled=false;if(!submit.hidden)submit.textContent='Gửi yêu cầu tư vấn'}
});
$('mrleeCopyRequest').onclick=async()=>{
 try{await navigator.clipboard.writeText($('mrleeConsultReceiptId').textContent);$('copyStatus').textContent='Đã sao chép mã phiếu.'}
 catch{$('copyStatus').textContent='Hãy chọn mã phía trên để sao chép thủ công.'}
};
})();
