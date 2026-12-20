import {
  draw,
  paper,
  score,
  levels,
} from "../../supabase/functions/placement-v3/exam.js";
import assert from "node:assert/strict";
for (const l of levels) {
  const ids = new Set();
  for (let i = 0; i < 1000; i++) {
    const x = draw(l),
      q = x.questions;
    assert.equal(q.length, 21);
    assert.equal(q.filter((y) => y.audio !== null).length, 9);
    assert.equal(new Set(q.map((x) => x.body)).size, 21);
    assert.equal(
      x.tasks.reduce((a, t) => a + t.max, 0),
      100,
    );
    assert.deepEqual(
      score(
        q,
        q.map((x) => x.correct),
      ),
      { listening: 9, reading: 12 },
    );
    assert.deepEqual(
      score(
        q,
        q.map(() => null),
      ),
      { listening: 0, reading: 0 },
    );
    assert(
      paper(x).questions.every(
        (y) => !("correct" in y) && (y.audio === null || !y.body),
      ),
    );
    ids.add(x.form);
  }
  console.log(l, ids.size);
}
import { existsSync } from "node:fs";
import items from "../../supabase/functions/placement-v3/items.json" with { type: "json" };
const seen = new Set();
for (const [i, level] of items.entries()) {
  assert.equal(level.length, 7);
  for (const group of level) {
    assert.equal(group.length, 4);
    for (const q of group) {
      assert.equal(new Set(q.options).size, 4);
      assert(!seen.has(q.body));
      seen.add(q.body);
      if (q.audio !== null)
        assert(
          existsSync(
            new URL(
              "../../assets/placement/k" +
                String(q.audio).padStart(2, "0") +
                ".mp3",
              import.meta.url,
            ),
          ),
        );
    }
  }
}
assert.equal(seen.size, 112);
