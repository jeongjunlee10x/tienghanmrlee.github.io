// Only catalogue links and topic pickers. Preserve the original event targets and labels.
const levels = ['self','shopping','shift','discussion','policy','academic'];
const routes = {
  'moc-kiem-tra':'testbank',
  'topik-luyen-de':'testbank','topik-on-cap-toc-v10':'daily','topik-phong-luyen-v10':'mock',
  'topik-bang-diem-v10':'scores','ban-do-han-quoc':'map','mrlee-game-arena':'arena',
  'giao-tiep-phong-van':'talk','tuyen-sinh':'advisor','huong-dan-hoc-tieng-han':'guide',
  'lo-trinh-so-cap-1':'self','lo-trinh-so-cap-2':'shopping','lo-trinh-trung-cap-1':'shift',
  'lo-trinh-trung-cap-2':'discussion','lo-trinh-cao-cap-1':'policy','lo-trinh-cao-cap-2':'academic',
  'hoc-theo-bai':'learn','hoc-tieng-han':'learn','hoi-thoai-tap-noi':'speak',
  'on-luyen-phong-van':'interview','trung-tam-hoc-vien':'profile',
  'hoc-bong-han-quoc':'scholar','bang-diem-tuan-v12':'scores','dang-ky-tu-van':'advisor',
  'mrlee-bai-tap-pro':'workbook','nghe-toan-bo':'listen','luyen-noi-nang-cao':'discussion','bo-sach':'books',
  'cau-hoi-phong-van-du-hoc-han-quoc':'documents','huong-dan-on-thi-topik-i':'daily',
  'huong-dan-on-thi-topik-ii':'writing','mrlee-topik-pro':'topik','kiem-tra-online':'testbank',
  'topik-kiem-tra-am-thanh':'listen','kiem-tra-topik':'topik','lich-su-hoc-tap':'scores',
  'bang-xep-hang':'rank','ai-tro-ly':'ai','topik-nghe-24-cau':'listen',
  'so-cap-1':'self','so-cap-2':'shopping','giao-tiep-theo-chu-de':'talk',
  'bang-chu-cai-tieng-han':'alpha','lo-trinh-1-6':'guide','luyen-noi-tinh-diem':'speak',
  'topik-v10':'daily','topik-v11':'mock','topik-nghe-124-cau':'listen','lo-trinh-topik':'guide',
  'de-thi-topik':'testbank','topik-v12':'topik','kiem-tra-dau-vao':'entry'
};
const topics = {
  all:'discussion',restaurant:'talk',work:'project',travel:'flight',
  'pt-restaurant':'shift','pt-cafe':'customer','pt-convenience':'convenience-checkout',
  rental:'home',university:'discussion',sustainability:'recycle'
};
const collections = {
  '.stepsbar a':['advisor','documents','interview','flight','school'],
  '.tm-banner-links a':['culture','map','school'],
  '.mrlee27-map-quick a':['guide','map','school','home'],
  '.mrlee27-admission-steps a':['books','map','documents','advisor'],
  '.ts-v15-shortcuts a':['learn','school','guide','advisor'],
  '.ts-step':['advisor','documents','school','writing','flight'],
  '.ts-program-card':['learn','school','academic'],
  '.book-cover':levels,'.seo-level-card':levels,'.level-card':levels
};
const links = '.game-room-tile.tile-more,.v10-portal-links a,.seo-pager a,.help-side a.panel-link,.mr27-bottom-links a[href*=bang-xep-hang],.studio-paths a,.mr4-advantages a,.mr27-shortcuts a,.mrlee27-student-links a,.ml-home-tool,.shortcuts .shortcut,.mrlee-quick-card,.mrlee-six-level,.course-card,.topik-destinations a,.v24-pro-shortcuts a';
const cards = [links,...Object.keys(collections),'#advancedGrid a','[data-topic-scene]','.mr-new-card[href*="hoc-theo-bai"]','.mr-new-card[href*="bai-tu-vung"]','.seo-lesson-card[id^="bai-"]','.lesson-nav .lesson-link','.unit[data-bai]'].join(',');
function lesson(el,cap,bai) {
  if(!/^[1-6]$/.test(cap)||!/^([1-9]|1[0-5])$/.test(bai))return;
  const i=bai-1;
  const tile=document.createElement('i');
  tile.setAttribute('aria-hidden','true');
  tile.className='nav-lesson-art';
  tile.style.backgroundImage='url(assets/v306/images/nav/level-'+cap+'.webp)';
  tile.style.backgroundPosition=(i%5)*25+'% '+Math.floor(i/5)*50+'%';
  el.dataset.scene='lesson-'+cap+'-'+bai;
  el.prepend(tile);
}
function decorate(el) {
  if(el.querySelector(':scope > .nav-art,:scope > .nav-lesson-art'))return;
  if(el.hasAttribute('data-last-lesson')&&!el.hasAttribute('href'))return;
  const a=el.matches('.seo-lesson-card')?el.querySelector('a[href*="hoc-theo-bai"]'):el;
  if(!a)return;
  const url=new URL(a.href||location.href,location.href);
  const path=url.pathname.split('/').pop().replace(/\.html$/,'');
  const q=url.searchParams;
  if(el.matches('.unit'))return lesson(el,el.dataset.cap,el.dataset.bai);
  if(el.matches('.lesson-link'))return lesson(el,path.slice(-1),url.hash.slice(5));
  if(['hoc-theo-bai','bai-tu-vung'].includes(path)&&q.has('bai')&&el.matches('.mr-new-card,.seo-lesson-card'))return lesson(el,q.get('cap'),q.get('bai'));
  let key=levels[Number(q.get('level')||q.get('cap'))-1]||routes[path];
  if(el.closest('.mr27-shortcuts')&&path==='hoc-tieng-han')key='grammar';
  if(el.closest('.topik-destinations')&&path==='topik-kiem-tra-am-thanh')key='speak';
  for(const [selector,list] of Object.entries(collections)){
    if(el.matches(selector)){
      key=list[Array.from(document.querySelectorAll(selector)).indexOf(el)];
      break;
    }
  }
  const topic=el.dataset.topicScene||q.get('task')?.match(/^topic-advanced[3-6]-([a-z]+)$/)?.[1];
  if(topic)key=topics[topic]||topic;
  if(el.matches('.seo-pager a')&&path==='hoc-theo-bai'&&q.has('bai'))return lesson(el,q.get('cap'),q.get('bai'));
  if(!key||!/^[-a-z]+$/.test(key))return;
  const img=new Image();
  img.alt='';img.loading='lazy';img.decoding='async';
  img.className='nav-art';
  img.onerror=()=>{img.hidden=true;el.removeAttribute('data-scene')};
  img.src=key==='convenience-checkout'?'images/culture-speaking/convenience-checkout.webp':'assets/v306/images/nav/'+key+'.webp';
  el.dataset.scene=key;
  el.prepend(img);
}
function scan(root){
  if(root.matches?.(cards))decorate(root);
  root.querySelectorAll(cards).forEach(decorate);
}
scan(document);
const observer=new MutationObserver(records=>{
  for(const record of records){
    for(const node of record.addedNodes){
      if(node.nodeType===1&&node.isConnected&&!node.matches('img,i,script,style,link'))scan(node);
    }
    if(record.target.matches?.('[data-last-lesson][href]'))decorate(record.target);
  }
});
for(const root of document.querySelectorAll('#advancedGrid,#topicMenu,.mr-new-grid,.mrlee27-student-links,.lesson-nav,.mrlee-quick-grid,#rmLevelGrid,#rmLessonGrid,.level-grid,.unit-grid,.v24-pro-shortcuts')){
  observer.observe(root,{childList:true,subtree:true});
}
