'use strict';
/** Compile real Firestore security rules and verify guarded learning requests.
 * Runs INSIDE firebase emulators:exec; no credentials or production writes.
 */
const fs=require('node:fs');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const firebase=require('firebase/compat/app');
require('firebase/compat/firestore');
(async()=>{
 const env=await initializeTestEnvironment({
  projectId:'demo-mrlee-points',
  firestore:{rules:fs.readFileSync('firestore.rules','utf8')}
 });
 try{
  const uid='learner_workbook_123',day='2026-10-28',activityKey='workbook-1-1-1';
  const path='mrleeV12SparkQueue/'+uid+'-'+day+'-'+activityKey;
  const data={
   uid,dayKey:day,activityKey,type:'workbook',level:1,day:1,
   format:'1',answers:Array.from({length:6},(_,i)=>({id:'q'+(i+1),selected:i%4})),
   status:'pending',createdAt:firebase.firestore.FieldValue.serverTimestamp()
  };
  const signed=env.authenticatedContext(uid,{email_verified:true}).firestore();
  const guest=env.unauthenticatedContext().firestore();
  const unverified=env.authenticatedContext('other_reader_987',{email_verified:false}).firestore();
  const workbookRef='users/'+uid+'/workbookBest/hocvien-001.6.15';
  const slot='users/'+uid+'/practiceTransfer/topik';
  const foreign=env.authenticatedContext('isolated_b',{email_verified:true}).firestore();
  for(const client of [foreign,guest,env.authenticatedContext(uid,{email_verified:false}).firestore()]){
    for(const key of [workbookRef,slot]){
      await assertFails(client.doc(key).get());
      await assertFails(client.doc(key).set(key===slot?{body:'demo'}:{marks:[6]}));
    }
  }
  const seenPath=workbookRef.replace('workbookBest','workbookSeen');
  const seenDoc=signed.doc(seenPath);
  await assertSucceeds(seenDoc.set({round:0,marks:[0,111]}));
  await assertFails(foreign.doc(seenPath).get());
  await assertFails(seenDoc.set({round:0,marks:[0]}));
  await assertFails(seenDoc.set({round:1,marks:[112]}));
  await assertSucceeds(seenDoc.set({round:1,marks:[]}));
  await assertFails(seenDoc.set({round:0,marks:[1]}));
  const wb=signed.doc(workbookRef),box=signed.doc(slot);
  await assertSucceeds(wb.set({marks:[6,104]}));
  await assertSucceeds(wb.set({marks:firebase.firestore.FieldValue.arrayUnion(5)},{merge:true}));
  await assertFails(wb.set({marks:[5]}));
  await assertFails(wb.update({marks:[5,6,104,105]}));
  await assertFails(wb.update({points:9}));
  await assertFails(signed.doc(workbookRef+'9').set({marks:[1]}));
  await assertFails(box.set({body:'x'.repeat(96001)}));
  await assertSucceeds(box.set({body:'draft'}));
  await assertFails(box.set({body:'overwrite'}));
  await assertFails(foreign.doc(slot).delete());
  await assertSucceeds(box.set({received:'a'.repeat(36)}));
  await assertFails(box.set({received:'b'.repeat(36)}));
  await assertSucceeds(box.set({body:'next'}));
  await assertSucceeds(box.delete());
  console.log('PASS private Workbook union and one-use TOPIK transfer');

  const deckPath='users/'+uid+'/deckProgress/1.15';
  const deck=signed.doc(deckPath);
  const otherDeckUser=env.authenticatedContext('second_learner',{email_verified:true}).firestore();
  const unchecked=env.authenticatedContext(uid,{email_verified:false}).firestore();
  const learn=(ref,...ids)=>ref.set({known:firebase.firestore.FieldValue.arrayUnion(...ids)},{merge:true});
  await assertSucceeds(deck.get());
  for(const client of [guest,otherDeckUser,unchecked]){
    await assertFails(client.doc(deckPath).get());
    await assertFails(learn(client.doc(deckPath),2));
  }
  await assertFails(learn(signed.doc(deckPath+'0'),1));
  await assertSucceeds(learn(deck,1,2));
  await Promise.all([assertSucceeds(learn(deck,2,3)),assertSucceeds(learn(deck,1,4))]);
  require('node:assert/strict').deepEqual((await deck.get()).data().known.sort(),[1,2,3,4]);
  for(const known of [[1],[1,2,3,4,4],[1,2,3,4,256],[1,2,3,4,-1],[1,2,3,4,'5']])
    await assertFails(deck.set({known}));
  await assertFails(deck.update({points:100}));
  await assertFails(deck.delete());
  await assertFails(otherDeckUser.doc(deckPath).get());
  await assertFails(signed.collection('users/'+uid+'/deckProgress').get());
  console.log('PASS deckProgress owner, concurrent union, validation, no delete or rewards');

  await assertFails(guest.doc(path).set(data));
  await assertFails(unverified.doc(path).set({...data,uid:'other_reader_987'}));
  await assertSucceeds(signed.doc(path).set(data));
  await assertSucceeds(signed.doc(path).get());
  await assertFails(signed.doc(path).update({status:'saved'}));
  await assertFails(signed.doc(path).delete());
  await assertFails(signed.doc('mrleeV12Weekly/2026-W44/members/'+uid).set({points:9999}));
  await assertFails(guest.doc(path).get());

  // Same payload emitted by learning-tracker.js after a six-question Workbook.
  const attemptPath='users/'+uid+'/practiceAttempts';
  const reviewJson=JSON.stringify({version:1,questions:Array.from({length:6},(_,i)=>({
    question:'Câu số '+(i+1)+' - 안녕하세요?',
    choices:['Chào','Tạm biệt','Cảm ơn','Xin lỗi'],
    selectedIndex:i===0?2:0,correctIndex:0,explanation:'Đáp án tham khảo',
    lessonNumber:1,type:'choice'
  }))});
  const practice={
    examId:'workbook-1-1-1',
    examTitle:'WORKBOOK · Cấp 1 · Bài 1 · Bộ 1 · Chào hỏi',
    level:'sc1',score:5,total:6,durationSeconds:90,
    source:'client_practice',createdAt:firebase.firestore.FieldValue.serverTimestamp(),
    reviewJson
  };
  await assertSucceeds(signed.collection(attemptPath).add(practice));
  const summary={...practice};delete summary.reviewJson;
  await assertSucceeds(signed.collection(attemptPath).add(summary));
  await assertFails(guest.collection(attemptPath).add(practice));
  await assertFails(unverified.collection('users/other_reader_987/practiceAttempts').add(practice));
  await assertFails(signed.collection(attemptPath).add({...practice,score:99}));
  const stable=signed.collection(attemptPath).doc('retry-stable-workbook-attempt');
  await assertSucceeds(stable.set(practice));
  await assertFails(stable.set(practice)); // No duplicate updates; server read lets client confirm first save.
  const other = env.authenticatedContext('learner_B',{email_verified:true}).firestore();
  await assertFails(other.doc(stable.path).get());
  await assertFails(other.doc('users/'+uid+'/speakingAttempts/example').get());
  await assertFails(other.doc(path).get());
  await assertFails(signed.doc('users/'+uid).set({role:'admin'}));
  await assertFails(signed.doc('examResults/'+uid+'/attempts/score').set({score:100}));
  await assertFails(signed.doc(path).set(data));
  const inconsistent = 'workbook-1-1-2';
  await assertFails(signed.doc('mrleeV12SparkQueue/'+uid+'-'+day+'-'+inconsistent)
    .set({...data,activityKey:inconsistent}));
  const saved=await assertSucceeds(stable.get());
  if(!saved.exists)throw Error('Cannot recover stable Workbook attempt after duplicate submission');
 

  console.log('PASS Firestore emulator: compiled full rules, verified Workbook create/get, rejected guest, unverified user, updates/deletes and direct point writes; valid detailed + summary-only practice attempts accepted, invalid scores rejected.');
 }finally{await env.cleanup();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
