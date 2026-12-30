// Build dist first. Fully offline visual fixtures. No credentials or writes to a service.
import {chromium} from 'playwright';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
const base=resolve('dist'),origin='http://localhost';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const pages=readdirSync(base).filter(f=>f.endsWith('.html')&&!/^google/.test(f));
const read=path=>readFileSync(resolve(base,path),'utf8');
for(const file of pages)assert.equal(read(file).split('assets/mrlee-motion/core.js').length,2,file);
console.log('Motion installed once',pages.length);
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
 page.setDefaultTimeout(5000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
   const url=new URL(route.request().url()),f=url.pathname.slice(1),file=resolve(base,f);
   if(url.origin!==origin||!file.startsWith(base+sep)||route.request().method()!=='GET')return route.abort();
   if(f==='assets/mrlee-ai/core/client.js'){
     const client=read(f);
     const result=client.slice(client.indexOf('export function resultText'),client.indexOf('export async function jpeg'));
     return route.fulfill({contentType:'text/javascript',body:result+`
       export const observeAuth=()=>{},call=()=>{},history=()=>{},appeal=()=>{},jpeg=()=>{},wav=()=>{},site=()=>{};
       export const grade=kind=>new Promise(done=>{window.gradeFixture=()=>done({kind,status:'review',result:{score:7}})});
     `});
   }
   if(f==='auth-guard.js')return route.fulfill({contentType:'text/javascript',body:"document.documentElement.dataset.mrleeAuth='verified';document.getElementById('mrlee-auth-hide')?.remove()"});
   if(f==='assets/quest/quest.js')return route.fulfill({contentType:'text/javascript',body:read(f)
     .replace(/^import .*$/gm,'').replace('const endpoint=',"const getAuth=()=>null,getApps=()=>[{name:'[DEFAULT]'}],onAuthStateChanged=()=>{};const endpoint=")+'\nwindow.fixtureAccept=accept;'});
   if(!existsSync(file))return route.abort();
   return route.fulfill({path:file});
 });
 const go=async f=>{await page.goto(origin+'/'+f);await page.waitForFunction(()=>!!window.MRLeeMotion)};
 const l=s=>page.locator(s);
 async function expectFx(kind){
   const node=l('.ml-response[data-kind="'+kind+'"]');
   await node.waitFor();
   const info=await node.evaluate(e=>{const r=e.getBoundingClientRect();return [getComputedStyle(e).animationDuration,getComputedStyle(e).pointerEvents,Math.abs(r.x+r.width/2-innerWidth/2)<2,Math.abs(r.y+r.height/2-innerHeight/2)<2]});
   assert.deepEqual(info,['1s','none',true,true]);
   await node.waitFor({state:'detached',timeout:1600});
 }
 for(const [file,selector] of [['bang-chu-cai.html','#face'],['bai-tu-vung.html?cap=1&bai=1','#lessonVocab .leeFace'],['giao-tiep-theo-chu-de.html','#revealFlash']]){
   await go(file);
   const card=l(selector);
   if(selector==='#revealFlash'){await l('main a[href="#topicMenu"]:visible').first().click();await l('#flashMode').click()}
   await card.waitFor({state:'attached'});
   console.log(file,await card.isVisible(),await card.isEnabled());
   await page.waitForTimeout(540);
   await card.evaluate(el=>{el.click();el.click()});
   assert.equal(await card.getAttribute('aria-pressed'),'true');
   const turn=card.locator('.studyTurn');
   assert.equal(await turn.evaluate(el=>getComputedStyle(el).transitionDuration),'1s');
   await page.waitForTimeout(430);
   assert.ok(await turn.evaluate(el=>Math.abs(new DOMMatrix(getComputedStyle(el).transform).m11)<.85));
   await page.waitForTimeout(620);
   await card.press('ArrowLeft');
   assert.equal(await card.getAttribute('aria-pressed'),'false');
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await turn.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
   await page.emulateMedia({reducedMotion:'no-preference'});
 }
 // Check actual clicks as well as the original programmatic double click.
 await go('bai-tu-vung.html?cap=1&bai=1');
 const word=l('#lessonVocab .leeFace');
 await word.click();
 await page.waitForTimeout(1100);
 await l('#lessonVocab .leeNext').click();
 const nextTurn=word.locator('.studyTurn');
 await nextTurn.locator('[inert]').waitFor({state:'attached'});
 await page.waitForTimeout(390);
 assert.ok(await nextTurn.evaluate(el=>getComputedStyle(el).transformStyle==='preserve-3d'&&
   Math.abs(new DOMMatrix(getComputedStyle(el).transform).m11)<.95&&
   el.getAnimations().some(a=>a.effect.getTiming().duration===1000)));
 await nextTurn.locator('[inert]').waitFor({state:'detached'});
 assert.equal(await word.getAttribute('aria-pressed'),'false');
 assert.equal(await nextTurn.locator('.studyBack').evaluate(el=>el.style.visibility),'');
 console.log('Vocabulary next card completes one physical turn');
 await go('mrlee-bai-tap-pro.html?cap=1&bai=1&tap=1');
 const items=JSON.parse(read('mrlee-pro-lessons.json'))['1-01'].exercises[0].questions;
 for(let i=0;i<items.length;i++){
   await l('[data-answer="'+((items[i].answer+Number(i===0))%4)+'"]').click();
   await expectFx(i===0?'incorrect':'correct');
   await l('#workNext').click();
 }
 await expectFx('result');
 console.log('Workbook, actual choices and completion passed');
 await go('index.html');
 await page.waitForFunction(()=>typeof window.fixtureAccept==='function');
 const send=()=>page.evaluate(()=>window.fixtureAccept({week:'W',rows:[],me:{rank:6,new:[{key:'study',type:'lesson',points:1,title:'Từ vựng'}],history:[{key:'study',type:'lesson',delta:1}],points:1,previous:0,lessons:1,days:1,streak:1,badges:[],tasks:[]}}));
 await send();await expectFx('reward');await send();assert.equal(await l('.ml-response').count(),0);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>MRLeeMotion.celebrate());
 assert.equal(await l('.ml-response').evaluate(el=>getComputedStyle(el).animationName),'none');
 await l('.ml-response').waitFor({state:'detached'});
 assert.deepEqual(errors,[]);
 console.log('Reward replay and reduced motion passed');
 // Simulated services only. Use the actual controls of the built exam room.
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:1366,height:800});
 await go('bang-diem-tuan-v12.html');
 await page.waitForFunction(()=>typeof window.fixtureAccept==='function');
 const rank=place=>page.evaluate(place=>{
   const rows=Array.from({length:6},(_,i)=>({rank:i+1,name:'Demo '+i,me:i+1===place,points:10-i,lessons:1}));
   window.fixtureAccept({week:'W',rows,me:{rank:place,points:1,tasks:[]}});
 },place);
 await rank(6);await rank(4);
 assert.ok(await l('#mrleeQuest .row.me[data-place="4"]').evaluate(el=>
   el.getAnimations().some(a=>a.effect.getTiming().duration===1000)));
 await page.emulateMedia({reducedMotion:'reduce'});
 await rank(5);
 assert.equal(await l('#mrleeQuest .row.me').evaluate(el=>el.getAnimations().length),0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 const supportsWave=await page.evaluate(async()=>{
   const a=document.createElement('audio');
   a.id='testListening';a.controls=true;
   a.src='MRLEE_PRO_AUDIO/topik/TOPIK_I/HOI_THOAI/T-1-listening-5.mp3';
   document.body.prepend(a);
   await a.play();
   return !!a.captureStream&&!!window.AudioContext&&!document.documentElement.dataset.motionLite;
 });
 await l('#testListening.ml-playing').waitFor();
 if(supportsWave)await l('.ml-wave').waitFor();
 await l('#testListening').evaluate(a=>a.pause());
 await l('.ml-wave').waitFor({state:'detached'});
 console.log('Weekly rank, playback and cleanup passed. Waveform supported:',supportsWave);
 await go('topik-phong-luyen-v10.html');
 await l('#v10-start-exam:enabled').click();
 await l('#v10-room .v10-choice').first().click();
 assert.equal(await l('.ml-response').count(),0);
 await page.evaluate(()=>MRLeeMotion.answer(true));
 assert.equal(await l('.ml-response').count(),0);
 await l('#v10-submit-exam').click();
 await expectFx('result');
 console.log('Exam stays quiet until submission');
 await go('admin.html');
 await page.evaluate(()=>{
   const kpi=document.getElementById('kpiStudents');
   kpi.textContent='128';
   const output=document.createElement('p');output.id='testScore';
   output.textContent='Điểm luyện tập\n76/100';document.body.append(output);
   MRLeeMotion.score(output,{result:{score:76}});
   const clock=document.createElement('b');clock.id='testClock';document.body.append(clock);
   MRLeeMotion.clock(clock,48);
   const button=document.createElement('button');button.id='testMic';document.body.append(button);
   window.mockRecorder=new EventTarget();
   MRLeeMotion.record(button,window.mockRecorder);
 });
 assert.equal(await l('#testClock').getAttribute('data-remaining'),'urgent');
 assert.ok(await l('#testMic').evaluate(e=>e.classList.contains('ml-recording')));
 await page.evaluate(()=>window.mockRecorder.dispatchEvent(new Event('stop')));
 assert.equal(await l('#testMic').getAttribute('data-elapsed'),null);
 assert.equal(await l('#kpiStudents').textContent(),'128');
 assert.equal(await l('#testScore strong').textContent(),'76');
 assert.equal(await l('[data-ml-count]').count(),2);
 await page.waitForTimeout(1150);
 assert.equal(await l('[data-ml-count]').count(),0);
 assert.equal(await l('#testScore').textContent(),'Điểm luyện tập\n76/100');
 console.log('Recording, clock and counters cleaned up');
 await go('ai-mrlee.html');
 await l('[data-tab="writing"]').click();
 await l('#prompt').fill('예문');
 await l('#answer').fill('학교에 가요.');
 await l('#writeConsent').check();
 await l('#writeForm button.primary').click();
 assert.equal(await l('#writeForm').getAttribute('aria-busy'),'true');
 await page.evaluate(()=>window.gradeFixture());
 await l('#writeResult strong').waitFor();
 assert.ok((await l('#writeResult').textContent()).includes('Ước tính: 7/10'));
 assert.equal(await l('#writeForm').getAttribute('aria-busy'),null);
 console.log('AI tab and simulated grade passed');
 await go('future.html');
 await page.evaluate(()=>MRLeeMotion.celebrate());
 await expectFx('celebration');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
