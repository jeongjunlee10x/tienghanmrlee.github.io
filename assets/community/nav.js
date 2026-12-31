(()=>{
 if(self!==top||document.querySelector('mr-student-bar'))return;
 const host=document.createElement('mr-student-bar');
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{display:block!important;height:calc(66px + env(safe-area-inset-bottom,0px));flex:none}
 nav{position:fixed;inset:auto 0 0;z-index:9890;background:#fffffff7;border-top:1px solid #15756326;box-shadow:0 -5px 22px #082e2814;display:flex;justify-content:center;padding:4px 0 calc(4px + env(safe-area-inset-bottom,0px));color:#42655f}
 a{color:inherit;flex:1;max-width:210px;font:650 13px/18px system-ui,sans-serif;display:grid;justify-items:center;align-content:center;gap:3px;height:56px;text-decoration:none;position:relative}
 svg{padding:3px 17px;border-radius:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
 [aria-current],a:hover{color:#006856}
 [aria-current] svg{background:#d6f6e6}
 :host-context([data-mrlee-theme=future]) nav,:host-context(.dark) nav{background:#102337;color:#bfd6ee}
 :host-context([data-mrlee-theme=future]) [aria-current],:host-context(.dark) [aria-current]{color:#89f5cf}
 :host-context([data-mrlee-theme=future]) [aria-current] svg,:host-context(.dark) [aria-current] svg{background:#18504d}
 b{position:absolute;left:calc(50% + 10px);top:0;border-radius:14px;color:white;background:#ba174a;padding:0 6px}
 </style><nav aria-label="Điều hướng chính"></nav>`;
 const social=/\/cong-dong(\.html)?\/?$/.test(location.pathname);
 const links=['Trang chủ','Bảng tin','Trò chuyện'].map((name,i)=>{
  const a=document.createElement('a');
  a.href=i?(social?'':'/cong-dong.html')+(i===1?'#feed':'#chat'):'/';
  const path=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M4 3H20V21H4Z M8 8H16 M8 12H16 M8 16H12','M3 4H21V17H10L4 21V17H3Z M8 10H8.1 M12 10H12.1 M16 10H16.1'][i];
  a.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name+'<b hidden></b>';
  root.querySelector('nav').append(a);return a;
 });
 function update(){
  links.forEach(a=>a.removeAttribute('aria-current'));
  links[social?(location.hash==='#chat'?2:1):0].setAttribute('aria-current','page');
 }
 addEventListener('hashchange',update);update();
 addEventListener('mr-unread',e=>{
  const b=links[2].querySelector('b');b.hidden=!e.detail;b.textContent=e.detail>99?'99+':String(e.detail);
 });
 document.documentElement.style.setProperty('--mr-menu-bottom','calc(76px + env(safe-area-inset-bottom,0px))');
 document.body.append(host);
 document.documentElement.style.scrollPaddingBottom='calc(85px + env(safe-area-inset-bottom,0px))';
})();
