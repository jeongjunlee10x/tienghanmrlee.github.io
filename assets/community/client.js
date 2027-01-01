import {invitePath} from '/assets/arena/friend-invite.js';
import {getApps,initializeApp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {firebaseConfig} from '/firebase-config.js';
const auth=getAuth(getApps()[0]||initializeApp(firebaseConfig));
const $=s=>document.getElementById(s),txt=$('composer').querySelector('textarea');
const endpoint='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-social';
const note=s=>$('notice').textContent=s;
const el=(t,v,c='')=>{const n=document.createElement(t);n.textContent=v;n.className=c;return n};
const button=(v,f,c)=>{const b=el('button',v,c);b.onclick=f;return b};
let user=null,data=null,room='',page={},busy=false,seq=0,last='',pending=null;
const errors={audience:'Không thể đổi người xem. Hãy làm mới bảng tin.',pilot:'Cộng đồng đang thử nghiệm với tài khoản được cấp quyền.',limit:'Bạn thao tác quá nhanh. Hãy chờ một phút.',invite:'Mã không hợp lệ hoặc không thể kết bạn.',content:'Vui lòng bỏ liên kết, email và số điện thoại.'};
const tabs=['#feed','#friends','#alerts','#chat'];
if(!location.hash&&tabs.includes(sessionStorage.getItem('mr-tab')))history.replaceState(null,'',sessionStorage.getItem('mr-tab'));
sessionStorage.removeItem('mr-tab');
const current=()=>tabs.includes(location.hash)?location.hash:'#feed';
let tab=current(),chat=tab==='#chat',targetRoom='',replyDraft=null;
const comment=$('commentText');
function clearReply(){comment.value='';replyDraft=null}
function badge(n,alerts=0){
 dispatchEvent(new CustomEvent('mr-unread',{detail:n}));
 dispatchEvent(new CustomEvent('mr-social-alerts',{detail:alerts}));
}
const audience=$('audience');
const publicHint='Mọi thành viên đã đăng nhập và tham gia cộng đồng MR LEE đều có thể xem bài viết và biệt danh của bạn.';
function explain(){
 $('audienceHint').hidden=audience.value!=='public';$('audienceHint').textContent=publicHint;
}
function friendsOnly(){audience.value='friends';explain()}
audience.onchange=explain;
let people=[];
const searchText=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim();
function showPeople(){
 const list=$('people'),top=list.scrollTop;
 const q=searchText($('peopleQuery').value);
 const matches=people.filter(person=>searchText(person.name).includes(q));
 $('peopleCount').textContent=(q?matches.length+'/':'')+people.length+' người';
 list.replaceChildren();
 if(!matches.length)list.append(el('small',q?'Không tìm thấy tên phù hợp.':'Chưa có tài khoản khác.'));
 for(const person of matches){
  const row=el('div','','person'),actions=el('div','','personActions');
  const words=person.name.trim().split(/\s+/);
  const initials=(words.length>1?words[0][0]+words.at(-1)[0]:words[0].slice(0,2)).toUpperCase();
  const avatar=el('span',initials,'initials');avatar.setAttribute('aria-hidden','true');
  row.append(avatar,el('strong',person.name),actions);
  const handle=person.handle,target=person.person;
  if(!data)actions.append(button('Tham gia',()=>{$('signup').querySelector('input').focus()}));
  else if(person.state==='friend')actions.append(el('small','Bạn bè'),button('Nhắn tin',()=>{targetRoom=target;location.hash='chat'}));
  else if(person.state==='received')actions.append(button('Chấp nhận',()=>run('accept',{target},'Đã kết bạn.'),'primary'),button('Từ chối',()=>run('remove',{target},'Đã từ chối.')));
  else if(person.state==='sent')actions.append(el('small','Đã gửi lời mời'),button('Thu hồi',()=>run('cancelRequest',{handle},'Đã thu hồi lời mời.')));
  else actions.append(button('Kết bạn',()=>run('connect',{handle},'Đã gửi lời mời kết bạn.'),'primary'));
  list.append(row);
 }
 list.scrollTop=top;
}
$('peopleQuery').oninput=()=>{$('people').scrollTop=0;showPeople()};
function directory(result){
 const active=tab==='#friends'&&Array.isArray(result?.directory);
 $('findPeople').hidden=!active;
 people=active?result.directory:[];
 if(active)showPeople();else $('people').replaceChildren();
}
function reset(){
 directory(null);$('peopleQuery').value='';
 clearReply();targetRoom='';
 $('alerts').replaceChildren();$('comments').replaceChildren();$('alertCount').hidden=true;
 friendsOnly();
 badge(0);
 clearPair();
 data=null;room='';page={};last='';pending=null;txt.value='';
 for(const id of ['me','contacts','stream','title','code','sync'])$(id).replaceChildren();
 for(const id of ['join','workspace','retry','login'])$(id).hidden=true;
 for(const id of ['signup','rename','request'])$(id).reset();
}
// A background read must not lock the send, comment or navigation controls.
let background=null,pollTimer=null;
function cancelRead(){
 background?.abort();
 background=null;
}
function scheduleRead(){
 clearTimeout(pollTimer);
 if(!user||!data||document.hidden||!navigator.onLine||page.before||page.until)return;
 pollTimer=setTimeout(refresh,room?3000:15000);
}
async function run(op='read',extra={},success='',quiet=false){
 if(!user)return false;
 if(busy){if(!quiet)note('Đang đồng bộ, vui lòng thử lại sau giây lát.');return false}
 if(quiet&&background)return false;
 if(!quiet)cancelRead();
 clearTimeout(pollTimer);
 const version=seq,controller=new AbortController();
 if(quiet)background=controller;
 else busy=true;
 const currentRequest=()=>version===seq&&(!quiet||background===controller);
 const deadline=setTimeout(()=>controller.abort(),15000);
 try{
  const token=await user.getIdToken();
  if(!currentRequest())return false;
  const payload={op,...page,...extra,tab:tab.slice(1),active:document.hidden?'no':'yes'};
  if(room)payload.room=room;
  const r=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal,cache:'no-store'});
  const result=await r.json();
  if(!currentRequest())return false;
  if(!r.ok||result.error){
   if([401,403].includes(r.status)){reset();$('login').hidden=false}
   note(errors[result.error]||'Không thể thực hiện. Kiểm tra phiên đăng nhập, mã và nội dung.');
   return false;
  }
  $('retry').hidden=true;
  if(!result.joined){reset();$('join').hidden=false;directory(result);note(success);return true}
  const changed=JSON.stringify(result);
  if(room&&!result.room){txt.value='';pending=null;page={}}
  data=result;room=result.room||'';
  if(changed!==last||!quiet)render();
  last=changed;
  $('sync').textContent='Đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN')+(page.before?' · Đang xem nội dung cũ':'');
  if(!quiet)note(success);
  return true;
 }catch{
  if(currentRequest()){note('Không thể kết nối. Nội dung chưa gửi vẫn ở ô soạn.');$('retry').hidden=false}
  return false;
 }finally{
  clearTimeout(deadline);
  if(currentRequest()){
    if(quiet)background=null;
    else busy=false;
    scheduleRead();
  }
 }
}
function switchTo(id='',next={}){
 if(busy||(txt.value||comment.value)&&!confirm('Bỏ nội dung đang soạn để chuyển trang?'))return;
 clearReply();txt.value='';pending=null;friendsOnly();page=next;room=id;last='';
 $('workspace').hidden=true;run();
}
function layout(){
 const adding=tab==='#friends',alerts=tab==='#alerts',feed=tab==='#feed',detail=feed&&!!page.focus;
 $('heading').textContent=chat?'Trò chuyện':'Bảng tin';
 $('socialTabs').hidden=chat;
 for(const a of $('socialTabs').children){
  if(a.hash===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 $('friends').hidden=!chat&&!adding;
 $('audienceBox').hidden=chat;
 $('workspace').style.gridTemplateColumns=chat?'':'1fr';
 $('contentPane').classList.toggle('feed',feed&&!detail);
 $('feed').hidden=!chat||!room;
 $('title').hidden=!chat;
 $('backNews').hidden=!detail;
 $('thread').hidden=adding||alerts||(chat&&!room);
 $('composer').hidden=detail;
 $('discussion').hidden=!detail;
 $('alerts').hidden=!alerts;
}
$('login').onclick=()=>sessionStorage.setItem('mr-tab',tab);
layout();
function route(){
 if(busy){setTimeout(route,100);return}
 const next=current();
 if(next===tab)return;
 if((txt.value||comment.value)&&!confirm('Bỏ nội dung đang soạn?')){location.replace(tab);return}
 txt.value='';clearReply();tab=next;chat=tab==='#chat';
 const nextRoom=targetRoom;targetRoom='';
 directory(null);if(data)switchTo(chat?nextRoom:'',{});else{layout();if(user&&tab==='#friends')run()}
 scrollTo(0,0);
}
addEventListener('hashchange',route);
function openPost(item){
 if(busy)return;
 if(tab!=='#feed'){
  tab='#feed';chat=false;history.pushState(null,'','#feed');dispatchEvent(new Event('mr-social-tab'));
 }
 switchTo('',{focus:item});scrollTo(0,0);
}
$('backNews').onclick=()=>switchTo();
$('socialTabs').firstElementChild.onclick=()=>{if(tab==='#feed'&&data)switchTo()};
$('commentForm').onsubmit=async e=>{
 e.preventDefault();
 const body=comment.value.trim(),focus=page.focus;
 if(!focus||busy||!body)return;
 if(!replyDraft||replyDraft.body!==body)replyDraft={reply:crypto.randomUUID(),body};
 const draft=replyDraft;
 page={focus};
 if(await run('comment',draft)&&draft===replyDraft&&comment.value.trim()===body)clearReply();
};
$('newReplies').onclick=()=>switchTo('',{focus:page.focus});
$('oldReplies').onclick=()=>{
 const r=data.replies[29];switchTo('',{focus:page.focus,until:r.sent,lastReply:r.id});
};
function activity(){
 const n=data.alertCount||0;
 $('alertCount').hidden=!n;$('alertCount').textContent=n>=50?'50+':String(n);
 const alerts=$('alerts');alerts.replaceChildren();
 if(tab==='#alerts'){
  if(!data.alerts?.length)alerts.append(el('p','Chưa có lượt thích hoặc bình luận mới.','panel'));
  for(const event of data.alerts||[]){
   const b=button(event.name+(event.kind==='like'?' đã thích':' đã bình luận về')+' bài viết của bạn',()=>openPost(event.post));
   b.append(el('small',event.excerpt+' · '+new Date(event.sent).toLocaleString('vi-VN')));
   alerts.append(b);
  }
 }
 const list=$('comments');list.replaceChildren();
 if(!page.focus)return;
 $('discussion').hidden=!data.entries.length;
 const replies=data.replies||[];
 $('oldReplies').hidden=replies.length<=30;$('newReplies').hidden=!page.until;
 for(const r of replies.slice(0,30)){
  const box=el('div','','panel');
  box.append(el('strong',r.name),el('small',' · '+new Date(r.sent).toLocaleString('vi-VN')),el('p',r.body,'copy'));
  if(r.author===data.id||data.entries[0]?.author===data.id)box.append(button('Xóa bình luận',()=>confirm('Xóa bình luận này?')&&run('removeComment',{reply:r.id})));
  list.append(box);
 }
}
function render(){
 layout();activity();directory(data);
 badge(data.contacts.reduce((n,c)=>n+Number(c.unread||0),0),
  Number(data.alertCount||0)+data.contacts.filter(c=>c.status==='received').length);
 $('join').hidden=true;$('workspace').hidden=false;
 $('me').textContent=data.name;
 $('code').textContent=data.invite;
 $('privacy').textContent=data.visible?'Ẩn trạng thái hoạt động':'Bật hiển thị online';
 const peer=data.contacts.find(c=>c.id===room);
 $('feed').setAttribute('aria-pressed',String(!peer));
 $('title').textContent=peer?'Trò chuyện · '+peer.name:chat?'Chọn bạn để nhắn tin':'Tạo bài viết';
 txt.placeholder=peer?'Viết tin nhắn…':'Hôm nay bạn học được gì?';
 $('send').textContent=peer?'Gửi tin':'Đăng bài';
 const list=$('contacts');list.replaceChildren();
 if(!data.contacts.length)list.append(el('small','Chưa có kết nối. Chọn Thêm bạn bè trên Bảng tin hoặc nhập mã kết bạn.'));
 for(const c of data.contacts){
  const box=el('section',''),row=el('div','','row');
  const status={sent:'Đã gửi lời mời',received:'Mời bạn kết bạn',blocked:'Đã chặn',friend:c.online===null?'Bạn bè':c.online?'🟢 Online':'⚪ Offline'};
  box.append(el('strong',c.name+(c.unread?' · '+c.unread+' tin mới':'')),el('p',status[c.status],'quiet'),row);
  const act=(op,label,ask=false)=>button(label,()=>{if(!ask||confirm(label+' · '+c.name+'?'))run(op,{target:c.id})});
  if(c.status==='friend')row.append(button('Nhắn tin',()=>{if(!chat){targetRoom=c.id;location.hash='chat';return}switchTo(c.id);if(innerWidth<800)setTimeout(()=>$('title').scrollIntoView(),500)},'primary'));
  if(c.status==='friend')for(const [kind,name] of [['quiz','Thách đấu'],...(location.hostname==='127.0.0.1'?[['audio','Gọi thoại']]:[])])row.append(button(name,()=>startPair(kind,c.id)));
  if(c.status==='received')row.append(act('accept','Chấp nhận'));
  if(c.status==='blocked')row.append(act('unblock','Bỏ chặn',true));
  else row.append(act('remove',c.status==='friend'?'Hủy kết bạn':c.status==='sent'?'Hủy mời':'Từ chối',true),act('block','Chặn',true));
  list.append(box);
 }
 const stream=$('stream'),top=stream.scrollTop;stream.replaceChildren();
 if((chat&&!peer)||tab==='#alerts'||tab==='#friends')return;
 if(!data.entries.length)stream.append(el('p',peer?'Hãy bắt đầu bằng một lời chào.':page.focus?'Bài viết không còn khả dụng.':'Chưa có bài viết.','panel'));
 for(const e of data.entries){
  const own=e.author===data.id,article=el('article','',own?'mine':''),row=el('div','','row');
  article.append(el('strong',e.name+'  '),el('time',new Date(e.sent).toLocaleString('vi-VN')),el('p',e.body,'copy'),row);
  const path=peer&&!own&&invitePath(e.body);
  if(path)row.append(button('Vào bàn',()=>{
   if(confirm('Vào bàn bằng mã trong tin nhắn? Hãy kiểm tra mức G trước khi sẵn sàng.'))location.assign(path);
  },'primary'));
  const item=e.id;
  if(!room){
   const published=e.audience==='public';
   article.insertBefore(el('div',published?'Công khai':'Bạn bè',published?'scope public':'scope'),article.firstChild);
   if(own)row.append(button(published?'Chỉ bạn bè':'Chuyển sang công khai',()=>{
    const prompt=published?'Giới hạn bài này cho bạn bè đã xác nhận?':publicHint+' Chuyển bài này sang công khai?';
    if(confirm(prompt))run('audience',{item,audience:published?'friends':'public'},'Đã cập nhật người xem.');
   }));
  }
  if(!room)row.append(button((e.liked?'♥ Đã thích · ':'♡ Thích · ')+e.likes,()=>run(e.liked?'unlike':'like',{item}),e.liked?'primary':''));
  if(!room&&!page.focus)row.append(button('Bình luận',()=>openPost(item)));
  row.append(own?button('Xóa',()=>confirm('Xóa nội dung này?')&&run('delete',{item}),'danger'):button('Báo cáo',()=>confirm('Gửi nội dung này cho người kiểm duyệt?')&&run('report',{item},'Đã gửi báo cáo.')));
  stream.append(article);
 }
 stream.scrollTop=last?top:0;
 $('more').hidden=data.entries.length<25;$('latest').hidden=!page.before;
}
function theme(dark){
 document.documentElement.dataset.mrleeTheme=dark?'future':'fresh';
 document.body.classList.toggle('dark',dark);$('theme').textContent=dark?'Fresh':'Future';
}
theme(document.documentElement.dataset.mrleeTheme==='future');
$('theme').onclick=()=>theme(!document.body.classList.contains('dark'));
$('feed').onclick=()=>switchTo();
$('latest').onclick=()=>switchTo(room);
$('more').onclick=()=>{const e=data.entries.at(-1);switchTo(room,{before:e.sent,cursor:e.id})};
$('retry').onclick=$('refresh').onclick=()=>run();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(data.invite);note('Đã sao chép mã.')}catch{note('Chọn mã để sao chép thủ công.')}};
$('rotate').onclick=()=>confirm('Vô hiệu hóa mã cũ?')&&run('rotate');
$('privacy').onclick=()=>run('privacy',{visible:!data.visible});
$('erase').onclick=()=>confirm('Xóa hồ sơ cộng đồng, quan hệ, bài và tin bạn gửi? Báo cáo kiểm duyệt vẫn được giữ. Tài khoản học tập không thay đổi.')&&run('erase',{},'Đã xóa hồ sơ cộng đồng.');
for(const [form,op] of [['signup','join'],['rename','rename'],['request','request']]){
 $(form).onsubmit=async e=>{e.preventDefault();const input=$(form).querySelector('input'),value=input.value.trim();if(await run(op,{[op==='request'?'invite':'body']:value})&&input.value.trim()===value)input.value=''};
}
$('composer').onsubmit=async e=>{
 e.preventDefault();if(busy||page.focus||!['#chat','#feed'].includes(tab)||chat!==Boolean(room)||!txt.value.trim())return;
 const body=txt.value,scope=room?null:audience.value;
 if(scope==='public'&&!confirm(publicHint+' Đăng công khai?'))return;
 if(!pending||pending.body!==body||pending.room!==room||pending.scope!==scope)pending={body,room,scope,item:crypto.randomUUID()};
 const sent=pending;page={};last='';
 if(await run(room?'send':'post',{item:sent.item,body,...(scope?{audience:scope}:{})})&&pending===sent){if(txt.value===body)txt.value='';friendsOnly();pending=null}
};
let pair=null,pc=null,stream=null,locked=false,tick=null,displayed="",generation=0,connecting=null;
onAuthStateChanged(auth,u=>{
 cancelRead();clearTimeout(pollTimer);seq++;busy=false;reset();user=u?.emailVerified?u:null;
 if(user)run();else{$('login').hidden=false;note('Đăng nhập bằng tài khoản MR LEE đã xác minh email.')}
});
function refresh(){if(!document.hidden&&user&&data&&!page.before&&!page.until)run('read',{},'',true)}
function suspendReads(){clearTimeout(pollTimer);cancelRead()}
document.addEventListener('visibilitychange',()=>document.hidden?suspendReads():refresh());
window.addEventListener('offline',suspendReads);
window.addEventListener('online',refresh);
window.addEventListener('pagehide',suspendReads);
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
function clearPair(){
 generation++;clearTimeout(connecting);clearTimeout(tick);tick=null;
 if(pc){pc.onconnectionstatechange=null;pc.close();pc=null}
 stream?.getTracks().forEach(t=>t.stop());stream=null;pair=null;displayed='';
 $('session').replaceChildren();$('session').hidden=true;
}
async function signal(op,args={}){
 const v=seq,token=await user.getIdToken();
 if(v!==seq)throw Error();
 const res=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op,...args}),signal:AbortSignal.timeout(12000),cache:'no-store'});
 if(v!==seq||!res.ok)throw Error();
 const result=await res.json();
 if(v!==seq)throw Error();
 if(result.error)throw Error(result.error);
 return result;
}
async function media(kind,offer){
 const id=generation;
 const tracks=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
 if(id!==generation){tracks.getTracks().forEach(t=>t.stop());throw Error()}
 stream=tracks;
 const conn=pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
 for(const t of stream.getTracks())conn.addTrack(t,stream);
 conn.ontrack=e=>{const remote=$('remote');if(remote)remote.srcObject=e.streams[0]};
 conn.onconnectionstatechange=()=>{
  if(conn!==pc)return;
  if(conn.connectionState==='connected')clearTimeout(connecting);
  if(conn.connectionState==='failed'){note('Không kết nối được giữa hai mạng.');endPair();return}
  if($('connection'))$('connection').textContent=conn.connectionState==='connected'?'Đã kết nối':'Đang kết nối…';
 };
 if(offer)await conn.setRemoteDescription({type:'offer',sdp:offer});
 await conn.setLocalDescription(offer?await conn.createAnswer():await conn.createOffer());
 if(conn.iceGatheringState!=='complete')await new Promise(resolve=>{
  const timer=setTimeout(resolve,4500);
  conn.onicegatheringstatechange=()=>{if(conn.iceGatheringState==='complete'){clearTimeout(timer);resolve()}};
 });
 if(!/^a=candidate:/m.test(conn.localDescription.sdp))throw Error('network');
 return conn.localDescription.sdp;
}
function schedule(){
 clearTimeout(tick);
 if(data&&(!document.hidden||pair))tick=setTimeout(()=>step('check'),pair?2500:15000);
}
async function step(op,args={}){
 if(locked||!data)return;
 const v=generation;locked=true;
 try{
  if(op==='start'&&args.kind!=='quiz')args.sdp=await media(args.kind);
  if(op==='pickUp'&&pair.kind!=='quiz')args.sdp=await media(pair.kind,pair.sdp);
  if(v!==generation)return;
  const result=await signal(op,args);
  if(v!==generation)return;
  if(!result.id){if(pc&&!pair)clearPair();if(pair){note('Phiên đã kết thúc.');clearPair()}return}
  if(pair&&pair.id!==result.id)clearPair();
  pair=result;
  if(pair.live&&pc&&pair.host&&!pc.remoteDescription&&pair.sdp)await pc.setRemoteDescription({type:'answer',sdp:pair.sdp});
  showPair();
 }catch(e){
  if(v!==generation)return;
  if(op!=='check'||pair){
   note(e.message==='network'?'Mạng này không có đường kết nối trực tiếp. Đã tắt micro.':e.message==='busy'?'Một người đang bận.':e.message==='limit'?'Hãy chờ trước khi mời tiếp.':'Không thể kết nối. Kiểm tra mạng và quyền thiết bị.');
   if(pair&&pc)signal('end',{sid:pair.id}).catch(()=>{});
   clearPair();
  }
 }finally{locked=false;schedule()}
}
function startPair(kind,target){
 if(pair||locked){note('Đang có phiên khác.');return}
 if(kind!=='quiz'&&!confirm('Thử nghiệm gọi trực tiếp trên cùng mạng. Địa chỉ mạng có thể được chia sẻ với bạn học. Tiếp tục?'))return;
 step('start',{kind,target});
}
function endPair(){
 const id=pair?.id;
 clearPair();
 if(id)signal('end',{sid:id}).catch(()=>note('Đã ngắt trên thiết bị. Chưa xác nhận với máy chủ.')).finally(schedule);
}
function showPair(){
 const panel=$('session'),sid=pair.id;
 const key=JSON.stringify([sid,pair.live,pair.position,pair.other]);
 if(key===displayed)return;displayed=key;
 const name=data.contacts.find(c=>c.id===pair.peer)?.name||'Bạn học';
 const title={audio:'Gọi thoại',quiz:'Thử thách 5 từ'}[pair.kind];
 panel.hidden=false;
 panel.replaceChildren(el('h2',title+' · '+name));
 const row=el('div','','row');
 if(!pair.live){
  panel.append(el('p',pair.host?'Đang chờ trả lời…':pair.kind==='quiz'?'Hai phút để làm bài. Trận luyện tập không cộng thưởng.':'Gọi trực tiếp. Bạn học có thể thấy địa chỉ mạng của bạn.'));
  if(!pair.host)row.append(button('Nhận lời',()=>step('pickUp',{sid}),'primary'));
 }else if(pair.kind==='quiz'){
  panel.append(el('p','Bạn đã trả lời '+pair.position+'/5 · Đối thủ '+pair.other+'/5'));
  if(pair.question){
   panel.append(el('h2',pair.question[0]));
   const position=String(pair.position);
   pair.question.slice(1).forEach((v,i)=>row.append(button(v,()=>step('choose',{sid,position,choice:String(i+1)}))));
  }else panel.append(el('p',pair.mine===undefined?'Chờ bạn hoàn thành…':'Kết quả của bạn '+pair.mine+'/5 · Đối thủ '+pair.theirs+'/5'));
 }else if(pc){
  const current=pc;
  connecting=setTimeout(()=>{
   if(pc===current&&pc.connectionState!=='connected'){note('Cuộc gọi hết thời gian kết nối. Hãy thử lại trên cùng mạng.');endPair()}
  },20000);
  const state=el('p',pc.connectionState==='connected'?'Đã kết nối':'Đang kết nối…');state.id='connection';
  const remote=el('audio','');remote.autoplay=true;remote.playsInline=true;remote.id='remote';remote.style.width='100%';remote.hidden=pair.kind==='audio';
  const inbound=pc.getReceivers().map(r=>r.track).filter(Boolean);
  remote.srcObject=new MediaStream(inbound);
  panel.append(state,remote);
  for(const t of stream.getTracks()){
   const label=t.kind==='audio'?'micro':'camera';
   const b=button('Tắt '+label,()=>{t.enabled=!t.enabled;b.textContent=(t.enabled?'Tắt ':'Bật ')+label});row.append(b);
  }
  row.append(button('Phát âm thanh',()=>remote.play().catch(()=>note('Thiết bị chưa cho phép phát âm thanh.'))));
 }else panel.append(el('p','Cuộc gọi đã mở ở phiên khác.'));
 row.append(button(!pair.live&&!pair.host?'Từ chối':'Kết thúc',endPair,'danger'));
 panel.append(row);
}
setInterval(()=>{if(data&&!document.hidden&&!tick&&!locked)step('check')},3500);
window.addEventListener('pagehide',()=>{if(pair)endPair();else clearPair()});
