import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
fs.mkdirSync('artifacts',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
async function offline(page){
  if(process.env.HOME_OFFLINE) await page.route("https://**/*",r=>{
    const url=r.request().url();
    if(url.startsWith("https://www.gstatic.com/firebasejs/"))return r.fulfill({contentType:"text/javascript",body:"export const initializeApp=()=>({}),getApps=()=>[],getAuth=()=>({}),onAuthStateChanged=(a,f)=>queueMicrotask(()=>f(null))"});
    if(url.endsWith("/mrlee-quest"))return r.fulfill({json:{today:"2026-12-30",rows:[]}});
    return r.abort();
  });
}
const pageUrl='http://127.0.0.1:8765/index.html';
for(const [mode,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
 for(const theme of ['fresh','future']){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
  await context.addInitScript(themeName=>{
    localStorage.setItem('MRLEE.THEME.V1',themeName);
    sessionStorage.setItem('MRLEE.THEME.ENTRY.V1',themeName);
  },theme);
  const page=await context.newPage();
  await offline(page);
  await page.goto(theme==='future'?pageUrl.replace('index.html','future.html'):pageUrl,{waitUntil:'domcontentloaded',timeout:50000});
  await page.locator('#mrleeNewHome').waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.mrleeTheme==='fresh'||document.documentElement.dataset.mrleeTheme==='future',null,{timeout:15000});
  await page.locator('#mrleeNewHome .mr27-tile img').evaluateAll(imgs=>imgs.forEach(img=>img.loading='eager'));
  await page.waitForFunction(()=>{
    const imgs=[...document.querySelectorAll('#mrleeNewHome .mr27-tile img')];
    return imgs.length===8&&imgs.every(img=>img.complete&&img.naturalWidth>0);
  },null,{timeout:30000});
  await page.locator('#mrleeQuest article').waitFor({state:'visible',timeout:15000});
  const quest=page.locator('#mrleeQuest');
  for(const tab of ['Điểm danh','Tuần','Xếp hạng','Lịch sử','Hôm nay']){
    await quest.getByRole('button',{name:new RegExp(tab)}).first().click();
    await quest.locator('nav button.on').filter({hasText:tab}).waitFor({state:'visible',timeout:4000});
  }
  const result=await page.evaluate(()=>{
    const root=document.documentElement,home=document.querySelector('#mrleeNewHome');
    const nodes=[...home.querySelectorAll('.mr27-tile')];
    const v=home.getBoundingClientRect();
    const photo=[...home.querySelectorAll('.mr27-hero-media img')].filter(img=>getComputedStyle(img).display!=='none');
    const original=document.querySelector('#mainContent>.hero');
    const heading=home.querySelector('h1');
    return{
      theme:root.dataset.mrleeTheme,
      cards:nodes.length,
      hrefs:nodes.map(n=>n.getAttribute('href')),
      cardImages:home.querySelectorAll('.mr27-tile img').length,
      imagesComplete:[...home.querySelectorAll('.mr27-tile img')].every(img=>img.naturalWidth>0),
      heroPhotos:photo.map(img=>img.getAttribute('src')),
      oldHeroHidden:!original||getComputedStyle(original).display==='none',
      width:v.width,windowWidth:innerWidth,docWidth:document.documentElement.scrollWidth,
      oneVisibleH1:getComputedStyle(heading).display!=='none',
      buttons:[!!document.querySelector('.mr41-theme-route[href]'),!!home.querySelector('a[href="huong-dan-hoc-tieng-han.html"]')],
      allTextNoBars:[...nodes].every(n=>{
        const t=n.querySelector('.mr27-tile-copy strong');const st=getComputedStyle(t);
        return st.backgroundColor==='rgba(0, 0, 0, 0)'||st.backgroundColor==='transparent';
      }),
      orderedRoutes:nodes.map(n=>n.dataset.key),
      gridColumns:getComputedStyle(home.querySelector('.mr27-grid')).gridTemplateColumns.split(' ').length,
      heroOpacity:getComputedStyle(home.querySelector('.mr27-hero-media img')).opacity,
      cardImagePosition:getComputedStyle(nodes[0].querySelector('img')).position,
      cardRects:nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}),
      heroCTAClipped:[...home.querySelectorAll('.mr27-hero-copy :is(h1,p,.mr27-actions a)')]
       .some(el=>el.getBoundingClientRect().bottom>home.querySelector('.mr27-hero').getBoundingClientRect().bottom+2),
      heroToGridGap:Math.round(home.querySelector('#mrleeQuest').getBoundingClientRect().top-home.querySelector('.mr27-hero').getBoundingClientRect().bottom),
      questGap:Math.round(home.querySelector('.mr27-section-title').getBoundingClientRect().top-home.querySelector('#mrleeQuest').getBoundingClientRect().bottom),
      questWidth:home.querySelector('#mrleeQuest').shadowRoot.querySelector('article').scrollWidth,
      duplicateStatsAbsent:!home.querySelector('.mr27-stats'),
      brandGlow:getComputedStyle(document.querySelector('.site-header .brand img')).filter
    };
  });
  assert.equal(result.theme,theme,mode+' theme');
  assert.equal(result.cards,8,mode+' count');
  assert.equal(new Set(result.hrefs).size,8,mode+' unique targets');
  assert(result.imagesComplete,mode+' images');
  assert(result.heroPhotos.length===1,mode+' hero only one visible');
  assert(result.heroPhotos[0].includes('assets/compact/studio.webp'),mode+' artwork');
  assert(result.oldHeroHidden,mode+' legacy hero remained');
  assert(result.width<=result.windowWidth+1,mode+' home overflows viewport');
  assert(result.docWidth<=result.windowWidth+2,mode+' horizontal page overflow');
  assert(result.oneVisibleH1 && result.allTextNoBars,mode+' headings');
  assert(result.buttons.every(Boolean),mode+' buttons');
  assert.deepEqual(result.orderedRoutes,['learn','talk','topik','workbook','interview','map','culture','profile'],mode+' route order');
  assert(!result.heroCTAClipped,mode+' hero text or CTA clipped');
  assert(result.questGap>=-2&&result.questGap<=64&&result.questWidth<=width,mode+' Quest must fit between the hero and lesson links');
  assert(result.duplicateStatsAbsent,mode+' duplicate statistic strip should be removed');
  assert(result.heroToGridGap>=-2&&result.heroToGridGap<=64,mode+' excessive hero-to-actions gap '+result.heroToGridGap);
  assert(result.brandGlow&&result.brandGlow!=='none',mode+' original logo outline not applied');
  const cardsPerRow=theme==='future'?(mode==='mobile'?1:2):(mode==='desktop'?4:2);
  assert.equal(result.gridColumns,cardsPerRow,mode+' '+theme+' distinct layout columns');
  assert.equal(result.heroOpacity,'1',mode+' hero is actually visible');
  assert.equal(result.cardImagePosition,'static',mode+' card art must be separate from text');
  assert(result.cardRects.slice(0,cardsPerRow).every(r=>Math.abs(r.y-result.cardRects[0].y)<3),
    mode+' primary navigation cards not aligned in a row: '+JSON.stringify(result.cardRects));
  await page.locator('#mrleeNewHome').screenshot({path:'artifacts/mrlee-home-v2-'+mode+'-'+theme+'.png',animations:'disabled'});
  const alternate=theme==='fresh'?'future':'fresh';
  await page.locator('.mr4-theme-row a:not([aria-current])').click();
  await page.waitForURL('**/'+(alternate==='future'?'future.html':'index.html'));
  assert.equal(await page.locator('html').getAttribute('data-mrlee-home-mode'),alternate);
  assert.equal(await page.locator('#mrlee-theme-entry').count(),0);
  await page.goBack();
  assert.equal(await page.locator('html').getAttribute('data-mrlee-home-mode'),theme);
  console.log('PASS MR LEE V2 '+mode+' '+theme+' '+JSON.stringify({width:result.width,photos:result.heroPhotos,cards:result.cards}));
  await context.close();
 }
}
// Exercise the compact Cloudflare layer with the original routing and login widget.
for(const [file,width,height] of [['index.html',1366,768],['future.html',390,844],['index.html',360,640],['hoc-tieng-han.html',390,844],['kiem-tra-topik.html',360,640]]){
 const page=await browser.newPage({viewport:{width,height}});
 await offline(page);
 await page.addInitScript(v=>{localStorage.setItem('MRLEE.THEME.V1',v);sessionStorage.setItem('MRLEE.THEME.ENTRY.V1',v)},file==='future.html'?'future':'fresh');
 // Local fixture only. Use the same verified UI state as other protected page tests.
 await page.route('**/auth-guard.js',route=>route.fulfill({contentType:'text/javascript',body:"document.documentElement.dataset.mrleeAuth='verified';document.getElementById('mrlee-auth-hide')?.remove()"}));
 await page.goto(pageUrl.replace('index.html',file),{waitUntil:'domcontentloaded'});
 const home=['index.html','future.html'].includes(file);
 if(home)await page.locator('#mrleeQuest article').waitFor({timeout:16000});
 if(!await page.locator('lee-menu').count()){
  await page.addStyleTag({path:'assets/compact/menu.css'});
  await page.addScriptTag({path:'assets/compact/menu.js'});
 }
 const menu=page.locator('lee-menu');
 await menu.locator('section a').first().waitFor({timeout:5000});
 assert.equal(await menu.locator('section img').count(),0);
 const box=await menu.locator('.menuBody').evaluate(el=>[el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]);
 assert.ok(Math.max(...box)<=2,file+' '+width+' menu overflow '+JSON.stringify(box));
 if(home){
  const art=page.locator('#mrleeNewHome .mr27-hero-media img').first();
  await art.waitFor({state:'visible'});
  assert.ok(await art.evaluate(el=>el.complete && el.naturalWidth>0));
  assert.ok((await art.getAttribute('src')).includes('assets/compact/studio.webp'));
  assert.equal(await page.locator('#mrleeNewHome .mr27-grid:visible').count(),0);
  assert.ok((await menu.boundingBox()).y >= (await art.boundingBox()).y);
  assert.equal(await menu.locator('section a').first().getAttribute('href'),'hoc-tieng-han.html');
  await menu.getByText('Học nhanh',{exact:true}).click();
  await menu.locator('section a[href="bang-chu-cai.html"]').waitFor();
  await menu.getByRole('button',{name:/Nhiệm vụ/}).click();
  await page.locator('#leeTasks #mrleeQuest article').waitFor({timeout:4000});
  await page.locator('#leeTasks>button').click();
 }else if(file==='hoc-tieng-han.html')assert.equal(await menu.locator('section a').first().getAttribute('href'),'bang-chu-cai.html');
 console.log('PASS compact',file,width,height);await page.close();
}
{
 const p=await browser.newPage();
 await p.route('http://127.0.0.1:8765/admin-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><table><tr data-learner="a"><td><button>Học viên</button></td></tr></table>'}));
 await p.goto('http://127.0.0.1:8765/admin-fixture');
 await p.evaluate(async()=>{
  const panel=await import('/assets/mrlee-admin/student-panel.js');
  const fake={rpc:async(name,payload)=>({data:payload.section==='summary'?{points:71,streak:4}:Array.from({length:7},(_,i)=>({t:'2026-12-28',label:'Bài '+(i+payload.start_at+1),val:'1 điểm'}))})};
  panel.setup({db:()=>fake,list:()=>[{id:'a',full_name:'Lớp A',firebase_uid:'qa'}],active:()=>({id:'admin'}),lock(){}});
 });
 await p.locator('tr[data-learner] button').click({timeout:4000});
 await p.getByText('71',{exact:true}).waitFor({timeout:4000});
 await p.getByText('Bài đã học').click();
 await p.getByText('Sau',{exact:true}).click();
 await p.getByText('Bài 7',{exact:true}).waitFor({timeout:4000});
 await p.getByText('Đóng').click();
 await p.close();console.log('PASS admin fixture and learner pagination');
}
await browser.close();
await (await import('./check-quest-3d.cjs')).default();
