import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/placement-grade.js";
const origin = "https://mrlee-b6a.pages.dev",
  url = "https://example.test/";
let handler,
  row,
  posts = 0,
  aiCalls = 0,
  unreadable = false;
globalThis.Deno = { env: { get: () => url }, serve: (f) => (handler = f) };
await import("../../supabase/functions/placement-v3/index.ts");
const run = (p, from = origin) =>
  handler(
    new Request(url, {
      method: "POST",
      headers: { origin: from, "Content-Type": "application/json" },
      body: JSON.stringify(p),
    }),
  );
const submit = (p) => run(p).then((r) => r.json());
globalThis.fetch = async (u, o) => {
  if (u.includes("siteverify"))
    return Response.json({
      success: true,
      hostname: new URL(origin).hostname,
      action: "placement_v3",
    });
  if (u.startsWith(origin))
    return onRequestPost({
      request: new Request(u, o),
      env: {
        AI: {
          run: async (_model, opts) => {
            aiCalls++;
            assert(!JSON.stringify(opts).includes("QA Name"));
            return {
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      readable: !unreadable,
                      scores: [8, 8, 20, 35],
                      feedback: "Nhận xét",
                    }),
                  },
                },
              ],
            };
          },
        },
      },
    });
  const data = o.body && JSON.parse(o.body);
  if (u.includes("functions/v1/")) return run(data, "");
  if (o.method === "POST") {
    if (posts++ === 0) return new Response(null, { status: 409 });
    row = { ...data, id: crypto.randomUUID() };
  }
  if (o.method === "PATCH") {
    if (
      u.includes("ai_ticket=eq.") &&
      !u.includes("ai_ticket=eq." + row.ai_ticket)
    )
      return Response.json([]);
    Object.assign(row, data);
  }
  return Response.json([row]);
};
for (const ai of [true, false, true]) {
  const exam = await submit({ action: "start", level: "tc2", token: "test" });
  assert(posts >= 2);
  assert.equal(exam.questions.length, 21);
  const p = {
    action: "submit",
    id: exam.id,
    ai,
    birth: "2001-01-01",
    student: "QA Name",
    consent: true,
    answers: row.paper.questions.map((q) => q.correct),
    writing: { text: "학생입니다.", images: [] },
  };
  assert.equal((await run({ ...p, consent: false })).status, 400);
  assert.equal((await run({ ...p, answers: [1] })).status, 400);
  const r = await submit(p);
  assert.equal(r.listening, 9);
  assert.equal(r.reading, 12);
  assert.equal(!!r.ai, ai && !unreadable);
  assert.equal(
    (await submit({ ...p, answers: Array(21).fill(null) })).reading,
    12,
  );
  unreadable = true;
}
assert.equal(aiCalls, 2);
console.log("OK: redraw, consent, scores, AI, unreadable, idempotency");
