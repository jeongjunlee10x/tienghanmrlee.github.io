/* TOPIK PRO V11: course and genuinely operable practice room (simulated-original questions). */
(async()=>{'use strict';
const practiceDB=await import(new URL('assets/studio/learner-store.js',document.baseURI).href).then(m=>m.currentStore());
await window.mrleeScoreReady;
const $=(s,ctx=document)=>ctx.querySelector(s), $$=(s,ctx=document)=>Array.from(ctx.querySelectorAll(s));const H=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const KEYS='MRLEE.TOPIK.V10.';const get=(k,f)=>{try{return JSON.parse(practiceDB.getItem(KEYS+k))??f}catch{return f}};const set=(k,v)=>{try{practiceDB.setItem(KEYS+k,JSON.stringify(v))}catch{}};let data=null,bank=null,manifest={},level=1,day=1,session=null,ticker=null;const alert=(s)=>{const a=$('#v10-alert');if(a)a.textContent=s};const vScore=()=>window.MRLEE_SCORE_V10;
function cards(title,inner,id){return `<section class="v10-card v10-section-anchor" id="${id}"><h2>${title}</h2>${inner}</section>`}
// Retain one upcoming daily track only. Never autoplay or prefetch exam audio.
let upcoming=null,pauseControl=null;
function releaseUpcoming(){
 if(!upcoming)return;
 const {player}=upcoming;
 upcoming=null;
 player.removeAttribute('src');
 player.load();
}
function prepare(item){
 if(!item||!navigator.onLine||navigator.connection?.saveData||
    /2g/.test(navigator.connection?.effectiveType||''))return;
 const path=`assets/topik-v10/audio/${level}/${day}/${item.id}.mp3`;
 if(!manifest[path]||upcoming?.path===path)return;
 releaseUpcoming();
 const player=new Audio();
 player.preload='auto';
 player.src=path;
 upcoming={path,player};
}
function resetListening(){
 stopListening();
 releaseUpcoming();
}
function stopListening(){
 pauseControl?.remove();
 pauseControl=null;
 const previous=window.__mrleeAudio;
 window.__mrleeAudio=null;
 previous?.pause();
 window.speechSynthesis?.cancel();
}
window.addEventListener('pagehide',resetListening);
function speak(audio,id,levelArg,dayArg,button){
 stopListening();
 const path=`assets/topik-v10/audio/${levelArg}/${dayArg}/${id}.mp3`;
 const isDaily=levelArg===1||levelArg===2;
 if(isDaily && manifest[path]){

  const player=upcoming?.path===path&&!upcoming.player.error?upcoming.player:new Audio(path);
  if(upcoming?.player===player)upcoming=null;
  else releaseUpcoming();
  window.__mrleeAudio=player;
  const pause=document.createElement('button');
  pause.type='button';
  pause.textContent='Tạm dừng';
  pauseControl=pause;
  button.after(pause);
  player.onended=()=>{if(window.__mrleeAudio===player)stopListening()};
  pause.onclick=()=>{
   if(window.__mrleeAudio!==player)return;
   if(player.paused){
    pause.textContent='Tạm dừng';
    player.play().catch(fallback);
   }else{
    player.pause();
    pause.textContent='Tiếp tục';
   }
  };
  function fallback(err){
   if(err?.name==='AbortError'&&player.paused)return;
   if(window.__mrleeAudio!==player)return;
   stopListening();
   alert('MP3 chưa phát được ('+String(err?.message||'kiểm tra đường dẫn')+'). Đang thử giọng đọc trình duyệt.');say(audio)
  }
  player.play().catch(fallback);return;
 }
 if(isDaily) alert('Câu này chưa có MP3 trong manifest hoặc file chưa được tải lên website. Đang dùng giọng trình duyệt.');
 say(audio);
}
function say(text){if(!('speechSynthesis' in window)){alert('Trình duyệt này chưa hỗ trợ đọc văn bản. Có thể tạo MP3 bằng công cụ kèm gói cài.');return}speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(text);s.lang='ko-KR';s.rate=.87;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith('ko'));if(voice)s.voice=voice;else alert('Chưa tìm thấy giọng tiếng Hàn trên thiết bị; phát âm phụ thuộc trình duyệt. Có thể tạo MP3 bằng công cụ TTS trong gói.');speechSynthesis.speak(s)}
function questionMarkup(q,index,prefix,listen=false){const stem=listen?q.question:q.stem;return `<fieldset class="v10-question" data-q="${index}" data-id="${H(q.id)}"><legend>${index+1}. ${H(stem)}</legend>${listen?`<div class="v10-listen-head"><button type="button" data-play="${index}">▶ Nghe câu ${index+1}</button><span class="v10-muted">${q.kind==='vocabulary_listening'?'Luyện nghe từ chủ đề':'Dạng đề mô phỏng TOPIK'}</span></div><details data-script><summary class="v10-muted">Xem kịch bản (để sau khi nghe)</summary><div class="v10-script" lang="ko">${H(q.audio)}</div></details>`:''}${q.choices.map((c,j)=>`<label class="v10-choice"><input type="radio" name="${prefix}${index}" value="${j}"><span>${['①','②','③','④'][j]} ${H(c)}</span></label>`).join('')}<div class="v10-reveal" hidden></div></fieldset>`}
// Compare only full mock exams with the same question counts. No answers or writing stored here.
function showMockTrend(container,parts){
 const {level,format,code}=session;
 const skills=['listening','reading'];
 if(!skills.every(k=>parts[k]?.total>0))return;
 const key='MOCK-TREND-1.'+[level,format,...skills.map(k=>parts[k].total)].join('.');
 const saved=get(key,[]);
 const valid=row=>row&&typeof row.code==='string'&&row.code!==code&&
  Number.isSafeInteger(row.at)&&row.at>0&&row.at<=Date.now()&&
  skills.every(k=>Number.isInteger(row[k])&&row[k]>=0&&row[k]<=parts[k].total);
 const prior=Array.isArray(saved)?saved.filter(valid).slice(0,9):[];
 const current={code,at:Date.now(),listening:parts.listening.correct,reading:parts.reading.correct};
 set(key,[current,...prior]);
 const section=document.createElement('section');
 section.id='v11-progress';
 section.setAttribute('aria-label','So sánh kết quả thi thử');
 const add=(root,tag,text)=>{
  const el=document.createElement(tag);
  el.textContent=text;
  root.appendChild(el);
  return el;
 };
 add(section,'h3','TOPIK '+(level===1?'I':'II')+' · '+format+' · Tiến bộ trắc nghiệm');
 const labels={listening:'Nghe',reading:'Đọc'};
 for(const k of skills){
  let line=labels[k]+' · '+current[k]+'/'+parts[k].total+' câu đúng';
  if(prior.length){
   const delta=current[k]-prior[0][k];
   line+=' · '+(delta===0?'Bằng lần trước':(delta>0?'Tăng ':'Giảm ')+Math.abs(delta)+' câu so với lần trước');
  }
  add(section,'p',line);
 }
 if(prior.length){
  const details=add(section,'details','');
  add(details,'summary','Xem '+prior.length+' lần trước trên máy này');
  for(const row of prior){
   const when=new Date(row.at).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
   add(details,'p',when+' · Nghe '+row.listening+'/'+parts.listening.total+' · Đọc '+row.reading+'/'+parts.reading.total);
  }
 }else add(section,'p','Chưa có lần thi thử cùng cấu trúc để so sánh trên máy này.');
 container.appendChild(section);
}
function grade(container,list,prefix,category,uniqueKey){let correct=0,answered=0,points=0,max=0,parts={};const qs=$$('.v10-question',container);list.forEach((item,i)=>{const node=qs[i];if(!node)return;max+=item.points||5;const checked=$('input:checked',node);const right=checked&&Number(checked.value)===item.answer; if(checked){answered++;if(right){correct++;points+=item.points||5;}}const reveal=$('.v10-reveal',node);if(reveal){reveal.hidden=false;reveal.classList.toggle('wrong',!right);reveal.textContent=(right?'✓ Chính xác':'✕ '+(checked?'Chưa đúng':'Chưa trả lời'))+'. Đáp án: '+item.choices[item.answer]+'. '+(item.explain||'');}$$('input',node).forEach(x=>x.disabled=true);const typ=item.kind||category;const part=parts[typ]||(parts[typ]={correct:0,total:0});part.total++;if(right)part.correct++;});
const feedback=$('.v10-score',container);if(feedback)feedback.textContent=`Đúng ${correct}/${list.length} · Đã làm ${answered}/${list.length} · Điểm luyện ${points}/${max}. `+Object.entries(parts).map(([k,v])=>`${k}: ${v.correct}/${v.total}`).join(' · ');
if(vScore())vScore().record({id:uniqueKey,category,correct,total:list.length,points,maximum:max,level,day});
if(prefix==='exam'&&session?.mode==='mock')showMockTrend(container,parts);
const previous=get('WRONG_IDS',[]);
const mistakes=new Set(Array.isArray(previous)?previous:[]);
const resolved=new Set(),missed=new Set();
list.forEach((question,index)=>{
  const id=question.originalId||question.id;
  const selected=qs[index]?.querySelector('input:checked');
  if(selected&&Number(selected.value)===question.answer)resolved.add(id);
  else missed.add(id);
});
for(const id of resolved)mistakes.delete(id);
for(const id of missed)mistakes.add(id);
set('WRONG_IDS',Array.from(mistakes));
const review=list.map((q,i)=>{const node=qs[i],a=node&&$('input:checked',node);
  return {question:String((q.passage||q.audio||'')+'\n'+(q.question||q.stem||q.prompt||'')).slice(0,500),
    choices:(q.choices||[]).slice(0,8).map(x=>String(x).slice(0,300)),
    selectedIndex:a?Number(a.value):-1,correctIndex:Number(q.answer),
    explanation:String(q.explain||'').slice(0,700),lessonNumber:day,type:String(q.kind||category).slice(0,60)};
});
if(prefix==='exam'&&session?.writing?.length){
  const draftNodes=$$('[data-write]',container);
  for(const task of session.writing){
    const box=draftNodes.find(el=>el.dataset.write===String(task.no));
    review.push({question:String(task.prompt||task.title).slice(0,500),choices:[],selectedIndex:-1,correctIndex:-1,
      explanation:'Giáo viên cần chấm bài viết. Không tính vào điểm trắc nghiệm.',lessonNumber:null,
      type:'writing',answerText:String(box?.value||'').slice(0,5000)});
  }
}
if(list.length && list.length<=100 && review.length<=120){
  window.dispatchEvent(new CustomEvent('mrlee:practice-finished',{detail:{
    examId:('topik-pro-'+uniqueKey).toLowerCase().replace(/[^a-z0-9-]/g,'-').slice(0,60),
    examTitle:'TOPIK PRO · '+(prefix==='exam'?'Thi thử':'Luyện theo ngày')+' · '+category+' · '+(prefix==='exam'?('TOPIK '+session.level+' '+session.format):('TOPIK '+level+' ngày '+day)),
    level:'general',score:correct,total:list.length,
    durationSeconds:prefix==='exam'?Math.min(7200,Math.floor((Date.now()-session.start)/1000)):0,
    review
  }}));
}}
function lesson(){resetListening();const x=data.lessons[String(level)][day-1];if(!x)return;const max=level===1?30:60;const select=$('#v10-day');if(select){select.innerHTML=Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===day?'selected':''}>Ngày ${i+1}</option>`).join('')};const status=get(`DONE-${level}-${day}`,{});
const vocab=cards('I. TỪ VỰNG · 어휘',`<label class="v11-search-label">Tìm nhanh trong ${x.vocabulary.length} từ vựng <input type="search" id="v11-search-words" placeholder="Nhập từ Hàn hoặc nghĩa tiếng Việt…" aria-label="Tìm từ vựng trong ngày"></label><p class="v10-muted">${H(x.sourceLesson)} · ${x.vocabulary.length} từ theo chủ đề, học xong mới chuyển sang mẫu câu và luyện đề.</p><div class="v10-words">${x.vocabulary.map((w,i)=>`<div class="v10-word"><b lang="ko">${H(w.ko)}</b><span>${H(w.vi)}</span></div>`).join('')}</div><div class="v10-toolbar"><button type="button" data-mark="vocab">✓ Đã học từ vựng</button><span class="v10-muted">${status.vocab?'Đã đánh dấu hoàn thành':''}</span></div>`,'v10-vocab');
const grammar=cards('II. NGỮ PHÁP · 문법',`<p class="v10-muted">4 điểm ngữ pháp trọng tâm/ôn tập, có nghĩa, cách dùng và ví dụ.</p><div class="v10-grammar-grid">${x.grammar.map((g,i)=>`<article class="v10-grammar"><h3>${i+1}. ${H(g.pattern)}</h3><b>${H(g.meaning)}</b><p>${H(g.usage)}</p><blockquote><b lang="ko">${H(g.example||'Xem ví dụ trong bài')}</b><br><span class="v10-muted">${H(g.vi)}</span></blockquote></article>`).join('')}</div><div class="v10-toolbar"><button data-mark="grammar" type="button">✓ Đã học ngữ pháp</button></div>`,'v10-grammar');
const examples=cards('III. VÍ DỤ MẪU CÂU · 예문',`<p class="v10-muted">Đọc sau khi đã học từ và ngữ pháp ở trên.</p>${x.examples.map((ex,i)=>`<div class="v10-example"><b>${i+1}. <span lang="ko">${H(ex.ko)}</span></b><span>${H(ex.vi)}</span></div>`).join('')}`,'v10-examples');
const irr=cards('BẢNG 7 BẤT QUY TẮC · 불규칙',`<p class="v10-muted">Kiểm tra các động/tính từ xuất hiện trong 60–68 từ của ngày hôm nay; mỗi dòng có ví dụ chuẩn để ôn, ngay cả khi bài này chưa có từ thuộc nhóm.</p><div style="overflow-x:auto"><table class="v10-table"><thead><tr><th>Loại</th><th>Quy tắc</th><th>Ví dụ chuẩn</th><th>Các từ có trong bài hôm nay</th></tr></thead><tbody>${x.irregular.map(g=>`<tr><td><strong>${H(g.type)}</strong></td><td>${H(g.rule)}</td><td lang="ko">${H(g.model)}</td><td>${g.matched.length?g.matched.map(y=>`<b lang="ko">${H(y.root)} → ${H(y.conjugated)}</b>`).join('<br>'):'<span class="v10-muted">Không có từ thuộc nhóm này trong bài</span>'}</td></tr>`).join('')}</tbody></table></div>`,'v10-irregular');
const quiz=cards('IV. BÀI TẬP GẮN DẠNG ĐỀ THI',`<p class="v10-muted">12 câu: 6 nhận diện từ vựng, 4 nhận diện ngữ pháp và 2 câu đọc mô phỏng. Có chấm đáp án, giải thích từng câu.</p><div id="v10-quiz-list">${x.questions.map((q,i)=>questionMarkup(q,i,`v10quiz-${level}-${day}-`)).join('')}</div><div class="v10-toolbar"><button id="v10-grade-quiz" type="button">Chấm 12 câu</button><strong class="v10-score" role="status"></strong></div>`,'v10-quiz');
const listen=cards('V. BÀI LUYỆN NGHE · 듣기',`<p class="v10-muted">20 lượt/ngày: 10 câu dạng đề nghe (ôn từ ngân hàng V8) + 10 câu nghe từ vựng chủ đề mới. Bấm ▶ để nghe. Bài đọc dùng giọng tổng hợp, không phải audio đề TOPIK thật.</p><div id="v10-listen-list">${x.listening.map((q,i)=>questionMarkup(q,i,`v10listen-${level}-${day}-`,true)).join('')}</div><div class="v10-toolbar"><button id="v10-grade-listen" type="button">Chấm 20 câu nghe</button><strong class="v10-score" role="status"></strong></div>`,'v10-listening');
let writing='';if(level===2){const w=x.writing,work=x.workshop,prev=get(`DRAFT-${level}-${day}`,'');writing=cards('VI. CHỦ ĐỀ VIẾT · 쓰기',`<p><b>Đề ngày ${day} · ${H(w?.type||'쓰기')}</b></p><div class="v10-writing-task" lang="ko">${H(w?.prompt||'주제에 대해 글을 쓰십시오.')}</div><p class="v10-muted">${H(w?.tip||'Viết đúng ngữ cảnh và bố cục.')}</p>${work?`<div class="v10-warning"><b>Chuyên đề: ${H(work.title)}</b><p>${H(work.focus)}</p><ol>${work.steps.map(s=>`<li>${H(s)}</li>`).join('')}</ol><b>Lỗi cần tránh:</b><ul>${work.pitfalls.map(s=>`<li>${H(s)}</li>`).join('')}</ul><p lang="ko">${H(work.model_ko)}</p><p>${H(work.model_vi)}</p></div>`:''}<label for="v10-write">Bài viết của học viên</label><textarea id="v10-write" class="v10-draft" placeholder="Viết câu trả lời bằng tiếng Hàn...">${H(prev)}</textarea><p class="v10-muted" id="v10-write-count">${Array.from(prev).length} ký tự · Tự lưu trên thiết bị · Chưa tự chấm theo thang giám khảo</p>${w?.check?`<details><summary>Mẹo viết và tự kiểm tra</summary><ul>${w.check.map(t=>`<li>${H(t)}</li>`).join('')}</ul></details>`:''}`,'v10-writing')}
$('#v10-app').innerHTML=`<section class="v10-card"><span class="v10-eyebrow" style="color:#e32978">TOPIK ${level===1?'I':'II'} · NGÀY ${day}/${max}</span><h2>${H(x.title)}</h2><div class="v10-badges"><span>${x.vocabulary.length} từ vựng</span><span>4 ngữ pháp</span><span>${x.examples.length} mẫu câu</span><span>12 bài tập</span><span>20 câu nghe</span>${level===2?'<span>Viết TOPIK II</span>':''}</div><p class="v10-muted">Chủ đề tiếng Hàn: ${H(x.theme)} · Bước 1 từ vựng → bước 2 ngữ pháp → bước 3 mẫu câu → bài tập → nghe.</p><div class="v10-progress"><span style="width:${(Number(!!status.vocab)+Number(!!status.grammar))*50}%"></span></div>${x.last?'<p class="v10-warning">Ngày cuối: ôn toàn bộ, sau đó sang phòng luyện đề để làm bài thi thử đủ số câu.</p><a class="v10-btn v10-blue" href="topik-phong-luyen-v10.html">Làm đề thi thử tổng hợp →</a>':''}</section>`+`<nav class="v11-lesson-steps" aria-label="Các bước học hôm nay"><a href="#v10-vocab">① Từ vựng</a><a href="#v10-grammar">② Ngữ pháp</a><a href="#v10-examples">③ Mẫu câu</a><a href="#v10-irregular">Bảng 7 bất quy tắc</a><a href="#v10-quiz">④ Bài tập</a><a href="#v10-listening">⑤ Luyện nghe</a>${level===2?'<a href="#v10-writing">⑥ Viết TOPIK II</a>':''}</nav>`+vocab+grammar+examples+irr+quiz+listen+writing;
$('#v10-part').value='all';applyPart();try{history.replaceState(null,'',`?level=${level}&day=${day}`)}catch{}
}
function applyPart(){resetListening();const p=$('#v10-part')?.value||'all';if(p==='listening')prepare(data.lessons[String(level)][day-1]?.listening[0]);['vocab','grammar','examples','quiz','listening','writing','irregular'].forEach(s=>{const el=$(`#v10-${s}`);if(el)el.hidden=(p!=='all'&&s!==p&&(s!=='irregular'||p!=='grammar'))})}
function bootLesson(){const params=new URLSearchParams(location.search);level=params.get('level')==='2'?2:1;day=Number(params.get('day')||1);day=Math.max(1,Math.min(level===1?30:60,Number.isFinite(day)?day:1));$('#v10-level').value=String(level);lesson();
const part=params.get('part');
if(['grammar','vocab'].includes(part)){$('#v10-part').value=part;applyPart()}
$('#v10-level').addEventListener('change',e=>{level=Number(e.target.value);day=1;lesson()});$('#v10-day').addEventListener('change',e=>{day=Number(e.target.value);lesson()});$('#v10-prev').addEventListener('click',()=>{day=Math.max(1,day-1);lesson()});$('#v10-next').addEventListener('click',()=>{day=Math.min(level===1?30:60,day+1);lesson()});$('#v10-part').addEventListener('change',applyPart);
$('#v10-app').addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;const x=data.lessons[String(level)][day-1];if(button.dataset.mark){const s=get(`DONE-${level}-${day}`,{});s[button.dataset.mark]=true;set(`DONE-${level}-${day}`,s);button.textContent='✓ Hoàn thành';return}
if(button.dataset.play!==undefined){const i=Number(button.dataset.play);if(button.closest('#v10-listening')){const item=x.listening[i];if(item){speak(item.audio,item.id,level,day,button);prepare(x.listening[i+1])}}return}
if(button.id==='v10-grade-quiz'){const host=$('#v10-quiz');if(host&&!host.dataset.graded){grade(host,x.questions,'quiz','bai-hoc-topik',`v10-day-${level}-${day}-quiz`);host.dataset.graded='true'}return}
if(button.id==='v10-grade-listen'){const host=$('#v10-listening');if(host&&!host.dataset.graded){grade(host,x.listening,'listen','nghe-topik',`v10-day-${level}-${day}-listen`);host.dataset.graded='true'}return}});
$('#v10-app').addEventListener('input',e=>{if(e.target.id==='v11-search-words'){const q=e.target.value.trim().toLocaleLowerCase('vi');$$('.v10-word',document.querySelector('#v10-vocab')).forEach(n=>{n.hidden=!((n.textContent||'').toLocaleLowerCase('vi').includes(q))});return;}if(e.target.id==='v10-write'){set(`DRAFT-${level}-${day}`,e.target.value);const s=$('#v10-write-count');if(s)s.textContent=`${Array.from(e.target.value).length} ký tự · Đã lưu trên thiết bị · Chưa được chấm bởi giáo viên`}})}
function examWritings(level,format){if(level!==2)return[];if(format==='PBT')return [51,52,53,54].map((no,i)=>({no,title:['Điền 2 chỗ trống theo ngữ cảnh','Hoàn thiện đoạn văn lập luận','Mô tả số liệu biểu đồ','Nghị luận xã hội'][i],prompt:[`다음 글을 읽고 (ㄱ)과 (ㄴ)에 들어갈 말을 쓰십시오.\n안녕하세요. 내일 모임이 있습니다. (ㄱ) 늦지 않게 와 주십시오. (ㄴ) 감사합니다.`,`다음 글의 빈칸에 들어갈 내용을 문맥에 맞게 쓰십시오.\n꾸준한 독서는 어휘를 늘리는 데 도움이 된다. 그러므로 (ㄱ). 또한 (ㄴ).`,`다음 자료를 참고하여 200~300자로 쓰십시오. 응답자 100명 중 45명은 온라인 수업, 35명은 대면 수업, 20명은 혼합 수업을 선호했다.`,`다음 주제에 대한 자신의 생각을 600~700자로 쓰십시오. 주제: 온라인 교육의 장점과 단점, 바람직한 활용 방법`][i]}));return [{no:1,title:'Hoàn thiện câu bằng bàn phím',prompt:'다음 문장의 뜻에 맞게 빈칸을 완성하십시오. 우리는 매일 한국어를 (   ).'}, {no:2,title:'Mô tả tình huống',prompt:'온라인 수업과 대면 수업을 비교하여 간단히 쓰십시오.'}, {no:3,title:'Viết luận theo đề',prompt:'한국어 학습 방법에 대한 자신의 의견을 이유와 예를 들어 쓰십시오.'}];}
function bootRoom(){$('#v10-start-exam').disabled=false;document.body.classList.add('v10-exam');const levelSelect=$('#v10-exam-level'),fmt=$('#v10-exam-format'),mode=$('#v10-exam-mode');
const params=new URLSearchParams(location.search);
for(const [key,select] of [['level',levelSelect],['format',fmt],['mode',mode]]){
 const value=params.get(key);
 if([...select.options].some(o=>o.value===value))select.value=value;
}
// Only restore local practice. Never trust stored markup, answer keys or grades.
const draftKey='DRAFT-V8-1';
const area=$('#v10-room'),startButton=$('#v10-start-exam');
let draft=null,fields=[],writingFields=[],saveTimer;
function seconds(l,f,m){
 return (m==='mock'?data.mock[String(l)][f].minutes:m==='listening'?30:40)*60;
}
function valid(d){
 if(!d||![1,2].includes(d.level)||!['IBT','PBT'].includes(d.format)||
    !['mock','reading','listening','review'].includes(d.mode)||
    !Number.isSafeInteger(d.start)||d.start<=0||d.start>Date.now()||
    typeof d.token!=='string'||!/^[-a-z0-9]{1,80}$/.test(d.token)||
    !Number.isSafeInteger(d.revision)||!Array.isArray(d.ids)||!d.ids.length||
    d.ids.length>100||new Set(d.ids).size!==d.ids.length||
    !Array.isArray(d.answers)||d.answers.length!==d.ids.length||
    !Array.isArray(d.texts)||d.texts.length!==(d.mode==='mock'?examWritings(d.level,d.format).length:0)||
    !Number.isInteger(d.last)||d.last<0||d.last>=d.ids.length+d.texts.length||
    !d.texts.every(t=>typeof t==='string'))return false;
 const source=new Map(bank.filter(q=>q.level===d.level).map(q=>[q.id,q]));
 return d.ids.every((id,i)=>{
  const q=source.get(id),a=d.answers[i];
  return q&&(a===null||(Number.isInteger(a)&&a>=0&&a<q.choices.length));
 });
}
function ownsDraft(){
 const saved=get(draftKey,null);
 return saved?.token===draft.token&&saved.revision===draft.revision;
}
function conflict(){
 clearInterval(ticker);
 clearTimeout(saveTimer);saveTimer=null;
 session.finished=true;
 for(const el of $$('button,input,textarea',area))el.disabled=true;
 alert('Bản nháp đã thay đổi ở tab khác. Tải lại trang để xem phiên mới nhất.');
 $('#v10-clock').textContent='Phiên đã thay đổi · Tải lại trang';
}
function persist(){
 clearTimeout(saveTimer);saveTimer=null;
 if(!draft||session.finished)return;
 if(!ownsDraft())return conflict();
 draft.revision++;
 set(draftKey,draft);
 if(practiceDB.temporary)alert('Chỉ lưu tạm trong trang này. Hãy nộp trước khi đóng trang.');
}
area.addEventListener('input',e=>{
 if(!draft||session.finished)return;
 if(Date.now()>=session.start+session.duration*1000){
  restoreInputs();finish();return;
 }
 const el=e.target;
 if(el.matches('input[type=radio]')){
  const i=fields.indexOf(el.closest('.v10-question'));
  if(i<0)return;
  draft.answers[i]=Number(el.value);
  draft.last=i;
  persist();
 }else if(el.matches('[data-write]')){
  const i=writingFields.indexOf(el);
  if(i<0)return;
  draft.texts[i]=el.value;
  draft.last=fields.length+i;
  clearTimeout(saveTimer);
  saveTimer=setTimeout(persist,180);
 }
});
function restoreInputs(){
 fields.forEach((field,i)=>$$('input',field).forEach(el=>el.checked=Number(el.value)===draft.answers[i]));
 writingFields.forEach((el,i)=>el.value=draft.texts[i]);
}
function flush(){if(saveTimer&&draft&&!session.finished&&ownsDraft())persist()}
window.addEventListener('pagehide',flush);
function reconcile(){
 if(transferring)return;
 if(!draft){offer();return}
 if(session.finished)return;
 if(!ownsDraft())return conflict();
 if(Date.now()>=session.start+session.duration*1000)finish();
}
window.addEventListener('pageshow',reconcile);
window.addEventListener('storage',reconcile);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else reconcile()});
const resume=document.createElement('button');
resume.type='button';
resume.className='v10-btn v10-blue';
resume.id='v10-resume';
startButton.after(resume);
// A single private transfer slot. Explicit transfer never starts a fresh timer.
let transferring=false;
const transfer=document.createElement('button');
transfer.type='button';
transfer.className='v10-btn v10-blue';
transfer.id='v10-transfer';
if(practiceDB.cloud)resume.after(transfer);
function transferLabel(){
 const active=draft&&!session?.finished;
 transfer.textContent=active?'Chuyển bài sang máy khác':'Nhận bài từ máy khác';
 transfer.disabled=transferring||!!(!active&&get(draftKey,null));
 if(!active&&transfer.disabled)transfer.textContent='Tiếp tục hoặc nộp bài trên máy này trước khi nhận';
}
transfer.onclick=async()=>{
 if(transferring||!navigator.onLine){alert('Cần kết nối mạng để chuyển bài.');return}
 if(practiceDB.temporary){alert('Cần bật lưu trữ trên máy để chuyển bài an toàn.');return}
 const active=draft&&!session?.finished;
 if(!active&&get(draftKey,null)){alert('Máy này đang có bài chưa nộp.');return}
 if(active&&!confirm('Lưu bài vào tài khoản và dừng trên máy này? Đồng hồ vẫn chạy. Trên máy khác, mở phòng luyện và chọn Nhận bài.'))return;
 if(active){flush();if(!ownsDraft())return conflict()}
 const payload=active?JSON.stringify(draft):null;
 stopListening();
 transferring=true;
 transferLabel();
 startButton.disabled=resume.disabled=true;
 area.inert=true;
 alert('Đang kết nối tài khoản…');
 try{
  const channel=await practiceDB.cloud('practiceTransfer','topik');
  if(active){
   if(new TextEncoder().encode(payload).length>96000)throw Error('size');
   await channel.transaction(old=>{
     if(!ownsDraft()||session.finished)throw Error('stale');
     if(old?.body&&old.body!==payload)throw Error('occupied');
     return old?.body?undefined:{body:payload};
   });
   if(!ownsDraft())throw Error('stale');
   session.finished=true;clearInterval(ticker);stopListening();
   practiceDB.removeItem(KEYS+draftKey);
   draft=null;area.replaceChildren();
   for(const control of [levelSelect,fmt,mode])control.disabled=false;
   alert('Đã chuyển. Mở phòng luyện trên máy nhận với cùng tài khoản và chọn Nhận bài từ máy khác.');
  }else{
   const old=await channel.transaction(()=>undefined);
   const backup=get('TRANSFER-BACKUP',null);
   let restored;
   if(old?.received&&backup?.receipt===old.received){
     restored=backup.draft;
   }else{
     if(!old?.body)throw Error('empty');
     restored=JSON.parse(old.body);
     if(!valid(restored))throw Error('invalid');
     if(get(draftKey,null))throw Error('stale');
     const receipt=crypto.randomUUID();
     set('TRANSFER-BACKUP',{draft:restored,receipt});
     if(practiceDB.temporary||get('TRANSFER-BACKUP',null)?.receipt!==receipt)throw Error('storage');
     await channel.transaction(current=>{
       if(current?.body!==old.body||get(draftKey,null)||get('TRANSFER-BACKUP',null)?.receipt!==receipt)throw Error('stale');
       return {received:receipt};
     });
   }
   if(!valid(restored)||get(draftKey,null))throw Error('stale');
   set(draftKey,restored);
   if(!practiceDB.temporary)practiceDB.removeItem(KEYS+'TRANSFER-BACKUP');
   alert('Đã nhận bản nháp. Chọn nút tiếp tục hoặc nộp bài nếu đã hết giờ.');
  }
 }catch(e){
  const messages={empty:'Không có bài đang chờ nhận.',occupied:'Đã có bài đang chờ nhận. Hãy nhận bài đó trước khi chuyển bài mới.',invalid:'Bản nháp không phù hợp với bộ đề trên máy này.',size:'Bài viết quá lớn để chuyển. Bài vẫn còn trên máy.',stale:'Phiên đã thay đổi. Tải lại để kiểm tra.'};
  alert(messages[e.message]||'Chuyển bài chưa thành công. Kiểm tra kết nối và thử lại.');
 }finally{
  transferring=false;
  area.inert=false;
  startButton.disabled=!!draft&&!session?.finished;
  resume.disabled=false;
  if(!draft||session.finished)offer();
  else {transferLabel();reconcile()}
 }
};
function offer(){
 transferLabel();
 const d=get(draftKey,null);
 resume.hidden=!valid(d);
 resume.style.display=resume.hidden?'none':'';
 if(!resume.hidden)resume.textContent=(Date.now()>=d.start+seconds(d.level,d.format,d.mode)*1000?'Hết giờ · Nộp bản nháp TOPIK ':'Tiếp tục TOPIK ')+(d.level===2?'II':'I')+' '+d.format+' · '+d.answers.filter(a=>a!==null).length+'/'+d.ids.length+' câu';
}
offer();
resume.onclick=()=>{
 const d=get(draftKey,null);
 if(!valid(d)){offer();alert('Bản nháp không còn khả dụng.');return}
 if(Date.now()>=d.start+seconds(d.level,d.format,d.mode)*1000&&!confirm('Đã hết giờ. Nộp bản nháp để xem kết quả?'))return;
 levelSelect.value=String(d.level);fmt.value=d.format;mode.value=d.mode;
 begin(d);
};
startButton.addEventListener('click',()=>begin(null));
function begin(previous){
 if(session&&!session.finished){area.scrollIntoView();return}
 const old=get(draftKey,null);
 if(!previous&&old&&!confirm('Bắt đầu bài mới sẽ thay thế bản nháp trên thiết bị này. Tiếp tục?'))return;
 level=Number(levelSelect.value);const format=fmt.value,choice=mode.value,configuration=data.mock[String(level)][format];let questions=[];const source=bank.filter(q=>q.level===level);const listening=source.filter(q=>q.kind==='listening'),reading=source.filter(q=>q.kind==='reading');const bad=new Set(get('WRONG_IDS',[]));if(choice==='mock')questions=[...listening.slice(0,configuration.listening),...reading.slice(0,configuration.reading)];else if(choice==='listening')questions=listening.slice(0,20);else if(choice==='reading')questions=reading.slice(0,20);else questions=source.filter(q=>bad.has(q.id)).slice(0,20);if(previous){
 const index=new Map(source.map(q=>[q.id,q]));
 questions=previous.ids.map(id=>index.get(id));
}
if(!questions.length){alert('Chưa có câu sai để ôn. Hãy làm một lượt Nghe hoặc Đọc trước.');return}
window.speechSynthesis?.cancel();
const qlist=questions.map((q,i)=>({...q,id:q.id,kind:q.kind,question:q.prompt,stem:q.kind==='reading'?q.passage+'\n'+q.prompt:q.prompt,audio:q.passage,points:5}));const writing=(choice==='mock'?examWritings(level,format):[]);const duration=seconds(level,format,choice);session={qlist,writing,mode:choice,level,format,start:previous?.start??Date.now(),duration,finished:false,code:''};
draft=previous||{token:session.start.toString(36)+'-'+Math.random().toString(36).slice(2),revision:0,
 start:session.start,level,format,mode:choice,ids:questions.map(q=>q.id),
 answers:questions.map(()=>null),texts:writing.map(()=>''),last:0};
session.code=draft.token;transferLabel();
resume.hidden=true;resume.style.display='none';
if(!previous)set(draftKey,draft);
for(const control of [levelSelect,fmt,mode,$('#v10-start-exam')])control.disabled=true;const room=$('#v10-room');room.innerHTML=`<div class="v10-room-timer"><b>TOPIK ${level===1?'I':'II'} · ${H(format)} · ${H(choice)}</b><span id="v10-clock"></span></div><section class="v10-card"><h2>Phần Nghe – Đọc</h2><p class="v10-muted">${qlist.length} câu tự biên soạn mô phỏng. Câu Nghe dùng giọng đọc tiếng Hàn của trình duyệt. Đề cuối khóa có bài viết không tự chấm.</p><div id="v10-exam-list">${qlist.map((q,i)=>questionMarkup(q,i,`exam-${session.code}-`,q.kind==='listening')).join('')}</div>${writing.length?`<h2>Phần Viết (${writing.length} câu)</h2><p class="v10-warning">Bài Viết cần giáo viên chấm. Điểm trắc nghiệm hiển thị tách biệt, không tự quy đổi thành điểm TOPIK chính thức.</p>${writing.map(w=>`<section class="v10-writing-task"><h3>${w.no}. ${H(w.title)}</h3><p lang="ko" style="white-space:pre-wrap">${H(w.prompt)}</p><textarea class="v10-draft" data-write="${w.no}" aria-label="Câu viết ${w.no}" placeholder="Nhập bài bằng tiếng Hàn..." spellcheck="false"></textarea></section>`).join('')}`:''}<div class="v10-toolbar"><button id="v10-submit-exam" type="button">Nộp bài và xem điểm</button><strong class="v10-score" aria-live="polite"></strong></div></section>`;
fields=$$('.v10-question',room);
writingFields=$$('[data-write]',room);
restoreInputs();
persist();
if(session.finished)return;
const clock=$('#v10-clock');const clockUpdate=()=>{if(!session||session.finished)return;const left=Math.max(0,duration-Math.floor((Date.now()-session.start)/1000));window.MRLeeMotion?.clock(clock,left);clock.textContent=`⏱ ${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;if(left===0)finish()};if(ticker)clearInterval(ticker);ticker=setInterval(clockUpdate,1000);clockUpdate();
const target=previous&&draft?[...fields,...writingFields][draft.last]:null;
(target||room).scrollIntoView({block:target?'center':'start'});
}
function finish(){if(transferring||!session||session.finished)return;clearTimeout(saveTimer);saveTimer=null;
if(!ownsDraft())return conflict();
session.finished=true;clearInterval(ticker);stopListening();for(const control of [levelSelect,fmt,mode,$('#v10-start-exam')])control.disabled=false;const container=$('#v10-room .v10-card');if(!container)return;const list=session.qlist;grade(container,list,'exam',session.mode==='mock'?'thi-topik':'luyen-de-topik',`v10-exam-${session.level}-${session.format}-${session.code}`);const writing=$$('[data-write]',container);writing.forEach(box=>{box.readOnly=true});const filled=writing.filter(x=>x.value.trim()).length;if(writing.length){const p=document.createElement('p');p.className='v10-warning';p.textContent=`Đã nhập ${filled}/${writing.length} câu Viết. Chưa chấm điểm bài viết; cần giáo viên đánh giá, kết quả trắc nghiệm chỉ là điểm tạm.`;container.appendChild(p);const key=`WRITING-EXAM-${session.code}`;set(key,writing.map(x=>({no:x.dataset.write,text:x.value})));}const newButton=$('#v10-submit-exam');if(newButton)newButton.disabled=true;const clock=$('#v10-clock');if(clock){window.MRLeeMotion?.clock(clock,0);clock.textContent+=' · Đã nộp'}
if(ownsDraft())practiceDB.removeItem(KEYS+draftKey);
draft=null;offer();}
$('#v10-room').addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn||!session)return;if(btn.dataset.play!==undefined){const i=Number(btn.dataset.play);const q=session.qlist[i];if(q&&q.kind==='listening')speak(q.audio,q.id,'mock',session.code)}else if(btn.id==='v10-submit-exam')finish()});}
const startExam=$('#v10-start-exam');
if(startExam)startExam.disabled=true;
Promise.all([fetch('assets/topik-v10/curriculum-v10.json').then(r=>{if(!r.ok)throw Error('Bộ bài học HTTP '+r.status);return r.json()}),fetch('assets/topik-v10/mock-bank-v8.json').then(r=>{if(!r.ok)throw Error('Ngân hàng đề HTTP '+r.status);return r.json()}),fetch('assets/topik-v10/audio-manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([d,b,m])=>{if(!d?.lessons?.['1']||!d?.lessons?.['2'])throw Error('Giáo án thiếu danh sách TOPIK I / II');if(!Array.isArray(b)||b.length<100)throw Error('Ngân hàng đề bị thiếu');data=d;bank=b;manifest=m||{};if($('#v10-app'))bootLesson();if($('#v10-room'))bootRoom()}).catch(err=>{alert('KHÔNG TẢI ĐƯỢC GIÁO ÁN: '+err.message+'. Kiểm tra có đủ 2 file JSON trong assets/topik-v10 và đang mở bằng localhost/GitHub Pages, không mở file trực tiếp.');const el=$('#v10-app');if(el)el.innerHTML='<section class="v10-card v11-error"><h2>Giáo án chưa tải được</h2><p>Vui lòng kiểm tra dữ liệu và mở trang bằng máy chủ localhost, không mở file HTML trực tiếp.</p><button type="button" onclick="location.reload()">Tải lại</button></section>';});
})();
