// Chat stores text only. Resolve the invitation against this fixed list of local games.
const games={chess:["Cờ vua","co-vua"],xiangqi:["Cờ tướng","co-tuong"],colors:["Bài màu","bai-mau"],tienlen:["Tiến lên","tien-len"]};
const valid=code=>/^[A-Z2-9]{8}$/.test(code);
const message=(game,code)=>'MR LEE · Mời đấu '+games[game][0]+' · Mã bàn '+code;
export function invitePath(body){
 const code=body.slice(-8);
 if(!valid(code))return;
 for(const [game,[,slug]] of Object.entries(games)){
  if(message(game,code)===body)return '/game-'+slug+'.html?room='+code;
 }
}
let active;
export function dismissInvite(){active?.close()}
export async function chooseFriend({game,code},current){
 if(active?.open||!valid(code)||!Object.hasOwn(games,game))return;
 const dialog=document.createElement('dialog');
 active=dialog;
 dialog.id='arenaFriends';
 dialog.setAttribute('aria-label','Mời bạn qua trò chuyện');
 const add=(tag,text)=>{
  const node=document.createElement(tag);
  node.textContent=text;dialog.append(node);return node;
 };
 add('button','Đóng').onclick=()=>dialog.close();
 add('h3',games[game][0]+' · '+code);
 const note=add('p','Đang tải danh sách bạn bè…');
 note.setAttribute('role','status');
 dialog.onclose=()=>{dialog.remove();if(active===dialog)active=null};
 document.body.append(dialog);dialog.showModal();
 const live=()=>dialog.open&&current();
 try{
  const {arenaSocial}=await import('./room-api.js?v=20261111-xq-pvp-v1');
  const data=await arenaSocial({op:'read'});
  if(!live())return;
  if(!data.joined){note.textContent='Hãy tham gia Cộng đồng MR LEE trước khi mời bạn.';return}
  const friends=data.contacts.filter(c=>c.status==='friend');
  note.textContent=friends.length?'Chọn bạn để gửi mã bàn qua Trò chuyện.':'Chưa có bạn bè đã xác nhận.';
  for(const friend of friends){
   const row=add('button','Mời '+friend.name+(friend.online?' · Online':''));
   const item=crypto.randomUUID();
   row.onclick=async()=>{
    if(row.disabled||!live())return;
    row.disabled=true;
    try{
     const response=await arenaSocial({op:'send',room:friend.id,item,body:message(game,code)});
     if(!live())return;
     if(response.room!==friend.id||response.id!==data.id)throw Error();
     row.textContent='Đã mời '+friend.name;
     note.textContent='Đã gửi mã bàn qua Trò chuyện.';
    }catch{
     row.disabled=false;note.textContent='Chưa xác nhận gửi thành công. Hãy thử lại.';
    }
   };
  }
 }catch{note.textContent='Không tải được danh sách bạn. Hãy kiểm tra kết nối rồi mở lại.'}
}
