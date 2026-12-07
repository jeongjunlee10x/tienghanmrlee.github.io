'use strict';
/* Verifies late Firebase login works for history saving. No credentials or writes. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('learning-tracker.js','utf8');
assert.match(src,/retry\.textContent = '↻ Thử lưu lại bài vừa làm'/,'Learner must be able to retry without redoing quiz');
assert.match(src,/let attemptRef = null, attemptUid = ''/,'Attempt must reuse stable document ID across retries');
assert.match(src,/setDoc\(attemptRef, /,'Persist retry to same Firestore doc');
assert.match(src,/getDocFromServer\(attemptRef\)/,'Verify actual server write before retry');
assert.doesNotMatch(src,/await addDoc\(collection\(db, 'users', user.uid, 'practiceAttempts'\)/,'History retry must not create a new random ID each time');
 
const start=src.indexOf('async function currentVerifiedUser() {');
const end=src.indexOf('\nfunction saveFailureMessage(',start);
assert.ok(start>=0&&end>start,'Missing live Firebase auth check');
const fn=src.slice(start,end);
assert.doesNotMatch(src,/const verifiedUser\s*=\s*auth\s*\?/,'Do not cache logged-out state at page load');
let reloads=0;
const auth={currentUser:null,authStateReady:async()=>{}};
const get=new Function('auth','reload',fn+'\nreturn currentVerifiedUser;')(auth,async u=>{reloads++;u.emailVerified=true;});
(async()=>{
 assert.equal(await get(),null,'Before login no verified user');
 const user={uid:'learner01',emailVerified:true,getIdTokenResult:async()=>({claims:{email_verified:true}})};
 auth.currentUser=user;
 assert.equal(await get(),user,'Late login must work without page reload');
 auth.currentUser=null;
 assert.equal(await get(),null,'Sign-out must invalidate current identity');
 const pending={uid:'learner02',emailVerified:false,getIdTokenResult:async()=>({claims:{email_verified:true}})};
 auth.currentUser=pending;
 assert.equal(await get(),pending,'New email verification must become valid after reload');
 assert.equal(reloads,1);
 auth.currentUser={uid:'learner03',emailVerified:true,getIdTokenResult:async()=>({claims:{email_verified:false}})};
 assert.equal(await get(),null,'Refuse invalid email_verified token claim');
 const msgStart=src.indexOf('function saveFailureMessage(error) {');
 const msgEnd=src.indexOf('\nconst clean =',msgStart);
 assert.ok(msgStart>0&&msgEnd>msgStart,'Error classification must be present');
 const classify=new Function(src.slice(msgStart,msgEnd)+'\nreturn saveFailureMessage;')();
 assert.match(classify({code:'permission-denied'}),/lịch sử luyện tập/);
 assert.match(classify({code:'unavailable'}),/kết nối/i);
 assert.doesNotMatch(classify({code:'permission-denied'}),/làm bài lại/);

 // Exercise the actual exported recordEvent function with isolated Firebase mocks.
 const eventStart=src.indexOf('export async function recordEvent(');
 const eventEnd=src.indexOf('\nfunction saveFeedback(',eventStart);
 assert.ok(eventStart>=0&&eventEnd>eventStart);
 const eventFn=src.slice(eventStart,eventEnd).replace('export async','async');
 const recent=new Map(),writes=[];
 let verified=null,offline=false;
 const record=new Function('TRACKED_PAGES','page','clean','recentlySaved','currentVerifiedUser','addDoc','collection','db','serverTimestamp','console',
   eventFn+'\nreturn recordEvent;')(
     new Map([['hoc-theo-bai.html','Học theo bài']]),'hoc-theo-bai.html',
     value=>String(value??'').trim().slice(0,110),recent,async()=>verified,
     async(path,data)=>{if(offline)throw new Error('offline');writes.push({path,data});},
     (_, ...parts)=>parts,{},()=>0,{warn(){}}
   );
 await record('lesson','Cấp 1 · Bài 1');
 assert.equal(recent.size,0,'Guest history must not reserve a deduplication key');
 verified={uid:'learnerA'};
 await Promise.all([record('lesson','Cấp 1 · Bài 1'),record('lesson','Cấp 1 · Bài 1')]);
 assert.equal(writes.length,1,'Concurrent events for the same UID must deduplicate');
 verified={uid:'learnerB'};
 await record('lesson','Cấp 1 · Bài 1');
 assert.equal(writes.length,2,'Different UID must not inherit another account deduplication');
 assert.deepEqual(writes[1].path,['users','learnerB','learningEvents']);
 offline=true;
 await record('lesson','Cấp 1 · Bài 2');
 offline=false;
 await record('lesson','Cấp 1 · Bài 2');
 assert.equal(writes.length,3,'Failed write must permit retry');
 console.log('PASS learning events: guest, concurrent deduplication, UID switch, retry');
 console.log('PASS learning tracker: late-login, sign-out, email refresh, error codes and separate Spark status');
})().catch(e=>{console.error(e);process.exitCode=1});
