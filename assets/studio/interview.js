(() => {
  const el = id => document.getElementById(id);
  const key = 'mrlee.interview.v2';
  const saved = safeStore.get(key, {}) || {};
  const practiced = new Set(Array.isArray(saved.practiced) ? saved.practiced : []);
  let notes = saved.notes && typeof saved.notes === 'object' ? saved.notes : {};
  const save = () => safeStore.set(key, {practiced:[...practiced], notes});
  let pool, visible, current, blind = false, twice = false;
  let audio, utterance, timer, active, epoch = 0;
  const rate = () => Number(el('speechRate').value);
  const status = text => el('sound').textContent = text;
  function stop() {
    epoch++;
    clearTimeout(timer);
    if (audio) audio.pause();
    if (utterance) window.speechSynthesis?.cancel();
    if (active) active.textContent = active.dataset.label;
    audio = utterance = active = null;
    status('');
  }
  function play(answer, button = el(answer ? 'listenAnswer' : 'listenQuestion')) {
    const toggle = active === button;
    stop();
    if (toggle || !current || recording) return;
    el('recordPlayback').pause();
    active = button;
    active.dataset.label = active.textContent;
    active.textContent = '■ Dừng nghe';
    const token = epoch;
    const file = clips[current.id]?.[answer ? 1 : 0];
    const total = twice ? 2 : 1;
    let count = 1;
    function finish() {
      if (token !== epoch) return;
      clearTimeout(timer);
      if (count++ < total) {
        status('Nghỉ 1 giây…');
        timer = setTimeout(start,1000);
      } else stop();
    }
    function fail() {
      if (token !== epoch) return;
      stop();
      status('Chưa phát được. Hãy kiểm tra giọng tiếng Hàn trên thiết bị hoặc thử trình duyệt khác.');
    }
    function voice() {
      if (token !== epoch || !active) return;
      clearTimeout(timer);
      if (audio) audio.pause();
      audio = null;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return fail();
      const u = utterance = new SpeechSynthesisUtterance(answer ? current.answer : current.ko);
      u.lang = 'ko-KR';
      const v = speechSynthesis.getVoices().find(x => /^ko([-_]|$)/i.test(x.lang));
      if (v) u.voice = v;
      u.rate = rate();
      u.onend = finish;
      u.onerror = fail;
      status('Giọng thiết bị · '+count+'/'+total);
      timer = setTimeout(fail,30000);
      speechSynthesis.speak(u);
    }
    function start() {
      if (!file) return voice();
      const player = audio = new Audio('/MRLEE_AUDIO/'+file);
      player.playbackRate = rate();
      player.onended = finish;
      const fallback = () => { if (audio === player) voice(); };
      player.onerror = fallback;
      player.onplaying = () => {
        if (audio !== player) return;
        clearTimeout(timer);
        status('MP3 · '+count+'/'+total);
      };
      status('Đang tải…');
      timer = setTimeout(fallback,8000);
      player.play().catch(fallback);
    }
    start();
  }
  el('listenQuestion').onclick = () => play(false);
  el('listenAnswer').onclick = () => play(true);
  el('speechRate').onchange = () => {
    if (audio) audio.playbackRate = rate();
    else stop();
  };
  el('twice').onclick = () => {
    stop();
    twice = !twice;
    el('twice').setAttribute('aria-pressed',String(twice));
  };

  // Edit distance on Hangul syllables. Ignore punctuation and spacing introduced by dictation.
  function compare(target, heard) {
    const clean = s => s.normalize('NFC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
    const words = target.split(/\s+/).filter(w => clean(w));
    const owner = words.flatMap((w,i) => Array(clean(w).length).fill(i));
    const a = clean(target), b = clean(heard);
    const n = a.length, m = b.length;
    if (!n || !m || m > 1500) return null;
    const d = Array.from({length:n+1}, () => new Uint16Array(m+1));
    for (let i=0;i<=n;i++) d[i][0]=i;
    for (let j=0;j<=m;j++) d[0][j]=j;
    for (let i=1;i<=n;i++) for (let j=1;j<=m;j++) {
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]));
    }
    const retry = new Set();
    let extra = 0;
    for (let i=n,j=m;i||j;) {
      if (i && j && a[i-1]===b[j-1]) {i--;j--;continue;}
      if (j && d[i][j]===d[i][j-1]+1) {extra++;j--;continue;}
      retry.add(owner[i-1]);
      if (j && d[i][j]===d[i-1][j-1]+1) j--;
      i--;
    }
    const score = Math.round(100*(1-d[n][m]/Math.max(n,m)));
    return {score,words,retry,extra};
  }

  const mode = el('recordMode'), label = el('recordStatus'), player = el('recordPlayback');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recording, url;
  function showResult(session) {
    const result = compare(session.target,session.text);
    if (!result) {
      label.textContent = session.error || 'Chưa nghe rõ tiếng Hàn. Hãy thử lại.';
      return;
    }
    const {score,words,retry,extra} = result;
    el('matchScore').textContent = score+'/100';
    el('heardKo').textContent = session.text;
    el('matchedKo').replaceChildren(...words.map((word,i) => {
      const span = document.createElement(retry.has(i)?'mark':'span');
      span.textContent = word+' ';
      return span;
    }));
    el('feedback').textContent = (retry.size?'Đọc lại phần tô vàng. ':'') +
      (extra?'Máy nghe thêm '+extra+' ký tự ngoài mẫu.':'') +
      (score===100?'Khớp toàn bộ câu mẫu. Hãy thử câu tiếp theo.':'');
    el('result').hidden = false;
    label.textContent = 'Đã chấm theo lời máy nghe được.';
    el('recordBtn').textContent = '● Nói lại';
  }
  function controls(busy) {
    el('listenTarget').disabled = el('practiceAnswer').disabled = mode.disabled = el('recordBtn').disabled = el('listenQuestion').disabled =
      el('listenAnswer').disabled = el('blind').disabled = busy;
    el('stopRecordBtn').disabled = !busy;
  }
  function release() {
    const s = recording;
    recording = null;
    if (s) {
      clearTimeout(s.limit);
      clearTimeout(s.pause);
      clearTimeout(s.wait);
      try {s.recognition?.abort();} catch {}
      if (s.recorder?.state==='recording') s.recorder.stop();
      s.stream?.getTracks().forEach(t => t.stop());
    }
    controls(false);
  }
  function clearRecord() {
    document.dispatchEvent(new CustomEvent('mrlee-record',{detail:null}));
    release();
    player.pause();
    player.hidden = true;
    player.removeAttribute('src');
    if (url) URL.revokeObjectURL(url);
    url = null;
    label.textContent = '';
    el('result').hidden = true;
    el('soloGrade').hidden = true;
    el('soloGrade').replaceChildren();
    el('heardKo').textContent = '';
    el('matchedKo').replaceChildren();
    el('recordBtn').textContent = mode.value==='free'?'● Tự nói và chấm điểm':!Recognition?'● Ghi âm':'● Nói và chấm điểm';
    el('stopRecordBtn').textContent = !Recognition?'Dừng ghi âm':'Dừng và chấm';
  }
  const qWriting = () => !!current?.writing;
  function updateTarget() {
    el('repeatKo').hidden = mode.value!=='answer' || blind;
    el('repeatKo').textContent = el('repeatKo').hidden?'':mode.value==='question'?current.ko:current.answer;
    el('listenTarget').hidden = mode.value==='free';
    const free = mode.value==='free';
    el('freeNote').hidden = !free || !Recognition || qWriting();
    el('replayNote').hidden = free;
    el('recordBtn').disabled = free && (!Recognition || qWriting());
    if(free && qWriting()) label.textContent='Bài này yêu cầu viết. Hãy dùng ô luyện viết hoặc chọn chế độ đọc mẫu.';
    el('scoreNote').hidden = mode.value==='free'||!Recognition;
  }
  function complete(s) {
    if (s!==recording || !s.audioDone || !s.speechDone) return;
    release();
    if (s.target && !s.error) showResult(s);
    else label.textContent = s.error || 'Nghe lại và so sánh với mẫu.';
    if (s.chunks.length) {
      const blob = new Blob(s.chunks,{type:s.recorder.mimeType});
      if(blob.size>1000&&current)window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'interview',key:current.id}}));player.src = url = URL.createObjectURL(blob);
      document.dispatchEvent(new CustomEvent('mrlee-record',{detail:{blob,target:s.target|| (mode.value==='answer'?current.answer:mode.value==='question'?current.ko:'')}}));
      player.hidden = false;
    } else label.textContent += ' Không có bản ghi để phát lại.';
  }
  function finish(s) {
    if (s!==recording || s.stopping) return;
    if (!s.recorder) {clearRecord();return;}
    s.stopping = true;
    clearTimeout(s.pause);
    clearTimeout(s.limit);
    el('stopRecordBtn').disabled = true;
    label.textContent = 'Đang xử lý…';
    if (s.recorder.state==='recording') s.recorder.stop();
    s.stream.getTracks().forEach(t=>t.stop());
    if (!s.speechDone) {
      s.wait = setTimeout(() => {
        s.speechDone = true;
        if (!s.text) s.error = 'Chưa nhận được lời đọc. Hãy kiểm tra mạng và thử lại.';
        complete(s);
      },5000);
      try {s.recognition.stop();} catch {}
    }
    complete(s);
  }
  function recognize(s) {
    const rec = s.recognition = new Recognition();
    rec.lang = 'ko-KR';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => {
      if (recording===s && !s.stopping) label.textContent = 'Đang nghe… Hãy đọc câu mẫu.';
    };
    rec.onspeechstart = () => clearTimeout(s.pause);
    rec.onspeechend = () => {
      if (recording!==s || s.stopping) return;
      clearTimeout(s.pause);
      s.pause = setTimeout(() => finish(s),1800);
    };
    rec.onresult = event => {
      if (recording!==s || s.speechDone) return;
      const results = Array.from(event.results);
      s.text = results.filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ').trim();
      if (!s.stopping) {
        label.textContent = results.map(r=>r[0].transcript).join(' ');
        clearTimeout(s.pause);
        if (s.text && results.every(r=>r.isFinal)) s.pause=setTimeout(()=>finish(s),1800);
      }
    };
    rec.onerror = e => {
      if (recording!==s) return;
      s.error = ({
        'not-allowed':'Hãy cho phép trình duyệt sử dụng micro để chấm điểm.',
        'no-speech':'Chưa nghe thấy lời đọc. Hãy nói gần micro hơn.',
        'network':'Dịch vụ nhận giọng nói chưa kết nối được. Hãy kiểm tra kết nối rồi thử lại.',
        'audio-capture':'Micro chưa sẵn sàng. Hãy kiểm tra kết nối rồi thử lại.'
      })[e.error] || 'Chưa nhận diện được tiếng Hàn. Hãy kiểm tra kết nối rồi thử lại.';
      s.speechDone = true;
      finish(s);
      complete(s);
    };
    rec.onend = () => {
      if (recording!==s) return;
      s.speechDone = true;
      finish(s);
      complete(s);
    };
    rec.start();
  }
  player.onplay = stop;
  mode.onchange = () => {stop();clearRecord();updateTarget();};
  el('listenTarget').onclick = () => play(mode.value==='answer',el('listenTarget'));
  el('recordBtn').onclick = async () => {
    stop();
    clearRecord();
    if (mode.value==='free') {
      if(!Recognition || qWriting())return updateTarget();
      const session=recording={};
      controls(true);
      label.textContent='Đang bật nhận diện…';
      const end = () => {
        if(recording!==session)return false;
        release();
        return true;
      };
      session.recognition=InterviewSpeaking.listen({
        status:text=>{if(recording===session)label.textContent=text;},
        done:text=>{
          if(!end())return;
          label.textContent='';
          InterviewSpeaking.display(el('soloGrade'),current,text);
          el('recordBtn').textContent='● Nói lại';
          el('soloGrade').scrollIntoView({block:'nearest'});
        },
        error:message=>{if(end())label.textContent=message;}
      });
      return;
    }
    const target = !Recognition || mode.value==='free'?'':mode.value==='question'?current.ko:current.answer;
    const s = recording = {target,text:'',chunks:[],speechDone:!target};
    controls(true);
    label.textContent = 'Đang chờ micro…';
    try {
      const stream = s.stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (recording!==s) return stream.getTracks().forEach(t=>t.stop());
      const recorder = s.recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => {if (e.data.size) s.chunks.push(e.data);};
      recorder.onstop = () => {
        if (recording!==s) return;
        s.audioDone = true;
        finish(s);
        complete(s);
      };
      recorder.start();window.MRLeeMotion?.record(el('stopRecordBtn'),recorder);
      label.textContent = target?'Đang bật nhận diện…':'Đang ghi âm…';
      s.limit = setTimeout(()=>finish(s),target?60000:mode.value==='free'?180000:29500);
      if (target) recognize(s);
    } catch {
      if (recording!==s) return;
      release();
      label.textContent = 'Không thể bật micro hoặc nhận diện. Kiểm tra quyền micro và thử lại.';
    }
  };
  el('stopRecordBtn').onclick = () => {if(recording && mode.value==='free')recording.recognition.stop();else if (recording) finish(recording);};
  if (!Recognition) {
    mode.value = 'free';
    for (const option of mode.options) option.disabled = option.value!=='free';
    el('unsupported').hidden = false;
    mode.querySelector('[value=free]').textContent='Tự nói · Chưa hỗ trợ';
  }
  window.addEventListener('pagehide', () => {stop();clearRecord();});
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').normalize('NFC');
  function list() {
    const done = visible.filter(q => practiced.has(q.id)).length;
    el('progressLabel').textContent = 'Đã luyện '+done+' / '+visible.length;
    el('progressBar').style.width = 100 * done / (visible.length || 1) + '%';
    el('totalCount').textContent = visible.length+' câu';
    const container = el('questionList');
    container.replaceChildren(...visible.map((q,i) => {
      const b = document.createElement('button');
      b.className = 'question-link'+(q === current ? ' active' : '');
      b.setAttribute('aria-current',String(q === current));
      b.innerHTML = '<span class="ko-mini" lang="ko"></span><span class="vn-mini"></span>';
      b.firstChild.textContent = (practiced.has(q.id) ? '✓ ' : '')+(blind ? 'Câu '+(i+1) : q.ko);
      b.lastChild.textContent = blind ? q.group : q.vi;
      b.onclick = () => {
        if (q !== current) select(q);
        if (matchMedia('(max-width:1000px)').matches) el('desk').scrollIntoView({block:'start'});
        else container.querySelector('.active').focus({preventScroll:true});
      };
      return b;
    }));
    const btn = container.querySelector('.active');
    if (btn) {
      const y = btn.getBoundingClientRect().top-container.getBoundingClientRect().top;
      if (y<0 || y+btn.offsetHeight>container.clientHeight) container.scrollTop += y-4;
    }
    el('markBtn').textContent = practiced.has(current?.id) ? '✓ Đã luyện · Bỏ dấu' : 'Đánh dấu đã luyện';
  }
  function reveal(sample,show) {
    const button = el(sample?'sampleBtn':'translationBtn');
    el(sample?'sampleBox':'questionVi').hidden = !show;
    button.setAttribute('aria-expanded',String(show));
    button.textContent = (show?'Ẩn ':'Xem ')+(sample?'trả lời mẫu':'nghĩa');
    if (sample && !show && active===el('listenAnswer')) stop();
  }
  function select(q) {
    stop();
    if (current !== q) {clearRecord();el('writeKo').value='';}
    current = q;
    list();
    el('desk').hidden = !q;
    el('empty').hidden = !!q;
    el('randomBtn').disabled = visible.length<2;
    if (!q) return;
    const i = visible.indexOf(q);
    el('prevBtn').disabled = i===0;
    el('nextBtn').disabled = i===visible.length-1;
    el('questionNumber').textContent = 'Câu '+(i+1)+' / '+visible.length;
    el('groupBadge').textContent = q.group+(q.number?' · '+q.number:'');
    el('shortModel').hidden = !q.short;
    el('shortKo').textContent = q.short || '';
    el('writePractice').hidden = !q.writing;
    el('difficulty').textContent = q.level;
    el('questionKo').textContent = blind ? '먼저 들어 보세요.' : q.ko;
    el('questionVi').textContent = q.vi;
    el('sampleKo').textContent = q.answer;
    el('sampleVi').textContent = q.meaning;
    el('sampleTip').textContent = q.tip;
    updateTarget();
    el('practiceAnswer').hidden = !Recognition;
    el('userNotes').value = notes[q.id] || '';
    el('translationBtn').hidden = blind;
    el('blind').setAttribute('aria-pressed',String(blind));
    el('blind').textContent = blind ? 'Hiện câu hỏi' : 'Chỉ nghe';
    reveal(false,false);
    reveal(true,false);
  }
  function filter(reset=false) {
    const term = fold(el('findQuestion').value.trim());
    const group = el('groupSelect').value, level = el('levelSelect').value;
    const menu = el('dsqSelect');
    menu.value = group.startsWith('ĐSQ') ? group : 'all';
    const paper = group.match(/^ĐSQ · Đề ([1-7])$/);
    el('dsqStart').textContent = 'Thi thử đề '+(paper?.[1] || '1');
    visible = pool.filter(q => (group==='all'||group===q.group) && (level==='all'||level===q.level)
      && fold([q.ko,q.vi,q.group].join(' ')).includes(term));
    select(!reset && visible.includes(current) ? current : visible[0]);
  }
  function clear(group='all') {
    el('findQuestion').value = '';
    el('levelSelect').value = 'all';
    el('groupSelect').value = group;
    filter(true);
  }
  function track(id) {
    el('dsq').hidden = id!=='study';
    pool = BANK.filter(q => q.id.startsWith(id));
    document.querySelectorAll('[data-track]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.track===id)));
    el('phong-van-xin-viec').hidden = id!=='job';
    el('groupSelect').replaceChildren(new Option('Tất cả chủ đề','all'), ...[...new Set(pool.map(q=>q.group))].map(g => new Option(g,g)));
    clear();
  }
  document.querySelectorAll('[data-track]').forEach(b => b.onclick = () => track(b.dataset.track));
  document.querySelectorAll('[data-mrlee-job-group]').forEach(b => b.onclick = () => clear(b.dataset.mrleeJobGroup));
  el('clearFilters').onclick = () => clear();
  el('findQuestion').oninput = el('groupSelect').onchange = el('levelSelect').onchange = () => filter();
  el('blind').onclick = () => { blind = !blind; el('result').hidden = true; select(current); };
  el('translationBtn').onclick = () => reveal(false,el('questionVi').hidden);
  el('sampleBtn').onclick = () => reveal(true,el('sampleBox').hidden);
  el('practiceAnswer').onclick = () => {
    if (mode.value!=='answer') {
      mode.value='answer';
      mode.onchange();
    }
    el('recordBtn').focus();
    el('recordBtn').scrollIntoView({block:'center'});
  };
  el('copyAnswer').onclick = () => copyText(current.answer);
  el('markBtn').onclick = () => {
    if (practiced.has(current.id)) practiced.delete(current.id);
    else {practiced.add(current.id);window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'interview',key:current.id}}));}
    save();
    list();
  };
  el('userNotes').oninput = () => {notes[current.id]=el('userNotes').value;save();};
  function move(q) {
    select(q);
    if (el('desk').getBoundingClientRect().top < 70 || matchMedia('(max-width:1000px)').matches)
      el('desk').scrollIntoView({block:'start'});
  }
  el('prevBtn').onclick = () => move(visible[visible.indexOf(current)-1]);
  el('nextBtn').onclick = () => move(visible[visible.indexOf(current)+1]);
  el('randomBtn').onclick = () => {
    const rest = visible.filter(q=>q!==current);
    move(rest[Math.floor(Math.random()*rest.length)]);
  };
  el('resetBtn').onclick = () => {
    if (!confirm('Xóa tiến độ và ghi chú của tất cả các bộ câu hỏi trên thiết bị này?')) return;
    practiced.clear();
    notes = {};
    save();
    list();
    el('userNotes').value = '';
  };
  for(const id of ['d4','d2']) el(id).onclick=()=>{
    if(recording){notify('Hãy dừng ghi âm trước khi phỏng vấn thử.');return;}
    stop();
    player.pause();
    document.dispatchEvent(new CustomEvent('mrlee-trial',{detail:id==='d4'?'D-4':'D-2'}));
  };
  el('dsqSelect').onchange = e => {
    clear(e.target.value);
    if(current && matchMedia('(max-width:1000px)').matches) el('dsq').scrollIntoView({block:'start'});
  };
  el('dsqStart').onclick = () => {
    if(recording){notify('Hãy dừng ghi âm trước khi thi thử.');return;}
    stop();
    player.pause();
    const paper=el('dsqSelect').value.match(/^ĐSQ · Đề ([1-7])$/);
    document.dispatchEvent(new CustomEvent('mrlee-trial',{detail:'ĐSQ · Đề '+(paper?.[1] || '1')}));
  };
  track(location.hash==='#phong-van-xin-viec'?'job':'study');
})();
