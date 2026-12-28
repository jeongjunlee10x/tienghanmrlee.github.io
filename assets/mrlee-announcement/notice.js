/* MR LEE - One ranking announcement per Firebase sign-in on the main page. */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getAuth, onAuthStateChanged, getIdTokenResult } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { firebaseConfig, isFirebaseConfigured } from '../../firebase-config.js';

const ID = 'mrleeRankingAnnouncement';
const NOTICE_ID = 'quest-weekly-20261228';
let activeStorageKey = null;
let lastUserUid = null;
let lastFocused = null;
const store = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key) { try { sessionStorage.setItem(key,'1'); } catch { /* private browsing */ } },
  del(key) { try { sessionStorage.removeItem(key); } catch { /* private browsing */ } }
};

function markup() {
  return `<div class="mrla-card" role="document">
    <div class="mrla-top">
      <button type="button" class="mrla-close" aria-label="Đóng thông báo" title="Đóng thông báo">×</button>
      <div class="mrla-heading"><img class="mrla-logo" alt="Logo MR LEE" src="assets/branding/logo-mrlee.png">
        <div><span class="mrla-eyebrow">Thông báo chính thức · MR LEE</span>
          <h2 id="mrlaTitle">Cập nhật quy chế xếp hạng học viên</h2></div>
      </div>
      <div class="mrla-date">MR LEE Quest · Giờ Việt Nam (UTC+7)</div>
    </div>
    <div class="mrla-content">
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
      <div class="mrla-footer"><span class="mrla-signature">Trân trọng,<br><strong>Ban quản trị TIẾNG HÀN MR LEE</strong></span>
        <button type="button" class="mrla-confirm">Tôi đã đọc thông báo</button></div>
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
    const buttons = [el.querySelector('.mrla-close'),el.querySelector('.mrla-confirm')];
    if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[1].focus(); }
    else if (!event.shiftKey && document.activeElement === buttons[1]) { event.preventDefault(); buttons[0].focus(); }
  });
  return el;
}
function showNotice(storageKey) {
  if (store.get(storageKey)) return;
  const el = getDialog();
  activeStorageKey = storageKey;
  if (!el.hidden) return;
  lastFocused = document.activeElement;
  el.hidden = false;
  document.body.classList.add('mrla-open');
  el.querySelector('.mrla-close').focus();
}
async function bootstrap() {
  if (!isFirebaseConfigured) return;
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const auth = getAuth(app);
    onAuthStateChanged(auth, async user => {
      if (!user) {
        if (activeStorageKey) store.del(activeStorageKey);
        lastUserUid = null;
        activeStorageKey = null;
        const el = document.getElementById(ID);
        if (el && !el.hidden) { el.hidden=true; document.body.classList.remove('mrla-open'); }
        return;
      }
      lastUserUid = user.uid;
      try {
        const token = await getIdTokenResult(user);
        if (auth.currentUser?.uid !== user.uid) return;
        const authTime = token.authTime || String(user.metadata?.lastSignInTime || 'session');
        const key = ['mrlee','notice',NOTICE_ID,user.uid,authTime].join(':');
        showNotice(key);
      } catch (error) { console.warn('[MR LEE Notice] Cannot check sign-in session:',error); }
    });
  } catch(error) {console.warn('[MR LEE Notice] Firebase authentication unavailable:',error);}
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',bootstrap,{once:true});
else bootstrap();
