(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function persist(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('Trình duyệt không cho phép lưu trên thiết bị.')}}
function make(tag,txt,cls){const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;return el}
const action=(txt,run)=>{let n=make('button',txt);n.onclick=run;return n};
const link=(txt,url)=>{let a=make('a',txt);a.href=url;return a};
function theme(t){
 document.documentElement.dataset.mrleeTheme=t;
 $('#theme').textContent=t==='fresh'?'Fresh ☀':'Future ☾';
}
try{theme(localStorage.getItem('MRLEE.THEME.V1')==='future'?'future':'fresh')}catch{theme('fresh')}
$('#theme').onclick=()=>{
 const t=document.documentElement.dataset.mrleeTheme==='future'?'fresh':'future';theme(t);
 try{localStorage.setItem('MRLEE.THEME.V1',t);sessionStorage.setItem('MRLEE.THEME.ENTRY.V1',t)}catch{}
};
for(const el of all('[data-task]')){
 const key='mrlee.docs.'+el.dataset.task;el.checked=load(key,false);el.onchange=()=>persist(key,el.checked);
}
if($('#prefill'))$('#prefill').onclick=ev=>{
 const form=$('#cost'),fields=form.querySelectorAll('input');
 fields[0].value=ev.currentTarget.dataset.fee;
 if(!fields[3].value)fields[3].value=ev.currentTarget.dataset.apply;
 if(!fields[2].value)fields[2].value='0';
 form.closest('details').open=true;fields[1].focus();
 $('output').textContent='Học phí hệ tiếng và phí đăng ký (nếu có) đã được điền. Cộng thêm tiền đặt cọc vào phí một lần nếu cần.';
};
const slides=all('[data-slide]');
if(slides.length){
 let current=0,touch;
 const large=$('#mainImage');
 function show(index){
  current=(index+slides.length)%slides.length;
  const thumb=slides[current].querySelector('img');
  $('#unavailable').hidden=true;large.hidden=false;
  large.alt=thumb.alt;large.src=thumb.src;$('#original').href=thumb.src;
  $('#caption').textContent=(current+1)+'/'+slides.length+' · '+thumb.alt;
  slides.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  $('.thumbs').scrollLeft=slides[current].offsetLeft-$('.thumbs').clientWidth/2+40;
 }
 large.onerror=()=>{large.hidden=true;$('#unavailable').hidden=false};
 slides.forEach((b,i)=>b.onclick=()=>show(i));
 $('#prev').onclick=()=>show(current-1);$('#next').onclick=()=>show(current+1);
 if(slides.length===1)$('#prev').hidden=$('#next').hidden=true;
 $('.album').onkeydown=ev=>{
  if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();show(current+(ev.key==='ArrowLeft'?-1:1))}
 };
 $('.frame').ontouchstart=ev=>{touch=ev.touches[0].clientX};
 $('.frame').ontouchend=ev=>{
  const dx=ev.changedTouches[0].clientX-touch;if(Math.abs(dx)>55)show(current+(dx<0?1:-1));
 };
 show(0);
}
if($('#cost'))$('#cost').onsubmit=ev=>{
 ev.preventDefault();
 let [fee,n,rate,one,rent,life,fx]=[...ev.target.querySelectorAll('input')].map(x=>Number(x.value));
 const money=v=>Math.round(v).toLocaleString('vi-VN');
 const annual=fee*(1-rate/100)*n+12*(rent+life);
 $('output').textContent=[[12/n,'Kỳ đầu'],[6,'6 tháng'],[12,'Năm đầu']].map(([m,l])=>{
  const v=one+annual*m/12;
  return l+' · '+money(v)+' KRW'+(fx?' ≈ '+money(v*fx)+' VND':'')
 }).join('\n')+'\nPhân bổ đều theo tháng, tính phí một lần ở đầu mỗi phương án.';
};
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[\s.,()·'’_-]/g,'');
const getSet=k=>new Set([load(k,[])].flat().filter(v=>typeof v==='string'));
const saveKey='mrlee.campus.saved.v1',compareKey='mrlee.unis.compare';
const saved=getSet(saveKey),chosen=getSet(compareKey);
const params=new URLSearchParams(location.search),atlas=$('#map');
let items=[],filtered=[],savedOnly=false,limit=18,schoolMap,layer,areas={},bounds,geoLayer;
function sync(){
 for(const [attr,set,off,on] of [['save',saved,'Lưu trường','Đã lưu ✓'],['add',chosen,'So sánh','Bỏ so sánh']]){
  for(const b of all('[data-'+attr+']')){
   const active=set.has(b.dataset[attr]);b.textContent=active?on:off;b.setAttribute('aria-pressed',active);
   b.onclick=()=>{
    const id=b.dataset[attr];
    if(active)set.delete(id);
    else if(set===chosen&&set.size>=4){alert('Bạn đã chọn 4 trường. Hãy bỏ một trường trước khi thêm.');return}
    else set.add(id);
    persist(set===saved?saveKey:compareKey,[...set]);sync();
    if(savedOnly&&set===saved)filter();
    if($('#modal')?.open)compare();
   };
  }
 }
 if($('#compare'))$('#compare').textContent='So sánh · '+chosen.size+'/4';
 if($('#saved'))$('#saved').textContent='Đã lưu · '+saved.size;
}
function compare(){
 const m=$('#modal');m.replaceChildren(action('Đóng ×',()=>m.close()),make('h2','So sánh trường'));
 if(!chosen.size)m.append('Chọn tối đa bốn trường trong danh mục.');
 const row=make('div',null,'compare');
 for(const x of items.filter(x=>chosen.has(x.id))){
  const col=make('article');col.append(link(x.name,x.path+'.html'));
  for(const [k,v] of [['Khu vực',x.campuses.map(c=>c.area).join(', ')],['Mốc thành lập',x.year],['Loại hình',x.owner],['Lĩnh vực',x.fields?.join(' · ')],['Liên hệ',x.campuses.map(c=>c.area+' · '+(c.phone||'Chưa xác minh')).join(' / ')],['Ký túc xá',x.dorm],['Học bổng',x.scholar],['Học phí',x.tuition],['TOP visa',x.visa]]){
   col.append(make('h3',k),make('p',v?String(v):'Chưa xác minh'));
  }
  const del=make('button');del.dataset.add=x.id;col.append(del);row.append(col);
 }
 m.append(row);sync();if(!m.open)m.showModal();
}
if($('#compare'))$('#compare').onclick=compare;
sync();
function address(x,c){
 const box=make('section');box.append(make('b',x.name),make('p',x.ko+' · '+(c.label||c.area)),make('p',c.address||'Chưa xác minh địa chỉ'));
 if(c.viAddress)box.append(make('p','Phiên âm tham khảo · '+c.viAddress+', '+c.area+', Hàn Quốc'));
 if(c.phone)box.append(link((c.contact||'Điện thoại')+' · '+c.phone,'tel:'+c.phone.replace(/[^0-9+]/g,'')));
 else box.append(make('p','Điện thoại chưa xác minh'));
 const bar=make('div',null,'toolbar');bar.append(link('Xem chi tiết trường',x.path+'.html'));
 if(c.address){
  const a=link('Chỉ đường ↗','https://map.naver.com/p/search/'+encodeURIComponent(c.address));a.target='_blank';a.rel='noopener noreferrer';
  bar.append(a,action('Sao chép địa chỉ',async ev=>{
   const b=ev.currentTarget;try{await navigator.clipboard.writeText(c.address);b.textContent='Đã sao chép'}catch{prompt('Sao chép địa chỉ',c.address)}
  }));
 }
 box.append(bar);return box;
}
function jump(x,c){
 if(!schoolMap)return;$('.notice')?.remove();
 if(c.point)schoolMap.setView(c.point,13);
 else if(areas[c.region])schoolMap.fitBounds(areas[c.region],{maxZoom:10});
 else schoolMap.fitBounds(bounds);
 const box=address(x,c);
 if(c.point)L.popup().setLatLng(c.point).setContent(box).openOn(schoolMap);
 else{
  schoolMap.closePopup();
  const note=make('div',null,'notice');note.append(action('Đóng ×',()=>note.remove()),box,make('small','Chưa xác minh tọa độ. Bản đồ chỉ hiển thị khu vực.'));
  $('.notice')?.remove();atlas.append(note);L.DomEvent.disableClickPropagation(note);
 }
}
function pins(){
 if(!layer)return;
 layer.clearLayers();
 const clusters=new Map();
 for(const {x,c} of filtered){
  if(!c.point)continue;
  const p=schoolMap.project(c.point),key=Math.floor(p.x/42)+'-'+Math.floor(p.y/42);
  if(!clusters.has(key))clusters.set(key,[]);clusters.get(key).push({x,c});
 }
 for(const group of clusters.values()){
  const {x,c}=group[0],many=group.length>1;
  const m=L.marker(c.point,{title:many?group.length+' trường':x.name,icon:L.divIcon({className:'pin',html:many?String(group.length):'●',iconSize:[30,30]})}).addTo(layer);
  if(!many)m.bindPopup(()=>address(x,c));
  else m.on('click',()=>{
   if(schoolMap.getZoom()<16)schoolMap.fitBounds(group.map(t=>t.c.point),{maxZoom:16,padding:[30,30]});
   else{const box=make('div');for(const t of group)box.append(address(t.x,t.c));L.popup({maxHeight:260}).setLatLng(c.point).setContent(box).openOn(schoolMap)}
  });
 }
}
async function createMap(){
 if(!window.L)throw Error('Leaflet');
 const geo=await fetch('assets/mrlee-geo/data/ctprvn.geojson').then(r=>r.json());
 const names={11:'seoul',28:'incheon',36:'sejong',30:'daejeon',27:'daegu',29:'jeonnam-gwangju',26:'busan',31:'ulsan',41:'gyeonggi',51:'gangwon',43:'chungbuk',44:'chungnam',45:'jeonbuk',46:'jeonnam-gwangju',47:'gyeongbuk',48:'gyeongnam',50:'jeju'};
 schoolMap=L.map(atlas,{maxZoom:17,minZoom:5,scrollWheelZoom:true});
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:9,maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(schoolMap);
 schoolMap.attributionControl.addAttribution('Địa giới V-World 2023 · Tọa độ tham khảo Wikipedia');
 geoLayer=L.geoJSON(geo,{onEachFeature:(f,l)=>{
  const key=names[f.properties.CTPRVN_CD];
  areas[key]=(areas[key]||L.latLngBounds([])).extend(l.getBounds());
  l.bindTooltip(f.properties.CTP_ENG_NM,{sticky:true});
  l.on('click',()=>{$('#region').value=$('#region').value===key?'':key;filter()});
 }}).addTo(schoolMap);
 bounds=L.latLngBounds([[33.05,125.6],[38.72,129.75]]);schoolMap.fitBounds(bounds);
 layer=L.layerGroup().addTo(schoolMap);schoolMap.on('zoomend',pins);
 new ResizeObserver(()=>schoolMap.invalidateSize()).observe(atlas);
 function refresh(){
  const rg=$('#region').value;
  schoolMap.closePopup();$('.notice')?.remove();
  geoLayer.setStyle(f=>({color:'#35778a',weight:1,fillColor:names[f.properties.CTPRVN_CD]===rg?'#15b383':'#f3f6e7',fillOpacity:.9}));
  schoolMap.fitBounds(areas[rg]||bounds);pins();
 }
 schoolMap.on('zoomend',()=>{
  const local=schoolMap.getZoom()>=9;
  geoLayer.setStyle({fillOpacity:local ? .07 : .9,interactive:!local});
  atlas.classList.toggle('streets',local);
 });
 schoolMap.refresh=refresh;
 $('#toggle').onclick=()=>{$('#workspace').classList.toggle('wide');$('#toggle').textContent=$('#workspace').classList.contains('wide')?'Hiện danh sách':'Ẩn danh sách'};
 $('#expand').onclick=()=>{document.body.classList.toggle('full');$('#expand').textContent=document.body.classList.contains('full')?'Thu nhỏ':'Toàn màn hình'};
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&document.body.classList.contains('full'))$('#expand').click()});
}
function draw(){
 const results=$('#results');results.replaceChildren();
 $('#count').textContent=filtered.length+' '+(atlas?'địa điểm':'hồ sơ')+(filtered.length?'':' · Hãy thử từ khóa khác');
 for(const {x,c} of filtered.slice(0,limit)){
  const card=make('section',null,'card');
  if(atlas){
   card.append(action(x.name,()=>jump(x,c)),make('small',x.ko+' · '+(c.label||c.area)),make('p',c.address||'Chưa có địa chỉ'),make('small',c.phone||'Chưa có số điện thoại'),link('Xem chi tiết ↗',x.path+'.html'));
  }else{
   if(x.photo){const img=make('img');img.src='assets/uni/'+x.photo+'.jpg';img.alt=x.name;img.loading='lazy';card.append(img)}
   card.append(make('small',[...new Set(x.campuses.map(c=>c.area))].join(' · ')),link(x.name,x.path+'.html'),make('p',x.ko+' · '+x.en),make('small',[x.kind,x.owner,x.year,x.housing?'Có thông tin KTX':''].filter(Boolean).join(' · ')));
   if(x.perTerm)card.append(make('b','Hệ tiếng · '+x.perTerm.toLocaleString('vi-VN')+' KRW/kỳ'));
   if(x.gallery||x.dormPhoto||x.video)card.append(make('small',[x.gallery||x.dormPhoto?'Ảnh KTX':'',x.video?'Video':''].filter(Boolean).join(' · ')));
   if(x.fields)card.append(make('p',x.fields.join(' · ')));
   const bar=make('div',null,'toolbar'),fav=make('button'),add=make('button');fav.dataset.save=x.id;add.dataset.add=x.id;
   bar.append(link('Chi tiết',x.path+'.html'),link('Bản đồ','ban-do-dai-hoc-han-quoc.html?id='+x.id),fav,add);card.append(bar);
  }
  results.append(card);
 }
 $('#more').hidden=limit>=filtered.length;sync();
}
// Accept a single insertion, deletion, substitution or transposition in a name.
function closeName(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function filter(){
 const budget=Number($('#budget')?.value);
 const term=normalize($('#search').value),rg=$('#region').value,kind=$('#kind').value,owner=$('#owner')?.value,info=$('#info')?.value;
 const near=[];
 filtered=[];limit=18;
 for(const x of items){
  if(budget&&(!x.perTerm||x.perTerm>budget))continue;
  if(savedOnly&&!saved.has(x.id)||kind&&kind!==x.kind||owner&&owner!==x.owner||info&&!x[info]&&!(info==='gallery'&&x.dormPhoto)&&!(info==='fields'&&x.historyFields))continue;
  for(const c of x.campuses){
   if(rg&&rg!==c.region)continue;
   if(term&&!c.keywords.includes(term)){
    if(!filtered.length&&x.names.some(n=>closeName(term,n))){
     near.push({x,c});if(!atlas)break;
    }
    continue;
   }
   filtered.push({x,c});if(!atlas)break;
  }
 }
 const approximate=!filtered.length&&near.length;
 if(approximate)filtered=near;
 draw();schoolMap?.refresh();
 if(approximate)$('#count').append(' · Tên gần đúng, hãy đối chiếu trước khi chọn');
 const hints=$('#schoolHints');
 hints.replaceChildren();
 if(term)for(const name of [...new Set(filtered.map(t=>t.x.name))].slice(0,7))hints.append(new Option('',name));
}
function setupLookup(){
 const hints=make('datalist');hints.id='schoolHints';document.body.append(hints);
 $('#search').setAttribute('list',hints.id);
 for(const x of items){
  x.names=[x.name,x.en,x.ko,x.name.replace(/^Đại học /i,''),x.en.replace(/ University$/i,''),x.ko.replace(/대학교$/,'')].map(normalize);
  for(const c of x.campuses)c.keywords=normalize([x.name,x.ko,x.en,x.alias,c.address,c.viAddress,c.area,c.city,c.phone,...x.fields||[],...x.historyFields||[]].join('|'));
 }
 if(atlas)return;
 // The previous history entry owns the filters. Do not persist searches across tabs.
 document.addEventListener('click',e=>{
  if(!e.target.closest('a[href]'))return;
  const values=Object.fromEntries(all('#search,#region,#kind,#owner,#info,#budget,#interest').map(el=>[el.id,el.value]));
  history.replaceState({...history.state,uni:{values,limit,savedOnly,list:$('#results').classList.contains('list'),y:scrollY}},'');
 },true);
}
async function start(){
 items=await fetch('universities-index.json').then(r=>r.json());
 if(!$('#search'))return;
 setupLookup();
 if(atlas)try{await createMap()}catch{atlas.textContent='Không tải được lớp bản đồ. Bạn vẫn có thể tra cứu địa chỉ trong danh sách.'}
 if($('#info')&&['housing','gallery','video','tuition'].includes(params.get('info')))$('#info').value=params.get('info');
 const target=items.find(x=>x.id===params.get('id'));
 $('#search').value=target?.ko||params.get('q')||'';
 $('#region').value=params.get('region')||'';
 $('#search').oninput=filter;
 for(const s of all('select'))s.onchange=filter;
 $('#reset').onclick=()=>{for(const el of all('input,select'))el.value='';savedOnly=false;$('#saved')?.setAttribute('aria-pressed','false');filter();history.replaceState(null,'',location.pathname)};
 $('#more').onclick=()=>{limit+=18;draw()};
 if(!atlas){
  $('#suggest').onclick=()=>{$('#search').value=$('#interest').value;$('#info').value='fields';filter()};
  $('#saved').onclick=()=>{savedOnly=!savedOnly;$('#saved').setAttribute('aria-pressed',String(savedOnly));filter()};
  $('#view').onclick=()=>{$('#results').classList.toggle('list');$('#view').textContent=$('#results').classList.contains('list')?'Dạng lưới':'Danh sách'};
 }
 const previous=!atlas&&history.state?.uni;
 if(previous){
  for(const el of all('#search,#region,#kind,#owner,#info,#budget,#interest'))if(el.id in previous.values)el.value=previous.values[el.id];
  savedOnly=previous.savedOnly;
  $('#saved').setAttribute('aria-pressed',String(savedOnly));
  if(previous.list)$('#view').click();
 }
 filter();
 if(previous){
  limit=previous.limit;draw();
  requestAnimationFrame(()=>scrollTo(0,previous.y));
 }
 if(atlas&&target){
  filtered=filtered.filter(t=>t.x===target);draw();pins();
  jump(target,target.campuses[Number(params.get('campus'))]||target.campuses[0]);
 }
 else if(atlas&&filtered.length===1)jump(filtered[0].x,filtered[0].c);
}
start().catch(()=>{if($('#count'))$('#count').textContent='Chưa tải được danh mục. Vui lòng tải lại trang.'});
})();
