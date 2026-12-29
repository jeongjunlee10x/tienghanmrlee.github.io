const {chromium}=require("playwright"),fs=require("fs"),assert=require("node:assert/strict");
module.exports=async()=>{
fs.mkdirSync('artifacts',{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const page=await b.newPage({viewport:{width:360,height:680}});page.setDefaultTimeout(12000);
page.on("pageerror",e=>console.log('error',e.message));page.on('console',m=>{if(m.type()==='warning')console.log(m.text().slice(0,100))});
await page.route('**/*',r=>{
const f=new URL(r.request().url()).pathname.slice(1);
if(f==='assets/quest/quest.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(f,'utf8').replace(/^import .*$/gm,'') .replace('const endpoint=',"const getAuth=()=>null,getApps=()=>[{name:'[DEFAULT]'}],onAuthStateChanged=()=>{},endpoint=")+'\nwindow.accept=accept;'});
if(f==='index.html')return r.fulfill({contentType:'text/html',body:'<div style="transform:translateY(800px);overflow:hidden"><div id="questHome"></div></div><script type=module src="assets/quest/quest.js"></script>'});
if(f==='bang-chu-cai.html')return r.fulfill({contentType:'text/html',body:fs.readFileSync(f,'utf8').replace(/<script [^>]*><\/script>/g,'').replace('</head>','<link rel=stylesheet href="assets/studio/motion.css"></head>')});
if(['assets/quest/quest.css','assets/quest/prize.js','assets/studio/motion.css'].includes(f))return r.fulfill({path:f});
return r.fulfill({body:''})});
const l=s=>page.locator(s);
await page.goto('http://localhost/index.html');
const send=(type,key,points,rank=5)=>page.evaluate(([type,key,points,rank])=>{
const x={type,key,points,title:'Thưởng'},me=window.me??={history:[],badges:[],tasks:[],points:0,lessons:0,days:0,streak:2};
if(key)me.history.push({...x,delta:points,name:x.title});
me.rank=rank;me.previous=me.points;me.points+=points;me.new=type==='game'||!key?[]:[x];if(type==='game')me.history.at(-1).type='lesson';window.accept({me:structuredClone(me),week:'W',rows:[]})
},[type,key,points,rank]);
await send('login','login:1',5);await send('quest','d1',1);await send('quest','w1',5);
for(const k of ['gift','medal','cup']){
 await l('[data-kind='+k+'] canvas').waitFor();
 await page.waitForTimeout(250);
 assert(await l('.celebrate canvas').evaluate(c=>new Promise(resolve=>requestAnimationFrame(()=>{
 const ctx=document.createElement('canvas').getContext('2d');ctx.drawImage(c,0,0,100,60);
 resolve(ctx.getImageData(0,0,100,60).data.some((x,i)=>i%4===3&&x>0))
 }))));
 const box=await l('.celebrate').boundingBox();assert(box.x>=0&&box.y>=0&&box.y+box.height<=680);
 await l('.celebrate').screenshot({path:'artifacts/'+k+'.png'});console.log(k,box);
 await l('.celebrate').click();
}
await send('game','game:1',1);await l('[data-kind=medal]').click();await send('',null,0);assert.equal(await l('.celebrate').count(),0);
await send('lesson','a',1,2);await l('[data-kind=cup]').click();await send('lesson','b',90,2);await l('[data-kind=cup]').click();
await page.evaluate(()=>HTMLCanvasElement.prototype.getContext=()=>null);
await l('summary').click();await l('[data-a=gift]').click();await page.waitForTimeout(230);
await l('.celebrate').screenshot({path:'artifacts/fallback.png'});assert(await l('.icon').isVisible());await l('.celebrate').click();
await page.emulateMedia({reducedMotion:'reduce'});await l('[data-a=medal]').click();assert.equal(await l('.celebrate canvas,.celebrate i').count(),0);await l('.celebrate').click();
await page.emulateMedia({reducedMotion:'no-preference'});
await page.goto('http://localhost/bang-chu-cai.html');assert.equal(await l('#face').evaluate(e=>getComputedStyle(e).animationName),'leePageIn');await l('#face').click();await page.waitForTimeout(400);assert.match(await l('.studyTurn').evaluate(e=>getComputedStyle(e).transform),/^matrix3d/);await page.waitForTimeout(700);assert.equal(await l('#face').getAttribute('aria-pressed'),'true');await l('#next').click();assert.equal(await l('#face').getAttribute('aria-pressed'),'false');await page.setContent('<link rel="stylesheet" href="/assets/studio/motion.css"><section id="lessonVocab"><div class="leeDeck" data-turn="true"><button class="leeFace"></button></div></section><section id="flashCards"><div class="flash-wrap"><button id="revealFlash"></button></div></section>');
for(const selector of ['.leeFace','#revealFlash']){
 const card=l(selector);
 await card.evaluate(e=>{e.innerHTML='<span class="studyTurn"><span class="studySide studyFront">한</span><span class="studySide studyBack">Hàn</span></span>'});
 await page.waitForTimeout(550);
 await card.evaluate(e=>e.setAttribute('aria-pressed','true'));
 await page.waitForTimeout(350);
 assert.match(await card.locator('.studyTurn').evaluate(e=>getComputedStyle(e).transform),/^matrix3d/);
 assert.equal(await card.locator('.studyBack').evaluate(e=>getComputedStyle(e).backfaceVisibility),'hidden');
}
console.log('PASS reward queue, previews, fallback, reduced motion, Hangul, lesson and review cards')
}finally{await b.close()}
}
