(()=>{
const $=s=>document.querySelector(s);
const theme=dark=>{document.body.classList.toggle('dark',dark);$('#theme').textContent=dark?'Fresh':'Future'};
const root=document.documentElement;
const syncTheme=()=>theme(root.dataset.mrleeTheme==='future');
syncTheme();
new MutationObserver(syncTheme).observe(root,{attributes:true,attributeFilter:['data-mrlee-theme']});
$('#theme').onclick=()=>{
 const next=root.dataset.mrleeTheme==='future'?'fresh':'future';
 root.dataset.mr4Theme=next;
 root.dataset.mrleeTheme=next;
};
const ua=navigator.userAgent;
const platform=/Android/i.test(ua)?'android':/iPhone|iPad/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':/Windows/.test(ua)?'win':null;
const devices=[...document.querySelectorAll('#devices button')];
const info=$('#notice'),button=$('#install');
const selection=()=>devices.find(el=>el.dataset.os===location.hash.replace(/^#guide-/,''))?.dataset.os||platform||'win';
let choice=selection(),prompt=null,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function update(){
 for(const el of devices){
  const selected=el.dataset.os===choice;
  el.setAttribute('aria-pressed',String(selected));
  $('#'+el.dataset.os).hidden=!selected;
 }
 const compatible=choice&&choice!=='ios'&&platform===choice;
 const webHeading=choice&&$('#'+choice+' .web-method');
 if(webHeading&&webHeading.nextElementSibling!==button)webHeading.after(button);
 button.hidden=!(compatible&&prompt&&!installed);
 info.textContent=!choice?'Chọn PC, Android hoặc iOS ở trên.':installed?'Bạn đang sử dụng ứng dụng web.':platform&&platform!==choice?'Hãy mở trang này trên thiết bị đã chọn để cài đặt.':'';
}
for(const el of devices)el.onclick=()=>{choice=el.dataset.os;history.replaceState(history.state,'','#guide-'+choice);update()};
window.addEventListener('hashchange',()=>{choice=selection();update()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;update()});
button.onclick=async()=>{
 const request=prompt;if(!request)return;
 prompt=null;update();
 try{await request.prompt();const result=await request.userChoice;
 if(result.outcome==='dismissed')info.textContent='Bạn có thể cài sau từ menu trình duyệt.'}
 catch{info.textContent='Hãy mở menu trình duyệt để cài đặt.'}
};
window.addEventListener('appinstalled',()=>{installed=true;update();info.textContent='Đã cài ứng dụng web.'});
update();
})();
