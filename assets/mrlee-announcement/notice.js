/* MR LEE - One ranking announcement per Firebase sign-in on the main page. */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { firebaseConfig, isFirebaseConfigured } from '../../firebase-config.js';

const ID = 'mrleeRankingAnnouncement';
const NOTICE_ID = 'quest-weekly-20261228';
let activeStorageKey = null;
let lastUserUid = null;
let lastFocused = null;
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key) { try { localStorage.setItem(key,'1'); } catch { /* private browsing */ } },
  del(key) { try { localStorage.removeItem(key); } catch { /* private browsing */ } }
};

function markup() {
  return `<div class="mrla-card" role="document">
    <div class="mrla-top">
      <button type="button" class="mrla-close" aria-label="Đóng thông báo" title="Đóng thông báo">×</button>
      <div class="mrla-heading"><img class="mrla-logo" alt="Logo MR LEE" src="assets/branding/logo-mrlee.png">
        <div><span class="mrla-eyebrow">Thông báo chính thức · MR LEE</span>
          <h2 id="mrlaTitle">Chào mừng bạn trở lại</h2></div>
      </div>
      <div class="mrla-date">MR LEE Quest · Giờ Việt Nam (UTC+7)</div>
    </div>
    <div class="mrla-content">
      <div class="daily-summary" aria-live="polite"></div>
      <div class="daily-news"></div>
      <details><summary>Quy chế xếp hạng học viên</summary>
      <p>Mở <strong>Nhiệm vụ của tôi</strong> trên trang chủ để xem điểm, nhiệm vụ và lịch sử cá nhân.</p>
      <div class="mrla-steps">
        <div class="mrla-step"><b>Đăng nhập</b><span>Nhận 5 điểm mỗi ngày. Ngày 4 và 7 của chuỗi nhận 10 điểm thay cho 5.</span></div>
        <div class="mrla-step"><b>Học tập</b><span>Mỗi hoạt động hoàn thành nhận 1 điểm một lần mỗi tuần. Nhiệm vụ có thưởng riêng.</span></div>
        <div class="mrla-step"><b>00:00 thứ Hai</b><span>Điểm tuần về 0. Chuỗi ngày liên tiếp và lịch sử vẫn được giữ.</span></div>
      </div>
      <div class="mrla-prizes"><h3>🏆 Điều kiện xét thưởng</h3>
        <p>Đạt từ <strong>101 điểm</strong>, hoàn thành ít nhất 30 hoạt động trong ít nhất 5 ngày học của tuần và không vi phạm gian lận đã xác minh.</p>
      </div>
      <div class="mrla-note">Quản trị viên duyệt kết quả sau khi chốt tuần. Họ tên chỉ hiển thị công khai khi bạn đồng ý trong Thể lệ và cài đặt. <a href="quy-tac-diem-mrlee.html">Xem quy tắc điểm</a></div>
      </details><div class="mrla-footer"><span class="mrla-signature">Trân trọng,<br><strong>Ban quản trị TIẾNG HÀN MR LEE</strong></span>
        <button type="button" class="mrla-confirm">Bắt đầu học</button></div>
    </div>
  </div>`;
}
function getDialog() {
  let el = document.getElementById(ID);
  if (el) return el;
  el = document.createElement('section');
  el.id = ID;
  el.hidden = true;
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-labelledby','mrlaTitle');
  el.innerHTML = markup();
  document.body.append(el);
  const dismiss = () => {
    if (el.hidden) return;
    if (activeStorageKey) store.set(activeStorageKey);
    el.hidden = true;
    document.body.classList.remove('mrla-open');
    if (lastFocused && lastFocused.isConnected) lastFocused.focus();
  };
  el.querySelector('.mrla-close').addEventListener('click',dismiss);
  el.querySelector('.mrla-confirm').addEventListener('click',dismiss);
  el.addEventListener('keydown',event=>{
    if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    if (event.key !== 'Tab' || el.hidden) return;
    const buttons = [...el.querySelectorAll('button,summary,a')].filter(b=>b.getClientRects().length);
    if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[1].focus(); }
    else if (!event.shiftKey && document.activeElement === buttons[1]) { event.preventDefault(); buttons[0].focus(); }
  });
  return el;
}
const home=document.querySelector('#mrleeNewHome');
let member,latest,failed=false;
const dayVN=()=>new Date(Date.now()+25200000).toISOString().slice(0,10);
function update(){
 const el=getDialog(),box=el.querySelector('.daily-summary');
 box.replaceChildren();
 const add=(tag,text,parent=box)=>{
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 };
 el.querySelector('#mrlaTitle').textContent='Xin chào, '+(member.displayName||'bạn')+'!';
 const news=el.querySelector('.daily-news');
 news.replaceChildren();
 const unread=[...document.querySelectorAll('.mrlee-live-item[data-unread=true] b')];
 if(unread.length)add('p','Thông báo mới · '+unread.slice(0,3).map(x=>x.textContent).join(' • '),news);
 const lesson=document.querySelector('a[data-last-lesson]:not([hidden])');
 if(lesson&&lesson.href&&new URL(lesson.href).origin===location.origin)add('a',lesson.textContent,news).href=lesson.href;
 if(!member.emailVerified){add('p','Xác minh email để điểm danh và ghi điểm.');return}
 const m=latest?.me,day=latest?.day;
 const login=m?.history?.find(x=>x.type==='login'&&x.day===day);
 if(!login||failed){
  add('p',failed?'Chưa xác nhận được điểm danh.':'Đang đồng bộ điểm danh…');
  add('button','Điểm danh hôm nay').onclick=e=>{e.target.disabled=true;window.dispatchEvent(new Event('studio:retry'))};
  return;
 }
 const tasks=(m.tasks||[]).filter(t=>t.code.startsWith('d'));
 const result=add('strong','✓ Đã điểm danh hôm nay · +'+login.delta+' điểm');
 if(m.new?.some(x=>x.type==='login'))result.className='daily-reward';
 add('div',m.streak+' ngày liên tiếp · '+m.points+' điểm tuần · '+tasks.filter(t=>t.done>=t.goal).length+'/'+tasks.length+' nhiệm vụ');
 const week=add('div','');week.className='daily-week';
 for(let n=6;n>=0;n--){
  const date=new Date(Date.parse(day+'T00:00:00Z')-n*86400000).toISOString().slice(0,10);
  const hit=n<m.streak||m.history.some(x=>x.type==='login'&&x.day===date);
  const cell=add('span',date.slice(8)+'/'+date.slice(5,7)+(hit?' ✓':' –'),week);
  if(hit)cell.className='present';
 }
 add('small','7 ngày gần nhất · Dấu – khi chưa có xác nhận');
}
function show(force=false){
 if(!member)return;
 const key=[NOTICE_ID,member.uid,latest?.day||dayVN()].join(':');
 const el=getDialog();
 if(!force&&el.hidden&&store.get(key))return;
 activeStorageKey=key;update();
 if(!el.hidden)return;
 lastFocused=document.activeElement;
 el.hidden=false;document.body.classList.add('mrla-open');
 el.querySelector('.mrla-card').scrollTop=0;
 el.querySelector('.mrla-close').focus();
}
window.addEventListener('studio:open',()=>{show(true);window.dispatchEvent(new Event('studio:read'))});
window.addEventListener('studio:daily',({detail})=>{
 if(!member||detail.uid!==member.uid)return;
 latest=detail;failed=false;show();
});
window.addEventListener('studio:error',()=>{failed=true;if(member&&!getDialog().hidden)update()});
if(isFirebaseConfigured&&home){
 const auth=getAuth(getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(firebaseConfig));
 onAuthStateChanged(auth,user=>{
  document.getElementById(ID)?.remove();document.body.classList.remove('mrla-open');
  latest=null;failed=false;activeStorageKey=null;member=user;
  home.toggleAttribute('data-member',!!user);
  if(!user)return;
  show();window.dispatchEvent(new Event('studio:read'));
 });
 const watch=new MutationObserver(records=>{
  if(member&&!getDialog().hidden&&records.some(r=>r.target.closest?.('[data-last-lesson],#mrlee-live-count')))update();
 });
 watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
}
