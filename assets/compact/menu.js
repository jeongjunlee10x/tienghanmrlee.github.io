(()=>{
'use strict';
const q=s=>document.querySelector(s),home=q('#mrleeNewHome'),hub=q('#mrlee27Hub');
const cover=home?.querySelector('.mr27-hero');
const full=!!cover||!!hub&&!location.hash;
const root=document.createElement('lee-menu'),ui=root.attachShadow({mode:'open'});
const style=document.createElement('style');
style.textContent=`
:host{display:block;font:600 15px/1.3 system-ui;--ink:#143932;--base:#f4f7f5;--surface:#fff;--line:#c6d9d2;--accent:#096552;color:var(--ink)}
:host([dark]){--ink:#ecf6ff;--base:#0e2033;--surface:#172f47;--line:#395974;--accent:#176872}
*{box-sizing:border-box}
main,dialog{color:var(--ink);background:var(--base)}
main{height:100dvh;display:grid;align-content:center;gap:clamp(10px,3vh,24px);max-width:100%;padding:max(12px,env(safe-area-inset-top)) clamp(12px,4vw,64px) max(12px,env(safe-area-inset-bottom));overflow:auto}
.wrap{width:min(1040px,100%);margin:auto;display:grid;gap:clamp(12px,3.5vh,30px)}
header,nav,footer{display:flex;gap:8px;align-items:center;justify-content:space-between}
header{border-bottom:1px solid var(--line);padding-bottom:14px}
h1{font-size:clamp(17px,2.1vw,24px);font-weight:780;margin:0;letter-spacing:-.03em}
nav{justify-content:flex-start;flex-wrap:wrap}
section{display:grid;gap:12px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
a,button{cursor:pointer;text-decoration:none;font:inherit;color:inherit;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:9px 14px;text-align:center;min-height:42px;display:flex;align-items:center;justify-content:center;overflow-wrap:anywhere}
section>*{min-height:clamp(50px,10dvh,90px);font-size:clamp(15px,1.6vw,19px);font-weight:680;box-shadow:0 3px 0 #0f443009}
button[aria-pressed=true],.primary{background:var(--accent);border-color:var(--accent);color:white}
a:hover,button:enabled:hover{border-color:#249d87;box-shadow:0 0 0 2px #249d8740}
:focus-visible{outline:3px solid #d99332;outline-offset:2px}
button:disabled{opacity:.48;cursor:default}
footer{font-size:14px}footer[hidden]{display:none}
dialog{width:min(94vw,980px);border:0;border-radius:18px;padding:0;max-height:96dvh}
dialog::backdrop{background:#10271fb0}dialog main{height:auto;max-height:94dvh}
#launch{position:fixed;bottom:var(--mr-menu-bottom,12px);left:12px;z-index:10002;font-size:13px}
@media(max-width:600px),(max-height:550px){.wrap{gap:12px}a,button{font-size:13px;padding:8px}section{gap:8px}section>*{font-size:14px}header{padding-bottom:9px}nav{gap:5px}}
@media(max-height:480px){main{padding:6px 12px}.wrap{gap:6px}header{padding:0;border:0}section>*{min-height:42px}a,button{min-height:34px;padding:5px}}
#daily[hidden]{display:none!important}
:host([inline]) .menuBody{height:auto;overflow:visible;padding:0;background:transparent}
:host([inline]) .wrap{width:100%;gap:14px}
:host([inline]) header{justify-content:flex-start;flex-wrap:wrap;border:0;padding:0}
:host([inline]) h2{font-size:clamp(18px,2vw,24px);margin:0 auto 0 0;letter-spacing:-.025em}
:host([inline]) section>*{min-height:clamp(56px,8vh,74px);font-size:clamp(15px,1.3vw,18px);font-weight:600}
:host([inline]) :is(a,button){min-height:44px;transition:background .16s,border-color .16s}
:host([inline]) a:hover{background:var(--base);box-shadow:none}
@media(max-width:640px){
 :host([inline]) h2{width:100%}
 :host([inline]) nav{display:grid;grid-template-columns:repeat(2,1fr)}
 :host([inline]) header>*:not(h2){flex:1;padding:6px}
 :host([inline]) section>*{font-size:14px;padding:8px 4px}
}
@media(prefers-reduced-motion:reduce){:host([inline]) :is(a,button){transition:none}}
`;
ui.append(style);
if(cover)root.setAttribute('inline','');
const make=(tag,str)=>{const e=document.createElement(tag);if(str)e.textContent=str;return e};
const btn=(str,click)=>{const b=make('button',str);b.onclick=click;return b};
const main=make(cover?'div':'main'),wrap=make('div'),head=make('header'),tabs=make('nav'),grid=make('section'),foot=make('footer');
main.className='menuBody';wrap.className='wrap';wrap.append(head,tabs,grid,foot);main.append(wrap);
const dialog=make('dialog');
if(full)ui.append(main);else{
 ui.append(dialog);dialog.append(main);
 const launch=btn('Danh mục',()=>{dialog.showModal();render()});launch.id='launch';ui.append(launch)
}
const label=e=>(e.querySelector('strong,h2,h3')?.textContent||e.textContent||e.getAttribute('aria-label')||'').replace(/[↗→↓◐☀☾🎮]/gu,'').replace(/\s+/g,' ').trim();
const links=selector=>[...document.querySelectorAll(selector)].filter(a=>a.getAttribute('href')&&label(a)).map(a=>[label(a),a.getAttribute('href')]);
const courses=home?links('#mrleeNewHome .mr27-grid a'):[
 ['Học tiếng Hàn','hoc-tieng-han.html'],['Giao tiếp','giao-tiep-phong-van.html'],['TOPIK I & II','kiem-tra-topik.html'],['Workbook','mrlee-bai-tap-pro.html?cap=1&bai=1'],['Phỏng vấn','on-luyen-phong-van.html'],['Bản đồ đại học','ban-do-dai-hoc-han-quoc.html'],['Văn hóa Hàn Quốc','van-hoa-han-quoc.html'],['Hồ sơ học viên','trung-tam-hoc-vien.html']];
const games=[['Game Arena','mrlee-game-arena.html'],['Game Zone','tro-choi-tieng-han.html']];
const fast=[['Trợ giảng AI','ai-mrlee.html'],['Bảng chữ cái','bang-chu-cai.html'],['Học theo bài','hoc-theo-bai.html'],['Lộ trình cá nhân','lo-trinh-1-6.html#study-path'],['5 mốc kiểm tra','moc-kiem-tra.html'],['Sơ cấp 1','hoc-theo-bai.html?cap=1'],['Sơ cấp 2','hoc-theo-bai.html?cap=2'],['Luyện nghe nói','hoi-thoai-tap-noi.html'],['Kiểm tra đầu vào','kiem-tra-dau-vao.html'],['Kiểm tra online','kiem-tra-online.html'],['Hướng dẫn học','huong-dan-hoc-tieng-han.html']];
const extra=[['Tải ứng dụng','tai-ung-dung.html'],['Tra cứu trường','tra-cuu-truong-dai-hoc.html'],['Xếp hạng tuần','bang-diem-tuan-v12.html'],['Quy tắc điểm','quy-tac-diem-mrlee.html'],['Tuyển sinh','tuyen-sinh.html'],['Học bổng','hoc-bong-han-quoc.html'],['Đăng ký tư vấn','dang-ky-tu-van.html'],['Tài khoản','dang-nhap.html'],['Đăng ký','dang-nhap.html?mode=register'],['Fresh','index.html'],['Future','future.html']];
const groups=hub?[['Chuyên mục',links('#mrlee27Hub .mr27-cards a')],['Lối tắt',[...links('#mrlee27Hub .mr27-cta a,#mrlee27Hub .mr27-shortcuts a'),['Trợ giảng AI','ai-mrlee.html']]]]:[['Học tập',courses],['Học nhanh',fast],['Tiện ích',[...games,...extra]]];
if(home)groups[0][1]=[...courses,...games,['Kiểm tra đầu vào','kiem-tra-dau-vao.html'],['Xếp hạng tuần','bang-diem-tuan-v12.html']];
if(cover)groups[2][1].push(...links('#mrleeNewHome .mr27-bottom a'));
if(!groups[0][1].length)return;
const quest=make('dialog');quest.id='leeTasks';
function tasks(){
 const el=q('#mrleeQuest');
 if(!el)return location.assign('bang-diem-tuan-v12.html');
 if(home){if(!quest.isConnected){quest.append(btn('Đóng',()=>quest.close()));document.body.append(quest)}
 quest.append(el);quest.showModal();const v=el.shadowRoot?.querySelector("#view");if(v)v.hidden=false;return}
 const open=el.shadowRoot?.querySelector('[data-a="open"]');
 if(open){el.style.position='relative';el.style.zIndex='2147482001';dialog.close();open.click()}else{dialog.close();el.scrollIntoView()}
}
const title=cover?make('h2','Khám phá chương trình học'):make('h1',hub?.getAttribute('aria-label')||'Tiếng Hàn Mr Lee');
head.append(title);
if(!home){const back=make('a','Trang chủ');back.href='index.html';head.append(back)}
if(!full)head.append(btn('Đóng',()=>dialog.close()));
else if(home){const ai=make('a','Trợ giảng AI');ai.href='ai-mrlee.html';head.append(ai);const acct=make('a','Tài khoản');acct.href='trung-tam-hoc-vien.html';head.append(acct);const b=btn('Nhiệm vụ',tasks);b.className='primary';head.append(b)}
if(cover){const daily=btn('Điểm danh',()=>window.dispatchEvent(new Event('studio:open')));daily.hidden=true;daily.id='daily';head.append(daily);const sync=()=>{daily.hidden=!home.hasAttribute('data-member')};sync();new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['data-member']})}
let current=0,page=0;
function render(){
 const cols=cover&&innerWidth>=1100?6:innerWidth<550?2:innerWidth<900?3:4;
 const count=cover?(cols===2?6:12):cols*Math.max(1,Math.min(6,Math.floor((innerHeight-235)/Math.max(62,Math.min(102,innerHeight*.1+12)))));
 grid.style.setProperty('--cols',cols);
 const items=groups[current][1],total=Math.ceil(items.length/count);
 page=Math.min(page,Math.max(0,total-1));
 grid.replaceChildren(...items.slice(page*count,(page+1)*count).map(([name,href])=>{const el=make('a',name);el.href=href;return el}));
 tabs.querySelectorAll('[aria-pressed]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
 const prev=btn('Trước',()=>{page--;render()}),next=btn('Sau',()=>{page++;render()});
 prev.disabled=page===0;next.disabled=page>=total-1;
 foot.replaceChildren(prev,make('span',(page+1)+' / '+total),next);foot.hidden=total<=1
}
groups.forEach(([name,items],i)=>{const el=btn(name,()=>{current=i;page=0;render()});el.setAttribute('aria-pressed','false');tabs.append(el)});
if(hub&&full)tabs.append(btn('Xem thêm',()=>{root.remove();document.documentElement.removeAttribute('data-lee-menu');const b=q('#mrlee27HubExpand');if(b?.getAttribute('aria-expanded')==='false')b.click()}));
if(home&&full)tabs.append(btn('Liên hệ',()=>{const d=q('#contactDialog');if(d&&!d.open)d.showModal();else if(!d)location.assign('dang-ky-tu-van.html')}));
function theme(){root.toggleAttribute('dark',document.documentElement.dataset.mrleeTheme==='future'||location.pathname.includes('future'))}
theme();new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-mrlee-theme']});
render();window.addEventListener('resize',render);if(cover){
 cover.after(root);
 home.setAttribute('data-inline-menu','');
}else document.body.prepend(root);
if(full){
 if(home){
  const placeholder=q('#mrleeQuest')||q('#questHome');
  if(placeholder)document.body.append(placeholder);
  const track=()=>{
   const widget=q('#mrleeQuest');
   if(!widget?.shadowRoot)return;
   const view=widget.shadowRoot.querySelector('#view');
   if(!view)return;
   view.hidden=!quest.open;
   const today=widget.shadowRoot.querySelector('header b')?.textContent?.match(/(\d+) điểm/);
   const done=widget.shadowRoot.querySelector('.row b')?.textContent?.match(/(\d+\/\d+) nhiệm vụ/);
   const taskBtn=head.querySelector('.primary');
   taskBtn.textContent='Nhiệm vụ'+(done?' '+done[1]:'');
   taskBtn.title=today?.[0]||'Nhiệm vụ hôm nay';
   if(!widget.hasAttribute('data-tracked')){
    widget.dataset.tracked='1';new MutationObserver(track).observe(view,{childList:true});
    quest.addEventListener('close',()=>{view.hidden=true;document.body.append(widget)})
   }
  };
  track();window.addEventListener('load',track,{once:true});
  const watch=new MutationObserver(()=>{if(q('#mrleeQuest')?.shadowRoot){watch.disconnect();track()}});
  watch.observe(document.body,{childList:true});
 }
 if(hub){
   const widget=q('#mrleeQuest');if(widget)widget.style.zIndex='2147482001';
   tabs.append(btn('Nhiệm vụ',tasks))
 }
 if(!cover)document.documentElement.dataset.leeMenu='active';
}
for(const list of document.querySelectorAll('#lessonGrid,#topics.cards,.destination-grid')){
 let index=0;
 const bar=make('div');bar.className='leePager';list.after(bar);
 const repaint=()=>{
  const all=[...list.children].filter(el=>el.matches('a,button')&&!el.hidden&&el.style.display!=='none');
  const n=innerWidth<600?6:innerHeight<700?8:12;
  index=Math.min(index,Math.max(0,Math.ceil(all.length/n)-1));
  for(const [i,el] of all.entries())el.toggleAttribute('data-lee-skip',Math.floor(i/n)!==index);
  bar.replaceChildren();bar.style.display=all.length>n?'flex':'none';
  if(all.length<=n)return;
  const prev=btn('Trước',()=>{index--;repaint()}),next=btn('Sau',()=>{index++;repaint()});
  prev.disabled=!index;next.disabled=(index+1)*n>=all.length;
  bar.replaceChildren(prev,make('span',(index+1)+' / '+Math.ceil(all.length/n)),next)
 };
 new MutationObserver(()=>{index=0;repaint()}).observe(list,{childList:true,attributes:true,subtree:true,attributeFilter:['hidden']});repaint();window.addEventListener('resize',repaint)
}
})();