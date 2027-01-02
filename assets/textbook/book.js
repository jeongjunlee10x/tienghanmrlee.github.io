import {currentStore} from '../studio/learner-store.js';
const host=document.getElementById('lessonStudy');
const root=host?host.attachShadow({mode:'open'}):document;
if(host){
 const style=document.createElement('link');
 style.rel='stylesheet';style.href='assets/textbook/book.css?v=lesson188';
 root.append(style);
 const article=document.createElement('article');
 article.innerHTML='<small id="page"></small><h2 id="title"></h2><section id="work">Đang tải bài…</section><p id="notice" role="status"></p>';
 root.append(article);
}
const $=id=>root.getElementById(id), work=$('work');
const skills=['Từ vựng','Ngữ pháp','Nói','Nghe','Đọc','Viết'];
const params=new URLSearchParams(host?{cap:host.dataset.cap,bai:host.dataset.bai,skill:host.dataset.skill}:location.search);
function param(name,max,defaultValue){
 const x=Number(params.get(name));
 return Number.isInteger(x)&&x>=1&&x<=max?x:defaultValue;
}
const level=param('cap',6,1), unit=param('bai',15,1), skill=param('skill',6,3);
const index=(level-1)*15+unit-1, first=index===0;
const key='textbook.1.'+level+'.'+unit+'.';
const url=(i,s)=>'giao-trinh.html?cap='+(1+Math.floor(i/15))+'&bai='+(i%15+1)+'&skill='+s;
const legacy=slug=>'bai-'+slug+'.html?cap='+level+'&bai='+unit;
function el(parent,tag,text='',cls=''){
 const node=document.createElement(tag);
 node.textContent=text;node.className=cls;parent.append(node);return node;
}
function button(parent,text,fn,cls=''){
 const b=el(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
}
function korean(parent,text){
 const line=el(parent,'p',text);line.lang='ko';return line;
}
function check(parent,text,initial=false){
 const label=el(parent,'label'),input=el(label,'input');input.type='checkbox';input.checked=initial;
 label.append(' '+text);return input;
}
function notice(text){$('notice').textContent=text}
function select(parent,name,options,initial=0){
 const menu=el(parent,'select');menu.setAttribute('aria-label',name);
 options.forEach((text,i)=>menu.add(new Option(text,i)));menu.selectedIndex=initial;return menu;
}
function field(parent,label){
 const input=el(parent,'textarea');input.placeholder=label;input.setAttribute('aria-label',label);input.maxLength=1800;return input;
}
let db,lesson,title,vi,lines,epoch=0,rec=null,rate=1,closed=false;
let quizAudio;
function stop(except,keepLessonAudio=false){
 quizAudio?.pause();
 if(host&&!keepLessonAudio)window.LeeListen?.cancel?.();
 const media=work.querySelector('audio');
 if(media&&media!==except)media.pause();
 work.querySelector('#original-tracks iframe')?.remove();
 epoch++;if(rec){rec.onend=rec.onresult=rec.onerror=null;rec.abort();rec=null}
 window.speechSynthesis?.cancel();
}
window.addEventListener('pagehide',()=>{closed=true;stop()});
window.addEventListener('pageshow',()=>closed=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();notice('Tạm dừng. Bạn có thể nghe lại hoặc tiếp tục bằng bàn phím.')}});
function speak(text,role=0,done=()=>{}){
 stop();
 const ticket=epoch;
 const synth=window.speechSynthesis;
 const voices=synth?.getVoices().filter(v=>/^ko/i.test(v.lang))||[];
 if(!voices[role]){
  notice('Thiết bị thiếu giọng Hàn cho vai '+(role?'B':'A')+'. Bạn có thể đọc lời thoại hoặc dùng mục Nghe mẫu MR LEE.');
  return false;
 }
 const u=new SpeechSynthesisUtterance(text);
 u.voice=voices[role];u.lang='ko-KR';u.rate=rate;
 u.onend=()=>{if(ticket===epoch)done()};
 u.onerror=()=>{if(ticket===epoch)notice('Không phát được giọng này. Hãy kiểm tra giọng Hàn trên thiết bị.')};
 synth.speak(u);return true;
}
function audioControls(){
 const row=el(work,'div','','actions');
 const speed=select(row,'Tốc độ',['0.75×','0.8×','1×','1.25×'],2);
 speed.onchange=()=>rate=[.75,.8,1,1.25][speed.selectedIndex];
 button(row,'Dừng âm thanh',()=>{stop();notice('Đã dừng. Bạn vẫn có thể nhập câu trả lời.')});
 return row;
}
const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
function dictate(input,complete=()=>{}){
 stop();
 if(!Recognizer)return notice('Trình duyệt chưa hỗ trợ nhận diện tiếng Hàn. Hãy nhập câu trả lời.');
 const r=new Recognizer(),ticket=epoch;
 rec=r;r.lang='ko-KR';r.continuous=false;r.interimResults=false;
 let result='';
 r.onresult=e=>{result=e.results[0][0].transcript;input.value=result;input.dispatchEvent(new Event('input'))};
 r.onerror=()=>{result='';notice('Chưa nhận được giọng nói. Kiểm tra quyền micro hoặc nhập câu trả lời.')};
 r.onend=()=>{if(ticket===epoch){rec=null;if(result){notice('Đã nhận giọng nói.');complete()}}};
 try{r.start();notice('Đang nghe… Nhấn Dừng micro để kết thúc lượt.')}catch{rec=null;notice('Không thể mở micro. Bạn vẫn có thể nhập câu.')}
}
function mic(row,input){
 button(row,'Nói bằng micro',()=>dictate(input));
 button(row,'Dừng micro',()=>rec?rec.stop():notice('Micro đang tắt.'));
}
async function coach(text,mode,host){
 if(!confirm('Gửi nội dung đã nhập và ngữ cảnh bài cho trợ giảng MR LEE để nhận phản hồi? Không nhập thông tin riêng tư.'))return;
 host.textContent='Đang chờ trợ giảng…';
 try{
  const {call,site}=await import('../mrlee-ai/core/client.js');
  const res=await call(site('api/ai-learn'),{mode,level:['','sc1','sc2','tc1','tc2','cc1','cc2'][level],text:text.slice(0,2390),consent:true});
  if(!res.answer)throw Error();
  host.textContent=res.answer;
  if(res.korean){korean(host,res.korean);button(host,'Nghe câu tiếng Hàn',()=>speak(res.korean))}
  return res;
 }catch(e){host.textContent='Trợ giảng chưa phản hồi. '+(e.message||'Hãy kiểm tra mạng và thử lại.');}
}
function roleplay(){
 if(first){
  const pic=el(work,'img');pic.src='assets/textbook/greeting.webp';pic.alt='Hai sinh viên chào nhau ở sân trường';
 }
 const row=audioControls();
 const mode=select(row,'Luyện nói',['Hội thoại mẫu','Đóng vai','Hội thoại AI','Nghe và nhắc lại']);
 const box=el(work,'div');
 function show(){
  stop();notice('');box.replaceChildren();
  const panel=el(box,'div','','panel'), actions=el(box,'div','','actions');
  if(mode.value==='0'){
   const captions=check(actions,'Tiếng Hàn',true),translation=check(actions,'Dịch Việt');
   const entries=lines.map(([ko,v],i)=>{
    const item=el(panel,'div'),line=korean(item,ko),meaning=el(item,'p',v);
    line.prepend(button(document.createDocumentFragment(),(i%2?'B':'A')+' ▶ ',()=>speak(ko,i%2)));
    meaning.hidden=true;
    return {item,line,meaning};
   });
   captions.onchange=()=>entries.forEach(({line})=>line.lastChild.textContent=captions.checked?lines[entries.findIndex(e=>e.line===line)][0]:' ');
   translation.onchange=()=>entries.forEach(({meaning})=>meaning.hidden=!translation.checked);
   const loop=check(actions,'Lặp');
   function play(i){
    entries.forEach(({item},n)=>item.style.fontWeight=i===n?'750':'400');
    speak(lines[i][0],i%2,()=>{if(i+1<lines.length)play(i+1);else if(loop.checked)play(0);else notice('Đã nghe hết hội thoại.')});
   }
   button(actions,'Nghe cả đoạn',()=>play(0),'primary');
   button(actions,'Tập trả lời',()=>{mode.value='1';show()});
   return;
  }
  if(mode.value==='3'){
   const choose=select(actions,'Câu luyện',lines.map((_,i)=>'Câu '+(i+1)));
   const sample=korean(panel,lines[0][0]),meaning=el(panel,'p',lines[0][1]);
   const input=field(box,'Nói hoặc nhập lại câu mẫu'),tools=el(box,'div','','actions');
   button(actions,'Nghe mẫu',()=>speak(sample.textContent));
   mic(tools,input);
   const feedback=el(box,'p');
   button(tools,'So sánh chữ',()=>{
    const split=t=>t.normalize('NFC').replace(/[.,!?]/gu,'').trim().split(/\s+/);
    const words=split(input.value),missing=[];
    for(const token of split(sample.textContent)){
     const n=words.indexOf(token);
     if(n<0)missing.push(token);else words.splice(n,1);
    }
    feedback.textContent=missing.length?'Chưa nhận ra: '+missing.join(' · '):
     split(input.value).join(' ')===split(sample.textContent).join(' ')?'Khớp lời mẫu.':'Kiểm tra thứ tự từ và từ thừa.';
   });
   choose.onchange=()=>{stop();[sample.textContent,meaning.textContent]=lines[choose.selectedIndex];input.value=feedback.textContent=''};
   el(box,'small','Đối chiếu bản nhận diện, không chấm phát âm. Trình duyệt có thể gửi âm thanh đến dịch vụ nhận diện.');
   return;
  }
  const ai=mode.value==='2';
  const status=el(panel,'strong'),prompt=korean(panel,''),log=el(panel,'div');
  const input=field(box,'Nhập hoặc nói câu trả lời bằng tiếng Hàn');
  const controls=el(box,'div','','actions');
  el(box,'small','Nhận diện giọng nói do trình duyệt xử lý, có thể gửi âm thanh tới nhà cung cấp. MR LEE không lưu bản ghi ở đây.');
  mic(controls,input);
  let i=0,role=1,history=[],locked=false;
  const send=button(controls,'Gửi lượt',async()=>{
   if(locked||!input.value.trim())return notice('Hãy nhập hoặc nói một câu.');
   stop();
   const answer=input.value.trim();
   if(ai){
    locked=send.disabled=input.disabled=true;
    const context='Chủ đề '+title+' · '+vi+'. Phản hồi bằng tiếng Việt và đặt một câu hỏi tiếp bằng tiếng Hàn trong korean. '+history.slice(-4).join('\n').slice(-950)+'\n'+prompt.textContent+'\n'+answer.slice(0,1100);
    const res=await coach(context,'conversation',log);
    locked=send.disabled=input.disabled=false;
    if(!box.contains(log)||!res)return;
    history.push(prompt.textContent,answer);
    if(res.korean)prompt.textContent=res.korean;
    input.value='';return;
   }
   history.push(answer);i++;input.value='';advance();
  },'primary');
  button(controls,'Nghe lại',()=>{if(!locked&&prompt.textContent)speak(prompt.textContent,0)});
  if(ai){
   status.textContent='Hội thoại AI · Câu mở đầu mẫu';
   prompt.textContent=lines[0][0];
   button(actions,'Bắt đầu lại',show);return;
  }
  const auto=check(actions,'Tự nghe sau lượt máy');
  const hint=button(controls,'Gợi ý',()=>{if(i<lines.length)notice(lines[i].join(' · '))});
  const skip=button(controls,'Bỏ qua',()=>{stop();i++;input.value='';advance()});
  button(actions,'Đổi vai',()=>{role=1-role;reset()});
  button(actions,'Luyện lại',reset);
  button(actions,'Kết thúc',()=>{i=lines.length;advance()});
  function reset(){stop();i=0;history=[];input.value='';advance()}
  function advance(){
   notice('');stop();prompt.textContent='';log.replaceChildren();
   const finished=i>=lines.length;
   input.hidden=controls.hidden=finished;
   if(finished){
    status.textContent='Kết thúc · '+history.length+' lượt đã trả lời';
    history.forEach(t=>korean(log,t));return;
   }
   const mine=()=>{status.textContent='Lượt của bạn · Vai '+(role?'B':'A');input.disabled=send.disabled=hint.disabled=skip.disabled=false};
   if(i%2===role){mine();return}
   prompt.textContent=lines[i][0];i++;
   status.textContent='Lượt máy · Vai '+(role?'A':'B');
   const next=()=>{mine();if(auto.checked&&!input.value.trim())dictate(input)};
   if(i===lines.length){controls.hidden=input.hidden=true;status.textContent='Lời cuối của máy · '+history.length+' lượt đã trả lời';speak(prompt.textContent,0);return}
   mine();
   speak(prompt.textContent,0,next);
  }
  reset();
 }
 mode.onchange=show;show();
}
function recordings(){
 const clips=lesson.clips||[];
 const box=el(work,'details');
 box.id='practice-audio';
 box.open=first;
 el(box,'summary',clips.length?'Nghe MP3 · Lặp đoạn A–B':'Luyện với tệp nghe trên máy');
 const player=el(box,'audio');
 player.controls=true;player.preload='metadata';player.style.width='100%';
 player.setAttribute('aria-label','Máy nghe luyện tập');
 const menu=el(box,'div','','actions');
 const speed=select(menu,'Tốc độ MP3',['0.75×','0.8×','1×','1.25×'],2);
 const info=el(box,'p');info.setAttribute('role','status');
 const loopInfo=el(box,'small');
 let start=null,end=null,objectURL='',plays=0,clip=null;
 const ready=()=>Number.isFinite(player.duration)&&player.duration>0;
 const message=()=>{loopInfo.textContent='A '+(start===null?'—':start.toFixed(2)+'s')+' · B '+(end===null?'—':end.toFixed(2)+'s')+' · Lượt nghe '+plays};
 const reset=()=>{start=end=null;message()};
 const applyRate=()=>{player.defaultPlaybackRate=player.playbackRate=[.75,.8,1,1.25][speed.selectedIndex]};
 speed.onchange=applyRate;
 function jump(t){
  if(!ready()){info.textContent='Chọn và tải tệp trước khi tua.';return}
  player.currentTime=Math.max(start??0,Math.min(t,end??player.duration));
 }
 button(menu,'−5 giây',()=>jump(player.currentTime-5));
 button(menu,'+5 giây',()=>jump(player.currentTime+5));
 button(menu,'Đặt A',()=>{
  if(!ready()){info.textContent='Chọn và tải tệp trước khi đặt A.';return}
  start=player.currentTime;end=null;message();info.textContent='Phát đến điểm kết thúc rồi chọn Đặt B.';
 });
 button(menu,'Đặt B',()=>{
  if(start===null||player.currentTime-start<.3){info.textContent='Chọn A trước B ít nhất 0,3 giây.';return}
  end=player.currentTime;player.currentTime=start;message();info.textContent='Đang bật lặp A–B.';
 });
 button(menu,'Bỏ lặp',()=>{reset();info.textContent='Đã bỏ lặp.'});
 button(menu,'Nghe lại',()=>{
  if(!ready()){info.textContent='Hãy chọn tệp nghe.';return}
  player.currentTime=start??0;
  player.play().catch(()=>info.textContent='Hãy bấm phát trên thanh âm thanh.');
 });
 player.onplay=()=>{stop(player);if(!plays||player.currentTime<.1||player.currentTime===start)plays++;message()};
 player.onloadedmetadata=applyRate;
 player.ontimeupdate=()=>{
  if(end!==null&&!player.paused&&player.currentTime>=end){player.currentTime=start;plays++;message()}
 };
 player.onended=()=>{
  if(end!==null){player.currentTime=start;player.play().catch(()=>info.textContent='Bấm phát để tiếp tục.')}
 };
 player.onerror=()=>{info.textContent='Không mở được tệp. Hãy thử MP3 khác.'};
 const answer=field(box,'Viết lại nội dung bạn vừa nghe');
 const result=el(box,'div');
 const reveal=button(box,'Kiểm tra chính tả',()=>{
  if(!clip||!answer.value.trim()){info.textContent='Hãy nhập nội dung đã nghe.';return}
  const norm=t=>t.normalize('NFC').replace(/[\s.,?!…]/gu,'');
  result.textContent=norm(clip[1])===norm(answer.value)?'Khớp câu mẫu, bỏ qua khoảng trắng và dấu câu.':'Đọc lại câu mẫu và so sánh.';
  korean(result,clip[1]);el(result,'p',clip[2]);
 });
 let request;
 async function source(item,file){
  request?.abort();
  const controller=new AbortController();
  request=controller;
  stop();if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL=file?URL.createObjectURL(file):'';
  clip=item;plays=0;reset();answer.value=result.textContent='';
  reveal.hidden=!item;
  player.removeAttribute('src');player.load();
  if(!file){
   info.textContent='Đang tải bản thu…';
   try{
    const response=await fetch(item[0],{signal:controller.signal});
    if(!response.ok)throw Error();
    const data=await response.blob();
    if(controller.signal.aborted)return;
    objectURL=URL.createObjectURL(data);
   }catch{
    if(!controller.signal.aborted)info.textContent='Không tải được MP3. Chọn Dùng bản thu này để thử lại.';
    return;
   }
  }
  player.src=objectURL;applyRate();
  info.textContent=file?'Tệp trên máy · Không tải lên máy chủ.':'Bài luyện MR LEE · Nghe rồi nhập câu.';
 }
 const files=el(box,'p');
 if(clips.length){
  const choose=select(files,'Bản thu MR LEE',clips.map((_,i)=>'MR LEE · Câu '+(i+1)));
  choose.onchange=()=>source(clips[choose.selectedIndex]);
  button(files,'Dùng bản thu này',()=>source(clips[choose.selectedIndex]));
  source(clips[0]);
 }else{reveal.hidden=true;info.textContent='Chọn tệp trên thiết bị để luyện nghe.'}
 const label=el(box,'label','Mở âm thanh từ máy ');
 const input=el(label,'input');input.type='file';input.accept='audio/*';
 input.onchange=()=>{if(input.files[0])source(null,input.files[0]);input.value=''};
 box.ontoggle=()=>{if(!box.open)player.pause()};
 el(box,'small','Khi đổi tệp, câu đang nhập ở đây sẽ được đặt lại.');
 if(!lesson.drive)return;
 const drive=el(work,'details');drive.id='original-tracks';
 el(drive,'summary','File nghe gốc · 005–013');
 el(drive,'p','Tra theo số track và trang in. Đối chiếu lời nghe trang 332, đáp án trang 346. Có thể mở file trên Drive nếu trình duyệt chặn trình phát.');
 const choices=select(drive,'Track giáo trình',lesson.drive.map(([n,p,t])=>'0'+String(n).padStart(2,'0')+' · tr. '+p+' · '+t));
 const frame=el(drive,'div');
 const link=el(drive,'a','Mở trên Drive ↗','go');link.target='_blank';link.rel='noopener noreferrer';
 const track=()=>lesson.drive[choices.selectedIndex][3];
 const close=()=>frame.replaceChildren();
 choices.onchange=()=>{close();link.href='https://drive.google.com/file/d/'+track()+'/view'};
 choices.onchange();
 button(drive,'Mở trình phát',()=>{
  stop();
  const iframe=el(frame,'iframe');
  iframe.title='Google Drive · '+choices.selectedOptions[0].textContent;
  iframe.src='https://drive.google.com/file/d/'+track()+'/preview';
  iframe.style.cssText='width:100%;height:185px;border:0';
 });
 button(drive,'Đóng trình phát',close);
 drive.ontoggle=()=>{if(!drive.open)close()};
}
function listen(){
 recordings();
 el(work,'h2','Chính tả hội thoại · Giọng thiết bị');
 const actions=audioControls();
 const selector=select(actions,'Chọn câu',lines.map((x,i)=>'Câu '+(i+1)));
 const answer=field(work,'Nghe và viết lại bằng tiếng Hàn');
 const result=el(work,'div','','panel');result.hidden=true;
 const normalize=t=>t.normalize('NFC').replace(/[\s.,!?。？！]/gu,'');
 let count=0;
 button(actions,'▶ Nghe',()=>{if(speak(lines[selector.selectedIndex][0]))notice('Lượt phát '+(++count))},'primary');
 button(work,'Đối chiếu',()=>{
  if(!answer.value.trim())return notice('Hãy nhập câu nghe được.');
  const [ko,v]=lines[selector.selectedIndex];
  result.hidden=false;result.textContent=normalize(answer.value)===normalize(ko)?'Khớp lời mẫu (bỏ qua khoảng trắng và dấu câu).':'Hãy đối chiếu với lời mẫu.';
  korean(result,ko);el(result,'p',v);
 });
 selector.onchange=()=>{stop();count=0;answer.value='';result.hidden=true;notice('')};
}
function read(){
 if(first){
  const bio=el(work,'div','','panel');
  el(bio,'strong','Hồ sơ câu lạc bộ · Đọc hiểu');
  const passage='안녕하세요? 저는 박지우입니다. 한국 사람입니다. 저는 학생이 아닙니다. 한국어 선생님입니다.';
  const text=korean(bio,passage);
  button(bio,'Nghe đoạn văn',()=>speak(passage));
  el(bio,'p','박지우 씨는 누구입니까?');
  const answer=el(bio,'p');
  ['학생','한국어 선생님','회사원'].forEach((option,j)=>button(bio,option,()=>{
   answer.textContent=['학생이 아닙니다 nghĩa là không phải học sinh.','Đúng. Câu cuối cho biết nghề nghiệp.','회사원 là nhân viên công ty. Hãy đọc lại câu cuối.'][j];
   if(j===1){
    text.textContent=passage.slice(0,passage.lastIndexOf('한국어'));
    el(text,'mark','한국어 선생님입니다.');
   }
  }));
  el(el(bio,'details'),'summary','Xem bản dịch').after('Xin chào, tôi là Park Jiwoo. Tôi là người Hàn Quốc. Tôi không phải học sinh. Tôi là giáo viên tiếng Hàn.');
 }

 const row=audioControls();
 const show=check(row,'Dịch Việt');
 const transcript=el(work,'div','','panel');
 const translations=lines.map(([ko,v],i)=>{
  const p=korean(transcript,ko);
  button(p,' ▶',()=>speak(ko)).setAttribute('aria-label','Đọc câu '+(i+1));
  const t=el(transcript,'p',v);t.hidden=true;return t;
 });
 show.onchange=()=>translations.forEach(t=>t.hidden=!show.checked);
 const question=el(work,'h2','Câu nào mang nghĩa sau?'),choices=el(work,'div','','actions');
 const result=el(work,'p');let at=0;
 function quiz(){
  choices.replaceChildren();result.textContent='';question.textContent='Tìm câu tiếng Hàn · '+lines[at][1];
  const offset=Math.floor(Math.random()*lines.length);
  lines.forEach((_,j)=>{
   const n=(j+offset)%lines.length;
   button(choices,lines[n][0],()=>{
    if(at===n){result.textContent='Chính xác. '+lines[n][1];choices.querySelectorAll('button').forEach(x=>x.disabled=true);
     if(at+1<lines.length)button(choices,'Câu tiếp theo',()=>{at++;quiz()},'primary');
     else button(choices,'Làm lại',()=>{at=0;quiz()});
    }else result.textContent='Câu bạn chọn có nghĩa là “'+lines[n][1]+'”. Hãy chọn lại.';
   });
  });
 }
 quiz();
}
function write(grammar=false){
 el(work,'h2',grammar?(host?'Đặt câu · '+lesson.studio.rule:'Đặt câu với '+lesson.form):'Viết về '+vi.toLowerCase());
 el(work,'p',host&&grammar?'Áp dụng mẫu vừa học. Thay một chi tiết để viết câu của riêng bạn.':first?'Tự giới thiệu bằng tên gọi, quốc tịch và nghề nghiệp. Có thể dùng thông tin hư cấu.':level<=2?'Dựa vào hội thoại, viết 2–3 câu với thông tin của bạn.':level<=4?'Viết một đoạn nêu tình huống, trải nghiệm và cách giải quyết.':'Nêu quan điểm, đưa dẫn chứng và phản hồi một ý kiến trái chiều.');
 const k=key+(grammar?'sentence':'writing');
 const grid=check(work,'Nền ô vuông');
 const area=field(work,'한국어로 써 보세요.');
 grid.onchange=()=>area.classList.toggle('grid',grid.checked);
 area.value=db.getItem(k)||'';
 const counter=el(work,'p');
 const counts=()=>counter.textContent=Array.from(area.value).length+' ký tự · '+(area.value.trim().split(/\s+/).filter(Boolean).length)+' từ theo khoảng trắng · '+(db.temporary?'Tạm trong phiên':'Nháp trên máy này');
 area.oninput=()=>{db.setItem(k,area.value);counts()};counts();
 const tools=el(work,'div','','actions'),res=el(work,'div');
 button(tools,'Nghe bài viết',()=>area.value.trim()?speak(area.value):notice('Hãy nhập bài viết.'));
 const b=button(tools,'Nhờ AI góp ý',async()=>{
  if(!area.value.trim())return notice('Hãy nhập bài viết.');
  b.disabled=true;
  try{await coach('Chủ đề '+title+'. Giữ nguyên ý người viết. Giải thích lỗi bằng tiếng Việt. '+area.value,'grammar',res)}
  finally{b.disabled=false}
 },'primary');
}
function study(){
 const box=el(work,'div','','panel');
 korean(box,skill===1?lesson.word:lesson.form);
 el(box,'p',skill===1?lesson.mean:'Cấu trúc trong đoạn luyện MR LEE');
 if(first&&skill===2)el(box,'p','N + 입니다 dùng để giới thiệu hoặc xác định danh từ trong lối nói trang trọng. Dùng 입니까? để hỏi. 학생 → 학생입니다 → 학생입니까?');
 if(first&&skill===1)el(box,'p','학생 [학쌩] · Danh từ. Âm ㅅ được đọc căng sau ㄱ. 대학생 · sinh viên đại học.');
 const [ko,v]=lines.find(([s])=>s.includes(skill===1?lesson.word:lesson.form))||lines[0];
 korean(box,ko);el(box,'p',v);button(box,'Nghe câu',()=>speak(ko));
 if(level<=2)el(work,'a',skill===1?'Mở bộ flashcard 3D ↗':'Xem các mẫu ngữ pháp ↗','go').href=legacy(skill===1?'tu-vung':'ngu-phap');
 if(skill===2)write(true);
 else{
  const action=button(work,'Lưu từ',()=>{db.setItem(key+'saved',db.getItem(key+'saved')?'':'1');refresh()});
  function refresh(){action.textContent=db.getItem(key+'saved')?'Bỏ lưu từ':'Lưu từ'}refresh();
 }
}
function beginner(page){
 const {words,ko,vi:meaning,rule,gap,why,tip,question}=lesson.studio;
 const panel=el(work,'section','','starter');
 el(panel,'small','MR LEE · Luyện thêm');
 const actions=()=>el(panel,'div','','actions');
 function reveal(label,...texts){
  const d=el(panel,'details');el(d,'summary',label);
  for(const t of texts)el(d,'p',t);
 }
 if(skill===1){
  const mark=key+'miniCard';
  let pos=Number(db.getItem(mark))||0;
  if(!words[pos])pos=0;
  const count=el(panel,'p');
  const deck=el(panel,'div','','deck');
  const row=actions();
  function show(i){
   pos=(i+words.length)%words.length;db.setItem(mark,String(pos));
   count.textContent='Từ '+(pos+1)+' / '+words.length+' · Chạm để lật';
   deck.replaceChildren();
   const card=button(deck,'',()=>{
    const back=card.classList.toggle('back');
    card.setAttribute('aria-label',words[pos][Number(back)]+' · Lật thẻ');
   });
   card.setAttribute('aria-label',words[pos][0]+' · Lật thẻ');
   el(card,'span',words[pos][0]).lang='ko';el(card,'span',words[pos][1]);
  }
  button(row,'Từ trước',()=>show(pos-1));
  button(row,'Nghe từ',()=>speak(words[pos][0]));
  button(row,'Từ sau',()=>show(pos+1));
  show(pos);
 }else if(skill===2){
  el(panel,'h2',rule);
  korean(panel,gap.replace(/\[.+?\]/,'_____'));
  reveal('Xem cách chia',gap.replace(/[\[\]]/g,''),why,tip);
 }else if(skill===3){
  korean(panel,page[5]);
  el(panel,'p',page[6]);
  button(panel,'Nghe câu hỏi',()=>speak(page[5]));
  reveal('Gợi ý diễn đạt',tip);
 }else if(skill===4){
  el(panel,'p','Nghe từng bản thu MR LEE và chọn nghĩa. Muốn luyện chính tả, mở mục Nghe MP3 bên dưới.');
 }else if(skill===5){
  korean(panel,ko);korean(panel,question);
  button(panel,'Nghe đoạn đọc',()=>speak(ko));
  reveal('Bản dịch',meaning);
 }else{
  el(panel,'p',page[6]);
  reveal('Đọc đoạn mẫu cùng chủ đề',ko,meaning,tip);
 }
 const jump=el(panel,'a','Làm bài tập · '+lesson.practice[skill-1].length+' câu ↓','go');
 jump.href='#unit-practice';
 jump.onclick=e=>{
  e.preventDefault();
  const drill=$('unit-practice');drill.open=true;drill.scrollIntoView({block:'start'});drill.querySelector('summary').focus({preventScroll:true});
 };
}

function review(){
 const bank=lesson.practice?.[skill-1];
 if(!bank)return;
 const box=el(work,'details');
 box.id='unit-practice';
 const summary=el(box,'summary','');
 const tags=['Từ và tình huống','Chia và nối câu','Đáp lời','Hiểu tình huống','Đọc hiểu','Viết câu'];
 const saved=key+'practice-v1.'+skill;
 let answers={};
 try{
  const old=JSON.parse(db.getItem(saved));
  if(old&&typeof old==='object'&&!Array.isArray(old))answers=old;
 }catch{}
 const done=i=>Number.isInteger(answers[i])&&answers[i]>=0&&typeof bank[i][1][answers[i]]==='string';
 function score(){
  const attempted=bank.filter((_,i)=>done(i)).length;
  const correct=bank.filter((q,i)=>q[2]===answers[i]).length;
  summary.textContent=tags[skill-1]+' · '+attempted+'/'+bank.length+' câu đã làm';
  tally.textContent='Đúng '+correct+'/'+bank.length+' · '+(db.temporary?'Chỉ trong phiên':'Trên thiết bị này')+' · Không cộng điểm tuần';
 }
 const tally=el(box,'p');
 const bestLabel=el(box,'p'),status=el(box,'small');
 const historyKey='MRLEE.PRO.WORKBOOK.textbookV1.'+level+'.'+unit;
 const units=lesson.practice.map((_,i)=>({id:i+1}));
 let channel;
 function best(){
  let history={};
  try{history=JSON.parse(db.getItem(historyKey))||{}}catch{}
  const points=bank.filter((q,i)=>q[2]===answers[i]).length;
  if(points>(history[skill]?.best||0)){
   history[skill]={best:points};db.setItem(historyKey,JSON.stringify(history));channel?.kick();
  }
  bestLabel.textContent='Tốt nhất · '+(history[skill]?.best||0)+'/'+bank.length;
 }
 if(db.cloud)import('../studio/practice-cloud.js').then(({watchWorkbook})=>{
  channel=watchWorkbook(db,historyKey,units,best,msg=>status.textContent=msg);
  window.addEventListener('pagehide',event=>{if(!event.persisted)channel.close()});
 }).catch(()=>status.textContent='Chưa đồng bộ');

 const holder=el(box,'div');
 const controls=el(box,'div','','actions');
 let at=Math.max(0,bank.findIndex((_,i)=>!done(i)));
 function display(){
  holder.replaceChildren();controls.replaceChildren();
  const [question,options,correct,explain]=bank[at];
  el(holder,'strong','Câu '+(at+1)+' · '+question);
  if(skill===4&&!first&&lesson.studio){
   const status=el(holder,'small');
   button(holder,'▶ Nghe câu này',()=>{
    stop();
    const ticket=epoch;
    quizAudio=new Audio(lesson.clips[at][0]);
    quizAudio.playbackRate=rate;
    status.textContent='Đang tải…';
    quizAudio.play().then(()=>{if(ticket===epoch)status.textContent=''}).catch(()=>{
     if(ticket===epoch)status.textContent='Không phát được. Hãy kiểm tra kết nối và thử lại.';
    });
   },'quiz-listen');
  }
  for(const [n,text] of options.entries()){
   const picked=answers[at]===n;
   const b=button(holder,(picked?'Bạn chọn · ':'')+text,()=>{
    if(done(at))return;
    answers[at]=n;
    db.setItem(saved,JSON.stringify(answers));
    display();
   },picked?'primary':'');
   b.style.cssText='display:block;width:100%;margin:7px 0;text-align:left';
   b.disabled=done(at);
  }
  if(done(at)){
   const result=el(holder,'p',(answers[at]===correct?'Đúng. ':'Chưa đúng. ')+options[correct]+' · '+explain);
   result.setAttribute('role','status');
  }
  if(at>0)button(controls,'Câu trước',()=>{stop();at--;display()});
  if(at<bank.length-1)button(controls,'Câu sau',()=>{stop();at++;display()});
  if(done(at))button(controls,'Làm lại câu này',()=>{delete answers[at];db.setItem(saved,JSON.stringify(answers));display()});
  score();best();
 }
 display();
}
function scene(){
 const line=document.createElement('div');line.className='topic-line';
 const heading=$('title');heading.before(line);line.append(heading);
 const view=button(line,'',()=>view.setAttribute('aria-expanded',String(view.getAttribute('aria-expanded')!=='true')),'topic-art');
 view.setAttribute('aria-expanded','false');
 view.setAttribute('aria-label','Phóng to hoặc thu nhỏ tranh chủ đề '+vi);
 const tile=el(view,'span');
 tile.style.backgroundImage='url("assets/textbook/scenes/'+level+'.webp")';
 tile.style.backgroundPosition=((unit-1)%5*25)+'% '+(Math.floor((unit-1)/5)*50)+'%';
}
function arrange(){
 const questions=lines.filter(([ko])=>ko.trim().split(/\s+/).length>1);
 if(!questions.length)return;
 const host=el(work,'details');host.id='order-drill';
 const summary=el(host,'summary');
 const body=el(host,'div'),label=el(host,'small');
 const bestKey='MRLEE.PRO.WORKBOOK.orderV1.'+level+'.'+unit;
 const units=questions.map((_,i)=>({id:i+1}));
 let channel,at=0;
 const history=()=>{try{return JSON.parse(db.getItem(bestKey))||{}}catch{return {}}};
 function paint(){
  const data=history();
  summary.textContent='Xếp câu theo mẫu · '+units.filter(u=>data[u.id]?.best===1).length+'/'+units.length;
 }
 function render(){
  body.replaceChildren();
  const [sentence,translation]=questions[at],words=sentence.trim().split(/\s+/);
  const order=words.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];
  }
  if(order.every((n,i)=>words[n]===words[i]))order.push(order.shift());
  el(body,'p',(at+1)+' · '+translation);
  const output=korean(body,'');output.setAttribute('aria-live','polite');
  const choices=el(body,'div','','actions'),picked=[];
  const feedback=el(body,'p');feedback.role='status';
  const controls=el(body,'div','','actions');
  function show(){
   undo.disabled=!picked.length;
   output.textContent=picked.map(b=>b.textContent).join(' ')||'…';
   feedback.textContent='';
   if(picked.length!==words.length)return;
   if(output.textContent!==words.join(' ')){
    feedback.textContent='Thứ tự khác câu mẫu. Nghe lại rồi đổi vị trí các từ.';return;
   }
   feedback.textContent='Đúng thứ tự câu mẫu.';
   const data=history();data[at+1]={best:1};db.setItem(bestKey,JSON.stringify(data));paint();channel?.kick();
  }
  for(const index of order){
   const b=button(choices,words[index],()=>{b.disabled=true;picked.push(b);show()});
   b.lang='ko';
  }
  const undo=button(controls,'Bỏ từ cuối',()=>{if(picked.length)picked.pop().disabled=false;show()});
  button(controls,'Nghe mẫu',()=>speak(sentence));
  button(controls,'Xếp lại',render);
  button(controls,at+1<questions.length?'Câu tiếp':'Về câu đầu',()=>{at=(at+1)%questions.length;render()},'primary');
  show();
 }
 paint();render();
 host.addEventListener('toggle',()=>{
  if(!host.open||!db.cloud)return;
  import('../studio/practice-cloud.js').then(({watchWorkbook})=>{
   channel=watchWorkbook(db,bestKey,units,paint,msg=>label.textContent=msg);
   window.addEventListener('pagehide',e=>{if(!e.persisted)channel.close()});
  }).catch(()=>label.textContent='Chưa đồng bộ');
 },{once:true});
}
function focus(){
 const one=unit===1;
 const cards=one?[
 ['N입니다','Gắn liền sau danh từ để giới thiệu một cách trang trọng. Không đổi đuôi khi có phụ âm cuối.','저는 통역사입니다.','Tôi là phiên dịch viên.'],
 ['N입니까?','Dùng khi hỏi người hoặc vật có đúng là N hay không. Đọc cụm 입니까 là [임니까].','유나 씨는 의사입니까?','Yuna là bác sĩ phải không?'],
 ['N은/는','Chọn 은 khi có phụ âm cuối, như 이름은. Chọn 는 sau nguyên âm, như 저는.','제 이름은 지우입니다.','Tên tôi là Jiwoo.']
 ]:[
 ['여기 · 거기 · 저기','Địa điểm gần người nói, gần người nghe, hoặc xa cả hai. Khi chỉ đồ vật, dùng 이것, 그것, 저것.','저기는 학생 식당입니다.','Đằng kia là nhà ăn sinh viên.'],
 ['N이/가','Đánh dấu chủ ngữ. Dùng 이 sau phụ âm cuối và 가 sau nguyên âm.','책이 있습니다. 의자가 없습니다.','Có sách. Không có ghế.'],
 ['N에 있다/없다','Đặt 에 sau địa điểm để cho biết ai hoặc vật gì có mặt ở đâu.','교실에 지도가 있습니까?','Trong lớp có bản đồ không?'],
 ['N이/가 아니다','Phủ định danh tính hoặc loại vật. Dùng 없습니다 khi muốn diễn đạt không có.','이것은 공책이 아닙니다.','Đây không phải là vở.']
 ];
 const block=el(work,'section','','focus');
 const heading=el(block,'h2',['Ôn theo nhóm từ','Ngữ pháp trọng tâm','Thực hành theo cặp','Nghe và chọn tranh','Đọc và tìm thông tin','Luyện viết theo tình huống'][skill-1]);
 if(skill===1){
  const groups=one?[
   ['Quốc gia','한국|Hàn Quốc,베트남|Việt Nam,일본|Nhật Bản,말레이시아|Malaysia,중국|Trung Quốc,태국|Thái Lan,인도네시아|Indonesia,몽골|Mông Cổ,필리핀|Philippines,인도|Ấn Độ,영국|Anh,독일|Đức,프랑스|Pháp,러시아|Nga'],
   ['Chào hỏi','안녕하세요?|Xin chào,안녕하십니까?|Xin chào trang trọng,안녕히 가세요.|Tạm biệt người ra về,안녕히 계세요.|Chào người ở lại,처음 뵙겠습니다.|Rất hân hạnh được gặp lần đầu,반갑습니다.|Rất vui được gặp bạn']
  ]:[['Địa điểm','학교|trường học,도서관|thư viện,약국|hiệu thuốc,백화점|trung tâm bách hóa,가게|cửa hàng,사무실|văn phòng'],['Trong trường','강의실|giảng đường,교실|lớp học,화장실|nhà vệ sinh,휴게실|phòng nghỉ,학생 식당|nhà ăn sinh viên,강당|hội trường']];
  for(const [name,words] of groups){
   const group=el(block,'details');el(group,'summary',name);
   const list=el(group,'div','','actions');
   for(const pair of words.split(',')){
    const [ko,v]=pair.split('|');button(list,ko+' · '+v,()=>speak(ko));
   }
  }
  return;
 }
 if(skill===2){
  for(const [form,ex,ko,v] of cards){
   const part=el(block,'details');el(part,'summary',form);
   el(part,'p',ex);korean(part,ko);el(part,'p',v);button(part,'Nghe ví dụ',()=>speak(ko));
  }
 }
 if(skill===3||skill===6){
  el(block,'p',one?(skill===3?'A là sinh viên mới. B chào A, hỏi tên và quốc tịch rồi đổi vai.':'Viết ba câu để giới thiệu một bạn trong lớp. Dùng tên giả, quốc tịch và nghề nghiệp.'):(skill===3?'A đang tìm thư viện. B nhìn sơ đồ, chỉ vị trí, sau đó hỏi trong lớp có gì.':'Dựa vào sơ đồ, viết hai câu về vị trí các phòng và một câu về đồ vật trong lớp.'));
  if(!one){
   const map=el(block,'div','','campus');map.setAttribute('aria-label','Sơ đồ trường dùng để luyện tập');
   for(const text of ['강의실','도서관','학생 식당','교실','휴게실','사무실'])el(map,'span',text).lang='ko';
  }
  const sample=el(block,'details');el(sample,'summary','Xem câu gợi ý');
  korean(sample,one?(skill===3?'처음 뵙겠습니다. 어느 나라 사람입니까?':'이 친구는 린 씨입니다. 베트남 사람입니다. 대학생입니다.'):(skill===3?'도서관은 어디에 있습니까? 강의실 옆에 있습니다.':'도서관은 강의실 옆에 있습니다. 사무실은 휴게실 옆에 있습니다. 교실에 의자가 있습니다.'));
  return;
 }
 if(skill===4){el(block,'p','Chọn Nghe từ, sau đó chọn tranh đúng. Dùng giọng tiếng Hàn trên thiết bị.');return}
 if(skill===5){
  const text=one?'안녕하세요? 저는 수아입니다. 한국 사람입니다. 저는 약사입니다. 이 사람은 제 친구 하이 씨입니다. 하이 씨는 베트남 사람입니다. 은행원입니다.':'여기는 우리 학교입니다. 도서관 옆에 강의실이 있습니다. 강의실에 책상과 의자가 있습니다. 컴퓨터는 없습니다. 컴퓨터는 사무실에 있습니다.';
  korean(block,text);button(block,'Nghe đoạn văn',()=>speak(text));
 }
 const checks=skill===2?(one?[
 ['저___ 지민입니다.',['은','는'],'는','저 kết thúc bằng nguyên âm.'],
 ['학생___?',['입니까','입니다'],'입니까','Đây là câu hỏi trang trọng.'],
 ['제 이름___ 민아입니다.',['은','는'],'은','Âm tiết 름 có phụ âm cuối ㅁ.']
 ]:[
 ['교실___ 책상이 있습니다.',['이','에'],'에','교실 là địa điểm.'],
 ['시계___ 있습니다.',['가','이'],'가','계 kết thúc bằng nguyên âm.'],
 ['이것은 책___ 아닙니다.',['가','이'],'이','책 có phụ âm cuối ㄱ.']
 ]):(one?[
 ['수아 씨의 직업은 무엇입니까?',['은행원','약사'],'약사','수아 tự giới thiệu mình là dược sĩ.'],
 ['하이 씨는 어느 나라 사람입니까?',['베트남 사람','한국 사람'],'베트남 사람','Đọc câu bắt đầu bằng 하이 씨는.']
 ]:[
 ['강의실은 어디에 있습니까?',['도서관 옆','사무실 안'],'도서관 옆','옆에 diễn tả vị trí bên cạnh.'],
 ['컴퓨터가 어디에 있습니까?',['강의실','사무실'],'사무실','Câu cuối nêu máy tính ở văn phòng.']
 ]);
 const body=el(block,'div','','panel');
 function ask(i){
  body.replaceChildren();
  const [q,choices,answer,hint]=checks[i];
  korean(body,q);const actions=el(body,'div','','actions'),result=el(body,'p');result.role='status';
  for(const option of choices)button(actions,option,()=>{
   result.textContent=(option===answer?'Đúng. ':'Thử lại. ')+hint;
   if(option!==answer)return;
   actions.querySelectorAll('button').forEach(b=>b.disabled=true);
   button(body,i+1===checks.length?'Làm lại phần này':'Tiếp tục',()=>ask((i+1)%checks.length),'primary');
  });
 }
 ask(0);
}
function classroom(page,sources){
 const box=el(work,'details','','reader');
 const pages=page[4],names=['Mở bài',...skills,...(level<=2?['Phát âm']:[]),'Văn hóa'];
 const label=el(box,'summary','Học theo sách · '+skills[skill-1]+' · tr. '+(pages[skill]-1));
 const row=el(box,'div','','actions');
 const choose=select(row,'Phần trong sách',[...names,'Sách bài tập'],skill);
 const locationText=el(box,'p','','paper-location');
 const actions=el(box,'div','','actions');
 const frameHost=el(box,'div');
 const direct=el(actions,'a','Mở riêng ↗','go');direct.target='_blank';direct.rel='noopener noreferrer';
 const toggle=button(actions,'Xem tại đây',()=>frameHost.firstChild?close():openBook(),'primary');
 const note=el(box,'div','','sheet-note');
 const heading=el(note,'strong','Luyện thêm · MR LEE');
 const prompt=el(note,'p',page[6]);
 const question=korean(note,page[5]);
 button(note,'Nghe câu hỏi',()=>speak(page[5]));
 const writing=el(note,'div');
 const saved=el(note,'small');
 let id;
 const close=()=>{frameHost.replaceChildren();toggle.textContent='Xem tại đây'};
 function openBook(){
  stop();close();
  const frame=el(frameHost,'iframe');
  frame.title='Sách · '+choose.selectedOptions[0].textContent;
  frame.src='https://drive.google.com/file/d/'+id+'/preview';
  frame.allowFullscreen=true;
  toggle.textContent='Đóng sách';
 }
 function setPart(){
  const i=choose.selectedIndex,isWB=i===names.length;
  const p=isWB?page[3]+1:pages[i];
  const next=sources[isWB?1:0],reopen=frameHost.firstChild&&next!==id;
  id=next;
  locationText.textContent='Trang in '+(p-1)+' · Nhập '+p+' vào ô số trang PDF. Nếu khung trống, chọn Mở riêng.';
  direct.href='https://drive.google.com/file/d/'+id+'/view';
  if(reopen)openBook();
  writing.replaceChildren();
  const field=el(writing,'textarea');
  const suffix=key+'scratch.'+i;
  field.placeholder='Ghi số câu và câu trả lời của bạn…';
  field.setAttribute('aria-label','Vở ghi · '+choose.selectedOptions[0].textContent);
  field.value=db.getItem(suffix)||'';
  const status=()=>saved.textContent=db.temporary?'Chỉ giữ trong phiên này':field.value?'Đã lưu trên thiết bị này':'Vở ghi riêng theo mục trên thiết bị này';
  field.oninput=()=>{db.setItem(suffix,field.value);status()};status();
 }
 choose.onchange=setPart;
 box.ontoggle=()=>{if(box.open)setPart();else{close();writing.replaceChildren()}};
 if(params.get('sach')==='1')box.open=true;
}
function pictureLab(){
 const jobs=unit===1;
 const sets=jobs?[
 ['학생','học sinh, sinh viên'],['회사원','nhân viên công ty'],['은행원','nhân viên ngân hàng'],['선생님','giáo viên'],['의사','bác sĩ'],['공무원','công chức'],['관광 가이드','hướng dẫn viên du lịch'],['주부','người nội trợ'],['약사','dược sĩ'],['운전기사','tài xế']
 ]:[
 ['책상','bàn học'],['의자','ghế'],['칠판','bảng lớp'],['문','cửa ra vào'],['창문','cửa sổ'],['시계','đồng hồ'],['가방','cặp, túi'],['컴퓨터','máy tính'],['책','sách'],['공책','vở'],['사전','từ điển'],['지우개','tẩy'],['지도','bản đồ'],['펜','bút'],['필통','hộp bút']
 ];
 const area=el(work,'section','','atlas');
 el(area,'h2',jobs?'직업 · Nghề nghiệp':'교실 물건 · Đồ dùng lớp học');
 const actions=el(area,'div','','actions');
 const body=el(area,'div');
 const output=el(area,'p');output.role='status';
 let at=0;
 function tile(parent,i,fn,show){
  const b=button(parent,'',fn);
  const image=el(b,'span','','picture');
  image.style.backgroundImage='url(assets/textbook/'+(jobs?'jobs':'items')+'.webp)';
  image.style.backgroundSize='500% '+(jobs?'200%':'300%');
  image.style.backgroundPosition=(i%5)*25+'% '+Math.floor(i/5)*(jobs?100:50)+'%';
  if(show){
   el(b,'strong',sets[i][0]).lang='ko';el(b,'small',sets[i][1]);
  }else b.setAttribute('aria-label','Tranh '+parent.children.length);
 }
 function showList(){
  body.replaceChildren();output.textContent='Nhấn vào tranh để nghe từ.';
  const grid=el(body,'div','','picture-list');
  sets.forEach(([ko],i)=>tile(grid,i,()=>speak(ko),true));
 }
 function quiz(){
  body.replaceChildren();output.textContent='';
  const [ko,meaning]=sets[at];
  el(body,'p','Chọn tranh · '+(at+1)+'/'+sets.length);
  if(skill!==4)korean(body,ko);button(body,'Nghe từ',()=>{if(!speak(ko))output.textContent='Thiếu giọng Hàn. Từ cần tìm · '+ko});
  const grid=el(body,'div','','picture-list');
  const order=[at,(at+1)%sets.length,(at+3)%sets.length,(at+5)%sets.length];
  for(let i=3;i;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  for(const n of order)tile(grid,n,()=>{
   if(n!==at){output.textContent='Tranh vừa chọn là '+sets[n][0]+' · '+sets[n][1]+'. Thử lại nhé.';return}
   output.textContent='Đúng · '+ko+' · '+meaning;
   grid.querySelectorAll('button').forEach(b=>b.disabled=true);
   button(body,at+1===sets.length?'Luyện lại từ đầu':'Tranh tiếp theo',()=>{at=(at+1)%sets.length;quiz()},'primary');
  },false);
 }
 button(actions,'Xem từ',showList);button(actions,'Luyện chọn tranh',()=>{at=0;quiz()});
 if(skill===4)quiz();else showList();
}
async function init(){
 const get=async f=>{const r=await fetch('assets/textbook/'+f+'.json'+ '?v=beginner1');if(!r.ok)throw Error();return r.json()};
 const [catalog,data,store]=await Promise.all([get('index'),get(level+'-'+unit),currentStore()]);
 db=store;lesson=data;lines=lesson.lines;
 const last=Number(db.getItem('textbook.last'));
 if(!host&&!params.has('cap')&&last>0&&last<=540&&Number.isInteger(last)&&last!==3){
  el($('state').parentNode,'a','Học tiếp ↗','go').href=url(Math.floor((last-1)/6),(last-1)%6+1);
 }
 if(params.has('cap')||!last)db.setItem('textbook.last',String(index*6+skill));
 const page=catalog[index];[title,vi]=page;
 $('page').textContent='Quyển '+level+' · Bài '+unit+' · tr. '+page[2];
 if(host){
  $('page').textContent='Bài '+unit+' · '+skills[skill-1]+' · Trang '+(page[4][skill]-1);
  $('title').textContent=title+' · '+vi;
  scene();
  document.addEventListener('play',event=>{if(event.target.matches('audio'))stop(null,true)},true);
  document.addEventListener('click',event=>{
   if(!event.composedPath().includes(host)&&event.target.closest('button,a,summary'))stop(null,true);
  },true);
 }else{
 $('state').textContent='Luyện thêm · MR LEE';
 $('title').textContent=title+' · '+vi;
 scene();
 document.title=vi+' · '+skills[skill-1]+' | MR LEE';
 ['Sơ cấp 1','Sơ cấp 2','Trung cấp 1','Trung cấp 2','Cao cấp 1','Cao cấp 2'].forEach((t,i)=>$('level').add(new Option(t,i+1)));
 $('level').value=level;
 $('level').onchange=()=>location.href=url(($('level').value-1)*15,skill);
 catalog.slice((level-1)*15,level*15).forEach(([ko,v],i)=>$('unit').add(new Option((i+1)+' · '+ko+' · '+v,i+1)));
 $('unit').value=unit;
 $('unit').onchange=()=>location.href=url((level-1)*15+Number($('unit').value)-1,skill);
 skills.forEach((name,i)=>{
  const a=el($('tabs'),'a',name);a.href=url(index,i+1);
  if(i+1===skill)a.setAttribute('aria-current','page');
 });
 }
 work.replaceChildren();
 const sources=[["1hlflQp19sBcQW6aMwJrceLzYaiVqMjxS", "1MeRUOkYMenBE-Kk8aBeOL9MctoBN-OYy", "1gK2WPTDgb5scUyGBHnHw4zwppyd0bGB8"], ["1oecbicVHE97dSml3GK22SbNHj0bkrajv", "1Dd7DLdXHfFTJNAhFk8zNKgNctTO_ZJ4R", "1jx24jOx-veFbZDWyuM7ht1de46rTi7Z7"], ["1p3MDH6k2tNPKypxI5PHHWuBwNj6ACoBC", "1A3qY4yyiiM-omOCSlwsRx6U_vaivczTH", "1EVpi_ryBMEF0t4AJE3zjNKfxpmU9idos"], ["1Yx3bCpHUfFjqQChQVAixRZ9skOt_Prz9", "1fY6rn06a4iQ1TAbXhxCwFCZi3cFRDboF", "1ZFQgkeEuwskCi01L60VSCyX3j8tVj5ux"], ["1TyPUx6gog4uYRHkTW59JOw0QQ5DVsU_w", "1d1ZVzl2X2DzUzYUUzSQuyV3eVW9wwSP8", "1NYqLLHvwrQH3rrgabRkJnvpdvS7HEvZU"], ["1jrpghLnmJDe60iqDbwIYfRnKhIhq19UQ", "12DI9e1zsXB6QUBFElew_3yEkXCAu0xLe", "1bSv0IAcHFQXDXRyBEIfnaw9bBn5DxVZY"]][level-1];
 classroom(page,sources);
 if(lesson.studio)beginner(page);
 if(level===1&&unit<=2){focus();if(skill===1)pictureLab()}
 if(host&&skill===2){
  const link=el(work,'a','Xem các mẫu ngữ pháp trong bài ↓','go');
  link.href='#lessonSectionGrammar';
  write(true);
 }
 else [study,study,roleplay,listen,read,write][skill-1]();
 if(first){
  const culture=el(work,'details');
  el(culture,'summary','Phát âm và văn hóa · Chào hỏi');
  el(culture,'p','Trong 한국어 [한구거], âm cuối ㄱ nối sang 어. Khi gặp lần đầu, có thể cúi nhẹ đầu và nói 안녕하세요? Sau khi giới thiệu tên, dùng 만나서 반갑습니다.');
  button(culture,'Nghe 한국어',()=>speak('한국어'));
 }
 if(level===1&&unit<=2&&skill===4)pictureLab();
 if(skill===6)arrange();
 review();
 const offline=el(work,'details');
 el(offline,'summary','Tải bài ôn ngoại tuyến');
 el(offline,'p','Mở tệp HTML đã tải bằng trình duyệt để ôn hội thoại và tự luyện. Kết quả trong tệp chỉ lưu tại máy, không cộng thưởng. Tệp không chứa thông tin tài khoản.');
 const message=el(offline,'p');
 for(const audio of lesson.clips?.length?[false,true]:[false]){
  const b=button(offline,audio?'Tải kèm MP3 của MR LEE':'Tải bản chữ',async()=>{
   b.disabled=true;message.textContent='Đang chuẩn bị…';
   try{
    const {download}=await import('./portable.js?v=beginner1');
    await download(lesson,title+' · '+vi,level+'-'+unit,audio);
    message.textContent='Đã yêu cầu tải. Kiểm tra mục Tải xuống của trình duyệt.';
   }catch{message.textContent='Chưa tạo được tệp. Kiểm tra mạng rồi thử lại hoặc tải bản chữ.'}
   finally{b.disabled=false}
  });
 }

 const refs=el(work,'details');
 el(refs,'summary','Đối chiếu sách · Bài '+unit);
 ['Giáo trình · trang '+page[2],'Sách bài tập · trang '+page[3],'Thư mục nghe · Quyển '+level].forEach((label,i)=>{
  const link=el(el(refs,'p'),'a',label+' ↗');
  link.href='https://drive.google.com/'+(i===2?'drive/folders/'+sources[i]:'file/d/'+sources[i]+'/view');
  link.target='_blank';link.rel='noopener noreferrer';
 });
 if(host){
  el(work,'small','Bài luyện do MR LEE biên soạn theo chủ đề giáo trình.');
  return;
 }
 const details=el(work,'details');
 el(details,'summary',level>2?'Học liệu MR LEE cùng số bài · Chủ đề có thể khác':'Học liệu MR LEE cùng bài');
 for(const [slug,label] of [['tu-vung','Flashcard 3D'],['ngu-phap','Ngữ pháp'],['nghe-noi','Nghe mẫu và ghi âm']])el(el(details,'p'),'a',label+' ↗').href=legacy(slug);
 $('note').textContent='Chủ đề và trang theo mục lục Tiếng Hàn Tổng Hợp. Hội thoại và bài luyện do MR LEE biên soạn. '+(level>2?'Workbook và học liệu MR LEE cũ có thể khác chủ đề. ':'')+'Giọng đọc do thiết bị cung cấp.';
 $('workbook').href=legacy('workbook');
 const pos=index*6+skill-1;
 for(const [id,n] of [['prev',pos-1],['next',pos+1]]){
  if(n<0||n>=540)$(id).hidden=true;else $(id).href=url(Math.floor(n/6),n%6+1);
 }
 document.addEventListener('keydown',event=>{
  if(event.altKey&&!event.ctrlKey&&['ArrowLeft','ArrowRight'].includes(event.key)){
   event.preventDefault();const link=$(event.key==='ArrowLeft'?'prev':'next');if(!link.hidden)link.click();
  }
 });
 $('theme').onclick=()=>{
  const theme=document.documentElement.dataset.mrleeTheme==='future'?'fresh':'future';
  document.documentElement.dataset.mrleeTheme=theme;
  try{localStorage.setItem('MRLEE.THEME.V1',theme)}catch{}
 };
 $('wide').hidden=!document.fullscreenEnabled;
 $('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Không bật được toàn màn hình.')}};
 document.onfullscreenchange=()=>$('wide').textContent=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình';
}
init().catch(()=>{work.textContent='Chưa tải được bài. Kiểm tra mạng rồi thử lại. ';button(work,'Tải lại',()=>location.reload())});
