(() => {
  const $=id=>document.getElementById(id);
  const endpoint='/api/interview-coach';
  const abilities={coach:false,speech:false};
  let clip, run, speech, voice, pending, spoken, version=0;
  const recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const questions=BANK.filter(q=>/^study[0-9]+$/.test(q.id));
  const dialog=$('mock');
  function note(){
    $('mockNote').textContent=(recognition?'Nhận giọng nói có thể gửi âm thanh tới dịch vụ của trình duyệt. ':'Hãy nhập câu trả lời. ')+
      (abilities.coach?'Chỉ gửi chữ khi chọn OpenAI. Tối đa 10 lần/ngày. ':'Đang dùng gợi ý soạn sẵn. ')+
      'Không nhập thông tin riêng tư. Đóng phiên sẽ xóa câu trả lời.';
    $('reviewAI').hidden=!abilities.coach;
    $('dictate').hidden=!recognition;
  }
  fetch(endpoint,{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(data=>{
    abilities.coach=data.coach===true;
    abilities.speech=data.speech===true;
    note();
    $('azureRequest').hidden=!abilities.speech||!clip?.target||!clip.data||clip.data.length>480000;
    if(abilities.speech&&!recognition){
      for(const option of $('recordMode').options)option.disabled=option.value==='free';
      $('recordMode').value='question';$('recordMode').onchange();
      $('unsupported').textContent='Thiết bị chỉ ghi âm. Chọn đọc theo mẫu, ghi tối đa 30 giây rồi gửi Azure Speech nếu muốn chấm điểm.';
    }
  }).catch(()=>{});
  async function request(body,headers,signal){
    const {getAuth}=await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js');
    const token=await getAuth().currentUser?.getIdToken();
    if(!token) throw Error('401');
    const r=await fetch(endpoint,{method:'POST',body,headers:{...headers,Authorization:'Bearer '+token},signal});
    if(!r.ok) throw Error(String(r.status));
    return r.json();
  }
  const message=e=>({'401':'Vui lòng đăng nhập lại bằng tài khoản đã xác minh.','422':'Chưa nghe rõ. Hãy thu lại.','429':'Bạn đã dùng hết lượt hôm nay.'})[e.message]||'Dịch vụ đang bận hoặc chưa kết nối. Hãy thử lại sau.';

  // Decode the actual recording to mono 16 kHz. Estimate gaps locally, independently of ASR.
  async function samples(blob){
    const ctx=new OfflineAudioContext(1,1,16000);
    const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
    return audio.getChannelData(0);
  }
  function wav(a){
    const buffer=new ArrayBuffer(44+2*a.length),d=new DataView(buffer);
    const num=(i,n)=>d.setUint32(i,n,true),small=(i,n)=>d.setUint16(i,n,true);
    for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
      [...str].forEach((c,i)=>d.setUint8(offset+i,c.charCodeAt(0)));
    num(4,buffer.byteLength-8);num(16,16);small(20,1);small(22,1);
    num(24,16000);num(28,32000);small(32,2);small(34,16);num(40,2*a.length);
    a.forEach((x,i)=>d.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,x))*32767),true));
    return buffer;
  }
  function rhythm(a){
    const power=[];
    for(let i=0;i+320<=a.length;i+=320){
      let sum=0;
      for(let j=i;j<i+320;j++)sum+=a[j]*a[j];
      power.push(Math.sqrt(sum/320));
    }
    const threshold=Math.max(.006,Math.max(0,...power)*.07);
    let last=-1,gaps=0,frames=0;
    power.forEach((p,i)=>{
      if(p<=threshold)return;
      if(last>=0&&i-last>40)gaps++;
      last=i;frames++;
    });
    return (a.length/16000).toFixed(1)+' giây · '+(frames<10?'Âm lượng thấp. Hãy thử lại gần micro hơn.':
      gaps+' khoảng lặng từ 0,8 giây giữa các đoạn âm thanh (ước tính).');
  }
  document.addEventListener('mrlee-record',async e=>{
    voice?.abort();
    clip=e.detail;
    const local=clip;
    $('azureRequest').hidden=true;
    $('azureSend').disabled=false;
    $('audioDetail').textContent=$('azureReview').textContent='';
    if(!local)return;
    try{
      const data=await samples(local.blob);
      if(local!==clip)return;
      local.data=data;
      $('audioDetail').textContent=rhythm(data);
      if(local.target&&data.length>480000) $('audioDetail').textContent+=' Chấm phát âm chuyên sâu cần bản ghi tối đa 30 giây.';
      $('azureRequest').hidden=!abilities.speech||!local.target||data.length>480000;
    }catch{if(local===clip)$('audioDetail').textContent='Thiết bị chưa phân tích được định dạng ghi âm này.';}
  });
  $('azureSend').onclick=async()=>{
    const local=clip;
    if(!local?.data)return;
    voice=new AbortController();
    $('azureSend').disabled=true;
    $('azureReview').textContent='Đang đánh giá bản ghi…';
    try{
      const {scores,weak}=await request(wav(local.data),{'Content-Type':'audio/wav','X-Mrlee-Reference':encodeURIComponent(local.target)},voice.signal);
      if(clip===local)$('azureReview').textContent='Azure Speech · Chính xác '+scores[0]+'/100 · Lưu loát '+scores[1]+'/100 · Đầy đủ '+scores[2]+'/100'+(weak.length?' · Luyện lại '+weak.join(', '):'');
    }catch(e){if(clip===local)$('azureReview').textContent=message(e);}
    finally{if(clip===local)$('azureSend').disabled=false;}
  };

  function stopSound(){
    if(spoken) spoken.pause();
    spoken=null;
    if(speech) window.speechSynthesis?.cancel();
    speech=null;
    $('mockPlay').textContent='Nghe câu hỏi';
  }
  function stopMic(){
    const rec=run?.rec;
    if(run)run.rec=null;
    rec?.abort();
    $('dictate').textContent='Tự nói · AI chấm điểm';
    $('replyKo').readOnly=false;
  }
  function reset(){
    version++;
    pending?.abort();
    stopMic();
    stopSound();
    $('reviewAI').disabled=$('reviewLocal').disabled=false;
    $('mockState').textContent=$('replyKo').value=$('reviewText').textContent=$('improved').textContent='';
    $('mockGrade').replaceChildren();
    $('turnReview').hidden=$('mockVi').hidden=true;
    $('mockTranslate').textContent='Xem nghĩa';
  }
  function turn(q){
    reset();
    run.q=q;
    $('mockTitle').textContent=run.course+' · Câu '+(run.history.length+1)+' / '+run.total;
    $('steps').value=run.history.length+1;
    $('mockKo').textContent=q.ko;
    $('mockVi').textContent=q.vi;
    $('mockTurn').hidden=false;
    $('summaryMock').hidden=true;
    dialog.scrollTop=0;
  }
  function start(course){
    reset();
    $('historyMock').replaceChildren();
    run={course,history:[],route:course==='D-4'?[1,2,7,8,14,6,4,3,13,16]:[1,5,4,9,10,6,2,16,7,3]};
    run.paper=BANK.filter(q=>q.exam && q.group===course);
    run.total=run.paper.length||5;
    $('steps').max=run.total;
    note();
    if(run.paper.length){
      $('reviewAI').hidden=true;
      $('mockNote').textContent=(recognition?'Trình duyệt có thể gửi âm thanh để nhận giọng nói. ':'')+'Luyện theo đúng thứ tự đề. Dùng thông tin giả định. Đóng phiên sẽ xóa câu trả lời.';
    }
    if(!dialog.open)dialog.showModal();
    turn(run.paper[0]||questions[0]);
  }
  $('retryMock').onclick=()=>start(run.course);
  $('exitMock').onclick=()=>dialog.close();
  dialog.onclose=()=>{reset();run=null;$('historyMock').replaceChildren();};
  window.addEventListener('pagehide',()=>{if(dialog.open){reset();dialog.close();}});
  document.addEventListener('mrlee-trial',e=>start(e.detail));
  $('mockTranslate').onclick=()=>{
    $('mockVi').hidden=!$('mockVi').hidden;
    $('mockTranslate').textContent=$('mockVi').hidden?'Xem nghĩa':'Ẩn nghĩa';
  };
  $('mockPlay').onclick=()=>{
    if(spoken||speech)return stopSound();
    stopMic();
    const q=run.q, file=clips[q.id]?.[0];
    $('mockPlay').textContent='Dừng nghe';
    $('mockState').textContent='';
    const fail=()=>{stopSound();$('mockState').textContent='Chưa phát được giọng Hàn. Hãy đọc câu hỏi phía trên.';};
    function synth(){
      if(!window.speechSynthesis)return fail();
      const u=speech=new SpeechSynthesisUtterance(q.ko);
      u.lang='ko-KR';u.rate=.85;
      u.onend=()=>{if(speech===u)stopSound();};
      u.onerror=()=>{if(speech===u)fail();};
      speechSynthesis.speak(u);
    }
    if(!file)return synth();
    const audio=spoken=new Audio('/MRLEE_AUDIO/'+file);
    audio.playbackRate=.85;
    audio.onended=()=>{if(audio===spoken)stopSound();};
    audio.play().catch(()=>{if(audio===spoken)synth();});
  };
  function invalidate(){
    version++;pending?.abort();
    $('reviewAI').disabled=false;
    $('turnReview').hidden=true;
    $('mockState').textContent='';
  }
  $('replyKo').oninput=invalidate;
  $('dictate').onclick=()=>{
    if(run.rec){run.rec.stop();return;}
    invalidate();stopSound();
    const session=run;
    $('replyKo').readOnly=true;
    $('dictate').textContent='Dừng và chấm';
    $('mockState').textContent='Đang bật nhận diện…';
    const rec=InterviewSpeaking.listen({
      status:text=>{if(run===session)$('mockState').textContent=text;},
      done:text=>{
        if(run?.rec!==rec)return;
        stopMic();
        $('replyKo').value=text;
        review(false);
      },
      error:message=>{
        if(run?.rec!==rec)return;
        stopMic();
        $('mockState').textContent=message;
      }
    });
    run.rec=rec;
  };

  // Rank only the teacher-authored questions by Korean character bigram similarity.
  function ranked(answer){
    const grams=s=>{
      const compact=s.replace(/[^가-힣]/g,'');
      return new Set(Array.from(compact.slice(1),(_,i)=>compact.slice(i,i+2)));
    };
    const words=grams(answer);
    return run.route.map(i=>questions[i-1]).filter(q=>q!==run.q&&!run.history.some(h=>h.q===q))
      .map((q,i)=>{
        const tokens=grams(q.ko);
        let score=0;
        for(const w of words)if(tokens.has(w)&&!['니다','니까','습니','합니','하고','싶습','십니','세요','있습'].includes(w))score++;
        return {q,score:score/Math.sqrt(tokens.size)-i*.06};
      }).sort((a,b)=>b.score-a.score).map(t=>t.q);
  }
  async function review(ai){
    if(run.rec){$('mockState').textContent='Hãy dừng nói và kiểm tra phần chữ trước.';return;}
    invalidate();
    const v=version,answer=$('replyKo').value.trim();
    if(!(run.paper.length ? /[가-힣ㄱ-ㅎ]/ : /[가-힣]{2}/).test(answer)){$('mockState').textContent='Hãy trả lời bằng một câu tiếng Hàn.';return;}
    const q=run.q,choices=run.paper.length?[run.paper[run.history.length+1]]:ranked(answer);
    let feedback=q.tip,revision=q.answer,next=choices[0];
    if(ai){
      pending=new AbortController();
      $('reviewAI').disabled=true;
      $('mockState').textContent='Đang nhận góp ý…';
      try{
        const result=await request(JSON.stringify({course:run.course,question:q.ko,answer,options:choices.map(c=>c.ko)}),{'Content-Type':'application/json'},pending.signal);
        if(v!==version)return;
        feedback=result.feedback;revision=result.revision;next=choices[result.next];
      }catch(e){if(v===version)$('mockState').textContent=message(e);return;}
      finally{if(v===version)$('reviewAI').disabled=false;}
    }else if(/요[.!?。]*$/.test(answer)){
      feedback+=' Thử dùng đuôi trang trọng -습니다 hoặc -ㅂ니다 khi luyện phỏng vấn.';
    }
    const score=InterviewSpeaking.display($('mockGrade'),q,answer);
    run.review={q,answer,feedback,revision,next,ai,score};
    $('mockState').textContent='';
    $('reviewType').textContent=ai?'Góp ý AI · Cách diễn đạt đề xuất':'Gợi ý tự luyện · Câu mẫu tham khảo';
    $('reviewText').textContent=feedback;
    $('improved').textContent=revision;
    $('mockMeaning').textContent=ai?'':q.meaning;
    $('advanceMock').textContent=run.history.length===run.total-1?'Xem tổng kết':'Câu tiếp theo →';
    $('turnReview').hidden=false;
    $('mockGrade').scrollIntoView({block:'nearest'});
  }
  $('reviewLocal').onclick=()=>review(false);
  $('reviewAI').onclick=()=>review(true);
  $('advanceMock').onclick=()=>{
    run.history.push(run.review);
    if(run.history.length<run.total)return turn(run.review.next);
    reset();
    $('mockTitle').textContent=run.course+' · Tổng kết';
    window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'trial',key:run.course,count:run.history.length}}));const graded=run.history.filter(h=>h.score!==null);
    const average=graded.length?Math.round(graded.reduce((sum,h)=>sum+h.score,0)/graded.length):null;
    $('summaryMock').querySelector('h2').textContent='Hoàn thành '+run.total+' lượt hỏi'+
      (average===null?'':' · '+average+'/100 ('+graded.length+' câu được chấm)');
    $('mockTurn').hidden=true;
    $('summaryMock').hidden=false;
    $('historyMock').replaceChildren(...run.history.map((h,i)=>{
      const item=document.createElement('article');
      for(const text of [(i+1)+'. '+h.q.ko,h.q.vi,h.answer,h.score===null?'Chưa đủ dữ liệu':h.score+'/100',(h.ai?'AI · ':'Gợi ý · ')+h.feedback,h.revision,h.ai?'':h.q.meaning]){
        const line=document.createElement('p');line.textContent=text;item.append(line);
      }
      return item;
    }));
    dialog.scrollTop=0;
  };
})();
