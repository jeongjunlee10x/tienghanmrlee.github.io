(() => {
  const page = document.getElementById("page-placements"),
    button = document.querySelector('[data-nav="placements"]');
  if (!page || !button) return;
  const box = document.createElement("section");
  box.className = "panel";
  box.innerHTML =
    '<h3>Bài kiểm tra 3 kỹ năng</h3><div class="mrp-toolbar"><select aria-label="Khung"><option value="">Mọi khung</option><option value="sc1">Sơ cấp 1</option><option value="sc2">Sơ cấp 2</option><option value="tc1">Trung cấp 1</option><option value="tc2">Trung cấp 2</option></select><label><input type="checkbox"> Chờ chấm viết</label><button class="btn soft">Làm mới</button></div><div role="status"></div><div class="table-scroll"><table class="data-table"><thead><tr><th>Học viên · Mã</th><th>Khung</th><th>Nghe</th><th>Đọc</th><th>Viết /100</th><th>Ngày nộp</th><th>Lớp</th><th></th></tr></thead><tbody></tbody></table></div><button class="btn soft" hidden>Xem thêm</button><section></section>';
  page.prepend(box);
  const get = (s) => box.querySelector(s),
    body = get("tbody"),
    view = get("section"),
    status = get("[role=status]"),
    more = get("table").parentNode.nextElementSibling;
  const db = () =>
    window.MRLEE_ADMIN_PLACEMENT_BRIDGE?.getClient()?.from(
      "mrlee_placement_v3",
    );
  function add(p, tag, text, cl = "") {
    let el = document.createElement(tag);
    el.textContent = text;
    el.className = cl;
    p.append(el);
    return el;
  }
  const sum = (ai) => ai?.scores?.reduce((a, b) => a + b, 0);
  let version = 0,
    selected;
  async function list(reset = true) {
    const turn = ++version;
    const source = db();
    if (!source) return;
    if (reset) {
      body.replaceChildren();
      view.replaceChildren();
      selected = null;
    }
    status.textContent = "Đang tải…";
    more.hidden = true;
    const count = body.rows.length;
    let q = source
      .select(
        "id,student,level,submitted_at,listening,reading,ai,teacher_score,assigned_class",
      )
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false })
      .order("id");
    if (get("select").value) q = q.eq("level", get("select").value);
    if (get("input").checked) q = q.is("teacher_score", null);
    const { data, error } = await q.range(count, count + 24);
    if (version !== turn) return;
    if (error) {
      status.textContent = "Không tải được danh sách. Vui lòng làm mới.";
      return;
    }
    for (const x of data) {
      const r = body.insertRow();
      for (const v of [
        x.student + " · " + x.id.slice(0, 6).toUpperCase(),
        x.level.toUpperCase(),
        x.listening + "/9",
        x.reading + "/12",
        x.teacher_score ?? (x.ai ? "AI " + sum(x.ai) : "Chờ GV"),
        new Date(x.submitted_at).toLocaleString("vi-VN"),
        x.assigned_class || "—",
      ])
        r.insertCell().textContent = v;
      add(r.insertCell(), "button", "Chấm bài", "btn soft").onclick = () =>
        detail(x.id);
    }
    status.textContent = body.rows.length
      ? "Đang hiển thị " + body.rows.length + " bài."
      : "Chưa có bài phù hợp.";
    more.hidden = data.length < 25;
  }
  async function detail(id) {
    selected = id;
    view.textContent = "Đang mở bài…";
    const { data: x, error } = await db()
      .select(
        "student,birth,level,paper,answers,writing,ai,teacher_score,assigned_class,teacher_notes",
      )
      .eq("id", id)
      .single();
    if (selected !== id || !db()) return;
    if (error) {
      view.textContent = "Không tải được bài.";
      return;
    }
    view.replaceChildren();
    add(
      view,
      "h3",
      x.student + " · " + x.birth + " · " + x.level.toUpperCase(),
    );
    const group = add(view, "details", "");
    add(group, "summary", "Xem đề nghe, đọc và đáp án");
    x.paper.questions.forEach((q, i) => {
      const a = x.answers[i];
      add(group, "h4", i + 1 + ". " + q.prompt);
      if (Number.isInteger(q.audio) && /^(여자|남자): /.test(q.body)) {
        const track = add(group, "audio", "");
        track.controls = true;
        track.preload = "metadata";
        track.style.maxWidth = "100%";
        track.src = "assets/placement/k" + String(q.audio).padStart(2, "0") + ".mp3?v=native-v2";
        track.setAttribute("aria-label", "Nghe lại câu " + (i + 1));
        track.onplay = () => group.querySelectorAll("audio").forEach(other => {
          if (other !== track) other.pause();
        });
      }
      add(group, "p", q.body).style.whiteSpace = "pre-line";
      add(
        group,
        "p",
        "Học viên chọn · " +
          (q.options[a] ?? "Bỏ trống") +
          "　/　Đúng · " +
          q.options[q.correct],
      );
    });
    x.paper.tasks.forEach((t, i) => {
      add(
        view,
        "h4",
        t.title +
          " · " +
          (x.ai ? "AI " + x.ai.scores[i] + "/" : "") +
          t.max +
          " điểm",
      );
      add(view, "p", t.body).style.whiteSpace = "pre-line";
    });
    add(view, "h4", "Bài viết của học viên");
    add(
      view,
      "p",
      x.writing.text || (!x.writing.images.length ? "Bỏ trống" : ""),
    ).style.whiteSpace = "pre-wrap";
    x.writing.images.forEach((src, i) => {
      const img = add(view, "img", "");
      img.alt = "Trang " + (i + 1);
      img.style.cssText =
        "display:block;width:100%;max-width:1050px;margin:12px auto";
      img.src = src;
    });
    add(
      view,
      "p",
      x.ai
        ? "AI đề xuất " + sum(x.ai) + "/100 · " + x.ai.feedback
        : "Chưa có điểm AI. Giáo viên chấm trực tiếp.",
    );
    const f = add(view, "form", "", "mrp-toolbar");
    f.innerHTML =
      '<label>Điểm viết của giáo viên <input type="number" name="teacher_score" required min="0" max="100" step="1"></label><label>Lớp học <input name="assigned_class" maxlength="100"></label><label>Nhận xét <textarea name="teacher_notes" rows="5" maxlength="5000"></textarea></label><button class="btn">Lưu đánh giá</button><output></output>';
    for (const k of ["teacher_score", "assigned_class", "teacher_notes"])
      f.elements[k].value = x[k] ?? "";
    f.onsubmit = async (e) => {
      e.preventDefault();
      const changes = Object.fromEntries(new FormData(f));
      changes.teacher_score = Number(changes.teacher_score);
      const save = f.querySelector("button");
      save.disabled = true;
      const res = await db().update(changes).eq("id", id).select("id").single();
      save.disabled = false;
      if (res.error) {
        f.querySelector("output").textContent = "Không lưu được. Thử lại.";
        return;
      }
      if (selected === id) {
        await list();
        status.textContent = "Đã lưu đánh giá.";
        box.scrollIntoView();
      }
    };
    add(view, "button", "Đóng bài", "btn soft").onclick = () => {
      view.replaceChildren();
      box.scrollIntoView();
    };
    view.scrollIntoView();
  }
  button.addEventListener("click", () => list());
  get("button").onclick =
    get("input").onchange =
    get("select").onchange =
      () => list();
  more.onclick = () => list(false);
  new MutationObserver(() => {
    if (page.hidden) {
      version++;
      selected = null;
      body.replaceChildren();
      view.replaceChildren();
    }
  }).observe(page, { attributes: true, attributeFilter: ["hidden"] });
})();
