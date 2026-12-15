import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = path=>readFileSync(path,'utf8');
const guard=read('auth-guard.js').split('function requestedPage()')[1].split('loginURL.searchParams')[0];
const rootURL=new URL('https://example.test/');
const go=href=>vm.runInNewContext('function requestedPage()'+guard+';requestedPage()', {URL,rootURL,location:{href:new URL(href,rootURL).href}});
const parse=read('assets/studio/resume.js').split('function lessonFromRecord')[1].split('async function showLastLesson')[0];
const resume=vm.runInNewContext('function lessonFromRecord'+parse+';lessonFromRecord');
for(const slug of ['tu-vung','ngu-phap','nghe-noi','workbook']){
  const page='bai-'+slug+'.html';
  for(const path of [page,page.slice(0,-5)])assert.equal(go(path+'?cap=1&bai=2#m'),page+'?cap=1&bai=2#m');
  assert(read('learning-tracker.js').includes(page));
  assert(read('auth-status.js').includes(page));
  const event=resume({kind:'lesson',page,title:'Cấp 6 · Bài 15',detail:'Mẫu 2 · 소개'});
  assert.equal(event.page,page);
  assert.equal(event.suffix,slug==='ngu-phap'?'&mau=2':'');
}
for(const path of ['//example.org/login','nested/page','a.js','a%2Fb'])assert.equal(go(path),'index.html');
assert.equal(resume({kind:'lesson',page:'//example.org',title:'Sơ cấp 1 · Bài 1'}).page,'bai-tu-vung.html');
assert.equal(resume({kind:'lesson',title:'Cấp 1 · Bài 16'}),null);
const BANK=[{ko:'이름이 무엇입니까?',answer:'제 이름은 민수입니다.'},{ko:'어디에서 왔습니까?',answer:'베트남에서 왔습니다.'}];
const grade=vm.runInNewContext(read('assets/studio/interview-speaking.js')+'\nInterviewSpeaking.grade',{window:{},BANK});
for(const text of [BANK[0].ko,BANK[0].ko.repeat(2),'한국한국한국'])assert.equal(grade(BANK[0],text).total,0);
assert(grade(BANK[0],BANK[0].answer).total>0);
console.log('PASS lesson redirects, history, grammar resume and spoken-answer repetition');
