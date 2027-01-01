import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const e=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ext=(url,label)=>/^https:\/\//i.test(url)?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(label)+' ↗</a>':'';
const slug=t=>t.toLowerCase().replaceAll('đ','d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
export async function buildSchools(root,out,origin){
 const read=async f=>JSON.parse(await readFile(join(root,f),'utf8'));
 const {schools,source,sourceDates}=await read('university-map/universities.json');
 const profiles=await read('assets/uni/profiles.json'),facts=await read('assets/campus/registry.json');
 const addresses=await read('assets/uni/addresses.json');
 const subjects=await read('assets/uni/fields.json');
 const extra=Object.values((await read('university-map/campus-details.json')).campuses);
 const regions=Object.fromEntries((await read('university-map/regions.json')).regions.map(r=>[r.id,r.vi||r.en]));
 const dir='tra-cuu-truong-dai-hoc',map='ban-do-dai-hoc-han-quoc',folder='truong-dai-hoc/';
 const byKo=new Map(schools.map(x=>[x.ko,x])),paths=new Set(),index=[];
 if(byKo.size!==schools.length)throw Error('Tên trường trùng');
 for(const k of Object.keys(profiles))if(!byKo.has(k))throw Error(k);
 for(const x of schools){
  const p=profiles[x.ko]||{},f=facts[x.ko]||{};
  if(f.wiki&&subjects.schools[x.ko])f.historyFields=subjects.schools[x.ko].map(k=>subjects.labels[k]+' · '+k);
  const parent=byKo.get(x.ko.split(' ')[0]);
  const child=parent&&parent!==x;
  const en=x.en.trim().replace(/\s+/g,' ');
  const name=p.name||x.vi||(child?'Sau đại học · '+en:en.match(/ University$/i)?'Đại học '+en.replace(/ University$/i,''):en.match(/ College$/i)?'Cao đẳng '+en.replace(/ College$/i,''):en);
  const path=folder+(p.slug||((slug(name).slice(0,86)||'truong')+'-'+x.id));
  if(paths.has(path)||!/^[a-z0-9/-]+$/.test(path))throw Error(path);
  paths.add(path);
  // Two legacy Dongguk entries duplicate the two addressed campuses.
  const campuses=x.campuses.filter(c=>x.ko!=='동국대학교'||c.address).map(c=>{
   const d=extra.find(t=>t.school_ko===x.ko&&t.region===c.region&&c.address?.includes(t.address_hint_ko));
   return {region:c.region,city:c.cityKo,area:regions[c.region]||c.region,address:c.address||p.address,viAddress:addresses[c.address]||p.viAddress,label:c.vi||c.ko,phone:d?.phone||p.phone||f.phone,contact:d?.phone_label||p.phoneLabel,ref:d?.source_url,contactChecked:d?.verified_at,point:f.point};
  });
  index.push({...f,...p,id:x.id,ko:x.ko,en,name,path,website:p.website||x.website,parent:child?parent.id:null,kind:child||x.ko.includes('대학원')?'Sau đại học':/대학교$/.test(x.ko)?'Đại học':/대학$/.test(x.ko)?'Cao đẳng':'Khác',campuses,alias:[p.alias,...x.aliases||[]].filter(Boolean).join(' ')});
 }
 const ids=new Map(index.map(x=>[x.id,x]));
 if(ids.size!==index.length)throw Error('ID trùng');
 index.sort((a,b)=>Number(!!b.intro)-Number(!!a.intro)||Number(!!b.dorm)-Number(!!a.dorm)||a.name.localeCompare(b.name,'vi'));
 await mkdir(join(out,folder),{recursive:true});
 let files=0,bytes=0;
 async function put(path,data){await writeFile(join(out,path),data);files++;bytes+=Buffer.byteLength(data)}
 const home=await readFile(join(root,'index.html'),'utf8');
 const contacts=home.match(/<footer class="site-footer studio-contacts"[\s\S]*?<\/footer>/)[0];
 function layout(page,title,desc,body,x){
  const url=origin+'/'+page,atlas=page===map;
  const nav=[['index','Trang chủ'],['tuyen-sinh','Tuyển sinh'],[dir,'Tra cứu trường'],[map,'Bản đồ đại học'],['bang-diem-tuan-v12','Điểm học tập tuần'],['hoc-tieng-han','Học'],['kiem-tra-topik','TOPIK']];
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/"><title>${e(title)} | MR LEE</title>
  <meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:title" content="${e(title)}"><meta property="og:image" content="${origin}/assets/${x?.photo?'uni/'+x.photo+'.jpg':'branding/logo-mrlee.png'}">
  ${x&&!x.intro?'<meta name="robots" content="noindex,follow">':''}
  ${x?'<script type="application/ld+json">'+json({'@context':'https://schema.org','@type':'CollegeOrUniversity',name:x.ko,alternateName:[x.name,x.en],url,mainEntityOfPage:url})+'</script>':''}
  ${atlas?'<link rel="stylesheet" href="assets/uni/leaflet.css"><script defer src="assets/uni/leaflet.js"></script>':''}
  <link rel="stylesheet" href="assets/uni/directory.css"><link rel="stylesheet" href="assets/mrlee-live/live.css"><meta name="mr-release-index" content="/mr-release.json"><script type="module" src="assets/mrlee-live/live.js?v=110"></script><script defer src="assets/uni/directory.js"></script><script type="module" src="assets/campus/account.js"></script></head>
  <body class="${atlas?'atlas':''}"><header class="site-header"><a class="logo" href="index.html"><img src="assets/branding/logo-mrlee.png" alt="">MR LEE</a><nav>${nav.map(([path,t])=>'<a '+(path===(x?dir:page)?'aria-current="page" ':'')+'href="'+path+'.html">'+t+'</a>').join('')}</nav>
  <button id="theme" aria-label="Đổi giao diện Tươi mới hoặc Viễn tưởng">Fresh / Future</button><a class="cp-account" href="dang-nhap.html">Tài khoản</a><a class="cta" href="tuyen-sinh.html#dang-ky">Đăng ký tư vấn</a><span class="header-inner"></span><details class="menu"><summary>Menu</summary><div><a href="trung-tam-hoc-vien.html">Hồ sơ học viên</a><a href="ai-mrlee.html">Trợ giảng AI</a><a href="hoc-bong-han-quoc.html">Học bổng</a><a href="lich-su-hoc-tap.html">Lịch sử</a><a href="ban-do-dai-hoc-han-quoc-chi-tiet.html">Bản đồ chi tiết cũ</a></div></details></header>
  <main>${body}</main>${atlas?'':contacts}${page===dir?'<script defer src="/assets/community/nav.js?v=110"></script>':''}</body></html>`;
 }
 function media(x){
  const photos=x.gallery||[], video=x.video;
  if(video&&!/^[a-zA-Z0-9_-]{11}$/.test(video[0]))throw Error('Video '+x.ko);
  for(const [url] of photos){
   const u=new URL(url);
   if(u.protocol!=='https:'||u.hostname!==new URL(x.housing).hostname)throw Error('Ảnh ngoài nguồn '+x.ko);
  }
  const album=photos.length?`<section class="album" aria-label="Ảnh ký túc xá">
  <div class="frame"><a id="original" target="_blank" rel="noopener" href="${e(photos[0][0])}"><img id="mainImage" loading="lazy" src="${e(photos[0][0])}" alt="${e(photos[0][1])}"></a>
  <p id="unavailable" hidden>Không tải được ảnh. ${ext(x.housing,'Xem trực tiếp tại trường')}</p></div>
  <div class="controls"><button id="prev" aria-label="Ảnh trước">←</button><strong aria-live="polite" id="caption">${e(photos[0][1])}</strong><button id="next" aria-label="Ảnh sau">→</button></div>
  <div class="thumbs">${photos.map(([src,label],i)=>'<button data-slide="'+i+'" aria-pressed="'+(i===0)+'"><img loading="lazy" src="'+e(src)+'" alt="'+e(label)+'"></button>').join('')}</div>
  <small>Ảnh từ ${ext(x.housing,x.ko)} · Chọn ảnh lớn để mở bản gốc. Trang thiết bị có thể thay đổi theo từng phòng.</small></section>`:'';
  return album+(video?`<a class="video" href="https://www.youtube.com/watch?v=${video[0]}" target="_blank" rel="noopener noreferrer"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/${video[0]}/hqdefault.jpg"><span>▶ Xem trên YouTube ↗<br><b>${e(video[1])}</b></span></a><small>Video tham khảo từ trường hoặc người học. Đối chiếu với thông tin hiện tại của từng cơ sở.</small>`:'');
 }
 const lookup='<div class="toolbar"><input id="search" type="search" aria-label="Tìm trường" placeholder="Tên trường, tên viết tắt, khu vực…" autocomplete="off"><select id="region" aria-label="Khu vực"><option value="">Mọi khu vực</option>'+Object.entries(regions).map(([k,v])=>'<option value="'+k+'">'+e(v)+'</option>').join('')+'</select><select id="kind" aria-label="Loại trường"><option value="">Loại trường</option><option>Đại học</option><option>Cao đẳng</option><option>Sau đại học</option><option>Khác</option></select><button id="reset">Đặt lại</button></div>';
 const list='<aside><p id="count" role="status"></p><div id="results"></div><button id="more">Xem thêm</button></aside>';
 const compare='<button id="compare">So sánh</button><dialog id="modal"></dialog>';
 const form='<select id="owner" aria-label="Loại hình"><option value="">Loại hình</option><option>Tư thục</option><option>Công lập</option><option>Quốc lập</option></select>';
 const directory=`<section class="hero"><small>대한민국 대학 안내</small><h1>Khám phá các trường đại học Hàn Quốc</h1><p>Tìm theo tên tiếng Việt, tiếng Anh, tiếng Hàn hoặc lĩnh vực đào tạo đã có dữ liệu.</p>${lookup}</section>
 <div class="toolbar">${form}<select id="info" aria-label="Thông tin có sẵn"><option value="">Thông tin có sẵn</option><option value="housing">Nguồn KTX</option><option value="gallery">Ảnh KTX</option><option value="video">Video</option><option value="tuition">Học phí hệ tiếng</option><option value="scholar">Học bổng</option><option value="fields">Ngành đào tạo</option><option value="point">Có vị trí tham khảo</option></select><select id="budget" aria-label="Học phí hệ tiếng một kỳ"><option value="">Học phí hệ tiếng / kỳ</option><option value="1500000">Đến 1,5 triệu KRW</option><option value="1800000">Đến 1,8 triệu KRW</option><option value="2000000">Đến 2 triệu KRW</option></select><button id="saved">Đã lưu</button>${compare}<button id="view">Danh sách</button><a class="solid" href="${map}.html">Mở bản đồ ↗</a></div>
 <details><summary>Gợi ý chọn trường theo nhu cầu</summary><p>Chọn khu vực và loại trường ở trên, sau đó nhập ngành quan tâm. Kết quả chỉ xét các trường có thông tin tương ứng, chưa đánh giá khả năng trúng tuyển.</p><input id="interest" placeholder="Ví dụ Phúc lợi xã hội" aria-label="Ngành quan tâm"><button id="suggest">Tìm theo ngành</button> <a href="ai-mrlee.html">Hỏi trợ giảng AI ↗</a></details>
 ${list}<p>Danh mục gồm cả đơn vị sau đại học. Đối chiếu tình trạng hoạt động và thông báo tuyển sinh trước khi nộp hồ sơ.</p>`;
 await put(dir+'.html',layout(dir,'Tra cứu trường đại học Hàn Quốc','Tìm trường theo tên, khu vực và ngành học. Xem địa chỉ, ký túc xá và so sánh các trường Hàn Quốc.',directory));
 await put(map+'.html',layout(map,'Bản đồ đại học Hàn Quốc','Tìm địa chỉ, số điện thoại và đường đến cơ sở đào tạo ở Hàn Quốc.',`<h1>Bản đồ đại học Hàn Quốc</h1>${lookup}<div class="toolbar"><button id="toggle">Ẩn danh sách</button><button id="expand">Toàn màn hình</button><a class="solid" href="${dir}.html">Tra cứu trường</a><small>Ghim tham khảo theo địa chỉ khớp nguồn, không phải cổng trường. Chọn vùng để lọc.</small></div><div id="workspace">${list}<div id="map" aria-label="Bản đồ Hàn Quốc"></div></div>`));files--;
 const address=c=>e(c.address||'Chưa xác minh địa chỉ');
 for(const x of index){
  const related=index.filter(y=>y.parent===x.id||y.id===x.parent);
  const photo=extra.find(p=>p.school_ko===x.ko&&p.photo_source);
  const school=`<div class="crumb"><a href="${dir}.html">Tra cứu trường</a> / ${e(x.kind)}</div>
  <section class="hero ${x.photo?'photo':''}">${x.photo?'<img src="assets/uni/'+x.photo+'.jpg" alt="Khuôn viên '+e(x.name)+'">':''}
  <small lang="ko">${e(x.ko)}</small><h1>${e(x.name)}</h1><p>${e(x.en)}</p><p>${[...new Set(x.campuses.map(c=>c.area)),x.owner,x.year?'Mốc thành lập · '+x.year:null].filter(Boolean).map(e).join(' · ')}</p>
  <div class="toolbar"><a class="solid" href="${map}.html?id=${x.id}">Xem bản đồ</a><button data-save="${x.id}">Lưu trường</button><button data-add="${x.id}">Thêm so sánh</button>${compare}${ext(x.website,'Website trường')}</div></section>
  ${photo?'<small>'+ext(photo.photo_source,photo.photo_credit+' · '+photo.photo_license)+'</small>':''}
  <div class="split"><article>
  <h2>Tổng quan</h2><p>${e(x.intro||[x.ko,x.kind,...new Set(x.campuses.map(c=>c.area))].join(' · '))}</p>
  <p>${x.campuses.length} địa điểm trong danh mục. Phân loại visa TOP 1/2/3 và tình trạng tuyển sinh quốc tế chưa được xác minh cho kỳ 2027.</p>
  ${x.fields?.length?'<h2>Lĩnh vực đào tạo</h2><ul>'+x.fields.map(v=>'<li>'+e(v)+'</li>').join('')+'</ul><p>Danh sách chọn lọc. Kiểm tra ngành nhận sinh viên quốc tế trong đề án tuyển sinh.</p>':''}
   ${x.historyFields?'<details><summary>Ngành từng đào tạo · '+x.historyFields.length+'</summary><p>Tham khảo lịch sử từ Wikipedia tiếng Hàn. Không dùng để xác định chỉ tiêu hay ngành mở tuyển năm 2027.</p><ul>'+x.historyFields.map(v=>'<li>'+e(v)+'</li>').join('')+'</ul></details>':''}
  <h2>Ký túc xá</h2>${x.dormPhoto?`<figure><a href="assets/uni/${x.dormPhoto[0]}.webp" target="_blank" rel="noopener"><img loading="lazy" src="assets/uni/${x.dormPhoto[0]}.webp" alt="${e(x.dormPhoto[1])}"></a><figcaption>${e(x.dormPhoto[1])} · ${ext(x.dormPhoto[3],x.dormPhoto[2])} · WebP ${x.dormPhoto[0]==='khu-dorm'?ext('https://creativecommons.org/licenses/by-sa/4.0/','Giấy phép'):''}</figcaption></figure>`:''}<p>${e(x.dorm||'Chưa xác minh loại phòng, giá thuê và đợt đăng ký.')}</p>${ext(x.housing,'Xem cơ sở vật chất tại trang KTX của trường')}
  ${media(x)}
  <h2>Học phí và học bổng</h2>
  ${x.tuition?`<section class="fee"><strong>Hệ tiếng Hàn · KRW</strong><p>${e(x.tuition)}</p><small>Đối chiếu ngày 30/12/2026. Mức phí áp dụng cho chương trình tiếng nêu trên. Xác nhận lại đúng kỳ trước khi chuyển tiền.</small><div class="toolbar">${ext(x.sources['Học phí hệ tiếng'],'Bảng phí gốc')}<button id="prefill" data-fee="${x.perTerm}" data-apply="${x.application??''}">Tính thử theo mức này</button></div></section>`:''}<p>${e(x.scholar||'Chưa có bảng học bổng đã xác minh theo ngành và kỳ nhập học.')}</p><a href="hoc-bong-han-quoc.html">Tra cứu chương trình học bổng</a>
  <details><summary>Tính chi phí dự kiến</summary><p>Tự nhập số tiền theo thông báo trường. Đơn vị KRW. Mức học bổng chỉ áp dụng cho học phí.</p>
  <form id="cost">${['Học phí / kỳ','Số kỳ / năm','Học bổng (%)','Phí một lần, gồm đặt cọc','Nhà ở / tháng','Sinh hoạt / tháng','Tỷ giá VND cho 1 KRW (tùy chọn)'].map((l,i)=>'<label>'+l+'<input type="number" min="'+(i===1?1:0)+'" '+(i===6?'step="any"':'required')+(i===2?' max="100"':'')+(i===1?' max="12"':'')+'></label>').join('')}<button>Tính dự toán</button><output></output></form></details>
  <details><summary>Hồ sơ cần đối chiếu</summary><p>Gợi ý chuẩn bị, lưu trên thiết bị này. Yêu cầu chính thức phụ thuộc trường và hệ học.</p>${['Thông báo và hạn nộp','Bằng cấp và bảng điểm','Chứng chỉ ngoại ngữ','Minh chứng tài chính','Hồ sơ nhân thân và bản dịch'].map((l,i)=>'<label><input type="checkbox" data-task="'+x.id+'-'+i+'"> '+l+'</label>').join('')}<a href="tuyen-sinh.html#chuan-bi">Xem hướng dẫn hồ sơ</a></details>
  </article><aside><h2>Địa chỉ và liên hệ</h2>${x.campuses.map((c,i)=>`<section><b>${e(c.area)} · ${e(c.label||i+1)}</b><p>${address(c)}</p>${c.viAddress?'<small>Phiên âm tham khảo · '+e(c.viAddress)+', '+e(c.area)+', Hàn Quốc</small>':''}<p>${e(c.contact||'Điện thoại')} · ${e(c.phone||'Chưa xác minh')}</p><a href="${map}.html?id=${x.id}&amp;campus=${i}">Xem vị trí ↗</a> ${ext(c.ref,'Nguồn liên hệ')}</section>`).join('')}
  <h2>Nguồn đối chiếu</h2><small>Rà soát 30/12/2026 · Danh mục gốc ${e(sourceDates[0])}</small>
  <div class="sources">${x.id.startsWith('kr-')?ext(source,'Dữ liệu công Hàn Quốc'):'Danh mục bổ sung MR LEE'}${ext(x.website,'Cổng trường')}${ext(x.wiki,'Wikipedia tiếng Hàn · dữ liệu tham khảo')}${Object.entries(x.sources||{}).map(([k,v])=>ext(v,k)).join('')}</div>
  ${related.length?'<h2>Đơn vị liên quan</h2>'+related.map(y=>'<p><a href="'+y.path+'.html">'+e(y.name)+'</a></p>').join(''):''}</aside></div>`;
  await put(x.path+'.html',layout(x.path,x.name+' – Tra cứu trường Hàn Quốc',x.name+' ('+x.ko+'). Địa chỉ, thông tin liên hệ và nguồn tra cứu tuyển sinh tại '+x.campuses[0].area+'.',school,x));
 }
 await put('universities-index.json',json(index));
 const audit=index.map(x=>{
  const fields={'năm thành lập':x.year,'loại hình':x.owner,'lĩnh vực':x.fields||x.historyFields,'ảnh trường':x.photo,'ảnh KTX':x.dormPhoto||x.gallery,'video':x.video,'nguồn KTX':x.housing,'học bổng':x.scholar,'TOP visa':x.visa,'học phí':x.tuition,'điện thoại đầy đủ':x.campuses.every(c=>c.phone),'tọa độ tham khảo':x.point,'thành tựu':x.achievements,'tuyển sinh 2027':x.admission2027};
  return {id:x.id,name:x.name,ko:x.ko,path:x.path,indexable:!!x.intro,missing:Object.keys(fields).filter(k=>!fields[k]),campuses:x.campuses.map(c=>({address:c.address,phone:c.phone,label:c.contact,source:c.ref,contactChecked:c.contactChecked})),
   sources:[...new Set([x.website,x.wiki,x.housing,...x.campuses.map(c=>c.ref),...(x.gallery||[]).map(img=>img[0]),x.dormPhoto?.[3],x.video?'https://www.youtube.com/watch?v='+x.video[0]:null,...Object.values(x.sources||{})].filter(Boolean))]};
 });
 await put('university-audit.json',json(audit));
 const urls=[dir,...index.filter(x=>x.intro).map(x=>x.path)];
 await put('sitemap-universities.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(t=>'<url><loc>'+origin+'/'+t+'</loc></url>').join('')+'</urlset>');
 console.log('University pages',index.length,'locations',index.flatMap(x=>x.campuses).length,'reference markers',index.filter(x=>x.point).length);
 return {files,bytes};
}
