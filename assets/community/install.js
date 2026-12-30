(()=>{
const $=s=>document.querySelector(s);
const theme=dark=>{document.documentElement.dataset.mrleeTheme=dark?'future':'fresh';document.body.classList.toggle('dark',dark);$('#theme').textContent=dark?'Fresh':'Future'};
theme(document.documentElement.dataset.mrleeTheme==='future');
$('#theme').onclick=()=>theme(!document.body.classList.contains('dark'));
const ua=navigator.userAgent,platform=/Android/i.test(ua)?'android':/iPhone|iPad/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':/Windows/.test(ua)?'win':null;
if(platform){const el=$('#'+platform);el.classList.add('mine');el.parentElement.prepend(el)}
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const info=$('#notice'),button=$('#install');
info.textContent=standalone()?'Bạn đang sử dụng ứng dụng web.':'Chọn hướng dẫn cho thiết bị của bạn.';
window.addEventListener('beforeinstallprompt',e=>{
 if(standalone())return;
 e.preventDefault();button.hidden=false;
 button.onclick=async()=>{button.hidden=true;try{await e.prompt();const {outcome}=await e.userChoice;if(outcome==='dismissed')info.textContent='Bạn có thể cài sau từ menu trình duyệt.'}catch{info.textContent='Hãy mở menu trình duyệt để cài đặt.'}};
});
window.addEventListener('appinstalled',()=>{button.hidden=true;info.textContent='Đã cài ứng dụng web.'});
})();
