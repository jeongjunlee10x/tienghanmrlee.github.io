import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {firebaseConfig} from '../../firebase-config.js';
const endpoint='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-quest';
const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index',home=['index','future'].includes(page),board=['bang-diem-tuan-v12','bang-xep-hang'].includes(page);
const auth=getAuth(getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(firebaseConfig));
const base=new URL('../../',import.meta.url),link=p=>new URL(p,base).href;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
host.id='mrleeQuest';
const place=home?document.getElementById('questHome')||document.querySelector('#mrleeNewHome .mr27-section-title'):board?document.querySelector('main'):page==='trung-tam-hoc-vien'?document.querySelector('main'):null;
if(board&&place){place.replaceChildren(host)}else if(place?.id==='questHome')place.replaceWith(host);else if(home&&place)place.before(host);else (place||document.body).prepend(host);
const inline=!!place;
root.innerHTML='<link rel="stylesheet" href="'+link('assets/quest/quest.css')+'"><div id="view"></div><div id="messages" aria-live="polite"></div>';
const $=sel=>root.querySelector(sel);
let state={rows:[]},user,active=board?4:1,open=false,filter='',only=false,pg=0,loading=true,lastDay='',busy=false,pending=[],uid='',error='',timer,first=true;
const localDay=()=>new Date(Date.now()+25200000).toISOString().slice(0,10);
const tabs=['🔥 Điểm danh','🎯 Hôm nay','🏆 Tuần','🎖 Thành tựu','Xếp hạng','Lịch sử'];
const get=k=>{try{return localStorage.getItem('mrquest.'+k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem('mrquest.'+k,v)}catch{}};
const notices=[];
let showing=false;
function notify(message,kind,points){
 notices.push({message,kind,points});
 showNext()
}
function showNext(){
 if(showing||!notices.length||document.hidden||document.documentElement.hasAttribute('data-mr-playing'))return;
 showing=true;
 const {message,kind,points}=notices.shift();
 const panel=$('#messages'),el=document.createElement('div');
 el.notice={message,kind,points};el.className='toast';el.textContent=message;panel.replaceChildren(el);
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(kind){
 el.classList.add('celebrate');
 el.dataset.kind=kind;
 el.setAttribute('role','button');el.tabIndex=0;
 el.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();el.click()}};
 if(motion)el.classList.add('moving');
 el.innerHTML='<div id="prize"><span class="icon">'+(kind==='cup'?'🏆':kind==='gift'?'🎁':'🏅')+'</span></div><strong>'+(points==null?'Xem thử 3D':points?'+'+points+' điểm':'Thành tựu mới')+'</strong>'+esc(message)+'<p><small>Chạm để đóng</small></p>';
 if(motion){
 import('./prize.js').then(m=>{if(el.isConnected)m.prize(el.querySelector('#prize'),kind)}).catch(()=>{});
 const rain=document.createElement("span");rain.className="rain";el.append(rain);
 for(let i=0;i<24;i++){let piece=document.createElement('i');piece.style.cssText='left:'+Math.random()*100+'%;background:'+['#ffc342','#82ffe3','#ff8da1'][i%3]+';animation-delay:'+(Math.random()*.18)+'s';rain.append(piece)}
 }
 if(get('sound')==='on')try{const ctx=new AudioContext(),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(600,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(1200,ctx.currentTime+.13);o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.05,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);o.start();o.stop(ctx.currentTime+.26);o.onended=()=>ctx.close()}catch{}
 if(get('buzz')==='on')try{navigator.vibrate?.(40)}catch{}
 }else if(motion)el.animate([{bottom:'4px'},{bottom:'28px'}],{duration:360});
 if(el.showPopover){el.popover='manual';try{el.showPopover()}catch{el.removeAttribute('popover')}}
 el.onclick=()=>{if(!el.isConnected)return;clearTimeout(timer);el.remove();showing=false;showNext()};
 timer=setTimeout(()=>el.click(),kind?1000:1900)
}
document.addEventListener('visibilitychange',showNext);
document.addEventListener('mrlee:game-mode',e=>{
 if(e.detail.active){
  const el=$('#messages .toast');
  if(el&&showing){clearTimeout(timer);notices.unshift(el.notice);el.remove();showing=false}
 }else showNext();
});
function shareDaily(){
 if(home && uid && state.me)window.dispatchEvent(new CustomEvent('studio:daily',{detail:{uid,day:state.today,me:state.me}}))
}
if(home){
 window.addEventListener('studio:read',shareDaily);
 window.addEventListener('studio:retry',()=>{if(uid&&!loading){loading=true;serial(()=>api('visit'))}});
}
function accept(data){
 const oldRow=$('.row.me[data-place]');
 const oldY=oldRow?.getBoundingClientRect().top;
 const sameWeek=state.week===data.week;
 const prev=state.me;state=data;shareDaily();lastDay=data.today;loading=false;error='';
 const m=data.me;
 if(m){
 // Game completions can arrive through the database trigger between requests.
 const n=[...(m.new||[])];
 const seenKey='seen.'+uid+'.'+data.week;
 let seen;
 try{seen=JSON.parse(sessionStorage.getItem(seenKey))}catch{}
 const history=m.history||[];
 if(Array.isArray(seen)){
   for(let i=n.length-1;i>=0;i--)if(n[i].key&&seen.includes(n[i].key))n.splice(i,1);
 }
 if(Array.isArray(seen)){
   for(const x of history)if(['lesson','quest','login','refund'].includes(x.type)&&!seen.includes(x.key)&&!n.some(y=>y.key===x.key))
     n.push({key:x.key,type:x.type,title:x.name,points:x.delta});
 }
 try{sessionStorage.setItem(seenKey,JSON.stringify(history.map(x=>x.key)))}catch{}
 const badges=prev?(m.badges||[]).filter(x=>!(prev.badges||[]).includes(x)):[];
 const top=m.rank>0&&m.rank<=3&&prev?.rank>3;
 if(n.length||badges.length||top){
   const points=n.reduce((v,r)=>v+r.points,0);
   const goal=m.points>=101&&Math.min(m.previous,prev?.points??m.previous)<101;
   const login=n.some(x=>x.type==='login'),weekly=n.some(x=>x.type==='quest'&&/^w/.test(x.key));
   const title=goal?'Chạm mốc 101 điểm!':top?'Bạn đã vào TOP 3!':weekly?'Hoàn thành nhiệm vụ tuần!':n.some(x=>x.type==='quest')?'Hoàn thành nhiệm vụ!':login?'🔥 Chuỗi '+m.streak+' ngày':n.length?'Hoàn thành bài học':'Mở khóa huy hiệu';
   const kind=goal||top||weekly?'cup':login?'gift':'medal';
   if(window.MRLeeMotion && points>0 && kind==='medal' && !badges.length){
     window.MRLeeMotion.reward(points,title);
   }else if(!home||!login||!document.querySelector("#mrleeNewHome[data-member]"))notify([title,...n.map(x=>x.title),...badges.map(x=>'🏅 '+x)].join(' · '),kind,points)
 }
 }
 if(!root.activeElement?.matches('input,textarea,select')&&!$('details[open]')){
   render();
   const row=$('.row.me[data-place]');
   if(sameWeek&&oldRow&&row&&row.dataset.place!==oldRow.dataset.place&&
      !matchMedia('(prefers-reduced-motion: reduce)').matches){
     const dy=oldY-row.getBoundingClientRect().top;
     if(dy)row.animate?.([{translate:'0 '+Math.max(-160,Math.min(160,dy))+'px'},{translate:'0 0'}],
       {duration:1000,easing:'cubic-bezier(.22,.75,.3,1)'});
   }
 }
}
async function api(action,p={}){
 const who=user,token=who?await who.getIdToken():'';if(who!==user)return;
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({action,p}),signal:AbortSignal.timeout(15000)});
 const d=await r.json();if(!r.ok)throw Object.assign(new Error(d.error||'Chưa đồng bộ.'),{status:r.status});
 if(who===user)accept(d)
}
let chain=Promise.resolve();
function serial(fn){chain=chain.then(fn).catch(e=>{loading=false;if(home&&uid)window.dispatchEvent(new Event("studio:error"));error=e.message||'Chưa kết nối';render()});return chain}
function enqueue(p){
 if(!uid){if(first)pending.push(p);else notify('Đăng nhập và xác minh email để ghi điểm.');return}
 const key='event.'+uid+'.'+crypto.randomUUID();set(key,JSON.stringify({d:lastDay||localDay(),p}));queue.set(key,p);flush()
}
const queue=new Map();
function flush(){
 if(busy||!uid||!queue.size||!navigator.onLine)return;
 busy=true;
 const id=uid;
 serial(async()=>{
 try{
 for(const [k,p] of queue){
 if(id!==uid)break;
 try{await api('study',p)}catch(e){if(e.status!==422)throw e;notify(e.message)}
 queue.delete(k);try{localStorage.removeItem('mrquest.'+k)}catch{}
 }
 }finally{busy=false}
 })
}
window.addEventListener('mrlee-quest',e=>enqueue(e.detail));
window.addEventListener('mrlee:review',e=>{if(e.detail?.answered===11)enqueue({type:'mark',key:String(e.detail.mark),count:11})});
window.addEventListener('mrlee:practice-finished',({detail:d})=>{
 if(!d?.review?.length)return;
 const online=d.examId?.match(/^online-(sc[12])-lan-([1-8])$/),mock=d.examId?.match(/^topik-v11-(.+)$/);
 if(!online&&!mock)return;
 const answers=d.review.map(q=>q.type==='writing'?(q.answerText?.trim()?1:-1):q.selectedIndex);
 if(answers.every(i=>i>=0))enqueue({type:online?'test':'mock',key:online?online[1]+'-'+online[2]:mock[1],answers})
});
onAuthStateChanged(auth,a=>{
 notices.length=0;clearTimeout(timer);showing=false;$('#messages').replaceChildren();
 user=a?.emailVerified?a:null;uid=user?.uid||'';queue.clear();state={rows:[]};lastDay='';loading=true;first=false;render();
 if(uid)try{for(const k of Object.keys(localStorage).filter(k=>k.startsWith('mrquest.event.'+uid+'.'))){const item=JSON.parse(localStorage.getItem(k));if(item.d===localDay())queue.set(k.slice(8),item.p);else localStorage.removeItem(k)}}catch{}
 serial(()=>api(user?'visit':'board'));for(const p of pending)enqueue(p);pending=[];flush()
});
function refresh(){
 if(document.hidden||busy||!navigator.onLine)return;
 if(user&&lastDay!==localDay())serial(()=>api('visit'));
 else if(inline||open||page.includes('game'))serial(()=>api(user?'refresh':'board'));
 flush()
}
window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);setInterval(refresh,45000);
function rankings(){
 const a=state.rows,filtered=a.filter(r=>(!only||r.eligible)&&r.name.toLowerCase().includes(filter.toLowerCase()));
 pg=Math.max(0,Math.min(pg,Math.ceil(filtered.length/20)-1));
 return '<p>Tuần từ '+state.week+' · '+a.length+' học viên · '+a.filter(r=>r.eligible).length+' đủ điều kiện</p><div class="podium">'+[1,0,2].filter(i=>a[i]).map(i=>'<div class="'+(i===0?'winner':'')+'"><strong>'+['🥇','🥈','🥉'][i]+'</strong>'+esc(a[i].name)+'<br><b>'+a[i].points+' điểm</b></div>').join('')+'</div><nav><input id="find" placeholder="Tìm họ tên" value="'+esc(filter)+'"><button data-a="only" class="'+(only?'on':'')+'">Đủ điều kiện</button><button data-a="mine">Hạng của tôi</button></nav>'+
 (filtered.slice(pg*20,pg*20+20).map(r=>'<div data-place="'+Number(r.rank)+'" class="row '+(r.me?'me':'')+'"><b>#'+r.rank+'</b><div>'+esc(r.name)+(r.me?' · Bạn':'')+'<br><small>'+r.lessons+' bài · '+(r.eligible?'Đủ điều kiện':'Chưa đủ điều kiện')+'</small></div><b>'+r.points+' điểm</b></div>').join('')||'<p>Chưa có kết quả.</p>')+
 '<nav><button data-a="prev" '+(!pg?'disabled':'')+'>← Trước</button> Trang '+(pg+1)+' <button data-a="next" '+((pg+1)*20>=filtered.length?'disabled':'')+'>Sau →</button></nav>'
}
function content(m){
 if(active===4)return rankings();
 if(!m)return '<div class="row"><div><b>'+['Đăng nhập mỗi ngày · +5 điểm','Hoàn thành 3 nhiệm vụ · tối đa +5 điểm','6 nhiệm vụ tuần · tối đa +20 điểm','Duy trì chuỗi để mở huy hiệu','','Điểm cá nhân'][active]+'</b><p>Đăng nhập bằng tài khoản đã xác minh email để theo dõi tiến độ.</p></div></div><a href="'+link('dang-nhap.html')+'">Đăng nhập →</a>';
 if(active===0){let now=(m.streak-1)%7+1;return '<h3>Chuỗi '+m.streak+' ngày · Kỷ lục '+m.peak+'</h3><div class="days">'+[5,5,5,10,5,5,10].map((v,i)=>'<div class="'+(i<now?'hit':'')+'"><small>Ngày '+(m.streak-now+i+1)+'</small><span>'+(i<now?'✓':v===10?'🎁':'🪙')+'</span>+'+v+'</div>').join('')+'</div>Chuỗi tiếp tục qua thứ Hai. Vắng một ngày sẽ bắt đầu lại từ ngày 1.'}
 if(active===3)return (m.badges||[]).map(x=>'<span class="badge">🏅 '+esc(x)+'</span>').join('')||'Hoàn thành bài đầu tiên để nhận huy hiệu.';
 if(active===5)return '<button data-a="report">Yêu cầu kiểm tra điểm</button>'+(m.history||[]).map(x=>'<div class="row"><div><small>'+new Date(x.at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+'</small><br>'+esc(x.name)+'</div><b>'+(x.delta>0?'+':'')+x.delta+'</b></div>').join('');
 const tasks=m.tasks.filter(t=>active===1?t.code.startsWith('d'):!t.code.startsWith('d'));
 return '<div class="row"><b>'+tasks.filter(t=>t.done>=t.goal).length+'/'+tasks.length+' nhiệm vụ</b><small id="clock"></small></div>'+tasks.map(t=>'<div class="row"><div><b>'+esc(t.title)+'</b><progress max="'+t.goal+'" value="'+Math.min(t.done,t.goal)+'"></progress><small>'+Math.min(t.done,t.goal)+'/'+t.goal+' · +'+t.reward+' điểm</small></div>'+(t.done>=t.goal?'✓ Hoàn thành':'<a class="go" href="'+esc(link(t.route))+'">Học ngay →</a>')+'</div>').join('')
}
function tick(){if(!$('#clock')||!state.week)return;let end=Date.parse((active===1?state.today:state.week)+'T00:00:00+07:00')+(active===1?1:7)*86400000,seconds=Math.max(0,Math.floor((end-Date.now())/1000));$('#clock').textContent='Làm mới sau '+Math.floor(seconds/3600)+' giờ '+Math.floor(seconds%3600/60)+' phút '+seconds%60+' giây'}
function render(){
 host.toggleAttribute('dark',document.documentElement.dataset.mrleeTheme==='future'||page==='future');
 const m=state.me;
 const out='<article><header><div><small>MR LEE QUEST · '+(state.today||'')+'</small><h2>'+(active===4?'Bảng xếp hạng tuần':'Nhiệm vụ của tôi')+'</h2></div><b>'+(m?'🔥 '+m.streak+' ngày　🪙 '+m.points+' điểm　#'+(m.rank||'–'):'')+'</b>'+(!inline?'<button data-a="close" class="go">Đóng ×</button>':'')+'</header>'+
 (m?'<progress max="101" value="'+m.points+'"></progress><p>'+m.points+'/101 điểm · '+m.lessons+'/30 bài · '+m.days+'/5 ngày học · '+(m.eligible?'Đủ điều kiện xét thưởng':m.points<101?'Còn '+(101-m.points)+' điểm':'Chưa đủ điều kiện')+'</p>':'')+
 '<nav>'+tabs.map((t,i)=>'<button data-a="'+i+'" class="'+(i===active?'on':'')+'">'+t+'</button>').join('')+'</nav>'+
 (error?'<p role="alert">'+esc(error)+' · '+queue.size+' lượt chờ đồng bộ</p>':'')+(loading?'Đang tải…':content(m))+
 '<details><summary>Thể lệ và cài đặt</summary><p>Tuần mới bắt đầu lúc 00:00 thứ Hai theo giờ Việt Nam. Mỗi hoạt động hoàn thành được +1 một lần mỗi tuần. Đăng nhập nhận 5 điểm, ngày 4 và 7 mỗi chu kỳ nhận 10 điểm. Xét thưởng từ 101 điểm, 30 hoạt động, 5 ngày học và không gian lận.</p>'+
 (m?'<label><input type="checkbox" id="consent" '+(m.consent?'checked':'')+'> Đồng ý công khai họ tên đã đăng ký trên bảng xếp hạng. Nếu chưa đủ tuổi, cần có sự đồng ý của người giám hộ.</label>':'')+
 '<nav><button data-a="gift">Thử hộp quà</button><button data-a="medal">Thử huy chương</button><button data-a="cup">Thử cúp</button></nav><nav>'+['sound','buzz'].map((k,i)=>'<button data-a="'+k+'">'+['Âm thanh','Rung'][i]+': '+(enabled(k)?'Bật':'Tắt')+'</button>').join('')+'</nav></details></article>';
 $('#view').innerHTML=inline?out:open?'<div class="panel">'+out+'</div>':'<button class="float" data-a="open">🎯 Nhiệm vụ '+(queue.size?'· '+queue.size+' chờ':'')+'</button>';
 tick();
 if($('#find'))$('#find').oninput=e=>{filter=e.target.value;pg=0;render();$('#find').focus();$('#find').setSelectionRange(filter.length,filter.length)};
 if($('#consent'))$('#consent').onchange=e=>{const yes=e.target.checked;serial(()=>api('consent',{yes}))};
 const badge=document.getElementById('mrleeV12WidgetScore');if(badge&&home)badge.textContent=m?m.points+' điểm tuần này':'Điểm tuần';
 const strip=document.getElementById('rankSlider');
 if(strip&&home){for(const [id,sign] of [['rankPrev',-1],['rankNext',1]]){const b=document.getElementById(id);if(b)b.onclick=()=>strip.scrollBy({left:sign*260,behavior:'smooth'})}}
 if(strip&&home)strip.innerHTML=state.rows.slice(0,10).map(r=>'<a style="margin:6px;display:inline-block;padding:12px" href="'+link('bang-diem-tuan-v12.html')+'">#'+r.rank+' '+esc(r.name)+' · '+r.points+' điểm</a>').join('')||'Chưa có điểm tuần này.';
}
function enabled(k){return get(k)==='on'}
$('#view').onclick=e=>{
 let a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
 if(['cup','gift','medal'].includes(a)){notify('Chế độ xem thử · Không cộng điểm',a,null);return}
 if(/^\d$/.test(a))active=+a;
 if(a==='open'){open=true;refresh()}if(a==='close')open=false;
 if(a==='prev')pg--;if(a==='next')pg++;if(a==='only'){only=!only;pg=0}
 if(a==='mine'){filter='';only=false;pg=Math.floor(((state.me?.rank||1)-1)/20)}
 if(a==='report'){const body=prompt('Mô tả điểm cần kiểm tra. Không gửi thông tin nhạy cảm.');if(body?.trim())serial(async()=>{await api('request',{body});notify('Đã gửi yêu cầu kiểm tra điểm.')})}
 if(['sound','buzz'].includes(a))set(a,enabled(a)?'off':'on');
 render();if(['sound','buzz'].includes(a))$('details').open=true;
 if(a==='mine')$('.me')?.scrollIntoView({block:'center'})
};
setInterval(tick,1000);render();
