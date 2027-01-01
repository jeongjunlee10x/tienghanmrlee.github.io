// Isolated handler tests. Stub only the external identity provider in memory.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {startPracticeExam,finishPracticeExam} from '../assets/v302/practice-engine.js';
const source=await readFile('functions/api/mrlee-online.js','utf8');
const mock=source.replace(/export async function verifyFirebaseUser[\s\S]*?function shuffledIndexes/,
  "async function verifyFirebaseUser(r){const uid=r.headers.get('test-user');return uid?{uid}:null}\nfunction shuffledIndexes");
assert.notEqual(mock,source);
const {onRequestPost}=await import('data:text/javascript;base64,'+Buffer.from(mock).toString('base64'));
const env={QUIZ_SIGNING_SECRET:crypto.randomUUID()};
async function call(body,uid='one',expected=200){
 const request=new Request('http://localhost/',{method:'POST',headers:{'test-user':uid},body:JSON.stringify(body)});
 const res=await onRequestPost({request,env});
 assert.equal(res.status,expected);
 assert.match(res.headers.get('cache-control'),/no-store/);
 return res.json();
}
for(const level of ['sc1','sc2'])for(let batch=0;batch<8;batch++){
 const first=await call({action:'start',level,batch});
 const ticket=first.ticket;
 const again=await call({action:'resume',ticket});
 assert.deepEqual(again.questions,first.questions);
 assert.equal(again.ticket,ticket);
 assert.equal(again.questions.length,10);
 assert.ok(again.remainingMs<=first.remainingMs);
 assert.doesNotMatch(JSON.stringify(again.questions),/correctIndex|explanation|"answer"/);
 await call({action:'resume',ticket},'',401);
 await call({action:'resume',ticket},'two',403);
 const answers=Array(10).fill(0);
 const result=await call({action:'submit',ticket,answers});
 assert.equal(result.review.length,10);
 const practice=await startPracticeExam(level,batch);
 const restored=await startPracticeExam(level,batch,practice.practiceState);
 assert.deepEqual(restored.questions,practice.questions);
 assert.equal(finishPracticeExam(restored.ticket,answers).review.length,10);
 const now=Date.now;
 try{
  Date.now=()=>now()+940000;
  await call({action:'resume',ticket},'one',403);
  await assert.rejects(startPracticeExam(level,batch,practice.practiceState));
 }finally{Date.now=now}
}
console.log('PASS 16 official + 16 local practice batches, account isolation, original expiry, review');
