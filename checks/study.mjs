import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext,Script} from 'node:vm';
import {execFileSync} from 'node:child_process';
const read = path => readFileSync(path,'utf8');
const pages = new Set();
function inspect(page){
  if(pages.has(page))return;
  pages.add(page);
  const html=read(page);
  for(const [,href] of html.matchAll(/<a\s[^>]*?\bhref=["'](?:\.\/)?([a-zA-Z0-9_-]+\.html)(?:[?#][^"']*)?["']/gi)){
    assert(existsSync(href),page+' → '+href);
    inspect(href);
  }
}
for(const page of ['index.html','future.html','admin.html','lo-trinh-1-6.html','moc-kiem-tra.html'])inspect(page);
console.log('HTML routes:',pages.size);
for(const file of ['assets/hoc-thuat/review.js','assets/studio/path.js','assets/studio/resume.js','assets/v304/ranking-home.js']){
  execFileSync(process.execPath,['--input-type=module','--check'],{input:read(file)});
}
const admin=read('admin.html');
for(const [,src] of admin.matchAll(/<script>([\s\S]*?)<\/script>/gi))new Script(src);
const pick=(start,end)=>admin.slice(admin.indexOf(start),admin.indexOf(end,admin.indexOf(start)));
const fold=runInNewContext(pick('const fold =','let loadVersion')+'fold');
assert.equal(fold(' Đặng Thị Ánh '),'dang thi anh');
const rows=Array.from({length:2121},(_,id)=>({id}));
const query={select(){return this},order(){return this},range(from,to){return {count:rows.length,data:rows.slice(from,Math.min(to+1,from+317))}}};
const readTable=runInNewContext('('+pick('async function readTable','async function loadAll')+')',{loadVersion:1,client:{from:()=>query}});
assert.equal((await readTable('scores','exam_date',1)).data.length,2121);
assert.equal((await readTable('scores','exam_date',0)).data.length,0);
const rules=read('firestore.rules');
assert.match(rules,/d.level == 1 && d.day <= 30/);
assert.match(rules,/d.level == 2 && d.day <= 60/);
assert.match(rules,/match \/examResults[^\n]+\n\s*allow get, list: if owner\(uid\);\n\s*allow create, update, delete: if false/);
assert.match(rules,/match \/\{document=\*\*\} \{\s*allow read, write: if false/);
const reviews=JSON.parse(read('assets/hoc-thuat/reviews.json'));
assert.equal(reviews.length,5);
for(const [i,unit] of reviews.entries()){
  assert.equal(unit.questions.length,11);
  assert.equal(unit.translate.length,4);
  assert.equal(unit.questions.filter(q=>q[0]==='Đọc hiểu').length,2);
  for(const [kind,b,prompt,options,why,audio] of unit.questions){
    assert(['Nghe','Từ vựng','Ngữ pháp','Đọc hiểu'].includes(kind));
    assert(!b || (b>=i*3+1 && b<=i*3+3));
    assert(prompt && why && options.length===3 && new Set(options).size===3);
    if(kind==='Nghe' && !process.argv.includes('--partial'))assert(audio && existsSync(audio),String(audio));
  }
  const stages=Array.from({length:5},(_,j)=>({dataset:{stage:String(j+1)},querySelector:()=>({})}));
  const nodes={input:{},button:{},progress:{},output:{},'[role=status]':{},'[data-next]':{}};
  const events={},data=new Map();
  runInNewContext(read('assets/studio/path.js'),{
    document:{getElementById:()=>({querySelector:s=>nodes[s],querySelectorAll:()=>stages})},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    window:{addEventListener:(n,f)=>events[n]=f},confirm:()=>true
  });
  const submit=(score,answered=11)=>events['mrlee:review']({detail:{score,answered,mark:i+1}});
  submit(8);assert.equal(stages[i].dataset.state,'again');assert.equal(data.size,0);
  nodes.input.checked=true;nodes.input.onchange();
  submit(9,10);assert.equal(nodes.progress.value,0);
  submit(9);assert.equal(nodes.progress.value,1);assert.equal(data.size,1);
  nodes.button.onclick();assert.equal(data.size,0);assert.equal(nodes.progress.value,0);
}
console.log('Study checks passed');
