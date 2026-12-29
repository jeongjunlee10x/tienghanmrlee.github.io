/**
 * TIẾNG HÀN MR LEE — Cổng giao diện Firebase Authentication.
 * Yêu cầu email đã xác minh, chuyển tới trang đăng nhập khi chưa đủ điều kiện.
 * CẢNH BÁO: Mã này KHÔNG bảo vệ nguồn HTML/PDF được GitHub Pages phát công khai.
 * Dữ liệu riêng phải lưu trong Firestore với Security Rules máy chủ.
 */
const rootURL = new URL('./', import.meta.url);
const loginURL = new URL('dang-nhap.html', rootURL);
let done = false;

function requestedPage() {
  const here = new URL(location.href);
  if (here.origin !== rootURL.origin || !here.pathname.startsWith(rootURL.pathname)) return 'index.html';
  // Chỉ đưa về các trang HTML trong thư mục gốc, tránh open redirect.
  const slug = here.pathname.slice(rootURL.pathname.length);
  const page = /^[a-z\d_-]+$/i.test(slug) ? slug + '.html' : slug;
  if (!/^[a-z\d_-]+\.html$/i.test(page)) return 'index.html';
  return page + here.search + here.hash;
}
loginURL.searchParams.set('next', requestedPage());

function unblock() {
  document.getElementById('mrlee-auth-hide')?.remove();
  document.documentElement.dataset.mrleeAuth = 'verified';
  done = true;
}
function goToLogin() {
  done = true;
  location.replace(loginURL.href);
}
function errorScreen() {
  if (done) return;
  done = true;
  // Keep the original DOM available to scripts that are still initializing.
  const lock = document.createElement('style');
  lock.textContent = 'html[data-mrlee-auth="error"] body > :not(#mrlee-auth-recovery){display:none!important}';
  document.head.append(lock);
  document.documentElement.dataset.mrleeAuth = 'error';
  const main = document.createElement('main');
  main.id = 'mrlee-auth-recovery';
  main.style.cssText = 'position:fixed;inset:0;overflow:auto;box-sizing:border-box;z-index:2147483647;visibility:visible!important;background:#f4f7fb;color:#142b4c;display:grid!important;place-content:center;text-align:center;padding:28px;font:16px/1.65 Arial,sans-serif';
  const h = document.createElement('h1');
  h.textContent = 'Không thể kiểm tra quyền truy cập';
  const p = document.createElement('p');
  p.textContent = 'Nội dung đang được khóa. Vui lòng kiểm tra Internet hoặc quay lại trang đăng nhập.';
  const a = document.createElement('a');
  a.href = loginURL.href;
  a.textContent = 'Đến trang đăng nhập';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Thử lại';
  retry.style.cssText = 'justify-self:center;padding:12px 24px;margin:12px;font:inherit;cursor:pointer';
  retry.addEventListener('click', () => location.reload());
  main.setAttribute('role', 'alert');
  main.append(h,p,retry,a);
  document.body.append(main);
}

// Lỗi mạng/CDN: không mở nội dung khi chưa xác thực.
const fallback = setTimeout(errorScreen, 12000);
async function checkSession() {
  try {
    // Start the timeout before loading Firebase so a CDN outage also reaches the recovery UI.
    const [{initializeApp,getApps},{getAuth,onAuthStateChanged,reload},{firebaseConfig,isFirebaseConfigured}] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js'),
      import('./firebase-config.js')
    ]);
    if (done) return;
    if (!isFirebaseConfigured) throw new Error('Firebase config is missing');
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const auth = getAuth(app);
    onAuthStateChanged(auth, async user => {
      // Nếu người dùng đăng xuất trong tab khác, trang hiện tại phải rời nội dung.
      if (done && !user) return goToLogin();
      if (done) return;
      if (!user) { clearTimeout(fallback); goToLogin(); return; }
      try {
        // Kiểm tra trạng thái email và cập nhật token, tránh dựa vào cache cũ.
        await reload(user);
        if (done) return;
        const current = auth.currentUser;
        if (!current || !current.emailVerified) { clearTimeout(fallback); goToLogin(); return; }
        const token = await current.getIdTokenResult(true);
        if (done) return;
        if (token.claims.email_verified !== true) { clearTimeout(fallback); goToLogin(); return; }
        clearTimeout(fallback);
        unblock();
      } catch (e) {
        console.warn('Firebase security check failed', e);
        clearTimeout(fallback);
        errorScreen();
      }
    }, e => { console.warn('Firebase Auth error',e); clearTimeout(fallback); errorScreen(); });
  } catch (e) {
    console.warn('Firebase security initialization failed',e);
    clearTimeout(fallback);
    errorScreen();
  }
}
checkSession();
