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
  function play(answer) {
    const button = el(answer ? 'listenAnswer' : 'listenQuestion');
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

  let recording, url;
  function release() {
    const rec = recording;
    recording = null;
    if (rec?.recorder?.state === 'recording') rec.recorder.stop();
    rec?.stream?.getTracks().forEach(t => t.stop());
    document.querySelectorAll('#sampleBox [data-voice]').forEach(b => b.disabled = !!recording);
    el('recordBtn').disabled = el('listenQuestion').disabled = el('listenAnswer').disabled = false;
    el('stopRecordBtn').disabled = true;
  }
  function clearRecord() {
    release();
    const player = el('recordPlayback');
    player.pause();
    player.hidden = true;
    player.removeAttribute('src');
    if (url) URL.revokeObjectURL(url);
    url = null;
    el('recordStatus').textContent = '';
  }
  el('recordPlayback').onplay = stop;
  el('recordBtn').onclick = async () => {
    stop();
    clearRecord();
    const session = recording = {};
    document.querySelectorAll('#sampleBox [data-voice]').forEach(b => b.disabled = !!recording);
    el('recordBtn').disabled = el('listenQuestion').disabled = el('listenAnswer').disabled = true;
    el('stopRecordBtn').disabled = false;
    const label = el('recordStatus');
    label.textContent = 'Đang chờ micro…';
    try {
      const stream = session.stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (session !== recording) return stream.getTracks().forEach(t => t.stop());
      const recorder = session.recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        if (session !== recording) return;
        release();
        if (!chunks.length) {label.textContent = 'Chưa thu được âm thanh.';return;}
        const player = el('recordPlayback');
        player.src = url = URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}));
        player.hidden = false;
        label.textContent = 'Nghe lại và so sánh với mẫu.';
      };
      recorder.start();
      label.textContent = 'Đang ghi âm…';
    } catch {
      if (session !== recording) return;
      release();
      label.textContent = 'Chưa thể ghi âm. Hãy kiểm tra quyền micro và hỗ trợ ghi âm của trình duyệt.';
    }
  };
  el('stopRecordBtn').onclick = () => {
    if (recording?.recorder?.state === 'recording') recording.recorder.stop();
    else if (!recording?.recorder) clearRecord();
  };
  window.addEventListener('pagehide', () => {stop(); clearRecord();});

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
    if (current !== q) clearRecord();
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
    el('groupBadge').textContent = q.group;
    el('difficulty').textContent = q.level;
    el('questionKo').textContent = blind ? '먼저 들어 보세요.' : q.ko;
    el('questionVi').textContent = q.vi;
    el('sampleKo').textContent = q.answer;
    el('sampleVi').textContent = q.meaning;
    el('sampleTip').textContent = q.tip;
    el('readQuestion').dataset.target = q.ko;
    el('readQuestion').hidden = blind;
    el('readAnswer').dataset.target = q.answer;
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
  el('blind').onclick = () => { blind = !blind; select(current); };
  el('translationBtn').onclick = () => reveal(false,el('questionVi').hidden);
  el('sampleBtn').onclick = () => reveal(true,el('sampleBox').hidden);
  document.querySelectorAll('#sampleBox [data-voice]').forEach(b => b.onclick = () => {
    stop();
    el('recordPlayback').pause();
  });
  el('copyAnswer').onclick = () => copyText(current.answer);
  el('markBtn').onclick = () => {
    if (practiced.has(current.id)) practiced.delete(current.id);
    else practiced.add(current.id);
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
  track(location.hash==='#phong-van-xin-viec'?'job':'study');
})();
