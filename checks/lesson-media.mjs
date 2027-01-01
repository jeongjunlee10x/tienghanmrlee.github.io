import {PNG} from 'pngjs';
// Sample horizontal texture with captions temporarily hidden, including the horizon under open skies. A flat colour or vertical gradient fails.
function photoVisible(png,rect,label){
  let changes=0, samples=0;
  for(let y=Math.ceil(rect.y+rect.height*.10);y<rect.y+rect.height*.68;y+=2){
    for(let x=Math.ceil(rect.x+rect.width*.12);x<rect.x+rect.width*.88-6;x+=3){
      const k=(png.width*y+x)*4;
      if([0,1,2].some(c=>Math.abs(png.data[k+c]-png.data[k+24+c])>6))changes++;
      samples++;
    }
  }
  assert(changes/samples>.025,label+' missing image texture: '+changes+'/'+samples);
}
import {chromium} from 'playwright-core';
import {readFileSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
const catalog=JSON.parse(readFileSync('MRLEE_AUDIO/catalog.json'));
function mp3(path){
  assert(/^(MRLEE_AUDIO|MRLEE_PRO_AUDIO)\/[\w/-]+\.mp3$/.test(path),path);
  assert(statSync(path).size>512,path);
}
for(const row of catalog)mp3('MRLEE_AUDIO/'+row.file);
for(let n=1;n<=5;n++)mp3('MRLEE_PRO_AUDIO/review/sc1-'+n+'.mp3');
const texts=new Map(catalog.map(r=>['MRLEE_AUDIO/'+r.file,r.text]));
let words=0;
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 const origin='http://127.0.0.1:8123/';
 // Isolate the local static lesson views from sign-in, analytics and backend writes.
 await page.route('**/*',route=>{
   const url=route.request().url();
   // Keep the real deck modules, with an isolated identity and no external traffic.
   const module=body=>route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body});
   if(url===origin+'firebase-config.js')return module('export const firebaseConfig={},isFirebaseConfigured=true');
   if(url.startsWith('https://www.gstatic.com/firebasejs/')){
     if(url.endsWith('/firebase-app.js'))return module('export const getApps=()=>[{}],initializeApp=()=>({})');
     if(url.endsWith('/firebase-auth.js'))return module(`
       const user={uid:'local-media-test',emailVerified:true};
       export const getAuth=()=>({currentUser:user,authStateReady:async()=>{}});
       export const onAuthStateChanged=(auth,fn)=>fn(auth.currentUser);`);
     if(url.endsWith('/firebase-firestore.js'))return module(`
       export const getFirestore=()=>({}),doc=()=>({}),arrayUnion=(...ids)=>ids,setDoc=async()=>{};
       export function onSnapshot(ref,options,receive){
         receive({metadata:{fromCache:false,hasPendingWrites:false},data:()=>({known:[]})});
         return ()=>{};
       }`);
   }
   if(!url.startsWith(origin))return route.abort();
   if(url===origin+'auth-guard.js')return route.fulfill({contentType:'application/javascript',body:"document.documentElement.dataset.mrleeAuth='verified'"});
   if(route.request().resourceType()==='script' && !/\/(?:mrlee-(?:lesson-page|roadmap-bank|vocab-bank|pro-lesson-data|sc-lesson-data|advanced-lesson-data|listening-plus)|deck-state|deck-sync|card-resample|listen|lesson-structure-v1|review|path)\.js(?:\?|$)/.test(url))
     return route.fulfill({contentType:'application/javascript',body:''});
   return route.continue();
 });
 page.on('pageerror',error=>console.log(error.message));
 const go=async url=>page.goto(origin+url,{waitUntil:'domcontentloaded'});
 for(let cap=1;cap<=6;cap++){
   await go('hoc-theo-bai.html?cap='+cap);
   await page.waitForSelector('#lessonGrid a.mr-new-card',{timeout:10000});
   for(const width of [1440,390]){
     await page.setViewportSize({width,height:900});
     await page.locator('#lessonGrid .lesson-crop img').evaluateAll(async images=>{
       for(const img of images){
         img.scrollIntoView({block:'center',behavior:'instant'});
         await img.decode();
       }
       window.scrollTo({top:0,behavior:'instant'});
     });
     await page.evaluate(()=>document.fonts.ready);
     const png=PNG.sync.read(await page.screenshot({fullPage:true,animations:'disabled',style:'#lessonGrid .mr-new-card > :is(strong,span,em){visibility:hidden!important}'}));
     const cards=await page.locator('#lessonGrid a.mr-new-card').evaluateAll(items=>items.map(a=>{
       const pic=a.querySelector('i.nav-lesson-art');
       const rect=a.getBoundingClientRect(),p=pic.getBoundingClientRect(),css=getComputedStyle(pic.querySelector('.lesson-crop')),img=pic.querySelector('img');
       return {id:a.dataset.scene,rect:{x:rect.x+scrollX,y:rect.y+scrollY,width:rect.width,height:rect.height},src:img.currentSrc,w:img.naturalWidth,h:img.naturalHeight,mode:getComputedStyle(img).objectFit,fit:Math.abs(p.x-rect.x)<1&&Math.abs(p.y-rect.y)<1&&Math.abs(p.width-rect.width)<1&&Math.abs(p.height-rect.height)<1&&parseFloat(css.width)>=rect.width-.5&&parseFloat(css.height)>=rect.height-.5&&a.scrollWidth<=a.clientWidth+1};
     }));
     assert.equal(cards.length,15);
     for(const card of cards)photoVisible(png,card.rect,card.id+' '+width);
     assert.equal(new Set(cards.map(c=>c.src)).size,15);
     for(const [index,c] of cards.entries())assert(c.id==='lesson-'+cap+'-'+(index+1)&&c.src.endsWith('/studio/covers/lesson-'+String((cap-1)*15+index+1).padStart(2,'0')+'.webp')&&c.w>=580&&c.h>=340&&c.mode==='cover'&&c.fit,JSON.stringify(c));
   }
   if(cap===1){
     await page.route('**/covers/lesson-01.webp',r=>r.abort());
     await go('hoc-theo-bai.html?cap=1');
     const backup=page.locator('#lessonGrid .legacy-photo img').first();
     await backup.waitFor({timeout:5000});
     await backup.evaluate(img=>img.decode());
     assert((await backup.getAttribute('src')).endsWith('/level-1.webp'));
     await page.unroute('**/covers/lesson-01.webp');
   }
   const files=await page.evaluate(async level=>{
     const {findData,lessonSentences}=await import(document.querySelector('script[src*="mrlee-lesson-page.js"]').src);
     return Array.from({length:15},(_,i)=>lessonSentences(findData(level,i+1)));
   },cap);
   for(const row of files){assert.equal(row.length,10);for(const item of row){
     mp3(item.audio);
     if(item.kind==='Từ vựng'){
       words++;
       assert.equal(texts.get(item.audio),item.ko,item.id);
       assert(!item.ko.includes('이번 시간에는') && !item.vi.startsWith('Nghe và nhận biết từ:'));
     }
   }}
   console.log('Level',cap,'15 covers at both widths, 150 local tracks');
 }
 const inventory=await page.evaluate(async()=>{
   const {milestones,topicDeck,findData,cardPicture}=await import(document.querySelector('script[src*="mrlee-lesson-page.js"]').src);
   const paths=new Set(), stats={lessons:0,stops:0,cards:0,noPicture:0,images:0,places:0,flags:0,portraits:0,firstLessonHD:0};
   for(let cap=1;cap<=6;cap++)for(let bai=1;bai<=15;bai++){
     const d=findData(cap,bai),all=topicDeck(d).flatMap(g=>g.items),batches=milestones(d);
     if(batches.length<2||batches.some(g=>!g.items.length||g.items.length>10))throw Error('size '+cap+' '+bai);
     const items=batches.flatMap(g=>g.items);
     if(items.length!==all.length||items.some((v,j)=>v.index!==all[j].index)||new Set(items.map(v=>v.index)).size!==items.length)throw Error('order');
     stats.lessons++;stats.stops+=batches.length;stats.cards+=items.length;
     for(const item of items){
       const cue=item.example?'example':cardPicture(...item.pair);
       if(!cue)stats.noPicture++;
       const code=new Map('한국:kr 베트남:vn 말레이시아:my 일본:jp 미국:us 중국:cn 태국:th 호주:au 몽골:mn 인도네시아:id 필리핀:ph 인도:in 영국:gb 독일:de 프랑스:fr 러시아:ru 이탈리아:it'.split(' ').map(p=>p.split(':'))).get(item.pair[0]);
       if(code){
         const path='assets/studio/flags/'+code+'.svg';
         if(!cue.includes(path))throw Error('Flag mismatch '+item.pair[0]);
         paths.add(path);stats.flags++;
       }else if(cue.includes('leeFlag'))throw Error('Unexpected flag');
       const src=cue.match(/src="([^"]+)"/)?.[1];
       if(src){
         if(src.includes('/portraits/'))stats.portraits++;
         if(cap===1&&bai===1&&src.includes('assets/studio/'))stats.firstLessonHD++;
         paths.add(src);stats.images++;if(src.includes('/places/'))stats.places++}
     }
   }
   return {...stats,paths:[...paths]};
 });
 const {paths,...totals}=inventory;
 console.log('Flashcards',JSON.stringify(totals));
 assert.equal(totals.lessons,90);
 assert.equal(totals.firstLessonHD,60);
 assert.equal(paths.filter(p=>p.includes('/portraits/')).length,36);
 assert(totals.flags>=17);
 assert.equal(totals.noPicture,0);
 await page.evaluate(async paths=>Promise.all(paths.filter(p=>p.endsWith('.svg')||p.includes('/portraits/')||p.includes('/places/')).map(p=>{const img=new Image();img.src=p;return img.decode()})),paths);
 for(const path of paths)assert(statSync(path).size>100,path);
 for(const cap of [1,2,3,4,5,6]){
   await go('bai-tu-vung.html?cap='+cap+'&bai=1');
   await page.waitForSelector('.leeStops button',{timeout:7000});
   for(const width of [390,1440]){
     await page.setViewportSize({width,height:900});
     assert(await page.evaluate(()=>document.querySelector('.leeFace').getBoundingClientRect().right<=innerWidth+2),'overflow level '+cap);
     if(cap===1){
       const flag=page.locator('.leeFlag');
       await flag.evaluate(img=>img.decode());
       assert(await flag.evaluate(img=>{
         const box=img.getBoundingClientRect(),face=img.closest('.studyFront').getBoundingClientRect();
         return box.width>=65&&box.x>=face.x&&box.right<=face.right&&box.y>=face.y&&box.bottom<=face.bottom&&img.src.endsWith('/kr.svg');
       }));
     }
     const framing=await page.locator('.studyFront').evaluate(async front=>{
       const img=front.querySelector('.sceneOriginal img');
       if(!img)return null;
       await img.decode();
       await new Promise(r=>requestAnimationFrame(r));
       const photo=front.querySelector('.sceneOriginal').getBoundingClientRect();
       const word=front.querySelector('strong').getBoundingClientRect(),face=front.getBoundingClientRect();
       const ratio=img.dataset.crop?1:img.naturalWidth/img.naturalHeight;
       return {width:photo.width,height:photo.height,ratio,clear:word.right<=photo.x+1||word.y>=photo.bottom-1,
         inside:photo.left>=face.left-1&&photo.top>=face.top-1&&photo.right<=face.right+1&&photo.bottom<=face.bottom+1};
     });
     if(framing)assert(framing.inside&&framing.clear&&Math.abs(framing.width/framing.height-framing.ratio)<.01,'level '+cap+' width '+width+' '+JSON.stringify(framing));
     const stops=page.locator('.leeStops button');
     await stops.nth(1).click({timeout:4000});
     assert(await page.locator('[data-act=prev]').isDisabled());
     assert.equal(await stops.nth(1).getAttribute('aria-current'),'step');
     await stops.first().click();
   }
 }
 await go('bai-tu-vung.html?cap=1&bai=1');
 await page.waitForSelector('.leeStops button');
 await page.locator('.leeStops button').nth(1).click();
 await page.locator('[data-act=flip]').click();
 await page.locator('[data-act=next]').click();
 await page.reload();
 await page.waitForSelector('.leeStops [aria-current]');
 assert.equal(await page.locator('.leeStops [aria-current]').getAttribute('data-start'),'10');
 assert.equal(await page.locator('.leeDeck progress').getAttribute('value'),'1');
 await page.locator('.leeStops button').first().click();
 assert.equal(await page.locator('.leeDeck progress').getAttribute('value'),'0');
 await page.locator('.leeStops button').nth(2).click();
 await page.waitForSelector('.studyFront canvas.renderedScene',{timeout:8000});
 await page.locator('.leeStops button').nth(1).click();
 const pairs=await page.evaluate(async()=>{
   const {milestones,findData}=await import(document.querySelector('script[src*="mrlee-lesson-page.js"]').src);
   return milestones(findData(1,1))[1].items.map(x=>x.pair);
 });
 for(let j=1;j<pairs.length;j++){
   await page.locator('[data-act=flip]').click();
   await page.locator('[data-act=next]').click();
 }
 for(let j=0;j<pairs.length;j++){
   const word=await page.locator('.leeDeck p strong').textContent({timeout:4000});
   const answer=pairs.find(p=>p[0]===word)[1];
   const choices=await page.locator('[data-choice]').allTextContents();
   assert(choices.every(v=>pairs.some(p=>p[1]===v)));
   await page.locator('[data-choice]').nth(choices.indexOf(answer)).click();
 }
 await page.waitForSelector('.leeRecap',{timeout:4000});
 console.log('Independent milestones, per-card progress, resampling, review and boundaries passed');
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();localStorage.setItem('mrlee.deck.topics.v2.1.1','[0,2,4]')});
 await page.reload();
 await page.waitForSelector('.leeStops button');
 assert.equal(await page.locator('.leeDeck progress').getAttribute('value'),'0','Do not assign old shared history to a verified UID');
 await page.evaluate(()=>{
   localStorage.setItem('mrlee.deck.v4.'+JSON.stringify(['local-media-test','1.1']),'[0,2,4]');
 });
 await page.reload();
 await page.waitForSelector('.leeStops button');
 assert.equal(await page.locator('.leeDeck progress').getAttribute('value'),'3');
 assert.equal(await page.evaluate(()=>localStorage.getItem('mrlee.deck.topics.v2.1.1')),'[0,2,4]');
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
 await page.setViewportSize({width:390,height:900});
 assert.equal(words,516);
 console.log('516 vocabulary recordings matched exactly');
 await go('bai-tu-vung.html?cap=1&bai=1');
 await page.waitForSelector('.studyFront .leeScene',{timeout:6000});
 const face=page.locator('.studyFront').first();
 await face.locator('img.leeScene').evaluate(img=>img.decode());
 assert(await face.locator('img.leeScene').evaluate(img=>img.naturalWidth>=580));
 const shot=PNG.sync.read(await face.screenshot({animations:'disabled'}));
 photoVisible(shot,{x:0,y:0,width:shot.width,height:shot.height},'Flashcard');
 await page.locator('[data-act=listen]').click({timeout:7000});
 await page.waitForFunction(()=>document.querySelector('.leeDeck [role=status]')?.textContent.includes('Đang phát MP3'),null,{timeout:7000});
 await go('bai-nghe-noi.html?cap=1&bai=1');
 const korea=page.locator('.mr-v5-speaking-card').nth(4);
 assert.equal(await korea.locator('.mr-v5-sentence-ko').textContent({timeout:7000}),'한국');
 assert.equal(await korea.locator('.mr-v5-sentence-vi').textContent(),'Hàn Quốc');
 await korea.locator('.mr-lesson-play').click({timeout:5000});
 await page.waitForFunction(()=>document.querySelectorAll('.mr-v5-audio-main')[4].currentTime>0,null,{timeout:6000});
 await page.locator('.lee-listen [data-start]').click({timeout:7000});
 await page.waitForFunction(()=>document.querySelector('.mr-v5-audio-main')?.currentTime>0,null,{timeout:8000});
 await page.locator('.lee-listen [data-stop]').click();
 await page.locator('select[name=tempo]').selectOption('1.25');
 await page.locator('select[name=gap]').selectOption('0');
 await page.locator('select[name=times]').selectOption('2');
 await page.locator('.lee-listen [data-start]').click();
 await page.waitForFunction(()=>document.querySelector('.lee-listen [role=status]').textContent.includes('Lần 2'),null,{timeout:10000});
 await page.waitForFunction(()=>document.querySelectorAll('.mr-v5-audio-main')[1].currentTime>0,null,{timeout:10000});
 assert.equal(await page.locator('.mr-v5-audio-main').nth(1).evaluate(a=>a.playbackRate),1.25);
 await page.locator('.lee-listen [data-stop]').click();
 await go('nghe-toan-bo.html');
 await page.waitForSelector('#results .lee-listen',{timeout:7000});
 await go('moc-kiem-tra.html?moc=5');
 await page.waitForSelector('audio[src$="sc1-5.mp3"]',{timeout:7000});
 console.log('Library, lesson playback and reviews passed');
}finally{await browser.close()}
