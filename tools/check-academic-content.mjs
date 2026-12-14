// Structural and consistency checks. Linguistic validation still needs a teacher.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(f,'utf8');
const array=f=>JSON.parse(read(f).split(' = [').slice(1).join(' = [').replace(/^/,'[').split('];')[0]+']');
const lessons=[...array('mrlee-sc-lesson-data.js'),...array('mrlee-advanced-lesson-data.js')];
const pro=JSON.parse(read('mrlee-pro-lessons.json'));
assert.deepEqual(JSON.parse(read('mrlee-pro-lesson-data.js').split('export const PRO_LESSONS=')[1].trim().slice(0,-1)),pro);
const extra=JSON.parse(read('mrlee-lesson-page.js').split('const extraExamples = ')[1].split(';\nfunction renderGrammar')[0]);
const stats={lessons:0,words:0,grammar:0,formulas:Object.keys(extra).length,examples:0,audio:0,questions:0,culture:0,reviews:0};
for(const [key,examples] of Object.entries(extra)){
 assert.equal(examples.length,5,key);
 for(const [ko,vi] of examples){assert(/[가-힣]/.test(ko)&&vi.trim(),key);stats.examples++}
}
const ids=new Set();
for(const [i,d] of lessons.entries()){
 assert.equal((d.cap-1)*15+d.bai,i+1);
 const p=pro[d.cap+'-'+String(d.bai).padStart(2,'0')];
 assert(p&&p.bai===d.bai&&p.cap===d.cap);
 stats.lessons++;
 for(const [ko,vi] of d.vocab){
  assert(/[가-힣]/.test(ko)&&vi.trim()&&!/계확을|다려오다/.test(ko),ko);stats.words++;
 }
 for(const g of d.grammar){
  assert(g.meaning&&g.usage&&g.example.includes('→')&&extra[g.formula],g.formula);stats.grammar++;
 }
 assert.equal(p.listening.length,10);
 for(const x of p.listening){
  assert(x.ko&&x.vi&&!x.vi.includes('→')&&fs.statSync(x.audio).size>0,x.id);stats.audio++;
 }
 for(const q of [...p.quickQuiz,...p.exercises.flatMap(e=>e.questions)]){
  assert(q.prompt&&q.options[q.answer]&&new Set(q.options).size===q.options.length&&!ids.has(q.id),q.id);
  ids.add(q.id);
  if(q.audio)assert(fs.existsSync(q.audio),q.audio);
  stats.questions++;
 }
}
assert.equal(stats.lessons,90);
const ctx={window:{}};
for(const f of ['mrlee-culture-v13-data.js','assets/culture-lesson-v1-data.js'])vm.runInNewContext(read(f),ctx);
for(const t of ctx.window.MRLEE_CULTURE_V13){
 assert(ctx.window.MRLEE_CULTURE_LESSON_V1[t.slug]?.practice.length&&t.paragraphs.length&&t.words.length&&t.dialogue.length&&t.quizSet.length,t.slug);
 assert(t.sourceLinks.some(s=>s.label&&new URL(s.url).protocol==='https:'),t.slug);
 for(const q of t.quizSet)assert(q.choices[q.correct]&&q.explanation,t.slug);
 stats.culture++;
}
assert.equal(stats.culture,22);
for(const [i,r] of JSON.parse(read('assets/hoc-thuat/reviews.json')).entries()){
 assert(r.writing&&r.read&&r.translate.length===4&&r.questions.length===11);
 for(const [type,b,prompt,choices,feedback,audio] of r.questions){
  assert(prompt&&feedback&&choices.length===3&&new Set(choices).size===3);
  assert(b===0?type==='Đọc hiểu':Math.ceil(b/3)===i+1);
  if(type==='Nghe')assert(pro['1-'+String(b).padStart(2,'0')].listening.some(x=>x.audio===audio&&feedback.startsWith(x.ko)));
 }
 stats.reviews++;
}
assert.equal(stats.reviews,5);
console.log(stats);
