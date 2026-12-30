(()=>{
'use strict';
const root=document.documentElement,kind=root.dataset.campus;
const q=(sel,parent=document)=>parent.querySelector(sel);
const all=(sel,parent=document)=>Array.from(parent.querySelectorAll(sel));
function make(tag,cls='',text=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
}
function btn(text,run){
 const e=make('button','cp-btn',text);e.type='button';e.addEventListener('click',run);return e;
}
function link(text,href,cls='cp-btn'){
 const e=make('a',cls,text);e.href=href;return e;
}
const meta={
 admit:['Du học Hàn Quốc','한국 유학','Chọn trường, chuẩn bị hồ sơ và lên lịch tư vấn cho kỳ nhập học của bạn.'],
 map:['Bản đồ đại học Hàn Quốc','한국 대학교 지도','Tìm theo tên tiếng Việt, tiếng Hàn hoặc tiếng Anh.'],
 rank:['Bảng xếp hạng học tập','주간 학습 랭킹','Theo dõi điểm tuần, chuỗi ngày học và mục tiêu tiếp theo.'],
 learn:['Học tiếng Hàn','한국어 학습','6 cấp độ  ·  90 bài học  ·  Từ nền tảng đến nâng cao'],
 exam:['Trung tâm luyện thi TOPIK','한국어능력시험 대비','Chọn cấp thi và hình thức để luyện từng kỹ năng hoặc làm đề trọn vẹn.']
};
const [name,ko,intro]=meta[kind],main=q('body > main'),old=q('body > header');
if(!main||!old)return;
const bar=make('div','cp-bar'),nav=make('nav','cp-nav');
const logo=link('TIẾNG HÀN MR LEE','index.html','cp-logo');
const emblem=make('img');emblem.src='assets/branding/logo-mrlee.png';emblem.alt='';logo.prepend(emblem);
const routes=[['Trang chủ','index'],['Tuyển sinh','tuyen-sinh','admit'],['Tra cứu trường','tra-cuu-truong-dai-hoc'],['Bản đồ đại học','ban-do-dai-hoc-han-quoc','map'],['Điểm học tập tuần','bang-diem-tuan-v12','rank'],['Học','hoc-tieng-han','learn'],['TOPIK','kiem-tra-topik','exam']];
for(const [label,path,key] of routes){
 const a=link(label,path+'.html','cp-route');if(key===kind)a.setAttribute('aria-current','page');nav.append(a);
}
nav.setAttribute('aria-label','Chuyên mục');
const account=link('Tài khoản','dang-nhap.html','cp-btn cp-account');
const extra=make('details','cp-extra'),more=make('nav','cp-panel cp-list');
extra.append(make('summary','','Menu'),more);
for(const a of all('a[href]',old).concat(all('.mr27-shortcuts a,.mr27-cards a,body>footer a,.mr27-cta a'))){
 const label=(q('strong',a)||a).textContent.trim();
 if(!label||all('a',more).some(x=>x.href===a.href))continue;
 more.append(link(label,a.href));
}
more.append(link('Trợ giảng AI','ai-mrlee.html'),link('Lịch sử học tập','lich-su-hoc-tap.html'),link('Tài khoản','trung-tam-hoc-vien.html'));
document.addEventListener('click',e=>{if(!extra.contains(e.target)||e.target.closest('a'))extra.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')extra.open=false});
bar.append(logo,nav,account,link('Đăng ký tư vấn',kind==='admit'?'#dang-ky':'tuyen-sinh.html#dang-ky','cp-btn cp-cta'),extra);
const shell=make('div','cp-shell'),hero=make('section','cp-hero'),actions=make('div','cp-row'),mode=make('div','cp-mode');
const theme=()=>{
 q('#mrleeQuest')?.toggleAttribute('dark',root.dataset.mrleeTheme==='future');
 for(const b of mode.children)b.setAttribute('aria-pressed',String(b.dataset.value===(root.dataset.mrleeTheme==='future'?'future':'fresh')));
};
for(const label of ['Fresh','Future']){
 const v=label.toLowerCase();
 const button=btn(label,()=>{
  root.dataset.mrleeTheme=v;root.dataset.mr4Theme=v;
  try{localStorage.setItem('MRLEE.THEME.V1',v);sessionStorage.setItem('MRLEE.THEME.ENTRY.V1',v)}catch{}
  theme();
 });
 button.dataset.value=v;mode.append(button);
}
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-mrlee-theme']});theme();
hero.append(make('div','cp-korean',ko),make('h1','',name),make('p','',intro),actions,mode);
const desk=make('div','cp-panel cp-desk');
shell.append(hero,desk);
old.before(bar);main.before(shell);
const footer=q('#cpContacts').content.cloneNode(true);
main.after(footer);
function choose(row,current){
 for(const b of all('button',row))b.setAttribute('aria-pressed',String(b===current));
}
function tabs(row,labels,change){
 labels.forEach((label,i)=>row.append(btn(label,e=>{choose(row,e.currentTarget);change(i)})));
}
function admission(){
 const sections=all('.ts-section[id]',main);
 const labels={'chuong-trinh':'Chương trình','chon-truong':'Tìm trường','tu-van-nhanh':'Điều kiện','ky-tuc-xa':'Ký túc xá','lo-trinh':'Lộ trình','dieu-kien':'Chi phí','chuan-bi':'Hồ sơ','hoi-dap':'Hỏi đáp','dang-ky':'Đăng ký'};
 function select(id){
  const target=sections.find(s=>s.id===id)||document.getElementById(id)?.closest('.ts-section')||sections[0];
  for(const s of sections)s.toggleAttribute('data-inactive',target!==s);
  choose(desk,desk.children[sections.indexOf(target)]);
 }
 tabs(desk,sections.map(s=>labels[s.id]||q('h2',s)?.textContent),i=>{history.replaceState(null,'','#'+sections[i].id);select(sections[i].id)});
 desk.classList.add('cp-row');
 actions.append(link('Tìm trường phù hợp','#chon-truong'),link('Tư vấn nhanh','#tu-van-nhanh'),link('Học bổng','hoc-bong-han-quoc.html'),link('Lịch tuyển sinh','#lich-tuyen-sinh'));
 const period=make('section','ts-section cp-panel');period.id='lich-tuyen-sinh';
 period.append(make('h2','','Kỳ nhập học và hạn hồ sơ'),make('p','','Thời hạn thay đổi theo trường và hệ đào tạo. Chọn trường để đối chiếu thông báo tuyển sinh ở website chính thức.'),link('Tra cứu theo trường','#chon-truong'),link('Hỏi lịch nộp hồ sơ','#dang-ky'));
 main.append(period);sections.push(period);
 desk.append(btn('Lịch tuyển sinh',()=>{select(period.id);history.replaceState(null,'','#'+period.id)}));
 const update=()=>select(location.hash.slice(1));update();window.addEventListener('hashchange',update);
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="#"]');if(a?.hash&&a.pathname===location.pathname)select(a.hash.slice(1));
 },true);
 actions.prepend(link('Tra cứu trường','tra-cuu-truong-dai-hoc.html'));
 const housing=q('#ky-tuc-xa');
 const panel=make('div','cp-panel');
 panel.append(make('h2','','Ký túc xá theo trường'),make('p','','Chọn đúng cơ sở để xem thông tin phòng và ảnh từ trang trường.'),link('Tìm trường có thông tin KTX','tra-cuu-truong-dai-hoc.html?info=housing'));
 housing.replaceChildren(panel);
 const results=q('#tsSchoolResults');
 const routes=new Map();
 fetch('universities-index.json').then(r=>r.json()).then(data=>{
  for(const x of data)routes.set(x.id,x.path+'.html');
  mapLinks();
 }).catch(()=>{});

 function mapLinks(){
  for(const row of all('.ts-school-item',results)){
   const a=q('a',row),term=q('strong',row)?.textContent;
   if(a&&term){
    a.href=routes.get(row.dataset.school)||'tra-cuu-truong-dai-hoc.html?q='+encodeURIComponent(term);
    a.textContent='Chi tiết ↗';a.title='Mở hồ sơ trường';row.style.cursor='pointer';
    row.onclick=ev=>{if(!ev.target.closest('a'))a.click()};
   }
  }
 }
 new MutationObserver(mapLinks).observe(results,{childList:true});mapLinks();
}
function learn(){
 const names=JSON.parse(q('#cpNames').textContent);
 const levelNames=['Sơ cấp 1','Sơ cấp 2','Trung cấp 1','Trung cấp 2','Cao cấp 1','Cao cấp 2'];
 const resume=link('Học tiếp','hoc-theo-bai.html');resume.hidden=true;resume.dataset.lastLesson='';
 actions.append(resume,link('Lộ trình cá nhân','lo-trinh-1-6.html#study-path'),link('Kiểm tra trình độ','kiem-tra-dau-vao.html'),link('Trợ giảng AI','ai-mrlee.html'));
 const levels=make('div','cp-levels'),grid=make('div','cp-lessons'),tools=make('div','cp-row'),summary=make('div','cp-progress');
 desk.append(levels,summary,grid,tools);
 const dialog=make('dialog','cp-panel cp-dialog');document.body.append(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 let level=1,progress={};
 const openLesson=(cap,bai,title)=>{
  const params='?cap='+cap+'&bai='+bai,box=make('div','cp-list');
  dialog.replaceChildren(btn('Đóng ×',()=>dialog.close()),make('small','',levelNames[cap-1]+'  /  Bài '+bai),make('h2','',title),box);
  for(const [label,page] of [['Từ vựng & Flashcard','bai-tu-vung'],['Ngữ pháp','bai-ngu-phap'],['Nghe & nói','bai-nghe-noi'],['Workbook','bai-workbook'],['Bài tập','mrlee-bai-tap-pro'],['Ôn bằng trò chơi','tro-choi-tieng-han']])box.append(link(label,page+'.html'+params));
  dialog.showModal();
 };
 const show=i=>{
  level=i+1;choose(levels,levels.children[i]);grid.replaceChildren();
  let viewed=0;
  names[i].forEach((title,j)=>{
   const n=j+1,b=btn('',()=>openLesson(level,n,title)),seen=progress[level+'-'+n];
   b.append(make('small','',String(n).padStart(2,'0')+(seen?' · Đã học':'')),make('strong','',title));
   if(seen){viewed++;b.classList.add('cp-seen')}grid.append(b);
  });
  summary.textContent=Object.keys(progress).length?viewed+'/15 bài có hoạt động trong lịch sử gần đây':'Chọn bài để xem nội dung và bài tập';
 };
 tabs(levels,levelNames,show);
 show(Math.min(6,Math.max(1,parseInt(new URLSearchParams(location.search).get('cap'))||1))-1);
 window.addEventListener('campus:history',e=>{progress=e.detail;show(level-1)});
 for(const [label,page] of [['Bảng chữ cái','bang-chu-cai'],['Kho nghe','nghe-toan-bo'],['Giao tiếp','giao-tiep-theo-chu-de'],['Phỏng vấn','on-luyen-phong-van'],['Văn hóa','van-hoa-han-quoc'],['Kiểm tra','moc-kiem-tra'],['Lịch sử','lich-su-hoc-tap']])tools.append(link(label,page+'.html'));
}
function exam(){
 const levels=make('div','cp-row'),formats=make('div','cp-row'),selectors=make('div','cp-selectors'),grid=make('div','cp-links'),writing=make('div','cp-row'),spec=make('p','cp-spec');
 selectors.append(levels,formats);desk.append(selectors,spec,grid,writing);
 let level=1,fmt='PBT';
 const draw=()=>{
  actions.replaceChildren();grid.replaceChildren();writing.replaceChildren();
  choose(levels,levels.children[level-1]);choose(formats,formats.children[fmt==='PBT'?0:1]);
  const room='topik-phong-luyen-v10.html?level='+level+'&format='+fmt+'&mode=';
  const track='lo-trinh-topik.html?cap='+level+'&mode='+fmt;
  const study='mrlee-topik-pro.html?level='+level;
  actions.append(link('Thi thử ngay',room+'mock'),link('Lộ trình của tôi',track),link('Kết quả','topik-bang-diem-v10.html'));
  const specs=fmt==='PBT'?['30 nghe · 40 đọc · 100 phút','50 nghe · 4 viết · 50 đọc · 180 phút']:['26 nghe · 26 đọc · 70 phút','30 nghe · 3 viết · 30 đọc · 125 phút'];
  spec.textContent='TOPIK '+(level===1?'I':'II')+'  /  '+fmt+'   ·   '+specs[level-1]+'   ·   Đề mô phỏng';
  const items=[['Luyện nghe',room+'listening'],['Luyện đọc',room+'reading'],['Ôn câu sai',room+'review'],['Học theo ngày',study],['Từ vựng',study+'&part=vocab'],['Ngữ pháp',study+'&part=grammar'],['Đề và chữa đề','de-thi-topik.html'],['Hướng dẫn làm bài','huong-dan-on-thi-topik-'+(level===1?'i':'ii')+'.html'],['Kiểm tra âm thanh','topik-kiem-tra-am-thanh.html'],['Lịch sử thi','lich-su-hoc-tap.html']];
  for(const pair of items)grid.append(link(...pair));
  if(level===2){
   const base='topik-viet-51-54.html?cap=2&mode='+fmt;
   writing.append(make('strong','','Luyện viết'));
   if(fmt==='PBT')for(let n=51;n<=54;n++)writing.append(link('Câu '+n,base+'&question='+n));
   else writing.append(link('Viết trên máy tính',base));
   writing.append(link('Chấm bài từ ảnh','ai-mrlee.html?task=writing'));
  }
 };
 tabs(levels,['TOPIK I','TOPIK II'],i=>{level=i+1;draw()});tabs(formats,['PBT','IBT'],i=>{fmt=i?'IBT':'PBT';draw()});draw();
}
function atlas(){
 const frame=q('.mrlee-map-shell'),visual=q('.mrlee-university-schematic'),map=q('#mrleeAdministrativeMap'),results=q('.mrlee-university-results'),detail=q('.mrlee-university-detail');
 const region=q('#universityRegion'),search=q('#universitySearch'),type=q('#universityType');
 const records=new Map(),compare=new Set();
 const storage='mrlee.campus.saved.v1';
 let saved=new Set(),zoom=1;
 try{saved=new Set(JSON.parse(localStorage.getItem(storage)||'[]'))}catch{}
 const tools=make('div','cp-row'),drawer=make('dialog','cp-panel cp-dialog'),detailActions=make('div','cp-row');
 document.body.append(drawer);frame.prepend(results);visual.prepend(tools);detail.append(detailActions);
 const pane=make('div','cp-viewport');map.before(pane);pane.append(map);
 const setScale=n=>{
  zoom=Math.max(1,Math.min(3,n));map.style.setProperty('--scale',zoom);
  pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2;
 };
 const expand=btn('Toàn màn hình',()=>{
  const wide=visual.classList.toggle('cp-full');
  expand.textContent=wide?'Thu nhỏ bản đồ':'Toàn màn hình';
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&visual.classList.contains('cp-full'))expand.click()});
 const collapse=btn('Ẩn danh sách',()=>{
  const closed=frame.classList.toggle('cp-wide');collapse.textContent=closed?'Hiện danh sách':'Ẩn danh sách';
 });
 tools.append(btn('＋',()=>setScale(zoom+.5)),btn('−',()=>setScale(zoom-.5)),btn('Đặt lại',()=>setScale(1)),expand,collapse);
 const fav=btn('Đã lưu',()=>openList(saved,'Trường đã lưu trên thiết bị'));
 const compareBtn=btn('So sánh',()=>openList(compare,'So sánh trường'));
 const counts=()=>{fav.textContent='Đã lưu · '+saved.size;compareBtn.textContent='So sánh · '+compare.size};
 function selectSchool(id){
  const school=records.get(id);if(!school)return;
  region.value='';type.value='';search.value=school.ko||school.en||school.vi;search.dispatchEvent(new Event('input'));
  all('[data-school-id]',results).find(a=>a.dataset.schoolId===id)?.click();
 }
 function openList(set,label){
  drawer.replaceChildren(btn('Đóng ×',()=>drawer.close()),make('h2','',label));
  const list=make('div','cp-compare');drawer.append(list);
  if(!set.size)list.append(make('p','','Chọn một trường trong kết quả rồi nhấn Lưu hoặc So sánh.'));
  for(const id of set){
   const s=records.get(id);if(!s)continue;
   const card=make('div','cp-panel');
   card.append(make('h3','',s.vi||s.en||s.ko),make('p','',s.ko||''),make('p','',s.type==='university'?'Đại học':s.type==='college'?'Cao đẳng':'Chưa phân loại'),make('p','',(s.campuses||[]).map(c=>c.address).filter(Boolean).join(' · ')),btn('Xem trường',()=>{drawer.close();selectSchool(id)}));
   list.append(card);
  }
  if(set.size)drawer.append(make('p','','Học phí, học bổng và ký túc xá cần đối chiếu theo kỳ trên website từng trường.'));
  if(!drawer.open)drawer.showModal();
 }
 actions.append(fav,compareBtn,link('Tư vấn du học','tuyen-sinh.html#dang-ky'));
 counts();desk.remove();
 function highlight(id){
  const s=records.get(id);if(!s)return;
  for(const path of all('.province',map))path.dataset.active=String((s.campuses||[]).some(c=>c.region===path.dataset.region));
  const toggle=(set,label)=>{
   const b=btn('',()=>{
    if(set.has(id))set.delete(id);
    else if(set===compare&&set.size>=3){note.textContent='Đã chọn 3 trường. Bỏ chọn một trường trước khi thêm.';return}
    else set.add(id);
    if(set===saved)try{localStorage.setItem(storage,JSON.stringify([...saved]))}catch{note.textContent='Chỉ lưu trong lần mở trang này.'}
    counts();paint();
   });
   const paint=()=>{b.textContent=(set.has(id)?'Bỏ ':'')+label;b.setAttribute('aria-pressed',String(set.has(id)))};paint();return b;
  };
  const note=make('small');note.role='status';
  detailActions.replaceChildren(toggle(saved,'Lưu'),toggle(compare,'So sánh'),link('Tư vấn','tuyen-sinh.html#dang-ky'),note);
 }
 function resetDetail(){
  q('#universityDetail').replaceChildren(make('p','','Chọn trường để xem cơ sở và địa chỉ.'));detailActions.replaceChildren();
  for(const path of all('.province',map))path.dataset.active=String(path.dataset.region===region.value);
 }
 for(const e of [region,type,search])e.addEventListener(e===search?'input':'change',resetDetail);
 q('#universityClear').addEventListener('click',()=>requestAnimationFrame(resetDetail));
 q('#mrleeRegionList').addEventListener('click',resetDetail);
 window.addEventListener('campus:schools',e=>{
  for(const s of e.detail)records.set(String(s.id),s);
  const first=q('[data-school-id]',results);if(first)highlight(first.dataset.schoolId);
 });
 results.addEventListener('click',e=>{
  const id=e.target.closest('[data-school-id]')?.dataset.schoolId;
  if(id)highlight(id);
 });
}
function ranking(){
 desk.remove();actions.append(link('Quy chế nhận thưởng','quy-tac-diem-mrlee.html'),link('Lịch sử học tập','lich-su-hoc-tap.html'));
 const clock=make('div','cp-clock');hero.append(clock);
 function update(){
  const now=new Date(Date.now()+25200000),end=new Date(now);
  end.setUTCHours(0,0,0,0);end.setUTCDate(end.getUTCDate()+7-(now.getUTCDay()+6)%7);
  const t=Math.ceil((end-now)/60000);
  clock.textContent='Chốt tuần sau '+Math.floor(t/1440)+' ngày '+Math.floor(t/60)%24+' giờ '+t%60+' phút';
 }
 update();setInterval(update,30000);
}
({admit:admission,map:atlas,rank:ranking,learn,exam})[kind]();
if(['learn','exam'].includes(kind)){
 const show=btn('Xem thêm nội dung',()=>{
  const expanded=main.toggleAttribute('data-open');
  show.textContent=expanded?'Thu gọn nội dung':'Xem thêm nội dung';
  show.setAttribute('aria-expanded',String(expanded));
  const expand=q('#mrlee27HubExpand');
  if(expanded&&expand?.getAttribute('aria-expanded')==='false')expand.click();
 });
 desk.append(show);
 if(location.hash)show.click();
}
root.classList.add('cp-ready');
const attach=()=>{
 const bell=q('#mrlee-live-bell');
 if(bell){bell.classList.remove('mrlee-live-floating');bar.insertBefore(bell,extra)}
};
window.addEventListener('load',attach,{once:true});attach();
})();
