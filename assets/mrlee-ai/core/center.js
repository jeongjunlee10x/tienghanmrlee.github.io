
import {call,grade,history,appeal,resultText,jpeg,wav,site,observeAuth} from './client.js';
import {localAnswer} from './local.js';
const $=id=>document.getElementById(id);
let korean='',page=0,blob=null,recorder=null,stream=null,timer=null,previewURL='',uid='',serial=0;
const errors=e=>e?.message||'Chưa xử lý được yêu cầu.';
const refFor=new Map(),tutorCache=new Map();
function ref(key,body){const signature=JSON.stringify(body),old=refFor.get(key);if(old?.signature===signature)return old.id;const id=crypto.randomUUID();refFor.set(key,{signature,id});return id}
const element=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
function clearVoice(){clearTimeout(timer);if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;blob=null;if(previewURL)URL.revokeObjectURL(previewURL);previewURL='';$('preview').removeAttribute('src');$('preview').hidden=true;}
observeAuth(u=>{if(uid&&u?.uid!==uid){serial++;clearVoice();refFor.clear();tutorCache.clear();for(const name of ['text','prompt','answer','voicePrompt'])$(name).value='';for(const name of ['tutorResult','writeResult','voiceResult','results'])$(name).textContent='';}uid=u?.uid||'';});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 const select=()=>{
   for(const n of document.querySelectorAll('[data-tab]')){
     n.setAttribute('aria-pressed',String(n===b));
     $(n.dataset.tab).hidden=n!==b;
   }
   if(b.dataset.tab==='history')load();
 };
 if(window.MRLeeMotion)window.MRLeeMotion.transition(select,$(b.dataset.tab));
 else select();
});
async function perform(form,status,buttonWork){
 const button=form.querySelector('button.primary'),current=serial;form.setAttribute('aria-busy','true');button.disabled=true;$(status).textContent='Đang xử lý…';
 try{await buttonWork(current);if(serial===current)$(status).textContent='';}catch(e){if(serial===current)$(status).textContent=errors(e);}finally{form.removeAttribute('aria-busy');button.disabled=false;}
}
$('tutorForm').onsubmit=e=>{e.preventDefault();perform(e.currentTarget,'tutorStatus',async n=>{
 $('speak').hidden=true;
 const mode=$('mode').value,level=$('level').value,text=$('text').value.trim();
 let data=await localAnswer(mode,text);
 if(n!==serial)return;
 if(!data){
  if(!$('tutorConsent').checked)throw Error('Đánh dấu đồng ý để dùng AI trực tuyến, hoặc chọn Tra cứu miễn phí.');
  const key=JSON.stringify([mode,level,text]);
  data=tutorCache.get(key);
  if(!data){
   data=await call(site('api/ai-learn'),{mode,level,text,consent:true});
   if(n!==serial)return;
   if(tutorCache.size>=24)tutorCache.delete(tutorCache.keys().next().value);
   tutorCache.set(key,data);
  }
 }
 if(n!==serial)return;$('tutorResult').textContent=(data.source==='local'?'TRA CỨU MIỄN PHÍ · Không gọi AI\n\n':'TRỢ GIẢNG AI · Ước tính/giải thích\n\n')+data.answer;korean=data.korean;$('speak').hidden=!korean||!window.speechSynthesis;
})};
$('speak').onclick=()=>{const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ko'));if(!voice){$('tutorStatus').textContent='Thiết bị chưa cài giọng tiếng Hàn.';return}speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(korean);utter.voice=voice;utter.lang='ko-KR';utter.rate=.87;speechSynthesis.speak(utter)};
$('writeForm').onsubmit=e=>{e.preventDefault();perform(e.currentTarget,'writeStatus',async n=>{
 const fs=[...$('images').files];if(fs.length>2)throw Error('Tối đa 2 ảnh bài viết.');
 const work={prompt:$('prompt').value.trim(),answer:$('answer').value.trim(),paper:$('paper').files[0]?await jpeg($('paper').files[0]):'',images:await Promise.all(fs.map(jpeg))};
 if((!work.prompt&&!work.paper)||(!work.answer&&!work.images.length))throw Error('Cần đề bài và bài làm.');
 const kind=$('kind').value;const row=await grade(kind,work,ref('writing',{kind,work}));if(n===serial){const result=$('writeResult');result.textContent=resultText(row);window.MRLeeMotion?.score(result,row)}
})};
$('record').onclick=async()=>{try{
 clearVoice();$('voiceFile').value='';const current=serial;stream=await navigator.mediaDevices.getUserMedia({audio:true});if(current!==serial){clearVoice();return}
 const media=stream,rec=recorder=new MediaRecorder(media);const chunks=[];rec.ondataavailable=x=>chunks.push(x.data);rec.onstop=()=>{
  media.getTracks().forEach(t=>t.stop());if(rec!==recorder)return;
  clearTimeout(timer);stream=null;$('record').disabled=false;$('stop').disabled=true;
  if(current!==serial||$('voiceFile').files.length)return;blob=new Blob(chunks,{type:rec.mimeType});previewURL=URL.createObjectURL(blob);$('preview').src=previewURL;$('preview').hidden=false;$('voiceFile').value='';
 };recorder.start();window.MRLeeMotion?.record($('stop'),recorder);$('record').disabled=true;$('stop').disabled=false;timer=setTimeout(()=>$('stop').click(),50000)
 }catch(e){clearVoice();$('voiceStatus').textContent='Không mở được micro. Bạn có thể tải bản ghi âm.'}};
$('stop').onclick=()=>{if(recorder?.state==='recording')recorder.stop()};
$('voiceFile').onchange=()=>{clearVoice();};
$('voiceForm').onsubmit=e=>{e.preventDefault();perform(e.currentTarget,'voiceStatus',async n=>{
 if(recorder?.state==='recording')throw Error('Hãy dừng ghi âm trước khi nộp.');
 const work={prompt:$('voicePrompt').value.trim(),audio:await wav($('voiceFile').files[0]||blob)};
 const kind=$('voiceKind').value,row=await grade(kind,work,ref('voice',{kind,work}));if(n===serial){const result=$('voiceResult');result.textContent=resultText(row);window.MRLeeMotion?.score(result,row)}
})};
async function load(){
 const n=serial,box=$('results');box.textContent='Đang tải…';try{
 const data=await history(page);if(n!==serial)return;box.replaceChildren();
 $('previous').disabled=!page;$('next').disabled=data.rows.length<=5;
 if(!data.rows.length)box.textContent='Chưa có bài nộp.';
 for(const row of data.rows.slice(0,5)){
 const item=element('div','');item.className='record';item.append(element('strong',row.title),element('p',new Date(row.created_at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})),element('pre',resultText(row)));
 if(row.status==='graded'){const b=element('button','Yêu cầu giáo viên xem lại');b.onclick=async()=>{b.disabled=true;try{await appeal(row.id);load()}catch(e){item.append(element('p',errors(e)));b.disabled=false}};item.append(b)}
 box.append(item)}
 }catch(e){if(n===serial)box.textContent=errors(e)}
}
$('previous').onclick=()=>{if(page){page--;load()}};$('next').onclick=()=>{page++;load()};$('refresh').onclick=load;
window.addEventListener('pagehide',clearVoice);


const campusParams=new URLSearchParams(location.search);
if(campusParams.get('task')==='writing'){
 document.querySelector('[data-tab="writing"]')?.click();
 const question=campusParams.get('question');
 if(['51','52','53','54'].includes(question))$('kind').value=question;
}
