import {savedTable,rememberTable} from "./room-session.js";
import {chooseFriend,dismissInvite} from "./friend-invite.js";
/* Arena room controller: verified-G matching, code invites, public tables, ready flow,
   server-authoritative moves and short on-board overlays. */
import {roomRequest,normalizeRoomCode,GOLD_TIERS,GOLD_PER_POINT,formatG,requiredGold,
 GAME_LABELS,gameCapacity,affordableTier} from "./room-api.js?v=20261111-xq-pvp-v1";
import {mountOnlineCanvas} from "./rooms-play.js?v=20261117-xq-board-v2";
const $=id=>document.getElementById(id);
const el=(tag,cl="",text)=>{
 const node=document.createElement(tag);if(cl)node.className=cl;
 if(text!==undefined)node.textContent=String(text);return node;
};
const btn=(text,cl,handler)=>{
 const b=el("button",cl,text);b.type="button";if(handler)b.addEventListener("click",handler);return b;
};
const sections=["arenaRoomHub","arenaRoomLobby","arenaPvPBoard"];
export function mountArenaRooms({onEnter,onExit,onWallet}){
 let game="chess",mode="friends",room=null,account=null,poll=null,working=false,epoch=0,serverClockOffset=0;
 const canvas=mountOnlineCanvas($("roomGameCanvas"),move,updateTurn);
 const clockPicker=el("label","arena-room-label arena-chess-mode-field","♟ CHẾ ĐỘ THỜI GIAN");
 const clockSelect=el("select");clockSelect.id="roomChessTimeControl";
 const presetGroups={Bullet:["1+0","2+1"],Blitz:["3+0","3+2","5+0","5+3"],
  Rapid:["10+0","10+5","15+10","30+0"],"Không giới hạn":["none"]};
 Object.entries(presetGroups).forEach(([label,items])=>{
  const group=el("optgroup");group.label=label;
  items.forEach(value=>{const option=el("option","",value==="none"?"Không đồng hồ":value);option.value=value;group.append(option);});
  clockSelect.append(group);
 });
 const requestedTime=new URL(location.href).searchParams.get("time");
 const savedTime=localStorage.getItem(new URL(location.href).searchParams.get("game")==="xiangqi"?"mrlee.xiangqi.time":"mrlee.chess.time");
 clockSelect.value=Object.values(presetGroups).flat().includes(requestedTime)?requestedTime:
  Object.values(presetGroups).flat().includes(savedTime)?savedTime:"10+0";
 clockSelect.addEventListener("change",()=>localStorage.setItem(game==="xiangqi"?"mrlee.xiangqi.time":"mrlee.chess.time",clockSelect.value));
 clockPicker.append(clockSelect);
 // roomNickname is nested INSIDE a label, not a direct child of the panel.
 // insertBefore(panel, input) throws NotFoundError and prevents ALL bot games
 // from mounting, even though the chess clock picker is PvP-only.
 const nicknameLabel=$("roomNickname")?.closest(".arena-room-label");
 if(!nicknameLabel?.parentElement)throw Error("Missing Arena room nickname label");
 nicknameLabel.parentElement.insertBefore(clockPicker,nicknameLabel);
 clockPicker.hidden=true;
 const timeControl=()=>clockSelect.value;
 const variant=()=>new URL(location.href).searchParams.get("variant")==="up"||
   $("xqVariant")?.value==="up"?"up":"xiangqi";
 const show=active=>sections.forEach(id=>$(id).hidden=id!==active);
 const name=()=>String($("roomNickname").value||"Học viên").trim().slice(0,24)||"Học viên";
 const status=(target,message,error=false)=>{
  const n=$(target);n.textContent=message||"";n.dataset.error=String(error);
 };
 const risk=stake=>requiredGold(game,stake);
 const gameName=()=>GAME_LABELS[game]||game;
 let reconnect=null,disconnected=false;
 const board=$("arenaPvPBoard"),hub=$("arenaRoomHub"),gameArea=$("roomGameCanvas");
 const reconnectPanel=el("div","arena-room-status");
 const detail=el("span","");
 const retry=btn("Thử kết nối lại","arena-action",()=>reconnect?.());
 reconnectPanel.hidden=true;
 reconnectPanel.append(detail,retry);
 hub.querySelector(".arena-table-heading").after(reconnectPanel);
 function recoveryView(active){
  reconnectPanel.hidden=!active;
  for(const node of hub.children){
   if(node!==reconnectPanel&&!node.classList.contains("arena-table-heading"))node.inert=active;
  }
 }
 function stop(){
  reconnect=null;disconnected=false;gameArea.inert=false;recoveryView(false);
  dismissInvite();
  epoch++;
  if(poll!==null){clearInterval(poll);poll=null;}
  room=null;working=false;canvas.clear();
  sections.forEach(id=>$(id).hidden=true);
 }
 function leaveUI(){
  rememberTable(null);stop();onExit();
 }
 async function refreshWallet(){
  const data=await roomRequest("wallet",{},"GET");
  account=data.wallet;
  $("arenaVerifiedGold").textContent=formatG(account.gold);
  $("roomVerifiedPoints").textContent=String(account.availablePoints||0);
  $("roomAvailableGold").textContent=formatG(account.gold);
  onWallet?.(account);
  const select=$("roomMinGold");
  for(const option of select.options){
   const stake=Number(option.value),minimum=risk(stake);
   option.textContent=formatG(stake)+(["chess","xiangqi"].includes(game)?" / ván":" / lá")+" · cần "+formatG(minimum)+" bảo đảm";
   option.disabled=account.gold<minimum;
  }
  if(!GOLD_TIERS.some(s=>risk(s)<=account.gold))select.selectedIndex=0;
  else if(select.selectedOptions[0].disabled)
   select.value=String(affordableTier(account.gold,game));
  return account;
 }
 async function withBusy(task){
  if(working)return;
  working=true;
  try{await task();}catch(error){
   const message=error?.message||"Máy chủ chưa phản hồi.";
   const id=$("arenaPvPBoard").hidden?$("arenaRoomLobby").hidden?"roomHubStatus":"roomLobbyStatus":"roomBoardStatus";
   status(id,message,true);
  }finally{working=false;}
 }
 function setTab(next){
  mode=next;
  document.querySelectorAll("[data-room-tab]").forEach(b=>{
   b.setAttribute("aria-selected",String(b.dataset.roomTab===next));
  });
  $("roomFriends").hidden=next!=="friends";
  $("roomBrowser").hidden=next!=="browse";
  if(next==="browse")void browse();
  if(next==="quick")void quick();
  if(next==="friends")status("roomHubStatus","Tạo bàn để lấy mã, hoặc nhập mã bạn bè.");
 }
 function openHub(selectedGame,nextMode="friends"){
  if(!(selectedGame in GAME_LABELS))return;
  stop();game=selectedGame;
  clockPicker.hidden=!["chess","xiangqi"].includes(game);
  onEnter();show("arenaRoomHub");
  $("arenaRoomHubTitle").textContent=gameName()+" · Chọn chế độ";
  $("roomGamePill").textContent=gameName();
  status("roomHubStatus","Đang kiểm tra ví G...");
  const requested=nextMode;
  void withBusy(async()=>{
   await refreshWallet();
   if(requested==="quick"){
    // Complete the first quick action while UI remains responsive.
    mode="quick";document.querySelectorAll("[data-room-tab]").forEach(b=>b.setAttribute("aria-selected",
     String(b.dataset.roomTab==="quick")));
    $("roomFriends").hidden=true;$("roomBrowser").hidden=true;
    await quickAction();
   }else setTab(requested);
  });
 }
 async function browse(){
  if(game==="")return;
  status("roomHubStatus","Đang tải danh sách bàn...");
  const target=$("roomBrowserList");target.replaceChildren();
  try{
   await refreshWallet();
   const result=await roomRequest("list",{game},"GET");
   const listed=result.rooms||[];
   if(!listed.length){target.append(el("p","arena-room-help","Chưa có bàn công khai đang chờ. Bạn có thể tự tạo bàn."));}
   for(const item of listed){
    const row=el("div","arena-room-list-row"),info=el("div");
    info.append(el("strong","",item.host+" · "+item.code),
     el("small","",formatG(item.minGold)+(["chess","xiangqi"].includes(game)?"/ván · "+(item.timeControl||"10+0")+(game==="xiangqi"?" · "+(item.variant==="up"?"Cờ Úp":"Cờ Tướng"):""):"/lá")+" · "+item.count+"/"+item.capacity+
       " người · cần "+formatG(requiredGold(game,item.minGold))));
    const enter=btn(item.alreadyIn?"Trở lại":"Vào bàn","arena-action",
      ()=>void withBusy(async()=>{await join(item.code);}));
    enter.disabled=!item.alreadyIn&&account.gold<requiredGold(game,item.minGold);
    row.append(info,enter);target.append(row);
   }
   status("roomHubStatus",listed.length+" bàn đang chờ");
  }catch(err){status("roomHubStatus",err.message,true);}
 }
 async function quickAction(){
  const lowest=requiredGold(game,5);
  if(!account||account.gold<lowest)
   throw new Error("Ví cần tối thiểu "+formatG(lowest)+". Hãy đổi điểm học tập xác minh sang G.");
  status("roomHubStatus","⚡ Đang tìm bàn phù hợp với "+formatG(account.gold)+"...");
  const result=await roomRequest("quick",{game,nickname:name(),...(["chess","xiangqi"].includes(game)?{timeControl:timeControl()}:{}),...(game==="xiangqi"?{variant:variant()}:{})});
  acceptRoom(result.room);
 }
 async function quick(){await withBusy(async()=>{await refreshWallet();await quickAction();});}
 async function join(code){
  const normalized=normalizeRoomCode(code);
  if(!/^[A-Z2-9]{8}$/.test(normalized))throw new Error("Nhập mã gồm 8 ký tự.");
  status("roomHubStatus","Đang vào phòng "+normalized+"...");
  const response=await roomRequest("join",{code:normalized,nickname:name()});
  acceptRoom(response.room);
 }
 function acceptRoom(value){
  if(!["waiting","playing","finished"].includes(value.status)){
   endSession("Bàn đã đóng. Bạn có thể chọn bàn khác.");return;
  }
  recoveryView(false);disconnected=false;gameArea.inert=false;
  rememberTable(value);
  room=value;
  $("roomJoinCode").value=value.code;
  if(value.status==="waiting")drawLobby();
  else drawGame();
  if(poll!==null)clearInterval(poll);
  const snapshot=++epoch;
  let refreshing=false;
  reconnect=async()=>{
   if(epoch!==snapshot||!room||working||refreshing||document.hidden)return;
   if(!navigator.onLine){lostConnection();return}
   refreshing=true;
   const before=room;
   try{await pull()}
   catch(err){
    if(epoch!==snapshot||room!==before)return;
    if([403,404,410].includes(err.status))endSession(err.message);
    else lostConnection();
   }finally{refreshing=false}
  };
  poll=setInterval(reconnect,2400);
 }
 function endSession(message){
  rememberTable(null);stop();onEnter();show("arenaRoomHub");
  setTab("friends");
  $("roomJoinCode").value="";
  $("arenaRoomHubTitle").textContent=gameName()+" · "+message;
  status("roomHubStatus",message,true);
 }
 function lostConnection(){
  if(!room)return;
  disconnected=true;gameArea.inert=true;
  status("roomBoardStatus","Đang kết nối lại. Đồng hồ máy chủ vẫn chạy.",true);
  board.dataset.mrTurn=JSON.stringify(["wait","Đang kết nối lại"]);
 }
 function wake(){if(!document.hidden)void reconnect?.()}
 window.addEventListener("offline",lostConnection);
 window.addEventListener("online",wake);
 window.addEventListener("pageshow",e=>{if(e.persisted)wake()});
 document.addEventListener("visibilitychange",wake);
 async function pull(){
  if(!room)return;
  const before=room,session=epoch;
  const value=await roomRequest("state",{code:room.code},"GET");
  if(!room||before!==room||session!==epoch||value.room.code!==room.code||value.room.version<room.version)return;
  if(!navigator.onLine){lostConnection();return}
  if(value.room.serverTime)serverClockOffset=Date.parse(value.room.serverTime)-Date.now();
  if(disconnected||value.room.version!==room.version||value.room.status!==room.status){
   disconnected=false;gameArea.inert=false;
   room=value.room;
   if(room.status==="waiting")drawLobby();
   else if(room.status==="playing"||room.status==="finished")drawGame();
   else endSession("Trận đã đóng. Về sảnh để chơi ván mới.");
  }
 }
 async function copyInvite(value){
  const current=room;
  try{
   await navigator.clipboard.writeText(value);
   if(room===current)status("roomBoardStatus","Đã sao chép · "+value);
  }catch{
   if(room===current)status("roomBoardStatus","Hãy sao chép thủ công · "+value,true);
  }
 }
 function drawLobby(){
  if(!room)return;
  $("arenaPvPBoard").dataset.mrTurn=JSON.stringify(["wait","Chờ người chơi · "+room.players.length+"/"+room.capacity]);
  // Waiting is an in-table state, not a separate lobby screen.
  show("arenaPvPBoard");
  $("roomBoardTitle").textContent=gameName()+" · Đang chờ "+room.players.length+"/"+room.capacity;
  $("roomBoardCode").textContent=room.code;
  $("roomLobbyCode").textContent=room.code;
  $("roomLobbyGame").textContent=gameName();
  $("roomLobbyGold").textContent=formatG(room.minGold)+(["chess","xiangqi"].includes(room.game)?"/ván · "+(room.timeControl||"10+0")+(room.game==="xiangqi"?" · "+(room.variant==="up"?"Cờ Úp":"Cờ Tướng"):""):"/lá")+" · Bảo đảm "+formatG(room.requiredGold);
  $("roomLobbyCount").textContent=room.players.length+"/"+room.capacity+" người";
  const mine=room.players.find(p=>p.seat===room.seat);
  $("roomToggleReady").textContent=mine?.ready?"Bỏ sẵn sàng":"✓ Tôi đã sẵn sàng";
  const code=room.code;
  const canInvite=()=>room?.code===code&&room.status==="waiting"&&!room.locked&&room.players.length<room.capacity;
  if(!canInvite())dismissInvite();
  canvas.waiting(room,{
   friend:()=>{if(canInvite())void chooseFriend(room,canInvite)},
   ready:()=>$("roomToggleReady").click(),
   lock:()=>void withBusy(async()=>{
    if(!room?.isHost)throw Error("Chỉ chủ bàn được khóa hoặc mở khóa.");
    const response=await roomRequest("lock",{code:room.code,locked:!room.locked});
    room=response.room;drawLobby();
   }),
   start:()=>void withBusy(async()=>{
    if(!room?.isHost||room.game!=="tienlen")throw Error("Chỉ chủ bàn Tiến Lên mới bắt đầu được.");
    const response=await roomRequest("start",{code:room.code});
    room=response.room;
    if(room.status==="playing")drawGame();else drawLobby();
    await refreshWallet();
   }),
   copy:()=>void copyInvite(code),
   invite:()=>void copyInvite(new URL(({
    chess:"game-co-vua.html",xiangqi:"game-co-tuong.html",tienlen:"game-tien-len.html",colors:"game-bai-mau.html"
   })[room.game]+"?room="+code,location.href).href),
   refresh:()=>void withBusy(pull)
  });
  status("roomBoardStatus",room.locked?"🔒 Chủ bàn đã khóa. Người đang ngồi vẫn có thể chơi.":
   room.game==="tienlen"?"Từ 2 người có thể chơi: mọi người Sẵn sàng, chủ bàn Bắt đầu.":
   "Chờ mọi người sẵn sàng để bắt đầu ván.");
 }
 function updateTurn(snapshot){
  if(snapshot!==room||disconnected)return;
  if(room.game==="tienlen"&&room.status==="playing"&&gameArea.querySelector('[data-fx-phase="deal"]')){
   board.dataset.mrTurn=JSON.stringify(["wait","Đang chia bài"]);return;
  }
  const turn=room.gameState?.turn;
  const actor=room.players.find(p=>p.seat===turn);
  $("arenaPvPBoard").dataset.mrTurn=JSON.stringify(room.status==="finished"?["end","Kết thúc"]:
   !actor?["wait","Đang đồng bộ"]:turn===room.seat?["me",""]:["other",actor.name]);
 }
 function drawGame(){
  dismissInvite();
  if(!room)return;
  if(room.serverTime)serverClockOffset=Date.parse(room.serverTime)-Date.now();
  show("arenaPvPBoard");
  $("roomBoardTitle").textContent=gameName()+" · "+(room.status==="finished"?"Kết thúc · Đợi ván sau":"Đang đấu PvP");
  $("roomBoardCode").textContent=room.code;
  canvas.render(room);
  updateTurn(room);
  // Timer is rendered inside the active player's avatar by rooms-play.js,
  // not as an unrelated clock stuck in the corner of the screen.
  status("roomBoardStatus",room.status==="finished"?"Ván đã được máy chủ kết toán G; xem bài và chọn Tiếp tục.":
   "Đang chơi ván "+(room.roundIndex||1)+" · "+formatG(room.minGold)+(["chess","xiangqi"].includes(room.game)?"/ván · "+(room.timeControl||"10+0")+(room.game==="xiangqi"?" · "+(room.variant==="up"?"Cờ Úp":"Cờ Tướng"):""):"/lá"));
  $("roomGameCanvas").querySelector(".arena-next-round-dialog")?.remove();
  if(room.status!=="finished"||!room.settlement)return;
  const detail=room.settlement,remaining=detail.remaining||[];
  const cardCount=remaining[room.seat]||0;
  const winner=detail.winner===room.seat,drawn=detail.winner===-1;
  // The SQL settlement, not the browser, decides whether the finishing 3♠ was
  // valid. Display the additional 3× table G charged to EVERY losing player.
  const threeBich=room.game==="tienlen"&&detail.threeSpadesFinish===true;
  const extra=threeBich?Math.max(0,Math.trunc(Number(detail.bonusPerOpponent)||0)):0;
  const loss=winner||drawn?0:(["chess","xiangqi"].includes(room.game)?room.minGold:
   room.minGold*Math.min(cardCount,room.game==="colors"?20:13))+extra;
  const gain=winner?remaining.reduce((sum,n,i)=>sum+(i===room.seat?0:
   room.minGold*(["chess","xiangqi"].includes(room.game)?1:Math.min(n,room.game==="colors"?20:13))+extra),0):0;
  const dialog=el("div","arena-next-round-dialog");
  dialog.setAttribute("role","dialog");dialog.setAttribute("aria-label","Kết quả ván và tiếp tục");
  dialog.append(el("h2","",drawn?"🤝 HÒA":winner?"🏆 BẠN THẮNG!":"💫 KẾT THÚC VÁN"),
   el("p","arena-next-round-score",drawn?"Đã hoàn G giữ cược":
    winner?"+"+formatG(gain)+" vào ví G":
    ["chess","xiangqi"].includes(room.game)?"Thua ván · -"+formatG(loss):"Còn "+cardCount+" lá · -"+formatG(loss)));
  if(threeBich)dialog.append(el("p","arena-v26-special-payout",
    "🏆 ĐÚT 3 BÍCH: mỗi đối thủ chịu thêm "+formatG(extra)+" (3× mức bàn)."));
  const revealed=room.gameState?.revealedHands;
  if(Array.isArray(revealed)&&room.game!=="chess"){
   const reveal=el("div","arena-next-round-reveal");
   reveal.append(el("h3","","🃏 BÀI CÒN LẠI CỦA MỌI NGƯỜI"));
   const grid=el("div","arena-next-round-hands");
   room.players.forEach(player=>{
    const section=el("section","arena-next-round-player");
    section.append(el("strong","",player.name+" · "+(revealed[player.seat]?.length||0)+" lá"));
    const cards=el("div","arena-next-round-cards");
    (revealed[player.seat]||[]).forEach(card=>{
     if(room.game==="tienlen"){
      const label=(card.rank===15?"2":card.rank===14?"A":card.rank===13?"K":
       card.rank===12?"Q":card.rank===11?"J":String(card.rank))+
       ["♠","♣","♦","♥"][card.suit];
      cards.append(el("span","arena-next-round-card"+(card.suit>=2?" red":""),label));
     }else{
      const label=card?.value??card?.symbol??"🃏";
      cards.append(el("span","arena-next-round-card color",String(label)));
     }
    });
    if(!cards.children.length)cards.append(el("span","arena-next-round-empty","Đã hết bài"));
    section.append(cards);grid.append(section);
   });
   reveal.append(grid);dialog.append(reveal);
  }
  const yes=room.players.filter(p=>p.continueReady).length;
  const mine=room.players.find(p=>p.seat===room.seat);
  const confirm=btn(mine?.continueReady?"✓ ĐÃ XÁC NHẬN":
   "▶ TIẾP TỤC VÁN MỚI","arena-next-round-confirm",()=>void continueRound());
  confirm.id="roomNextConfirm";
  confirm.disabled=Boolean(mine?.continueReady);
  dialog.append(el("p","arena-next-round-votes","Đã xác nhận: "+yes+"/"+room.players.length+
   " người · Đủ người xác nhận sẽ chia ván mới ngay."),confirm);
  const counter=el("p","arena-next-round-count","⏳ Còn 5 giây để rời bàn");
  counter.id="roomNextClock";counter.setAttribute("role","timer");
  dialog.append(counter);
  const exit=btn("🚪 THOÁT BÀN","arena-next-round-exit",()=>void leave());
  exit.id="roomNextExit";
  dialog.append(exit,el("small","arena-next-round-help",
   "Không thoát trong 5 giây = mặc định đồng ý chơi tiếp. Nếu thiếu người hoặc G, bàn vẫn mở ở trạng thái chờ."));
  $("roomGameCanvas").append(dialog);
  void refreshWallet().catch(()=>{});
 }
 async function move(action){
  if(!room||disconnected||room.status!=="playing")return;
  const previous=room,session=epoch;
  try{
   const response=await roomRequest("move",{code:previous.code,version:previous.version,...action});
   if(!room||session!==epoch||room.code!==previous.code||response.room.version<room.version)return;
   room=response.room;drawGame();if(disconnected)lostConnection();
  }catch(error){
   if(session!==epoch||room!==previous)return;
   status("roomBoardStatus",error.message,true);
   if(error.status===409||!error.status||error.status>=500){lostConnection();wake()}
   throw error;
  }
 }
 async function continueRound(){
  if(!room||room.status!=="finished")return;
  await withBusy(async()=>{
   const previous=room;
   const response=await roomRequest("continue",{code:previous.code});
   if(!room||room.code!==previous.code)return;
   room=response.room;
   if(room.status==="waiting")drawLobby();else drawGame();
   if(room.status!=="finished")await refreshWallet();
  });
 }
 async function leave(){
  if(!room){leaveUI();return;}
  const value=room;
  if(working){status("roomBoardStatus","Đang chờ phản hồi máy chủ. Vui lòng thử lại.",true);return}
  if(value.status==="playing"&&!window.confirm(value.game==="xiangqi"?
    "Rời giữa ván Cờ Tướng/Cờ Úp tính là ĐẦU HÀNG và mất G theo luật. Bạn chắc chắn?":
    "Rời giữa ván sẽ hủy trận và hoàn G đã giữ cho mọi người. Bạn chắc chắn?")){
   if(window!==parent)parent.postMessage({marker:"mrlee-game-room",event:"stay",game},location.origin);
   return;
  }
  await withBusy(async()=>{
   try{
    await roomRequest("leave",{code:value.code});
    leaveUI();
   }catch(error){
    if([403,404,410].includes(error.status)){leaveUI();return}
    if(window!==parent)parent.postMessage({marker:"mrlee-game-room",event:"stay",game},location.origin);
    throw error;
   }
  });
 }
 function tryInvite(){
  const params=new URLSearchParams(location.search);
  const direct=window===parent&&!params.has("room");
  const requested=direct?history.state?.arenaTable?.game:params.get("game");
  if(!Object.hasOwn(GAME_LABELS,requested))return;
  const code=direct?savedTable(requested):normalizeRoomCode(params.get("room"));
  if(!/^[A-Z2-9]{8}$/.test(code))return;
  const resume=direct||params.get("resume")==="1";
  stop();game=requested;onEnter();show("arenaRoomHub");
  clockPicker.hidden=!["chess","xiangqi"].includes(game);
  $("arenaRoomHubTitle").textContent=gameName();
  $("roomGamePill").textContent=gameName();
  $("roomJoinCode").value=code;
  recoveryView(true);
  const session=epoch;
  let pending=false;
  reconnect=async()=>{
   if(session!==epoch||pending)return;
   pending=true;retry.hidden=true;
   detail.textContent=resume?"Đang khôi phục trận đấu…":"Đang kiểm tra mã bàn…";
   try{
    const response=resume?await roomRequest("state",{code},"GET"):
     await roomRequest("join",{code,nickname:name()});
    if(session!==epoch)return;
    if(!resume&&response.room.code===code&&response.room.game!==game){
     const routes={chess:"game-co-vua",colors:"game-bai-mau",tienlen:"game-tien-len",xiangqi:"game-co-tuong"};
     if(Object.hasOwn(routes,response.room.game)){
      const target=new URL(routes[response.room.game]+".html",location.href);
      target.searchParams.set("room",code);
      const host=window!==parent&&document.documentElement.classList.contains("arena-embedded")?parent:window;
      host.location.replace(target.href);return;
     }
    }
    if(response.room.game!==game||response.room.code!==code){
     endSession("Mã bàn không khớp trò chơi.");return;
    }
    acceptRoom(response.room);
   }catch(error){
    if(session!==epoch)return;
    if([400,403,404,409,410,423].includes(error.status)){
     endSession(error.message);return;
    }
    detail.textContent="Chưa kết nối được. "+error.message+" ";
    retry.hidden=false;
   }finally{pending=false}
  };
  void reconnect();
 }
 document.querySelectorAll("[data-room-action]").forEach(node=>{
  node.addEventListener("click",()=>openHub(node.dataset.roomGame,node.dataset.roomAction));
 });
 document.querySelectorAll("[data-room-tab]").forEach(node=>
  node.addEventListener("click",()=>setTab(node.dataset.roomTab)));
 $("roomHubExit").addEventListener("click",leaveUI);
 $("roomLobbyExit").addEventListener("click",()=>void leave());
 $("roomBoardExit").addEventListener("click",()=>void leave());
 $("roomRefreshList").addEventListener("click",()=>void browse());
 $("roomJoin").addEventListener("click",()=>void withBusy(async()=>join($("roomJoinCode").value)));
 $("roomJoinCode").addEventListener("keydown",event=>{
  if(event.key==="Enter")$("roomJoin").click();
 });
 $("roomCreate").addEventListener("click",()=>void withBusy(async()=>{
  if(!account)await refreshWallet();
  const stake=Number($("roomMinGold").value);
  if(!GOLD_TIERS.includes(stake))throw new Error("Mức bàn G không hợp lệ.");
  if(account.gold<risk(stake))throw new Error("Cần "+formatG(risk(stake))+
   "G để vào bàn "+formatG(stake)+(["chess","xiangqi"].includes(game)?"/ván.":"/lá."));
  const result=await roomRequest("create",{
   game,nickname:name(),minGold:stake,visibility:$("roomPublic").checked?"public":"private",
   ...(["chess","xiangqi"].includes(game)?{timeControl:timeControl()}:{}),...(game==="xiangqi"?{variant:variant()}:{})
  });
  acceptRoom(result.room);
 }));
 $("roomCopyCode").addEventListener("click",()=>void navigator.clipboard.writeText(room?.code||""));
 $("roomCopyLink").addEventListener("click",()=>{
  if(!room)return;
  const url=new URL(location.href);url.searchParams.set("room",room.code);url.searchParams.set("game",room.game);
  void navigator.clipboard.writeText(url.href);
 });
 $("roomToggleReady").addEventListener("click",()=>void withBusy(async()=>{
  if(!room)return;
  const mine=room.players.find(p=>p.seat===room.seat);
  const response=await roomRequest("ready",{code:room.code,ready:!mine?.ready});
  room=response.room;
  if(room.status==="waiting")drawLobby();else drawGame();
  await refreshWallet();
 }));
 $("roomLobbyRefresh").addEventListener("click",()=>void withBusy(pull));
 $("roomExchange").addEventListener("click",()=>void withBusy(async()=>{
  if(!account)await refreshWallet();
  const points=Number($("roomExchangePoints").value);
  if(!Number.isInteger(points)||points<1||points>10000)throw new Error("Nhập số điểm từ 1 đến 10.000.");
  if(points>account.availablePoints)throw new Error("Không đủ điểm học tập đã được máy chủ xác minh.");
  if(!window.confirm("Đổi "+points+" điểm Game Zone xác minh thành "+formatG(points*GOLD_PER_POINT)+
    "? Điểm học tập gốc không giảm, nhưng số điểm này không thể đổi thành G lần hai."))return;
  await roomRequest("convert",{points});
  await refreshWallet();
  status("roomHubStatus","Đã đổi "+points+" điểm thành "+formatG(points*10)+".");
 }));
 // The display is informational. Only the verified Supabase Edge Function
 // decides when a turn expires and performs the legal automatic action.
 setInterval(()=>{
  if(!room||!["tienlen","colors"].includes(room.game)||room.status!=="playing")return;
  const deadline=Date.parse(room.gameState?.turnDeadline||"");
  const nodes=$("roomGameCanvas").querySelectorAll(".arena-card-turn-clock[data-clock-seat]");
  if(!nodes.length)return;
  const seconds=Number.isFinite(deadline)?
   Math.max(0,Math.ceil((deadline-Date.now()-serverClockOffset)/1000)):null;
  for(const node of nodes){
   node.textContent=seconds===null?"…":seconds+"s";
   node.classList.toggle("urgent",seconds!==null&&seconds<=5);
   node.parentElement?.classList.toggle("urgent",seconds!==null&&seconds<=5);
   node.parentElement?.style.setProperty("--turn-elapsed",
    seconds===null?"0%":Math.max(0,Math.min(100,(20-seconds)/20*100))+"%");
  }
 },200);
 setInterval(()=>{
  const node=$("roomNextClock");
  if(!node||!room||room.status!=="finished")return;
  const deadline=Date.parse(room.nextRoundDeadline||"");
  if(!Number.isFinite(deadline)){
   node.textContent="⏳ Đang kiểm tra trạng thái bàn...";
   return;
  }
  const seconds=Math.max(0,Math.ceil((deadline-Date.now()-serverClockOffset)/1000));
  node.textContent=seconds>0?
   "⏳ Còn "+seconds+" giây để thoát bàn":
   "✓ Mặc định tiếp tục · đang chia ván mới...";
  node.classList.toggle("urgent",seconds<=2);
  const exit=$("roomNextExit");
  if(exit)exit.disabled=seconds===0;
 },200);
 // A valid invitation link can deep-link into the hub; Firebase auth still gates API.
 tryInvite();
 return {openHub,stop,refreshWallet};
}
