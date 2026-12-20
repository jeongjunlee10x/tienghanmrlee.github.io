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

// Each possible draw retains mixed dialogue. Role-specific prompts must point
// to the actual respondent, even after questions and choices are shuffled.
const tracks = new Set();
for (const groups of items) {
  let combinations = 0;
  for (let skip = 0; skip < 64; skip++) {
    const audio = groups.slice(0,3).flatMap((g,j) =>
      g.filter((_,k) => k !== ((skip >> (j*2)) & 3)));
    const speakers = new Set();
    let conversations = 0;
    for (const q of audio) {
      tracks.add(q.audio);
      const turns = q.body.split("\n").map(line => line.split(": ")[0]);
      turns.forEach((speaker,k) => {
        assert(["남자","여자"].includes(speaker));
        assert.notEqual(speaker,turns[k-1]);
        speakers.add(speaker);
      });
      if (turns.length > 1) conversations++;
      if (/^(여자|남자)/.test(q.prompt || "")) assert(q.prompt.startsWith(turns.at(-1)));
    }
    assert.equal(speakers.size,2);
    assert(conversations >= 3);
    combinations++;
  }
  assert.equal(combinations,64);
}
assert.equal(tracks.size,48);
console.log("All 256 listening combinations have both voices.");
