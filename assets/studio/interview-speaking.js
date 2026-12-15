// A small binary relevance classifier, trained locally on paired vs mismatched examples.
// Only the teaching bank enters the training set. Student answers are never stored.
const InterviewSpeaking = (() => {
  const ASR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const compact = s => s.normalize('NFC').toLowerCase().replace(/[^가-힣ㄱ-ㅎ0-9a-z]/g,'');
  const formal = /(?:니다|니까|시오|겠습니다|십니다)$/;
  const polite = /(?:요|예)$/;
  const cues = [
    [/자기소개/, /이름|저는.{1,20}(입니다|학생|왔|출신)|저의|출신|라고합니다|이라고합니다|에서온|살입니다|학생입니다|저를/],
    [/이름|성함/,/이름|라고합니다|저는.{1,16}입니다|^[가-힣]{1,6}입니다$/],
    [/몇살|연세|나이가/,/살|세입니다|세이십|년생/],
    [/고향|어느나라|어디에서왔/,/고향|출신|에서왔|베트남|하노이|호찌민|다낭|응에안|하띤|성입니다|시입니다/],
    [/어디에[서]?살|어느도시/,/살|살고|삽니다|거주|기숙사|자취|원룸|아파트|하숙/],
    [/가족/,/가족|아버지|어머니|부모님|형제|외동|명|식구/],
    [/동생/,/동생|외동|명|없습니다|없어요/],
    [/친척|아는사람/,/친척|친구|아는|이모|삼촌|누나|언니|형이|오빠|없|있습니다|있어요/],
    [/부모님.*(직업|무슨일|뭘해)/,/운영|일하|회사|농사|농업|장사|자영업|사업|교사|가게|직원|공무원|판매|경영|하십니다/],
    [/월수입은얼마|수입이얼마|학비는얼마|생활비는얼마|기숙사비|저축액|수입은|유학비용은1년/,/원|예산|비용|동입니다|만동|억동|달러|만불|동정도|모르|미정/],
    [/지원한대학교를어떻게|어떻게알게/,/통해|소개|검색|인터넷|선생님|친구|추천|유학원|홈페이지/],
    [/공부한지|얼마나공부/,/년|개월|달|시간|분|주일|학기/],
    [/몇시|시간이얼마나|얼마나걸/,/시|분|시간|아직|걸립/],
    [/요일/,/요일/],[/며칠|생일/,/월|일입니다|일이에요/],
    [/무슨계절/,/가을|여름|봄|겨울/],[/날씨가어때/,/맑|비가|흐|덥|더워|춥|추워|좋|따뜻|눈이|시원|쌀쌀|습합/],
    [/한국의수도/,/서울/],[/졸업.*언제|언제졸업/,/년|작년|올해|재작년|월/],
    [/전공|학과/,/전공|학과|학을|학이|컴퓨터|간호|디자인|경영|공학|경제|어학|교육|관광|제과|미용|소프트웨어|인공지능/],
    [/토픽|자격증/,/토픽|급|시험|자격|없|아직|취득|topik/],
    [/한국.*공부하고싶|한국.*유학|한국을선택|지원동기|지원한이유|왜평택/,/공부|교육|학교|한국|배우|배울|전공|관심|수업|경험|통역|기술|목표|꿈|실습|관련|교육과정/],
    [/왜|이유|동기/,/때문|위해|위한|어서|아서|해서|라서|관심|려고|으니까|니까요|도움|고싶습니다/],
    [/대사관에어떻게/,/타고|걸어|버스|택시|기차|지하철|오토바이|자동차|차로|도보/],
    [/장래|꿈이|졸업후계획|졸업한후에어떤계획/,/되려면|되는|되고|싶|일할|취업|진학|돌아|귀국|창업|계획|목표/],
    [/유학계획/,/어학|공부|학교|학년|과정|토픽|전공|진학|졸업|목표/],
    [/무슨음식|한국음식/,/음식|김치|비빔|떡볶|불고기|삼겹|찌개|김밥|냉면|갈비|치킨|국수|라면|만두|탕|밥|안좋아/],
    [/문제|실수|대처|어떻게해결|어떻게하겠/,/확인|관리자|담당자|알리|상의|도움|보고|요청|말씀|해결|사과|방법|다시|처리|배우|정리|안내|질문|메모|설명|연습/],
    [/근무|일할수|출근/,/가능|시간|일정|허가|요일|부터|주말|수업|확인|어렵|있습니다|없습니다/]
  ];
  const strip = s => compact(s).replace(/겠습니다|습니다|입니다|합니다|합니다만|하고|니다|습니까|있어요|했어요|해요|까요|예요|주세요|인가요|어떻게|무엇|저는|제가|저의|저희|때문에|싶어요/g,' ');
  const grams = s => {
    const result = new Set();
    for(const word of strip(s).split(' '))for(let i=1;i<word.length;i++)result.add(word.slice(i-1,i+1));
    return result;
  };
  const overlap = (a,b) => {
    let n=0;
    for(const g of a)if(b.has(g))n++;
    return n/Math.sqrt(Math.max(1,a.size*b.size));
  };
  const features = (q,a) => {
    const slots=q.cues.length;
    const hits=q.cues.filter(rule=>rule.test(a.text)).length;
    return [1,Math.min(1,overlap(q.ask,a.grams)*3),Math.min(1,overlap(q.topic,a.grams)*3),
      slots?hits/slots:0,slots?1:0];
  };
  const vector = s => ({text:compact(s),grams:grams(s)});
  const encode = q => ({ask:grams(q.ko),topic:grams(q.answer),
    cues:cues.filter(([prompt])=>prompt.test(compact(q.ko))).map(([,answer])=>answer)});
  const predict=(w,x)=>1/(1+Math.exp(-x.reduce((sum,v,i)=>sum+v*w[i],0)));
  let weights;
  function train(){
    const samples=[],answers=BANK.map(q=>vector(q.answer));
    BANK.forEach((q,i)=>{
      const input=encode(q);
      samples.push([features(input,answers[i]),1]);
      if(q.short)samples.push([features(input,vector(q.short)),1]);
      for(const shift of [17,81,133]){
        const other=answers[(i+shift)%answers.length];
        samples.push([features(input,other),0]);
      }
    });
    const w=Array(5).fill(0);
    for(let epoch=0;epoch<100;epoch++){
      const gradient=Array(5).fill(0);
      for(const [x,y] of samples){
        const error=y-predict(w,x);
        for(let i=0;i<w.length;i++)gradient[i]+=error*x[i];
      }
      for(let i=0;i<w.length;i++)w[i]+=4*(gradient[i]/samples.length-.001*w[i]);
    }
    return w;
  }
  function grade(q,raw){
    const a=vector(raw),s=a.text;
    if(!/[가-힣]/.test(s)||/^(네|예|아니요|음|어|아|그|저|응|아니|에)+$/.test(s)||s.length<2)return null;
    if(q.writing)return null;
    const input=encode(q),x=features(input,a);
    weights ||= train();
    const question=compact(q.ko);
    const echo=!!question && s.length>=question.length && s.split(question).join('')==='';
    const loop=/^(.{1,32})\1{2,}$/.test(s);
    const repetitions=/(.{2,12})\1\1/.test(s);
    let confidence=predict(weights,x);
    if(input.cues.length)confidence=.35*confidence+.65*x[3];
    if(input.cues.length && x[3]===1 && input.cues.length===1 && !/어떻게|이유|왜/.test(q.ko))
      confidence=Math.max(confidence,.85);
    if(x[2]===1 && overlap(input.topic,a.grams)>.75) confidence=Math.max(confidence,.93);
    if(input.cues.length>1 && x[3]<1 && x[2]<.35)confidence*=.7;
    if(echo||loop)confidence=0;
    const relevance=Math.round(60*confidence);
    const register=echo||loop?0:formal.test(s)?20:polite.test(s)?15:0;
    const required=Math.max(1,(q.ko.match(/\?/g)||[]).length);
    const clauses=(s.match(/니다|요|니까|이고|으며|했고|하고|는데|지만|서요|라서|이고요/g)||[]).length;
    const depth=Math.min(1, Math.max(1,clauses)/required);
    const complete=echo||loop?0:Math.round(20*depth*(repetitions ? .25 : s.length<4 ? .4 : register ? 1 : .55));
    const total=relevance+register+complete;
    const tips=[];
    if(echo)tips.push('Máy nghe thấy câu hỏi. Hãy thử trả lời bằng lời của bạn.');
    else if(relevance<33)tips.push('Máy chưa nhận ra đủ ý liên quan. Kiểm tra phần chữ và đối chiếu gợi ý.');
    if(depth<1)tips.push('Câu hỏi có nhiều ý. Thử tách từng ý thành một câu.');
    if(repetitions||loop)tips.push('Có cụm từ lặp nhiều lần. Hãy kiểm tra phần nhận diện.');
    if(!echo&&register<20)tips.push('Khi phỏng vấn, thử kết câu bằng -습니다 hoặc -ㅂ니다.');
    if(!tips.length)tips.push('Bạn đã dùng đuôi câu trang trọng. Hãy kiểm tra lại các chi tiết trước khi chuyển câu.');
    return {total,relevance,register,complete,tips};
  }
  function display(box,q,raw){
    box.replaceChildren();
    const r=grade(q,raw);
    box.hidden=false;
    const line=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;box.append(node);return node;};
    if(!r){
      line('p',q.writing?'Đây là bài luyện viết. Hãy đối chiếu chữ với mẫu.':'Chưa đủ lời nói tiếng Hàn để chấm. Hãy thử nói một câu đầy đủ.');
      return null;
    }
    line('strong',r.total+'/100');
    line('b',' Điểm tự nói · AI trên thiết bị');
    line('p','Liên quan '+r.relevance+'/60 · Cấu trúc '+r.complete+'/20 · Đuôi câu '+r.register+'/20');
    line('p',raw).lang='ko';
    line('p',r.tips.join(' '));
    line('small','Ước tính theo văn bản nhận diện. Cách diễn đạt mới có thể bị chấm thấp. Không đánh giá phát âm hay xác minh thông tin.');
    return r.total;
  }
  // Free speaking needs recognition only. Never create a recording, blob or playback URL.
  function listen({status,done,error}){
    const rec=new ASR();
    let closed=false,stopping=false,pause,limit,wait,finalText='';
    function close(){
      closed=true;
      clearTimeout(pause);clearTimeout(limit);clearTimeout(wait);
      try{rec.abort();}catch{}
    }
    function finish(problem){
      if(closed)return;
      close();
      if(problem||!finalText)error(problem||'Chưa nghe rõ. Hãy nói lại một câu tiếng Hàn.');
      else done(finalText);
    }
    function stop(){
      if(closed||stopping)return;
      stopping=true;
      status('Đang chấm…');
      wait=setTimeout(()=>finish(),4500);
      try{rec.stop();}catch{finish();}
    }
    rec.lang='ko-KR';rec.continuous=true;rec.interimResults=true;
    rec.onstart=()=>{if(!closed&&!stopping)status('Đang nghe… Hãy tự trả lời bằng tiếng Hàn.');};
    rec.onspeechstart=()=>clearTimeout(pause);
    rec.onspeechend=()=>{clearTimeout(pause);if(!closed)pause=setTimeout(stop,2200);};
    rec.onresult=e=>{
      if(closed)return;
      const results=Array.from(e.results);
      finalText=results.filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ').trim().slice(0,600);
      if(stopping)return;
      status(results.map(r=>r[0].transcript).join(' ').slice(0,600));
      clearTimeout(pause);
      if(finalText&&results.every(r=>r.isFinal))pause=setTimeout(stop,2200);
    };
    rec.onend=()=>finish();
    rec.onerror=e=>finish(({'not-allowed':'Hãy cấp quyền micro rồi thử lại.','no-speech':'Chưa nghe rõ. Hãy nói lại.','network':'Không kết nối được dịch vụ nhận giọng nói. Hãy kiểm tra mạng.'})[e.error]||'Chưa nhận diện được tiếng Hàn. Hãy thử lại.');
    limit=setTimeout(stop,90000);
    try{rec.start();}catch{queueMicrotask(()=>finish('Không bật được micro. Hãy thử lại.'));}
    return {stop,abort:close};
  }
  return {listen,display,grade};
})();
