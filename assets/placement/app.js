(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const cfg = window.MRLEE_PLACEMENT_CONFIG;
  const api = cfg.endpoint.replace(/mrlee-placement-submit$/, "placement-v3");
  const labels = {
    sc1: "Sơ cấp 1",
    sc2: "Sơ cấp 2",
    tc1: "Trung cấp 1",
    tc2: "Trung cấp 2",
  };
  const levels = Object.keys(labels);
  const guidance = [
    "Chào hỏi, số đếm, vị trí, sinh hoạt. Viết bổ sung cho TOPIK I gồm điền câu và viết 3–5 câu.",
    "Mua sắm, hẹn gặp, thông báo, trải nghiệm. Viết bổ sung cho TOPIK I gồm điền câu và viết 5–7 câu.",
    "Ý chính, mục đích, sắp xếp đoạn. Viết theo dạng 51–54 TOPIK II, chủ đề đời sống.",
    "Suy luận, quan điểm, tiêu đề báo và văn bản xã hội. Viết theo dạng 51–54 TOPIK II, có phân tích số liệu và nghị luận.",
  ];
  const parts = ["listening", "reading", "writing"],
    tabs = [...document.querySelectorAll("#placement .steps button")];
  const msg = (id, v) => ($(id).textContent = v);
  const add = (parent, tag, value, cls = "") => {
    const n = document.createElement(tag);
    n.className = cls;
    n.textContent = value;
    parent.append(n);
    return n;
  };
  let active = null,
    part = 0,
    timer,
    converting = false,
    sending = false,
    locked = false,
    widget;
  const answers = Array(21).fill(null),
    images = [];
  $("menuToggle").onclick = () =>
    $("menuToggle").setAttribute(
      "aria-expanded",
      $("siteNav").classList.toggle("open"),
    );
  $("birth").max = new Date().toISOString().slice(0, 10);
  $("register").onchange = () => {
    const v = $("register").elements.level.value;
    if (v) msg("scope", guidance[levels.indexOf(v)]);
  };
  async function call(data) {
    const ctrl = new AbortController(),
      timeout = setTimeout(() => ctrl.abort(), 75000);
    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: ctrl.signal,
      });
      const x = await res.json();
      if (!res.ok) throw Error(x.message || "Không thể kết nối máy chủ.");
      return x;
    } finally {
      clearTimeout(timeout);
    }
  }
  async function verify() {
    if (!window.turnstile)
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.onload = resolve;
        s.onerror = () =>
          reject(Error("Không tải được xác thực. Vui lòng kiểm tra mạng."));
        document.head.append(s);
      });
    return new Promise((resolve, reject) => {
      if (widget !== undefined) turnstile.remove(widget);
      const fail = () =>
        reject(Error("Không thể xác thực. Hãy bấm bốc đề lại."));
      const watch = setTimeout(fail, 120000);
      widget = turnstile.render("#verify", {
        sitekey: cfg.turnstileSiteKey,
        action: "placement_v3",
        size: "flexible",
        callback: (t) => {
          clearTimeout(watch);
          resolve(t);
        },
        "error-callback": fail,
        "timeout-callback": fail,
      });
    });
  }
  $("register").onsubmit = async (e) => {
    e.preventDefault();
    if (active || $("start").disabled) return;
    const details = {
      student: $("fullname").value.trim(),
      birth: $("birth").value,
      level: $("register").elements.level.value,
      ai: $("ai").checked,
      consent: $("consent").checked,
    };
    if (details.student.length < 2)
      return msg("problem", "Hãy nhập đầy đủ họ tên.");
    $("start").disabled = true;
    msg("problem", "Đang xác thực và bốc đề riêng…");
    try {
      const data = await call({
        action: "start",
        level: details.level,
        token: await verify(),
      });
      active = { ...details, ...data, until: Date.now() + data.seconds * 1000 };
      render();
    } catch (err) {
      msg("problem", err.message + " Vui lòng thử lại.");
      $("start").disabled = false;
    }
  };
  const draftKey = "mrlee-placement-draft-3";
  function backup() {
    if (!active || locked) return;
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({
          active,
          answers,
          images,
          part,
          text: $("essay").value,
        }),
      );
    } catch {
      msg("status", "Không thể lưu tạm trên thiết bị. Hãy giữ trang này mở.");
    }
  }
  function progress() {
    backup();
    const n = answers.filter((x) => x !== null).length;
    msg(
      "done",
      n +
        "/21 · " +
        (images.length || $("essay").value.trim() ? "Đã viết" : "Chưa viết"),
    );
    $("fill").style.width =
      ((n + Number(!!(images.length || $("essay").value.trim()))) * 100) / 22 +
      "%";
  }
  function go(i) {
    part = i;
    backup();
    parts.forEach((id, k) => {
      $(id).hidden = k !== i;
      tabs[k].setAttribute("aria-current", i === k ? "true" : "false");
    });
    $("prev").hidden = !i;
    $("next").hidden = i === 2;
    $("send").hidden = i !== 2;
    document.querySelectorAll("#placement audio").forEach((x) => x.pause());
    window.scrollTo(0, 0);
  }
  tabs.forEach((b, i) => (b.onclick = () => go(i)));
  $("next").onclick = () => go(part + 1);
  $("prev").onclick = () => go(part - 1);
  function listen(parent,q,i) {
    const a=add(parent,"audio","");
    a.controls=true;
    a.preload=parent.closest("#listening") ? "auto" : "metadata";
    a.src="assets/placement/k"+String(q.audio).padStart(2,"0")+".mp3?v=native-v2";
    a.setAttribute("aria-label","Bài nghe câu "+(i+1));
    a.onplay=()=>document.querySelectorAll("#placement audio").forEach(b=>{if(b!==a)b.pause()});
    a.onerror=()=>{
      if (!parent.querySelector(".retry")) {
        const retry=add(parent,"button","Tải lại âm thanh","retry btn secondary");
        retry.onclick=()=>{retry.remove();a.load()};
      }
    };
  }
  function render() {
    const dock = $("mrleeContactNative");
    if (dock) dock.style.setProperty("display", "none", "important");
    $("entry").hidden = true;
    $("attempt").hidden = false;
    msg(
      "code",
      labels[active.level] + " · " + active.id.slice(0, 6).toUpperCase(),
    );
    add(
      $("listening"),
      "p",
      "Nghe từng đoạn rồi chọn một đáp án. Chú ý người được hỏi trong đề (남자 là nam, 여자 là nữ). Bạn có thể nghe lại. Đồng hồ tính chung cả ba phần. Hết giờ, bài sẽ tự nộp.",
    );
    add(
      $("reading"),
      "p",
      "Đọc từng câu hoặc đoạn văn. Chọn đáp án phù hợp nhất.",
    );
    active.questions.forEach((q, i) => {
      const card = add(
        $(i < 9 ? "listening" : "reading"),
        "article",
        "",
        "question-card",
      );
      add(card, "div", "CÂU " + (i + 1), "qnum");
      add(card, "h3", q.prompt).lang = "ko";
      if (q.audio !== null) {
        listen(card,q,i);
      } else add(card, "p", q.body, "passage").lang = "ko";
      q.options.forEach((o, k) => {
        const l = add(card, "label", "", "option"),
          r = add(l, "input", "");
        r.type = "radio";
        r.name = "q" + i;
        r.value = k;
        r.checked = answers[i] === k;
        add(l, "span", "①②③④"[k] + "  " + o).lang = "ko";
        r.onchange = () => {
          answers[i] = k;
          progress();
        };
      });
    });
    msg(
      "writingTip",
      active.level.startsWith("sc")
        ? "Phần bổ sung để xếp lớp. TOPIK I chính thức không có phần viết."
        : "Viết theo dạng TOPIK II. Câu 53 và 54 tính cả dấu cách. Số liệu dùng cho bài tập.",
    );
    for (const t of active.tasks) {
      add($("tasks"), "h3", t.title + " · " + t.max + " điểm");
      add($("tasks"), "p", t.body, "passage").lang = "ko";
    }
    msg(
      "mode",
      active.ai
        ? "Đã chọn chấm AI. Nếu không đọc được ảnh, giáo viên sẽ kiểm tra."
        : "Bài viết sẽ được gửi riêng cho giáo viên chấm.",
    );
    progress();
    go(0);
    timer = setInterval(tick, 500);
    tick();
  }
  function tick() {
    const t = Math.max(0, Math.ceil((active.until - Date.now()) / 1000));
    window.MRLeeMotion?.clock($("clock"),t);
    msg(
      "clock",
      [Math.floor(t / 60), t % 60]
        .map((v) => String(v).padStart(2, "0"))
        .join(":"),
    );
    if (!t && !sending && !converting) {
      clearInterval(timer);
      submit(true);
    }
  }
  $("snap").onclick = () => $("camera").click();
  $("upload").onclick = () => $("files").click();
  async function jpeg(file) {
    if (
      !/^image\/(jpeg|png|webp)$/.test(file.type) ||
      file.size > 15 * 1024 * 1024
    )
      throw Error("Hãy dùng JPG, PNG hoặc WebP tối đa 15 MB.");
    const url = URL.createObjectURL(file),
      img = new Image();
    try {
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas"),
        ctx = c.getContext("2d");
      for (let size = 1900; size >= 900; size -= 200) {
        const ratio = Math.min(1, size / Math.max(img.width, img.height));
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const s = c.toDataURL("image/jpeg", 0.82);
        if (s.length < 700000 && s.startsWith("data:image/jpeg;base64,"))
          return s;
      }
      throw Error("Ảnh quá lớn. Hãy cắt bớt phần ngoài tờ giấy.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function photos() {
    $("photos").replaceChildren();
    images.forEach((src, i) => {
      const el = add($("photos"), "div", ""),
        pic = add(el, "img", "");
      pic.src = src;
      pic.alt = "Bài viết trang " + (i + 1);
      add(el, "button", "Bỏ ảnh " + (i + 1), "btn secondary").onclick = () => {
        if (!locked) {
          images.splice(i, 1);
          photos();
          msg("photoState", "");
        }
      };
    });
    progress();
  }
  for (const input of [$("camera"), $("files")])
    input.onchange = async () => {
      const files = [...input.files];
      input.value = "";
      if (locked || converting || !files.length) return;
      if (images.length + files.length > 4)
        return msg("photoState", "Tối đa 4 ảnh. Hãy chọn lại.");
      converting = true;
      msg("photoState", "Đang xử lý ảnh…");
      try {
        for (const f of files) {
          images.push(await jpeg(f));
          photos();
        }
        msg(
          "photoState",
          images.length + " ảnh đã sẵn sàng. Kiểm tra trước khi nộp.",
        );
      } catch (e) {
        msg("photoState", e.message + " Hãy kiểm tra số ảnh đã thêm.");
      } finally {
        converting = false;
      }
    };
  $("essay").oninput = () => {
    msg("counter", Array.from($("essay").value).length + " ký tự");
    progress();
  };
  $("send").onclick = () => submit(false);
  async function submit(expired) {
    if (sending || !active) return;
    if (converting) return msg("status", "Đợi ảnh xử lý xong rồi nộp lại.");
    const text = $("essay").value.trim(),
      missing = answers.filter((v) => v === null).length;
    if (
      !expired &&
      !locked &&
      !confirm(
        "Còn " +
          missing +
          " câu trắc nghiệm bỏ trống. " +
          (images.length || text
            ? "Phần viết có " +
              images.length +
              " ảnh và " +
              text.length +
              " ký tự."
            : "Bạn chưa nộp phần viết.") +
          " Nộp bài ngay?",
      )
    )
      return;
    sending = locked = true;
    clearInterval(timer);
    document
      .querySelectorAll("#attempt input,#attempt textarea,#attempt button")
      .forEach((b) => (b.disabled = true));
    go(2);
    msg("status", "Đang gửi bài và xử lý kết quả. Vui lòng giữ trang này mở.");
    $("status").scrollIntoView();
    try {
      const { student, birth, id, consent, ai } = active;
      const result = await call({
        action: "submit",
        student,
        birth,
        id,
        consent,
        ai,
        answers,
        writing: { text, images },
      });
      try {
        sessionStorage.removeItem(draftKey);
      } catch {}
      if(!missing&&(text.trim()||images.length))window.dispatchEvent(new CustomEvent('mrlee-quest',{detail:{type:'placement',key:'1',answers,written:true}}));show(result);
      active = null;
    } catch (e) {
      msg(
        "status",
        e.message +
          " Chưa xác nhận nộp thành công. Hãy thử gửi lại trong 5 phút, không tải lại trang.",
      );
      $("send").disabled = false;
      msg("send", "Thử gửi lại");
      sending = false;
    }
  }
  function show(r) {
    const dock = $("mrleeContactNative");
    if (dock) dock.style.setProperty("display", "block", "important");
    const box = $("outcome");
    document.querySelectorAll("#attempt audio").forEach(a => a.pause());
    $("attempt").hidden = true;
    box.hidden = false;
    window.MRLeeMotion?.complete();
    add(box, "div", "ĐÃ LƯU BÀI · " + $("code").textContent, "eyebrow");
    add(box, "h2", "Kết quả theo kỹ năng");
    for (const [label, n, max] of [
      ["Nghe", r.listening, 9],
      ["Đọc", r.reading, 12],
    ])
      add(
        box,
        "p",
        label +
          " · " +
          n +
          "/" +
          max +
          " câu đúng · " +
          Math.round((n / max) * 100) +
          "/100 điểm",
        "passage",
      );
    if (r.ai) {
      add(
        box,
        "h3",
        "Viết · " +
          r.ai.scores.reduce((a, b) => a + b, 0) +
          "/100 điểm AI tham khảo",
      );
      add(
        box,
        "p",
        r.ai.scores
          .map(
            (v, k) =>
              active.tasks[k].title.split(" · ")[0] +
              " · " +
              v +
              "/" +
              active.tasks[k].max,
          )
          .join("　"),
      );
      add(box, "p", r.ai.feedback, "passage");
    } else
      add(
        box,
        "p",
        images.length || $("essay").value.trim()
          ? active.ai
            ? "AI chưa chấm được bài này. Bài đã lưu để giáo viên chấm."
            : "Đang chờ giáo viên chấm phần viết."
          : "Phần viết chưa có bài làm.",
      );
    add(
      box,
      "p",
      "Giáo viên sẽ xem lại trước khi xếp lớp. Điểm trên là điểm nội bộ.",
    );
    add(box, "h3", "Xem lại bài nghe và đọc");
    r.questions.forEach((q, i) => {
      const d = add(box, "details", ""),
        v = r.answers[i];
      add(
        d,
        "summary",
        "Câu " +
          (i + 1) +
          " · " +
          (v === null ? "Bỏ trống" : v === q.correct ? "Đúng" : "Sai"),
      );
      add(d, "p", q.prompt);
      if (q.audio !== null) listen(d,q,i);
      add(d, "p", q.body, "passage").lang = "ko";
      if (v !== null) add(d, "p", "Bạn chọn · " + q.options[v]);
      add(d, "b", "Đáp án · " + q.options[q.correct]);
    });
    window.scrollTo(0, 0);
  }
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (
      draft &&
      draft.active.until + 300000 > Date.now() &&
      draft.active.questions?.length === 21 &&
      levels.includes(draft.active.level)
    ) {
      active = draft.active;
      answers.splice(0, 21, ...draft.answers);
      images.push(...draft.images);
      $("essay").value = draft.text;
      render();
      photos();
      $("essay").oninput();
      if (!locked) go(draft.part);
    } else if (draft) sessionStorage.removeItem(draftKey);
  } catch {}
  window.addEventListener("beforeunload", (e) => {
    if (active) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
})();
