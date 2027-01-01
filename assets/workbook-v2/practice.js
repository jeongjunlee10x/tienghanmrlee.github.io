/* MR LEE Workbook 10K — supplemental, strictly current-lesson practice.
 * No Spark award or forged grade events: existing verified 15 units are untouched.
 */
(async()=>{'use strict';
const practiceDB=await import(new URL('assets/studio/learner-store.js',document.baseURI).href).then(m=>m.currentStore());

 const $=id=>document.getElementById(id);
 const root=$('work10kPanel'),cap=$('workLevel'),lesson=$('workLesson'),profile=$('workProfile');
 if(!root||!cap||!lesson||!profile)return;
 const cache=new Map(),normalize=s=>String(s||'').trim();
 let session=null,serial=0;
 const bankKey=()=>cap.value+'-'+lesson.value;
 const historyKey=()=>['MRLEE','WB10K','V1',profile.value.trim().replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,48)||'hocvien-001',cap.value,lesson.value].join('.');
 function getSeen(key=historyKey()){try{return new Set(JSON.parse(practiceDB.getItem(key)||'[]'))}catch{return new Set()}}
 function putSeen(seen,key=historyKey()){try{practiceDB.setItem(key,JSON.stringify([...seen]))}catch{}}
 let activeKey='',unsubscribe,link,timer,connecting=0;
 function generation(k){return Number(practiceDB.getItem(k+'.round'))||0}
 function queue(k){
   if(k!==activeKey||!link)return;
   clearTimeout(timer);
   timer=setTimeout(()=>send(k),1500);
 }
 async function send(k){
   if(k!==activeKey||!link)return;
   const {channel,items}=link;
   const round=generation(k),seen=getSeen(k);
   const marks=items.flatMap((q,i)=>seen.has(q.id)?[i]:[]);
   try{
     await channel.transaction(old=>{
       if(!old||old.round<round)return {round,marks};
       if(old.round>round||marks.every(i=>old.marks.includes(i)))return;
       return {round,marks:[...new Set([...old.marks,...marks])]};
     });
   }catch{/* The scoped local record is retried when the lesson reopens. */}
 }
 async function connect(k,items){
   if(!practiceDB.cloud)return;
   const run=++connecting;
   unsubscribe?.();link=null;activeKey=k;
   try{
     const channel=await practiceDB.cloud('workbookSeen',k.slice('MRLEE.WB10K.V1.'.length));
     if(run!==connecting||historyKey()!==k)return;
     link={channel,items};
     unsubscribe=channel.watch(old=>{
       if(run!==connecting||historyKey()!==k)return;
       const round=generation(k);
       if(!old||old.round<round){if(round||getSeen(k).size)queue(k);return}
       const next=old.round>round?new Set():getSeen(k);
       for(const i of old.marks)if(items[i])next.add(items[i].id);
       putSeen(next,k);
       practiceDB.setItem(k+'.round',old.round);
       if(next.size>old.marks.length)queue(k);
       if(!session)void refreshStatusOnly();
     },()=>{});
   }catch{/* Local practice remains available. */}
 }
 window.addEventListener('online',async()=>{
   const k=historyKey();
   try{
     const pack=await loadCap(cap.value);
     if(k===historyKey())void connect(k,pack.lessons[lesson.value]||[]);
   }catch{}
 });
 function shuffle(list){const items=list.slice();for(let i=items.length-1;i>0;i--){let j;
   if(globalThis.crypto?.getRandomValues){const a=new Uint32Array(1);crypto.getRandomValues(a);j=a[0]%(i+1)}
   else j=Math.floor(Math.random()*(i+1));
   [items[i],items[j]]=[items[j],items[i]]}return items}
 async function loadCap(c){
   if(!cache.has(c))cache.set(c,fetch('assets/workbook-v2/bank-cap-'+c+'.json')
      .then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})
      .then(x=>{if(x.version!=='WB10K-20261105'||!x.lessons)throw Error('Sai phiên bản ngân hàng');return x})
      .catch(e=>{cache.delete(c);throw e}));
   return cache.get(c);
 }
 const message=(s)=>{$('wb10kStatus').textContent=s};
 const area=$('wb10kGame');
 function resetGame(){session=null;area.hidden=true;area.replaceChildren();$('wb10kStart').disabled=true}
 async function refresh(){
  const id=++serial;resetGame();message('Đang kiểm tra ngân hàng câu hỏi theo bài…');
  try{
   const pack=await loadCap(cap.value);
   if(id!==serial)return;
   const items=pack.lessons[lesson.value]||[],seen=getSeen();
   void connect(historyKey(),items);
   const left=items.filter(x=>!seen.has(x.id)).length;
   message('Cấp '+cap.value+' · Bài '+lesson.value+' · '+items.length+' câu được duyệt theo dữ liệu bài học · '
    +left+' câu chưa luyện trong vòng hiện tại. Mỗi lượt ưu tiên câu và từ chưa gặp.');
   $('wb10kStart').disabled=!left;
   $('wb10kReset').hidden=seen.size===0;
  }catch(e){if(id===serial){message('Chưa tải được ngân hàng: '+String(e.message||e));$('wb10kStart').disabled=true}}
 }
 function choose(pool,n){
   const picked=[],concepts=new Set(),selected=new Set();
   const candidates=shuffle(pool);
   // Multiple study skills, but avoid reusing a word/concept within a session
   // until the current lesson cannot supply enough disjoint questions.
   for(const strict of [true,false]){
    for(const q of candidates){
     if(picked.length>=n)break;
     if(selected.has(q.id))continue;
     if(strict&&q.refs.some(s=>concepts.has(s)))continue;
     picked.push(q);selected.add(q.id);
     for(const ref of q.refs)concepts.add(ref);
    }
   }
   return picked;
 }
 // A question is counted as practised only after a learner selects an answer.
 // Bind progress to the session's original profile and lesson, even if an input
 // is edited while the current card remains on screen.
 function markSeen(q,key){
   if(session.round!==generation(key))return;
   const seen=getSeen(key);seen.add(q.id);putSeen(seen,key);queue(key);
 }
 function make(tag,className,textContent){
   const el=document.createElement(tag);if(className)el.className=className;
   if(textContent!==undefined)el.textContent=textContent;return el;
 }
 function next(){
   if(!session)return;
   session.answered=false;
   if(session.index>=session.questions.length){finish();return}
   const q=session.questions[session.index],index=session.index,container=area;
   container.replaceChildren();
   const head=make('div','wb10k-game-head');
   head.append(make('strong','', 'Câu '+(index+1)+'/'+session.questions.length),
     make('span','wb10k-kind',({
       'word-ko-vi':'Từ Hàn → Việt','word-vi-ko':'Từ Việt → Hàn',
       'pair-ko-vi':'Ghép nghĩa hai từ','pair-vi-ko':'Ghép hai từ Hàn',
       grammar:'Nhận diện ngữ pháp'})[q.type]||'Luyện tập'));
   container.append(head,make('p','wb10k-prompt',q.prompt));
   const choices=make('div','wb10k-choices');
   const feedback=make('p','wb10k-feedback','');feedback.setAttribute('role','status');
   const advance=make('button','wb10k-next','Câu tiếp theo →');
   advance.type='button';advance.hidden=true;
   advance.addEventListener('click',()=>{session.index++;next()});
   q.options.forEach((option,i)=>{
     const btn=make('button','wb10k-option',String.fromCharCode(65+i)+'. '+option);
     btn.type='button';
     btn.addEventListener('click',()=>{
       if(!session||session.index!==index||session.answered)return;
       session.answered=true;session.total++;
       markSeen(q,session.historyKey);
       const ok=i===q.answer;window.MRLeeMotion?.answer(ok);if(ok)session.correct++;
       choices.querySelectorAll('button').forEach((b,j)=>{
        b.disabled=true;if(j===q.answer)b.classList.add('wb10k-correct');
        else if(j===i)b.classList.add('wb10k-wrong')
       });
       feedback.textContent=(ok?'✓ Chính xác. ':'✗ Chưa đúng. ')
          +'Đáp án: '+q.options[q.answer]+'. '+q.explain;
       advance.hidden=false;
       advance.textContent=index===session.questions.length-1?'Xem kết quả':'Câu tiếp theo →';
     });
     choices.append(btn);
   });
   container.append(choices,feedback,advance);
 }
 function finish(){
  const {questions,correct,total}=session;window.MRLeeMotion?.complete(correct,total);if(total===questions.length&&total>0)window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'extra',key:cap.value+'.'+lesson.value,answers:questions.map(q=>q.id)}}));session=null;area.replaceChildren();
  area.append(make('h3','','Hoàn thành lượt luyện mở rộng'),
   make('p','wb10k-result','Đúng '+correct+'/'+total+' câu. Được ghi nhận một lần cho mỗi bài trong tuần.'));
  const again=make('button','wb10k-next','Luyện lượt mới');
  again.type='button';again.addEventListener('click',()=>{$('wb10kStart').click()});
  area.append(again);void refreshStatusOnly();
 }
 async function refreshStatusOnly(){
   try{
    const pack=await loadCap(cap.value),items=pack.lessons[lesson.value]||[],seen=getSeen();
    const left=items.filter(q=>!seen.has(q.id)).length;
    message('Đã gặp '+(items.length-left)+'/'+items.length+' câu trong vòng này · Còn '+left+' câu chưa luyện.');
    $('wb10kStart').disabled=!left;$('wb10kReset').hidden=seen.size===0;
   }catch{}
 }
 $('wb10kStart').addEventListener('click',async()=>{
   const requested=Number($('wb10kCount').value)||12,id=++serial;
   $('wb10kStart').disabled=true;
   try{
    const pack=await loadCap(cap.value);if(id!==serial)return;
    const unseen=(pack.lessons[lesson.value]||[]).filter(q=>!getSeen().has(q.id));
    if(!unseen.length){message('Đã luyện hết bộ câu hỏi của bài này. Có thể mở vòng mới khi muốn ôn lại.');return}
    const list=choose(unseen,Math.min(requested,unseen.length));
    window.MRLeeMotion?.resetStreak();session={questions:list,index:0,correct:0,total:0,answered:false,historyKey:historyKey(),round:generation(historyKey())};
    area.hidden=false;area.scrollIntoView({behavior:'smooth',block:'start'});
    message('Đang luyện '+list.length+' câu mới; đáp án lấy từ nội dung bài học hiện tại.');
    next();
   }catch(e){message('Không thể bắt đầu: '+String(e.message||e))}
   finally{
    // Prevent parallel/restarted sessions and do not re-enable an exhausted bank.
    if(id===serial&&!session)void refreshStatusOnly();
   }
 });
 $('wb10kReset').addEventListener('click',()=>{
   if(!confirm('Mở vòng luyện mới cho Bài '+lesson.value+'? Lịch sử kết quả của 15 bộ Workbook sẽ không bị xóa.'))return;
   try{
     const k=historyKey();
     practiceDB.setItem(k+'.round',generation(k)+1);
     practiceDB.removeItem(k);
   }catch{}
   void refresh();
 });
 for(const el of [cap,lesson])el.addEventListener('change',()=>{void refresh()});
 profile.addEventListener('change',()=>{void refresh()});
 void refresh();
})();
