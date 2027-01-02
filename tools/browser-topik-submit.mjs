// Run the practice room in isolation. No account, scoring service or database.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  const page=await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/assets/studio/learner-store.js')return route.fulfill({contentType:'text/javascript',body:'export function currentStore(){return localStorage}'});
    if(path==='/')return route.fulfill({contentType:'text/html',body:
      readFileSync('topik-phong-luyen-v10.html','utf8')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
        .replace(/<style id="mrlee-auth-hide">[^<]*<\/style>/,'')});
    if(/^\/assets\/topik-v10\/[\w-]+\.json$/.test(path))return route.fulfill({path:path.slice(1)});
    return route.abort();
  });
  const bank=JSON.parse(readFileSync('assets/topik-v10/mock-bank-v8.json','utf8'));
  for(const [level,format,count,writing] of [[2,'PBT',100,4],[2,'IBT',60,3],[1,'PBT',70,0],[1,'IBT',52,0]]){
    async function loadRoom(){
    await page.goto('http://localhost/');
    await page.evaluate(()=>{
      window.results=[];
      addEventListener('mrlee:practice-finished',e=>results.push(e.detail));
    });
    await page.addScriptTag({path:'assets/topik-v10/score.js'});
    await page.addScriptTag({path:'assets/topik-v11/v11.js'});
    await page.waitForSelector('#v10-start-exam:enabled');
    }
    await loadRoom();
    await page.selectOption('#v10-exam-level',String(level));
    await page.selectOption('#v10-exam-format',format);
    await page.click('#v10-start-exam');
    await page.waitForSelector('#v10-submit-exam');
    assert.ok(await page.isDisabled('#v10-start-exam'));
    assert.equal(await page.locator('.v10-question').count(),count);
    assert.equal(await page.locator('[data-write]').count(),writing);
    for(let i=0;i<writing;i++)await page.locator('[data-write]').nth(i).fill('답안 '+i);
    const key='MRLEE.TOPIK.V10.DRAFT-V8-1';
    const first=page.locator('.v10-question input').first();
    await first.check();
    const started=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).start,key);
    if(writing)await page.locator('[data-write]').first().fill('마지막 입력');
    await loadRoom();
    await page.click('#v10-resume');
    assert.equal(await first.isChecked(),true);
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).start,key),started);
    assert.equal(await page.evaluate(()=>results.length),0);
    if(writing){
      assert.equal(await page.locator('[data-write]').first().inputValue(),'마지막 입력');
      await page.locator('[data-write]').first().fill('답안 0');
    }
    const correct=Object.fromEntries(bank.map(q=>[q.id,q.answer]));
    const missed=await page.evaluate(keys=>{
      const nodes=[...document.querySelectorAll('.v10-question')];
      nodes.forEach((node,i)=>node.querySelectorAll('input')[(keys[node.dataset.id]+Number(i===0))%4].click());
      return nodes[0].dataset.id;
    },correct);
    await page.click('#v10-submit-exam');
    assert.deepEqual(errors,[]);
    const results=await page.evaluate(()=>window.results);
    assert.equal(results.length,1);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    assert.equal(results[0].score,count-1);
    assert.equal(results[0].review.length,count+writing);
    assert.deepEqual(results[0].review.slice(count).map(r=>r.answerText),Array.from({length:writing},(_,i)=>'답안 '+i));
    assert.ok(await page.isDisabled('#v10-submit-exam'));
    assert.equal(await page.locator('[data-write][readonly]').count(),writing);
    const trend=page.locator('#v11-progress');
    assert.match(await trend.innerText(),/Chưa có lần thi thử/);
    await page.selectOption('#v10-exam-mode','review');
    await page.click('#v10-start-exam');
    assert.equal(await page.locator('.v10-question').count(),1);
    await page.locator('.v10-question input').nth(correct[missed]).check();
    await page.click('#v10-submit-exam');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('MRLEE.TOPIK.V10.WRONG_IDS'))),[]);
    assert.equal(await trend.count(),0);
    await page.selectOption('#v10-exam-mode','mock');
    await page.click('#v10-start-exam');
    await page.evaluate(keys=>{
      for(const n of document.querySelectorAll('.v10-question'))n.querySelectorAll('input')[keys[n.dataset.id]].checked=true;
    },correct);
    await page.click('#v10-submit-exam');
    assert.match(await trend.innerText(),/Tăng 1 câu/);
    assert.match(await trend.innerText(),/Xem 1 lần trước/);
    await trend.locator('summary').click();
    assert.match(await trend.locator('details p').innerText(),/Nghe .*Đọc/);
    await page.click('#v10-start-exam');
    await page.click('#v10-submit-exam');
    assert.match(await trend.innerText(),/Giảm/);
    assert.match(await trend.innerText(),/Xem 2 lần trước/);
    await page.evaluate(()=>localStorage.removeItem('MRLEE.TOPIK.V10.WRONG_IDS'));
    if(level===1&&format==='IBT'){
      await page.selectOption('#v10-exam-mode','reading');
      await page.click('#v10-start-exam');
      await first.check();
      await page.evaluate(k=>{
        const d=JSON.parse(localStorage.getItem(k));
        d.start-=3*3600000;
        localStorage.setItem(k,JSON.stringify(d));
      },key);
      await loadRoom();
      assert.match(await page.innerText('#v10-resume'),/Hết giờ/);
      page.once('dialog',d=>d.accept());
      await page.click('#v10-resume');
      assert.equal(await page.isDisabled('#v10-submit-exam'),true);
      assert.equal(await page.evaluate(()=>results.length),1);
      await page.click('#v10-start-exam');
      await page.evaluate(k=>localStorage.removeItem(k),key);
      await page.click('#v10-submit-exam');
      assert.equal(await page.evaluate(()=>results.length),1);
      assert.match(await page.innerText('#v10-clock'),/thay đổi/);
      assert.deepEqual(errors,[]);
    }
    console.log('PASS',level,format,count,writing);
  }
} finally { await browser.close(); }
