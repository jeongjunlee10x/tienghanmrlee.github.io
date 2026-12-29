
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),p=path.join(__dirname,'..',u.pathname);
  if(u.pathname==='/auth-guard.js'){res.setHeader('Content-Type','application/javascript');return res.end("document.documentElement.dataset.mrleeAuth='verified';document.getElementById('mrlee-auth-hide')?.remove()")}
  if(u.pathname==='/firebase-config.js'){res.setHeader('Content-Type','application/javascript');return res.end("export const firebaseConfig={};")}
  if(u.pathname==='/api/ai-learn'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({answer:'<script>mock</script> Giải thích',korean:'학교에 갑니다.'}))}
  if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.statusCode=404;return res.end('not found')}
  res.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');res.end(fs.readFileSync(p))
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const web='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 let submits=0;
 try{
 for(const [width,height,theme] of [[1365,768,'fresh'],[390,844,'future']]){
  const ctx=await browser.newContext({viewport:{width,height}}),page=await ctx.newPage();
  await page.addInitScript(v=>localStorage.setItem('MRLEE.THEME.V1',v),theme);
  await page.route('https://www.gstatic.com/firebasejs/12.19.0/**',async route=>{
   const a=route.request().url().includes('firebase-app');
   await route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:a?'export const initializeApp=()=>({});export const getApps=()=>[];':"const user={uid:'synthetic-test',emailVerified:true,getIdToken:async()=> 'mock.token.ok'};export const getAuth=()=>({currentUser:user});export const onAuthStateChanged=(a,fn)=>{fn(user);return ()=>{}};"})
  });
  await page.route('https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-grade',async route=>{
   const body=JSON.parse(route.request().postData()||'{}');let value;
   if(body.action==='submit'){submits++;assert.equal(body.consent,true);value={id:'test',title:'Synthetic',kind:body.kind,status:'graded',result:{score:5,max:10,feedback:'Mock grade'}};}
   else if(body.action==='tutor-ticket'){assert.match(body.hash,/^[0-9a-f]{64}$/);value={ticket:'mock-signed-ticket'};}else if(body.action==='history')value={rows:[]};else value={ok:true};
   await route.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'},body:JSON.stringify(value)})
  });
  await page.route(url=>url.origin!==web&&!url.hostname.endsWith('gstatic.com')&&!url.hostname.endsWith('supabase.co'),r=>r.abort());
  await page.goto(web+'/ai-mrlee.html');
  await page.locator('#text').fill('안녕하세요 nghĩa là gì?');await page.locator('#tutorForm button.primary').click();
  await page.waitForFunction(()=>document.getElementById('tutorResult').textContent.includes('Xin chào'));
  assert.match(await page.locator('#tutorResult').innerText(),/TRA CỨU MIỄN PHÍ/);
  await page.locator('#text').fill('학교에 갑니다.');await page.locator('#tutorConsent').check();await page.locator('#tutorForm button.primary').click();
  await page.waitForFunction(()=>document.getElementById('tutorResult').textContent.includes('Giải thích'));
  assert.equal(await page.locator('#tutorResult script').count(),0);
  await page.locator('[data-tab=writing]').click();await page.locator('#prompt').fill('한국어를 공부하세요.');await page.locator('#answer').fill('한국어를 공부합니다.');await page.locator('#writeConsent').check();await page.locator('#writeForm button.primary').click();
  await page.waitForFunction(()=>document.getElementById('writeResult').textContent.includes('5/10'));
  await page.locator('[data-tab=history]').click();await page.waitForFunction(()=>document.getElementById('results').textContent.includes('Chưa có bài nộp'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  console.log('AI UI mocked browser PASS',width,height,theme);
  await ctx.close();
 }
 assert.equal(submits,2);
 } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});


