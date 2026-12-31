// Two isolated browser contexts on dist, with a shared in-memory transport.
// All moves are evaluated with the Arena server chess rules. No Firebase requests.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import path from "node:path";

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
import * as Chess from '../supabase/functions/mrlee-arena-rooms/chess-engine.js'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
const pages=[],frames=[],history=[Chess.start()],notation=[];
let outage=false;const joins=[0,0],errors=[];let expired=false
import * as TL from '../supabase/functions/mrlee-arena-rooms/tienlen-engine.js'
import * as Colors from '../supabase/functions/mrlee-arena-rooms/color-engine.js'

// Regression: the ready timer may fire with the exact same server snapshot.
// No new version is emitted until someone actually plays a card.
async function cardRound(game){
 const table=game==='colors'?Colors.newGame():TL.start(Math.random,4)
 const seat=table.turn
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 let deadline,version=1
 try{
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route(/https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.route('**/auth-guard.js*',r=>r.fulfill({contentType:'text/javascript',body:"document.documentElement.dataset.mrleeAuth='verified';document.getElementById('mrlee-auth-hide')?.remove();"}))
  await page.exposeFunction('cardState',(op,p)=>{
   deadline??=new Date(Date.now()+1700).toISOString()
   if(op==='move'){
    assert.equal(p.version,version)
    if(game==='colors'){
     if(p.kind==='draw')Colors.beginDraw(table,seat)
     else {assert.equal(p.kind,'pass');Colors.pass(table,seat)}
    }else TL.play(table,seat,p.ids)
    version++
   }
   const gameState={turn:table.turn,counts:table.hands.map(h=>h.length),myHand:table.hands[seat],winner:null}
   if(game==='colors')Object.assign(gameState,{top:Colors.topCard(table),activeColor:table.activeColor,events:table.events,drawnCardId:table.drawnCardId,direction:table.direction})
   else Object.assign(gameState,{first:table.first,played:table.played,last:table.last,history:table.history,roundReadyAt:deadline})
   return {ok:true,room:{game,seat,code:'ABCD2345',serverTime:new Date().toISOString(),version,gameState,status:'playing',minGold:5,capacity:4,players:table.hands.map((_,seat)=>({seat,name:'QA '+seat}))}}
  })
  await page.route('**/assets/arena/room-api.js*',r=>r.fulfill({contentType:'text/javascript',body:fakeAPI.replace('if(action==="wallet")','if(["join","state","move"].includes(action))return window.cardState(action,p);if(action==="wallet")')}))
  const file=game==='colors'?'game-bai-mau':'game-tien-len'
  await page.goto(ORIGIN+'/'+file+'.html?room=ABCD2345',{waitUntil:'domcontentloaded'})
  const frame=page.frameLocator('#roomGameFrame')
  if(game==='tienlen')await page.getByText('Đang chia bài',{exact:true}).waitFor()
  await page.locator('#roomPlayHeading[data-mr-side=me]').waitFor()
  if(game==='colors'){
   await frame.getByRole('button',{name:/Rút 1 lá/}).click()
   await frame.getByRole('button',{name:/Qua lượt/}).click()
  }else{
   await frame.getByRole('button',{name:/Gợi ý/}).click()
   await frame.getByRole('button',{name:/Đánh bài/}).click()
  }
  await page.locator('#roomPlayHeading[data-mr-side=other]').waitFor()
  assert.equal(version,game==='colors'?3:2)
  console.log('PASS turn controls',game)
 }finally{await page.close()}
}

try{
await cardRound("colors")
await cardRound("tienlen")
for(const seat of [0,1]){
 const page=await browser.newPage({viewport:{width:seat?390:1280,height:840},reducedMotion:'reduce'})
 pages.push(page)
 page.setDefaultTimeout(9000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route(/https?:\/\/(?!127\.0\.0\.1)/,route=>route.abort())
 await page.route('**/auth-guard.js*',r=>r.fulfill({contentType:'text/javascript',body:"document.documentElement.dataset.mrleeAuth='verified';document.getElementById('mrlee-auth-hide')?.remove();"}))
 await page.exposeFunction('syncMatch',(op,p)=>{
  if(op==='join')joins[seat]++;
  if(op==='state'&&expired)return {expired:true}
  if(seat===1&&outage&&op==='state')throw Error('offline')
  if(op==='move'){
   assert.equal(seat,notation.length%2);assert.equal(p.version,history.length)
   const pos=history.at(-1),m=Chess.fromUci(pos,p.uci);assert.ok(m)
   notation.push(Chess.san(pos,m));history.push(Chess.apply(pos,m))
  }
  const verdict=Chess.status(history)
  return {ok:true,room:{game:'chess',seat,version:history.length,minGold:5,requiredGold:5,code:'ABCD2345',capacity:2,players:[{seat:0,name:'QA A',ready:true},{seat:1,name:'QA B',ready:true}],status:verdict.done?'finished':'playing',gameState:{turn:notation.length%2,position:history.at(-1),notation,winner:verdict.done?1:null,reason:verdict.reason}}}
 })
 await page.route('**/assets/arena/room-api.js*',r=>r.fulfill({contentType:'text/javascript',body:fakeAPI.replace('if(action==="wallet")','if(["join","state","move","quick","continue"].includes(action)){const result=await window.syncMatch(action,p);if(result.expired)throw Object.assign(Error("Phòng đã đóng"),{status:404});return result;}if(action==="wallet")')}))
 await page.goto(ORIGIN+'/game-co-vua.html?room=ABCD2345',{waitUntil:'domcontentloaded'})
 const frame=page.frameLocator('#roomGameFrame')
 frames.push(frame)
 await frame.locator('#arenaPvPBoard .chess-square').first().waitFor()
}
assert.deepEqual(joins,[1,1])
assert.ok(pages.every(p=>!p.url().includes('room=')))
assert.deepEqual(await pages[0].evaluate(()=>history.state.arenaTable),{game:'chess',code:'ABCD2345'})
await pages[0].reload({waitUntil:'domcontentloaded'})
await pages[0].locator('#roomPlayHeading[data-mr-side=me]').waitFor()
assert.deepEqual(joins,[1,1])
// Host and embedded page both switch to offline mode.
await pages[1].context().setOffline(true)
await pages[1].locator('#roomPlayHeading[data-mr-side=wait]').waitFor()
assert.ok(await frames[1].locator('#roomGameCanvas').evaluate(n=>n.inert))
await pages[1].context().setOffline(false)
await pages[1].locator('#roomPlayHeading[data-mr-side=other]').waitFor()
assert.ok(!await frames[1].locator('#roomGameCanvas').evaluate(n=>n.inert))
pages[0].once('dialog',d=>d.dismiss())
await pages[0].locator('#roomExitGame').click()
await pages[0].locator('#roomPlayStatus').filter({hasText:/Đang rời/}).waitFor({state:'hidden'})
await frames[0].locator('#arenaPvPBoard .chess-square').first().waitFor()
outage=true
await pages[1].locator('#roomPlayHeading').filter({hasText:'Đang kết nối lại'}).waitFor()
outage=false
for(const uci of ['f2f3','e7e5','g2g4','d8h4']){
 const seat=notation.length%2
 await pages[seat].locator('#roomPlayHeading[data-mr-side=me]').waitFor()
 await pages[1-seat].locator('#roomPlayHeading[data-mr-side=other]').waitFor()
 for(const sq of [uci.slice(0,2),uci.slice(2)])await frames[seat].locator('#arenaPvPBoard .chess-square[aria-label^="'+sq+' "]').click()
 await pages[seat].locator('#roomPlayHeading:not([data-mr-side=me])').waitFor()
}
for(const page of pages)await page.locator('#roomPlayHeading[data-mr-side=end]').waitFor()
assert.equal(Chess.status(history).winner,-1)
assert.deepEqual(notation,['f3','e5','g4','Qh4#'])
await pages[0].locator('#roomExitGame').click()
await pages[0].locator('#roomBotPlay').waitFor()
assert.equal(await pages[0].evaluate(()=>history.state?.arenaTable),undefined)
await pages[0].reload({waitUntil:'domcontentloaded'})
await pages[0].locator('#roomBotPlay').waitFor()
expired=true
await pages[1].reload({waitUntil:'domcontentloaded'})
await frames[1].locator('#arenaRoomHubTitle').filter({hasText:'Phòng đã đóng'}).waitFor()
assert.equal(await pages[1].evaluate(()=>history.state?.arenaTable),undefined)
assert.deepEqual(joins,[1,1])
assert.deepEqual(errors,[])
console.log('PASS two contexts, reload, offline/online, cancelled exit, four legal moves, checkmate, expired table and clean exit')
} catch(e){console.log(e.message.slice(0,280));for(const page of pages)console.log((await page.locator('body').innerText()).slice(0,120));process.exitCode=1}
finally{await browser.close();server.close()}
