(()=>{
 if(self!==top||document.querySelector('mr-student-bar'))return;
 const host=document.createElement('mr-student-bar');
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{display:block!important;height:calc(66px + env(safe-area-inset-bottom,0px));flex:none}
 nav{position:fixed;inset:auto 0 0;z-index:9890;background:#fffffff7;border-top:1px solid #15756326;box-shadow:0 -5px 22px #082e2814;display:flex;justify-content:center;padding:4px 0 calc(4px + env(safe-area-inset-bottom,0px));color:#42655f}
 a{color:inherit;flex:1;min-width:0;max-width:210px;font:650 clamp(10px,3.05vw,13px)/18px system-ui,sans-serif;display:grid;justify-items:center;align-content:center;gap:3px;height:56px;text-decoration:none;position:relative}
 svg{padding:3px clamp(8px,3vw,17px);border-radius:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
 [aria-current],a:hover{color:#006856}
 [aria-current] svg{background:#d6f6e6}
 :host-context([data-mrlee-theme=future]) nav,:host-context(.dark) nav{background:#102337;color:#bfd6ee}
 :host-context([data-mrlee-theme=future]) [aria-current],:host-context(.dark) [aria-current]{color:#89f5cf}
 :host-context([data-mrlee-theme=future]) [aria-current] svg,:host-context(.dark) [aria-current] svg{background:#18504d}
 b{position:absolute;left:calc(50% + 10px);top:0;border-radius:14px;color:white;background:#ba174a;padding:0 6px}
 :host([hidden]){display:none!important}
 a{white-space:nowrap;touch-action:manipulation}
 a:focus-visible{outline:3px solid #e49622;outline-offset:-3px}
 b{font:700 11px/18px system-ui;max-width:40px;padding:0 4px}
 @media(max-height:460px){nav{padding-top:0}a{height:46px;gap:0}svg{padding-block:1px}}
 </style><nav aria-label="Điều hướng chính"></nav>`;
 const social=/\/cong-dong(\.html)?\/?$/.test(location.pathname);
 const route=location.pathname.replace(/\.html$/,'').replace(/\/$/,'').slice(1);
 const home=()=>document.documentElement.dataset.mrleeTheme==='future'?'/future.html':'/';
 const definitions=[
  ['Trang chủ',home(),'M3 10L12 3 21 10V21H15V14H9V21H3Z'],
  ['Bảng tin',(social?'':'/cong-dong.html')+'#feed','M4 3H20V21H4Z M8 8H16 M8 12H16 M8 16H12'],
  ['Học tập','/hoc-tieng-han.html','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],
  ['Trò chuyện',(social?'':'/cong-dong.html')+'#chat','M3 4H21V17H10L4 21V17H3Z M8 10H8.1 M12 10H12.1 M16 10H16.1'],
  ['Cá nhân','/trung-tam-hoc-vien.html','M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7 M4 21V19A8 6 0 0 1 20 19V21Z']
 ];
 const links=definitions.map(([name,href,path])=>{
  const a=document.createElement('a');
  a.href=href;
  a.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name+'<b hidden></b>';
  root.querySelector('nav').append(a);return a;
 });
 function update(){
  links.forEach(a=>a.removeAttribute('aria-current'));
  links[0].href=home();
  const current=social?(location.hash==='#chat'?3:1):
    route==='trung-tam-hoc-vien'?4:/^(hoc-|kiem-tra-)/.test(route)?2:
    ['','index','future'].includes(route)?0:-1;
  links[current]?.setAttribute('aria-current','page');
 }
 addEventListener('hashchange',update);
 addEventListener('pageshow',update);
 addEventListener('mr-social-tab',update);
 update();
 function count(i,value){
  const badge=links[i].querySelector('b'),n=Math.max(0,Number(value)||0);
  badge.hidden=!n;
  badge.textContent=n>99?'99+':String(n);
  links[i].setAttribute('aria-label',definitions[i][0]+(n?', '+n+' mục chưa đọc':''));
 }
 addEventListener('mr-unread',e=>count(3,e.detail));
 addEventListener('mr-social-alerts',e=>count(1,e.detail));
 const html=document.documentElement;
 const exam=document.getElementById('exam-view');
 function visibility(){
  const typing=document.activeElement?.matches('textarea,input:not([type=checkbox]):not([type=radio]),[contenteditable=true]');
  const keyboard=typing && (matchMedia('(pointer:coarse)').matches || window.visualViewport?.height<innerHeight*0.78);
  host.hidden=Boolean(document.fullscreenElement||html.hasAttribute('data-mr-playing')||
    (exam&&!exam.hidden&&!exam.classList.contains('hidden'))||keyboard);
  html.style.setProperty('--mr-menu-bottom',host.hidden?'12px':'calc(76px + env(safe-area-inset-bottom,0px))');
  html.style.scrollPaddingBottom=host.hidden?'':'calc(85px + env(safe-area-inset-bottom,0px))';
 }
 const state=new MutationObserver(()=>{update();visibility()});
 state.observe(html,{attributes:true,attributeFilter:['data-mr-playing','data-mrlee-theme']});
 if(exam)state.observe(exam,{attributes:true,attributeFilter:['class','hidden']});
 for(const event of ['fullscreenchange','focusin','focusout'])document.addEventListener(event,visibility);
 window.visualViewport?.addEventListener('resize',visibility);
 document.body.append(host);
 visibility();
})();
