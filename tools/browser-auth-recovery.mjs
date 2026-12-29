// Offline regression. Every request is intercepted, including simulated Firebase modules.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const origin = 'http://localhost';
const target = '/hoc-theo-bai?cap=2#bai3';
const fixture = '<style id="mrlee-auth-hide">body{visibility:hidden!important}</style>' +
  '<script type="module" src="/auth-guard.js"></script><main id="lesson">Lesson</main>';
try {
  for (const state of ['offline','guest','unverified','verified']) {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    let offline = state === 'offline';
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const js = body => route.fulfill({contentType:'text/javascript', headers:{'Access-Control-Allow-Origin':'*'}, body});
      if (url.origin === origin) {
        if (url.pathname === '/auth-guard.js') return js(readFileSync('auth-guard.js','utf8'));
        if (url.pathname === '/firebase-config.js') return js('export const firebaseConfig={},isFirebaseConfigured=true');
        return route.fulfill({contentType:'text/html',body:url.pathname === '/hoc-theo-bai' ? fixture : 'Login'});
      }
      if (offline) return route.abort();
      if (url.pathname.endsWith('/firebase-app.js')) return js('export const getApps=()=>[{}],initializeApp=()=>({})');
      if (url.pathname.endsWith('/firebase-auth.js')) return js(`
        const user = ${state==='guest'?'null':`{emailVerified:true,getIdTokenResult:async()=>({claims:{email_verified:${state!=='unverified'}}})}`};
        export const getAuth=()=>({currentUser:user}),reload=async()=>{},onAuthStateChanged=(auth,cb)=>cb(user);
      `);
      return route.abort();
    });
    await page.goto(origin+target);
    if (offline) {
      const retry = page.getByRole('button',{name:'Thử lại'});
      await retry.waitFor();
      assert.equal(await page.locator('#lesson').isVisible(),false);
      assert.equal(await page.locator('#lesson').count(),1);
      offline = false;
      await retry.click();
    }
    if (state==='guest'||state==='unverified') {
      await page.waitForURL('**/dang-nhap.html?*');
      assert.equal(new URL(page.url()).searchParams.get('next'),'hoc-theo-bai.html?cap=2#bai3');
    } else {
      await page.locator('html[data-mrlee-auth="verified"] #lesson').waitFor();
      assert.equal(page.url(),origin+target);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',state);
    await page.close();
  }
} finally {
  await browser.close();
}
