import { draw, levels, minutes, paper, score } from "./exam.js";
const production = "https://mrlee-b6a.pages.dev";
const base = Deno.env.get("SUPABASE_URL") + "/rest/v1/mrlee_placement_v3";
function key() {
  const old = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return (
    old || JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default
  );
}
async function db(query: string, method = "GET", body?: unknown) {
  const k = key(),
    headers: Record<string, string> = {
      apikey: k,
      "content-type": "application/json",
      Prefer: "return=representation",
    };
  if (!k.startsWith("sb_secret_")) headers.Authorization = "Bearer " + k;
  const r = await fetch(base + "?" + query, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  if (method === "POST" && r.status === 409) return null;
  if (!r.ok) throw Error("DB");
  return (await r.json())[0];
}
const uuid = (v: unknown) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v);
function jpeg(s: unknown) {
  return (
    typeof s === "string" &&
    s.length < 700000 &&
    s.length > 100 &&
    /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(s) &&
    s.length % 4 === 3
  );
}
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": production,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Cache-Control": "no-store",
  };
  const reply = (o: unknown, status = 200) =>
    new Response(JSON.stringify(o), { status, headers });
  const fail = (message: string, status = 400) => reply({ message }, status);
  if (origin && origin !== production) return fail("Nguồn không hợp lệ", 403);
  if (req.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Yêu cầu không hợp lệ", 405);
  try {
    const reader = req.body?.pipeThrough(new TextDecoderStream()).getReader();
    if (!reader) return fail("Thiếu dữ liệu");
    let raw = "";
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      raw += chunk.value;
      if (raw.length > 2900000) {
        await reader.cancel();
        return fail("Ảnh quá lớn", 413);
      }
    }
    const p = JSON.parse(raw);
    if (p.action === "claim" && uuid(p.ticket) && uuid(p.id)) {
      const job = await db(
        "id=eq." +
          p.id +
          "&ai_ticket=eq." +
          p.ticket +
          "&ai_consent=is.true&select=paper,writing,level",
        "PATCH",
        { ai_ticket: null },
      );
      return job
        ? reply({
            tasks: job.paper.tasks,
            writing: job.writing,
            level: job.level,
          })
        : fail("Phiếu đã hết hiệu lực", 403);
    }
    if (origin !== production) return fail("Nguồn không hợp lệ", 403);
    if (p.action === "start") {
      const i = levels.indexOf(p.level);
      if (i < 0 || typeof p.token !== "string" || p.token.length > 2048)
        return fail("Kiểm tra trình độ và xác thực.");
      const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
      if (!secret) return fail("Chưa cấu hình Turnstile", 503);
      const check = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: new URLSearchParams({ secret, response: p.token }),
        },
      );
      const t = await check.json();
      if (
        !t.success ||
        t.hostname !== new URL(production).hostname ||
        t.action !== "placement_v3"
      )
        return fail("Vui lòng xác thực lại.", 403);
      const expires_at = new Date(
        Date.now() + minutes[i] * 60000,
      ).toISOString();
      for (let j = 0; j < 30; j++) {
        const batch = draw(p.level);
        const row = await db("select=id", "POST", {
          form: batch.form,
          level: p.level,
          expires_at,
          paper: batch,
        });
        if (row)
          return reply({
            id: row.id,
            expires_at,
            seconds: minutes[i] * 60,
            ...paper(batch),
          });
      }
      return fail("Chưa bốc được đề mới. Vui lòng báo giáo viên.", 503);
    }
    if (p.action !== "submit" || !uuid(p.id)) return fail("Mã đề không hợp lệ");
    const filter = "id=eq." + p.id;
    const row = await db(
      filter +
        "&select=paper,level,expires_at,submitted_at,ai,listening,reading,answers,ai_consent",
    );
    if (!row) return fail("Không tìm thấy đề", 404);
    const result = (r: any) =>
      reply({
        listening: r.listening,
        reading: r.reading,
        ai: r.ai || null,
        consent: r.ai_consent,
        questions: row.paper.questions,
        answers: r.answers,
      });
    if (row.submitted_at) return result(row);
    if (Date.now() > Date.parse(row.expires_at) + 300000)
      return fail("Đã hết thời gian gửi lại. Hãy báo giáo viên.", 410);
    const birth = new Date(p.birth + "T00:00:00Z");
    if (
      p.consent !== true ||
      typeof p.student !== "string" ||
      p.student.trim().length < 2 ||
      p.student.length > 100 ||
      !/^\d{4}-\d\d-\d\d$/.test(p.birth) ||
      !(birth.getTime() < Date.now()) ||
      birth.getUTCFullYear() < 1900 ||
      birth.toISOString().slice(0, 10) !== p.birth
    )
      return fail("Kiểm tra họ tên, ngày sinh và đồng ý lưu bài.");
    const w = p.writing;
    if (
      typeof w?.text !== "string" ||
      w.text.length > 4500 ||
      !Array.isArray(w.images) ||
      w.images.length > 4 ||
      !w.images.every(jpeg)
    )
      return fail("Vui lòng kiểm tra lại bài viết hoặc ảnh.");
    let points;
    try {
      points = score(row.paper.questions, p.answers);
    } catch {
      return fail("Đáp án không hợp lệ");
    }
    const ticket =
      p.ai === true && (w.text.trim() || w.images.length)
        ? crypto.randomUUID()
        : null;
    const data = {
      ...points,
      student: p.student.trim(),
      birth: p.birth,
      submitted_at: new Date().toISOString(),
      answers: p.answers,
      writing: { text: w.text, images: w.images },
      ai_consent: !!ticket,
      ai_ticket: ticket,
    };
    const saved = await db(
      filter + "&submitted_at=is.null&select=id",
      "PATCH",
      data,
    );
    if (!saved) return fail("Bài đang được lưu. Thử lại sau ít giây.", 409);
    let ai = null;
    if (ticket) {
      try {
        const response = await fetch(production + "/api/placement-grade", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ticket, id: p.id }),
          redirect: "error",
          signal: AbortSignal.timeout(48000),
        });
        if (response.ok) {
          const grade = await response.json();
          if (
            Array.isArray(grade.scores) &&
            grade.scores.length === row.paper.tasks.length &&
            grade.scores.every(
              (n: number, j: number) =>
                Number.isInteger(n) && n >= 0 && n <= row.paper.tasks[j].max,
            ) &&
            typeof grade.feedback === "string" &&
            grade.feedback.length <= 1600
          ) {
            await db(filter + "&select=id", "PATCH", {
              ai: grade,
              ai_ticket: null,
            });
            ai = grade;
          }
        }
      } catch {
        /* The submission is already durable. A teacher can review it. */
      }
      if (!ai)
        await db(filter + "&select=id", "PATCH", { ai_ticket: null }).catch(
          () => {},
        );
    }
    return result({ ...data, ai });
  } catch {
    return fail("Máy chủ chưa xử lý xong. Vui lòng thử lại.", 503);
  }
});
