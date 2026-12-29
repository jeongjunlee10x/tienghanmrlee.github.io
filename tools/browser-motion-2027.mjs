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
}finally{await browser.close()}
