/* Real Chromium smoke for all 6 independent game rooms.
 * All G balances and PvP responses are mocked in this test only.
 */
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
const ROOT=path.resolve(process.cwd(),"dist");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
 ".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",
 ".webp":"image/webp",".json":"application/json",".mp3":"audio/mpeg"};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const file=path.resolve(ROOT,"."+pathname);
  if(!file.startsWith(ROOT+path.sep))throw Error("Path traversal");
  const data=await readFile(file);
  res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
  res.end(data);
 }catch{res.writeHead(404);res.end("Not found");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const ORIGIN="http://127.0.0.1:"+server.address().port;
const fakeAPI=[
 'export const GOLD_TIERS=[5,10,50,100,500,1000,5000,10000,50000,100000,500000,1000000];',
 'export const GOLD_PER_POINT=10;',
 'export const GAME_LABELS={chess:"Cờ vua",tienlen:"Tiến lên miền Nam",colors:"Bài Màu Đại Chiến"};',
 'export const gameCapacity=g=>g==="chess"?2:4;',
 'export const requiredGold=(g,n)=>n*(g==="chess"?1:g==="tienlen"?13:20);',
 'export const affordableTier=()=>5;',
 'export const normalizeRoomCode=s=>String(s||"").trim().toUpperCase();',
 'export function formatG(n){n=Math.trunc(Number(n)||0);return n<1000?n+"G":Number((n/(n>=1000000?1000000:1000)).toFixed(2))+(n>=1000000?"M":"K")+" G";}',
 'let gold=6507,points=8,checked=true,spun=true;',
 'const wallet=()=>({gold,availablePoints:points});',
 'const daily=()=>({day:"2026-11-06",checkedIn:checked,spun,spinGold:500});',
 'const room=g=>({code:"ABCD2345",game:g||"chess",status:"waiting",minGold:5,',
 '  requiredGold:g==="chess"?5:g==="tienlen"?65:100,capacity:g==="chess"?2:4,seat:0,version:1,',
 '  players:[{name:"Học viên",seat:0,ready:false}]});',
 'export async function roomRequest(action,p={}){',
 ' if(action==="wallet")return {ok:true,wallet:wallet()};',
 ' if(action==="daily")return {ok:true,daily:daily(),wallet:wallet()};',
 ' if(action==="quick"||action==="create")return {ok:true,room:room(p.game)};',
 ' if(action==="join")return {ok:true,room:room(new URL(location.href).searchParams.get("game")||document.documentElement.dataset.roomGame||"tienlen")};',
 ' if(action==="list")return {ok:true,rooms:[]};',
 ' if(action==="leave")return {ok:true};',
 ' if(action==="state")return {ok:true,room:room("chess")};',
 ' if(action==="convert"){gold+=Number(p.points)*10;points-=Number(p.points);return {ok:true,wallet:wallet()};}',
 ' throw Error("Mock API did not provide "+action);',
 '}'
].join("\n");
const GAMES=[
 ["game-bai-mau.html","colors","arenaTable",true],
 ["game-co-vua.html","chess","arenaChess",true],
 ["game-tien-len.html","tienlen","arenaTienLen",true],
 ["game-co-ca-ngua.html","ludo","arenaLudo",false],
 ["game-co-tuong.html","xiangqi","arenaXiangqi",true], // Xiangqi PvP released 2026-11-17,
 ["game-dia-oc.html","estate","arenaEstate",false]
].filter(([,game])=>!process.env.ARENA_ONLY_GAME||game===process.env.ARENA_ONLY_GAME);

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
try{
for(const [pageFile,game,section] of GAMES){
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
page.setDefaultTimeout(6000)
page.on('pageerror',e=>{console.error(game,e.message);process.exitCode=1})
await page.route(/https?:\/\/(?!127\.0\.0\.1)/,route=>route.abort());
await page.route("**/auth-guard.js*",route=>route.fulfill({status:200,contentType:"text/javascript",body:"document.documentElement.dataset.mrleeAuth='verified';document.querySelector('#mrlee-auth-hide')?.remove();"}));
await page.route("**/assets/arena/room-api.js*",route=>route.fulfill({status:200,contentType:"text/javascript",body:fakeAPI}));
try{
await page.goto(ORIGIN+'/'+pageFile,{waitUntil:'domcontentloaded'})
await page.click('#roomBotPlay')
const parent=page.frameLocator('#roomGameFrame')
await parent.locator('#'+section).waitFor()
await page.waitForTimeout(850)

if (['colors','tienlen'].includes(game)){
const tl=game==='tienlen'
const pick=tl?'#tlHand button':'#arenaHand button'
const tray=tl?'#tlPlay':'#arenaDraw'
await parent.locator(tray).waitFor({state:'visible',timeout:15000})
const checks=[[320,640],[360,760],[375,812],[390,844],[412,915],[430,932],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[640,320],[844,390]]
for (const [width,height] of checks){
 await page.setViewportSize({width,height})
 await page.waitForTimeout(160)
 const result=await parent.locator('#'+section).evaluate((node,{pick,tl,tray})=>{
 const cards=[...node.querySelectorAll(pick)]
 const buttons=[node.querySelector(tray)]
 if(tl)buttons.push(node.querySelector('#tlPass'))
 const bad=[]
 for(const n of [...cards,...buttons]){
  const r=n.getBoundingClientRect()
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
  if(!n.contains(hit)||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1||r.height<43)bad.push([n.id||n.dataset.cardId, Math.round(r.x),Math.round(r.y),Math.round(r.height),hit?.className])
 }
 const left=buttons[0].getBoundingClientRect(),right=buttons.at(-1).getBoundingClientRect()
 if(Math.abs((left.left+right.right)/2-innerWidth/2)>9)bad.push('off center')
 return [cards.length,bad]
 },{pick,tl,tray})
 console.log(game,width,JSON.stringify(result))
 if(result[1].length||result[0]!== (tl?13:7))process.exitCode=1
}
if(tl){
 await page.setViewportSize({width:390,height:844})
 for (const idx of [0,6,12]){
 const card=parent.locator(pick).nth(idx)
 await card.tap()
 assert.equal(await card.getAttribute('aria-pressed'),'true')
 await page.setViewportSize({width:844,height:390})
 await page.waitForTimeout(100)
 assert.equal(await card.getAttribute('aria-pressed'),'true')
 await card.tap()
 assert.equal(await card.getAttribute('aria-pressed'),'false')
 await page.setViewportSize({width:390,height:844})
 }
 console.log('PASS select rotate deselect')
}
}
for(const width of [320,360,375,390,412,430,768,1024,1280,1366,1440,1920]){
 await page.setViewportSize({width,height:width<768?740:850});
 await page.waitForTimeout(90);
 const h=await page.locator('#roomPlayHeading').boundingBox();
 assert.ok(h&&h.y>=0&&h.x>=0&&h.x+h.width<=width,game+' title '+width);
 assert.ok(await page.locator('#roomPlayHeading').getAttribute('data-mr-side'));
 const diag=await parent.locator('#'+section).evaluate(e=>{
  const r=e.getBoundingClientRect();
  const float=[...document.querySelectorAll('.arena-live-hud,.arena-rotate-prompt,#mrleeContactNative,#mrleeQuest,.arena-extra-ticker')].filter(n=>n.getBoundingClientRect().width>0).map(n=>n.id||n.className);
  return {float,top:r.top,overflow:document.documentElement.scrollWidth-innerWidth}
 });
 assert.ok(diag.top>=-2&&diag.overflow<=2,game+" "+width+" "+JSON.stringify(diag));
 assert.deepEqual(diag.float,[]);
}
await page.locator('#roomExitGame').click()
await page.locator('#roomBotPlay').waitFor({state:'visible'})
assert.equal(await page.locator('html').getAttribute('data-mr-playing'),null);
console.log('PASS',game);
}catch(e){console.log(game,e.message.slice(-260));process.exitCode=1}
await page.close()
}
}finally{await browser.close();server.close()}
