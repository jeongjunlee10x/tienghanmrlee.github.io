(() => {
  const root = document.getElementById('study-path');
  if (!root) return;
  const key = 'mrlee.sc1.review.v1';
  let history = {};
  const save = root.querySelector('input');
  const note = root.querySelector('[role=status]');
  const forget = root.querySelector('button');
  function read() {
    try {
      const raw = localStorage.getItem(key);
      history = JSON.parse(raw || '{}');
      if (!history || typeof history !== 'object' || Array.isArray(history)) history = {};
      save.checked = raw !== null;
    } catch {
      history = {};
      save.checked = false;
      note.textContent = 'Không thể đọc kết quả trên thiết bị này.';
    }
    paint();
  }
  function write() {
    try {
      if (save.checked) localStorage.setItem(key,JSON.stringify(history));
      else localStorage.removeItem(key);
      note.textContent = save.checked ? 'Đã bật lưu trên trình duyệt này.' : 'Đã tắt lưu và xóa kết quả trên trình duyệt này.';
    } catch {
      note.textContent = 'Không thể thay đổi bộ nhớ. Kiểm tra quyền lưu dữ liệu của trình duyệt.';
      save.checked = false;
    }
    paint();
  }
  function paint() {
    let done = 0;
    let target;
    for (const a of root.querySelectorAll('a[data-stage]')) {
      const stage = Number(a.dataset.stage);
      const score = history[stage];
      const valid = Number.isInteger(score) && score >= 0 && score <= 11;
      a.dataset.state = valid ? score >= 9 ? 'ready' : 'again' : 'new';
      a.querySelector('small').textContent = valid ? score + '/11 · ' + (score >= 9 ? 'Đã đạt' : 'Ôn lại') : 'Làm bài →';
      if (valid && score >= 9) done++;
      else if (!target) target = stage;
    }
    const next = root.querySelector('[data-next]');
    next.href = target ? 'hoc-theo-bai.html?cap=1&bai='+(target*3-2) : 'hoc-theo-bai.html?cap=2';
    next.textContent = target ? 'Học từ bài '+(target*3-2)+' →' : 'Sang Sơ cấp 2 →';
    root.querySelector('progress').value = done;
    root.querySelector('output').textContent = done+'/5 mốc đạt';
    forget.hidden = !save.checked && !Object.keys(history).length;
  }
  save.onchange = () => {
    if (!save.checked) history = {};
    write();
  };
  forget.onclick = () => {
    if (!confirm('Xóa kết quả ôn 5 mốc trên trình duyệt này?')) return;
    history = {};
    save.checked = false;
    write();
  };
  window.addEventListener('mrlee:review', ({detail: d}) => {
    if (!Number.isInteger(d?.mark) || d.mark < 1 || d.mark > 5 ||
        !Number.isInteger(d.score) || d.score < 0 || d.score > 11 || d.answered !== 11) return;
    history[d.mark] = d.score;
    if (save.checked) write();
    else paint();
  });
  window.addEventListener('storage',e => { if (!e.key || e.key === key) read(); });
  window.addEventListener('pageshow',e => { if (e.persisted) read(); });
  read();
})();
