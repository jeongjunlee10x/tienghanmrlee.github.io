/* TIẾNG HÀN MR LEE · V19 · one authoritative, local-HD Culture image engine.
 * 22 topics / 110 packaged illustrations; 5 themed images per lesson.
 * Education content, official-video source, authentication and scores untouched.
 * Old V171/V172/V1721 competing handlers are removed from HTML.
 * These are AI-created illustrations, NOT documentary photos or emergency guidance.
 */
(()=>{'use strict';
const MEDIA=window.MRLEE_CULTURE_V17_MEDIA||{};
const TOPICS=Object.keys(MEDIA);
if(TOPICS.length!==22){console.error('[MR LEE CULTURE V19] Expected 22 topics, got',TOPICS.length);return;}
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const DIR='images/culture-v20-hd/';
const V21='images/culture-v21-new/';
const V23='images/culture-v23-ai/';
const V24='images/culture-v24-ai/';
const V25='images/culture-v25-ai/';
const V31='images/culture-v31-photo/';
const V32='images/culture-v32-photo/';
const V33='images/culture-v33-photo/';
const V34='images/culture-v34-photo/';
const V35='images/culture-v35-photo/';
const V36='images/culture-v36-photo/';
const V37='images/culture-v37-photo/';
const V38='images/culture-v38-photo/';
const V44='images/culture-v44-photo/';
const NEW_V44=new Set(['an-toan-giao-thong']);
const V43='images/culture-v43-photo/';
const NEW_V43=new Set(['mat-dien-thoai']);
const V42='images/culture-v42-photo/';
const NEW_V42=new Set(['hoa-hoan']);
const V41='images/culture-v41-photo/';
const NEW_V41=new Set(['benh-vien']);
const V40='images/culture-v40-photo/';
const NEW_V40=new Set(['xe-buyt']);
const V39='images/culture-v39-photo/';
const NEW_V39=new Set(['tau-dien-ngam']);
const NEW_V38=new Set(['goi-cuu-ho']);
const NEW_V37=new Set(['so-cap-cuu']);
const NEW_V36=new Set(['hien-dai']);
const NEW_V35=new Set(['lich-su']);
const NEW_V34=new Set(['tro-choi']);
const NEW_V33=new Set(['cong-so']);
const NEW_V32=new Set(['kpop']);
const NEW_V31=new Set(['du-lich']);
const V26='images/culture-v26-ai/';
const V27='images/culture-v27-art/';
const V28='images/culture-v28-safe/';
const V29='images/culture-v29-photo/';
const NEW_V29=new Set(['lac-duong','mat-vi']);
const NEW_V28=new Set(['so-cap-cuu','goi-cuu-ho']);
const NEW_V27=new Set(['lich-su','hien-dai']);
const NEW_V26=new Set(['cong-so','tro-choi']);
const NEW_V25=new Set(['du-lich','kpop']);
const NEW_V24=new Set(['phe-lich-su','giao-duc']);
const NEW_V23=new Set(['le-hoi','am-thuc','truyen-thong','doi-song']);
const REPLACED=new Set(['le-hoi','am-thuc','doi-song','so-cap-cuu','goi-cuu-ho','lac-duong','mat-vi','tau-dien-ngam','xe-buyt','benh-vien','hoa-hoan','mat-dien-thoai','an-toan-giao-thong']);
const ORIGINAL='images/culture-v18-hd/';
const CAPTIONS=window.MRLEE_CULTURE_V20_CAPTIONS||{};
const V23_CAPTIONS=window.MRLEE_CULTURE_V23_CAPTIONS||{};
const V24_CAPTIONS=window.MRLEE_CULTURE_V24_CAPTIONS||{};
const V25_CAPTIONS=window.MRLEE_CULTURE_V25_CAPTIONS||{};
const V26_CAPTIONS=window.MRLEE_CULTURE_V26_CAPTIONS||{};
const V27_CAPTIONS=window.MRLEE_CULTURE_V27_CAPTIONS||{};
const V28_CAPTIONS=window.MRLEE_CULTURE_V28_CAPTIONS||{};
const V29_CAPTIONS=window.MRLEE_CULTURE_V29_CAPTIONS||{};
const FALLBACK='images/culture-v13/';
const ID=new URLSearchParams(location.search).get('chu-de')||TOPICS[0];
const safe=id=>TOPICS.includes(id)?id:null;
const legacyAsset=(id,index)=>(NEW_V27.has(id)?V27:(NEW_V26.has(id)?V26:(NEW_V25.has(id)?V25:(NEW_V24.has(id)?V24:(NEW_V23.has(id)?V23:(REPLACED.has(id)?V21:DIR)))))) + encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v='+(NEW_V27.has(id)?'27.0':(NEW_V26.has(id)?'26.0':(NEW_V25.has(id)?'25.0':(NEW_V24.has(id)?'24.0':(NEW_V23.has(id)?'23.0':'21.1')))));
const asset=(id,index)=>NEW_V44.has(id)?V44+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=44.0':NEW_V43.has(id)?V43+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=43.0':NEW_V42.has(id)?V42+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=42.0':NEW_V41.has(id)?V41+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=41.0':NEW_V40.has(id)?V40+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=40.0':NEW_V39.has(id)?V39+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=39.0':NEW_V38.has(id)?V38+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=38.0':NEW_V37.has(id)?V37+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=37.1':NEW_V36.has(id)?V36+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=36.0':NEW_V35.has(id)?V35+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=35.0':NEW_V34.has(id)?V34+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=34.0':NEW_V33.has(id)?V33+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=33.0':NEW_V32.has(id)?V32+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=32.0':NEW_V31.has(id)?V31+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=31.0':NEW_V29.has(id)?V29+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.webp?v=29.0':NEW_V28.has(id)?V28+encodeURIComponent(id)+'/'+String(index).padStart(2,'0')+'.svg?v=28.0':legacyAsset(id,index);
const backup=id=>FALLBACK+encodeURIComponent(id)+'.svg?v=20.0';
const backupOriginal=(id,k)=>(REPLACED.has(id)?V21:DIR)+encodeURIComponent(id)+'/'+String(k).padStart(2,'0')+'.webp?v=21.1';
const write=(parent,tag,klass,content)=>{const el=document.createElement(tag);if(klass)el.className=klass;if(content!==undefined)el.textContent=content;parent.append(el);return el};
const safety=new Set(['so-cap-cuu','goi-cuu-ho','hoa-hoan','benh-vien','an-toan-giao-thong']);
function load(img,id,k){
 if(!img||!safe(id))return;
 const url=asset(id,k),sceneCaption=((id==='so-cap-cuu'||id==='goi-cuu-ho')?V28_CAPTIONS[id]?.[k-1]:(id==='lich-su'||id==='hien-dai')?V27_CAPTIONS[id]?.[k-1]:(id==='cong-so'||id==='tro-choi')?V26_CAPTIONS[id]?.[k-1]:(id==='du-lich'||id==='kpop')?V25_CAPTIONS[id]?.[k-1]:(id==='phe-lich-su'||id==='giao-duc')?V24_CAPTIONS[id]?.[k-1]:(id==='am-thuc'||id==='truyen-thong'||id==='doi-song')?V23_CAPTIONS[id]?.[k-1]:null),alt=sceneCaption?(NEW_V38.has(id)?'Ảnh chụp dịch vụ khẩn cấp ':NEW_V37.has(id)?'Ảnh chụp buổi tập huấn CPR ':'Ảnh AI theo chủ đề ')+k+'/5: '+sceneCaption:(NEW_V29.has(id)?'Ảnh AI tái hiện chân thực ':NEW_V28.has(id)?'Đồ họa giáo dục an toàn ':NEW_V27.has(id)?'Đồ họa vector minh họa ':'Ảnh AI minh họa ')+k+'/5 — '+MEDIA[id].title;
 img.onerror=null;img.hidden=false;img.removeAttribute('style');
 img.loading=k===1?'eager':'lazy';img.decoding='async';
 img.alt=NEW_V44.has(id)?'Ảnh chụp thật tại Hàn Quốc '+k+'/5 — '+MEDIA[id].title:alt;img.dataset.mrleeCultureHd='27';
 const fail=()=>{img.removeEventListener('error',fail);img.src=backupOriginal(id,k);img.alt='Minh họa dự phòng — '+MEDIA[id].title;img.addEventListener('error',()=>{img.src=backup(id);img.alt='Đồ họa dự phòng — '+MEDIA[id].title;img.classList.add('mrleeCultureVector')},{once:true});};
 img.addEventListener('error',fail,{once:true});
 if(img.getAttribute('src')!==url)img.src=url;
}
const coverIndex={
  "le-hoi": 4,
  "am-thuc": 4,
  "truyen-thong": 2,
  "doi-song": 2,
  "phe-lich-su": 3,
  "giao-duc": 2,
  "du-lich": 4,
  "kpop": 2,
  "cong-so": 3,
  "tro-choi": 2,
  "lich-su": 2,
  "hien-dai": 2,
  "so-cap-cuu": 5,
  "goi-cuu-ho": 2,
  "lac-duong": 2,
  "mat-vi": 3,
  "tau-dien-ngam": 5,
  "xe-buyt": 3,
  "benh-vien": 3,
  "hoa-hoan": 5,
  "mat-dien-thoai": 3,
  "an-toan-giao-thong": 3
};
function covers(){
 const grid=$('#topics');if(!grid)return;
 $$('#topics a.topic').forEach((card,position)=>{
  let id=null;try{id=new URL(card.href,location.href).searchParams.get('chu-de')}catch{}
  if(!safe(id))return;
  const img=$('img',card);if(!img)return;
  if(img.dataset.mrleeCultureHd==='27'&&img.getAttribute('src')===asset(id,coverIndex[id]||2))return;
  load(img,id,coverIndex[id]||2);
  img.loading=position<3?'eager':'lazy';
  img.fetchPriority=position<3?'high':'low';
  img.width=(NEW_V44.has(id)||NEW_V39.has(id)||NEW_V29.has(id)||NEW_V28.has(id)||NEW_V27.has(id)||NEW_V23.has(id))?1536:2040;img.height=(NEW_V39.has(id)||NEW_V29.has(id)||NEW_V28.has(id)||NEW_V27.has(id)||NEW_V23.has(id))?1024:1360;
  const old=$('.mr172AiTag',card);
  const countChip=$('.cultureV16TopicTag',card);
  if(countChip)countChip.textContent='🖼 5 ảnh minh họa';
  if(old)old.textContent=NEW_V44.has(id)?'Ảnh chụp thực tế · có nguồn giấy phép':NEW_V29.has(id)?'Ảnh AI chân thực · theo tình huống':(NEW_V28.has(id)||NEW_V27.has(id))?'Đồ họa vector · rõ nét':'Minh họa AI · theo chủ đề';
  else if(!$('.mrleeCultureTag',card))write($('.topicText',card)||card,'span','mrleeCultureTag',NEW_V29.has(id)?'Ảnh AI chân thực · theo tình huống':(NEW_V28.has(id)||NEW_V27.has(id))?'Đồ họa vector · rõ nét':'Minh họa AI · theo chủ đề');
 });
}
function hub(){
 const grid=$('#topics');if(!grid)return;
 covers();
 const panel=$('#topicSection .sectionHeading');
 if(panel){
  const h=$('h2',panel),p=$('p',panel);
  if(h)h.textContent='22 chủ đề · Hình minh họa rõ nét và hướng dẫn thực tế';
  if(p)p.textContent='Mỗi chủ đề có 5 ảnh minh họa AI độc lập, chú thích dễ đọc và nội dung kỹ năng sống. Đây không phải ảnh chụp thực tế.';
 }
 const header=$('.heroVisual');
 if(header){
  const keys=['le-hoi','am-thuc','tau-dien-ngam','so-cap-cuu'];
  $$('img',header).slice(0,4).forEach((img,i)=>load(img,keys[i],keys[i]==='le-hoi'?2:1));
 }
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;covers()})})
  .observe(grid,{childList:true,subtree:false});
}
function view(src,alt){
 const before=document.activeElement;
 const overlay=document.createElement('div');overlay.className='mrleeCultureViewer';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Xem ảnh minh họa kích thước lớn');
 const button=write(overlay,'button','mrleeCultureViewerClose','✕ Đóng ảnh');button.type='button';
 const img=write(overlay,'img','');img.src=src;img.alt=alt;img.decoding='async';
 write(overlay,'p','',alt+' · Hình AI minh họa, không phải ảnh tư liệu');
 function close(){document.removeEventListener('keydown',key);overlay.remove();document.body.classList.remove('mrleeCultureOpen');before?.focus?.()}
 function key(e){if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();button.focus()}}
 button.addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 document.addEventListener('keydown',key);document.body.append(overlay);document.body.classList.add('mrleeCultureOpen');button.focus();
}
function lesson(){
 const parent=$('#lessonContent'),t=MEDIA[ID];if(!parent||!t)return;
 for(const id of ['cultureImagesV16','cultureImagesV17','cultureImagesV172','mrleeAiPhotos','realPhotos'])document.getElementById(id)?.remove();
 const legacy=$('#image');if(legacy)legacy.hidden=true;
 // Topic-specific, pre-rendered HTML galleries for topics 03–14: leave these intact.
 const staticGallery=ID==='truyen-thong'?$('#cultureImagesV19Topic3'):ID==='doi-song'?$('#cultureImagesV19Topic4'):ID==='phe-lich-su'?$('#cultureImagesV19Topic5'):ID==='giao-duc'?$('#cultureImagesV19Topic6'):ID==='du-lich'?$('#cultureImagesV19Topic7'):ID==='kpop'?$('#cultureImagesV19Topic8'):ID==='cong-so'?$('#cultureImagesV19Topic9'):ID==='tro-choi'?$('#cultureImagesV19Topic10'):ID==='lich-su'?$('#cultureImagesV19Topic11'):ID==='hien-dai'?$('#cultureImagesV19Topic12'):ID==='so-cap-cuu'?$('#cultureImagesV19Topic13'):ID==='goi-cuu-ho'?$('#cultureImagesV19Topic14'):ID==='lac-duong'?$('#cultureImagesV19Topic15'):ID==='mat-vi'?$('#cultureImagesV19Topic16'):ID==='tau-dien-ngam'?$('#cultureImagesV19Topic17'):ID==='xe-buyt'?$('#cultureImagesV19Topic18'):ID==='benh-vien'?$('#cultureImagesV19Topic19'):ID==='hoa-hoan'?$('#cultureImagesV19Topic20'):ID==='mat-dien-thoai'?$('#cultureImagesV19Topic21'):ID==='an-toan-giao-thong'?$('#cultureImagesV19Topic22'):null;
 if(staticGallery){
  $('#cultureImagesV19.mrleeFoodStatic')?.remove();
  const hero=$('#topicHero img');if(hero)load(hero,ID,1);
  for(const a of $$('.sidePanel a[href="#image"],.sidePanel a[href="#cultureImagesV16"],.sidePanel a[href="#cultureImagesV17"]')){
   a.href='#'+staticGallery.id;a.textContent=(ID==='xe-buyt'||ID==='benh-vien'||ID==='hoa-hoan'||ID==='mat-dien-thoai'||ID==='an-toan-giao-thong')?'5 ảnh chụp thực tế HD':'5 ảnh minh họa HD';
  }
  return;
 }
 let section=$('#cultureImagesV19');
 // Static food gallery is only for am-thuc; remove it before rendering any other topic.
 if(section?.classList.contains('mrleeFoodStatic') && ID!=='am-thuc'){section.remove();section=null;}
 if(!section){
  section=document.createElement('section');section.id='cultureImagesV19';section.className='lessonBlock mrleeCulture19';
  write(section,'h2','','II. Bộ ảnh minh họa chất lượng cao');
  write(section,'p','mrleeCultureLead','Mỗi chủ đề gồm 5 hình minh họa rõ nét; các nhóm được cập nhật theo từng đợt. Hình AI hoặc vector không phải ảnh tư liệu, và không thể thay thế đào tạo sơ cứu chuyên môn.');
  const gallery=write(section,'div','mrleeCultureGrid');
  for(let i=1;i<=5;i++){
   const fig=write(gallery,'figure','mrleeCultureFigure');
   const image=write(fig,'img','mrleeCultureFull');
   load(image,ID,i);image.loading=i===1?'eager':'lazy';
   image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label','Xem lớn ảnh minh họa '+i+' của '+t.title);
   const show=()=>view(image.currentSrc||image.src,image.alt);
   image.addEventListener('click',show);image.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}});
   const cap=write(fig,'figcaption','');
   write(cap,'b','','Ảnh minh họa '+String(i).padStart(2,'0')+' / 05');
   write(cap,'span','',V29_CAPTIONS[ID]?.[i-1]||V28_CAPTIONS[ID]?.[i-1]||V27_CAPTIONS[ID]?.[i-1]||V26_CAPTIONS[ID]?.[i-1]||V25_CAPTIONS[ID]?.[i-1]||V24_CAPTIONS[ID]?.[i-1]||V23_CAPTIONS[ID]?.[i-1]||CAPTIONS[ID]?.[i-1]||t.title);if(t.ko)write(cap,'small','',t.ko);
  }
  const caution=safety.has(ID)?
   'Lưu ý: hình vẽ chỉ phục vụ nhận biết tình huống, không hướng dẫn thao tác sơ cứu. Trong trường hợp khẩn cấp ở Hàn Quốc, gọi 119 (cứu hỏa/cấp cứu) hoặc 112 (cảnh sát).':
   'Hình AI chỉ nhằm hỗ trợ học tập, không phải ảnh tư liệu; chữ trên biển báo, tài liệu hoặc bản đồ trong ảnh có thể không chính xác. Vui lòng đối chiếu nguồn chính thức.';
  write(section,'p','mrleeCultureNotice',caution);
  const anchor=$('#read')||$('#how')||parent.firstElementChild;
  if(anchor)anchor.insertAdjacentElement('beforebegin',section);else parent.append(section);
 }
 const hero=$('#topicHero img');if(hero)load(hero,ID,(ID==='am-thuc'||ID==='truyen-thong'||ID==='doi-song'||ID==='phe-lich-su'||ID==='giao-duc'||ID==='du-lich'||ID==='kpop'||ID==='cong-so'||ID==='tro-choi'||ID==='lich-su'||ID==='hien-dai'||ID==='so-cap-cuu'||ID==='goi-cuu-ho')?1:2);
 for(const a of $$('.sidePanel a[href="#image"],.sidePanel a[href="#cultureImagesV16"],.sidePanel a[href="#cultureImagesV17"],.sidePanel a[href="#cultureImagesV172"]')){
  a.href='#cultureImagesV19';a.textContent='5 ảnh minh họa HD';
 }
}
function start(){hub();lesson();console.info('[MR LEE Culture V20] Ready: 22 topics / 65 redesigned V21 artworks in 13 reported topics + V20 for other topics')}
if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();