import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync('assets/textbook/'+name+'.json','utf8'));
const catalog=read('index');
assert.equal(catalog.length,90);
const turns=new Set();
let count=0;
for(const [i,[title,vi,page,wb]] of catalog.entries()){
 const id=(1+Math.floor(i/15))+'-'+(1+i%15);
 assert(title&&vi&&page>0&&wb>0,id);
 if(i%15)assert(page>catalog[i-1][2]&&wb>catalog[i-1][3],id);
 const {word,mean,form,lines}=read(id);
 assert(word&&mean&&form&&lines.length>=2&&lines.length%2===0,id);
 for(const [ko,v] of lines){assert(/[가-힣]/.test(ko)&&v.length>1,id);count++}
 assert(!turns.has(lines[0][0]),id);turns.add(lines[0][0]);
}
console.log('PASS',catalog.length,'topics and workbook references,',count,'dialogue turns');
const recordings=new Set();
for(const level of [1,2]){
 for(let unit=1;unit<=15;unit++){
  const data=read(level+'-'+unit);
  assert(data.clips.length);
  for(const [path,ko,vi] of data.clips){
   assert(path.startsWith('MRLEE_PRO_AUDIO/lessons/CAP_'+level+'/BAI_'+String(unit).padStart(2,'0')+'/'));
   assert(readFileSync(path).length>1000&&ko.trim()&&vi.trim(),path);
   recordings.add(path);
  }
 }
}
assert.equal(recordings.size,84);
const lesson=read('1-1');
assert.equal(lesson.practice.length,6);
let questions=0;
for(const bank of lesson.practice){
 assert(bank.length>=4);
 for(const [text,choices,correct,reason] of bank){
  assert(text.trim()&&reason.trim()&&choices.length===3&&new Set(choices).size===3);
  assert(Number.isInteger(correct)&&choices[correct]?.trim());
  questions++;
 }
}
assert.equal(questions,29);
assert.deepEqual(lesson.drive.map(row=>row[0]),[5,6,7,8,9,10,11,12,13]);
assert.equal(new Set(lesson.drive.map(row=>row[3])).size,9);
console.log('PASS',recordings.size,'audio sources,',questions,'review questions, 9 Drive references');
const tasks=new Set();
let sections=0;
for(const [i,[ko,vi,start,wb,pages,prompt,task]] of catalog.entries()){
 const level=Math.floor(i/15)+1;
 assert.equal(pages.length,level<=2?9:8);
 assert.equal(pages[0],start+1);
 const end=start+(level<=2?20:18);
 for(let j=1;j<pages.length;j++){
  assert(Number.isInteger(pages[j])&&pages[j]>pages[j-1]&&pages[j]<=end,ko);
  sections++;
 }
 assert(wb>=5&&/[가-힣]/.test(prompt)&&task.length>15&&!tasks.has(task),vi);
 tasks.add(task);
}
assert.equal(catalog[69][2],179);
assert.equal(sections,660);
console.log('PASS',tasks.size,'distinct classroom tasks,',sections,'section references');
const readings=new Set();
let drills=0;
for(let i=0;i<30;i++){
 const id=(1+Math.floor(i/15))+'-'+(1+i%15);
 const {studio:s,practice,clips}=read(id);
 assert(s.ko&&s.vi&&s.question&&s.rule&&s.why&&s.tip&&/\[.+?\]/.test(s.gap),id);
 assert(!readings.has(s.ko));readings.add(s.ko);
 assert.equal(new Set(s.words.map(x=>x[0])).size,6);
 assert.equal(practice.length,6);
 for(const bank of practice){
  assert(bank.length);
  for(const [q,opts,n,why] of bank){
   assert(q&&why&&opts[n]&&opts.length>=2&&new Set(opts).size===opts.length,id);
   drills++;
  }
 }
 if(i)assert.deepEqual(practice[3].map(([,o,n])=>o[n]),clips.map(c=>c[2]));
}
console.log('PASS',readings.size,'beginner texts and',drills,'practice questions');
