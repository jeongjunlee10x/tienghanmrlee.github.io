const endpoint='https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-push';
const path='/assets/community/push-worker.js';
const owner='mr-push-owner';
export async function releaseDevice(uid){
 if(!('serviceWorker' in navigator)||!localStorage.getItem(owner)||uid===localStorage.getItem(owner))return;
 const reg=await navigator.serviceWorker.getRegistration(path);
 if(reg?.active?.scriptURL!==location.origin+path)return;
 const sub=await reg.pushManager.getSubscription();
 if(sub)await sub.unsubscribe();
 for(const n of await reg.getNotifications())n.close();
 localStorage.removeItem(owner);
}
export function mountPush(panel,account){
 const $=name=>panel.querySelector('[name="'+name+'"]');
 const note=s=>$('state').textContent=s;
 const supports='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&isSecureContext;
 const api=async(op,values={})=>{
  const user=account();
  if(!user)throw Error();
  const token=await user.getIdToken();
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
   body:JSON.stringify({op,...values}),signal:AbortSignal.timeout(15000),cache:'no-store'});
  if(user!==account())throw Error();
  if(r.status===429)throw Error('limit');
  if(!r.ok)throw Error();
  return r.json();
 };
 const status=d=>{
  $('messages').checked=!!d.messages;$('reminders').value=String(d.reminders||0);
  $('test').hidden=$('off').hidden=!d.enabled;
  note(d.enabled?'Đã đăng ký trên thiết bị này.':'Chưa bật trên thiết bị này.');
 };
 let working=false;
 async function perform(op){
  if(working)return;
  if(!supports){note('Thiết bị này chưa hỗ trợ thông báo đẩy trong trình duyệt hiện tại.');return}
  const user=account();
  if(!user)return;
  working=true;
  try{
   note('Đang kiểm tra…');
   if(op==='subscribe'){
    if(!$('messages').checked&&!Number($('reminders').value)){note('Hãy chọn loại thông báo bạn muốn nhận.');return}
    if(await Notification.requestPermission()!=='granted'){note('Chưa có quyền nhận thông báo. Bạn có thể thay đổi trong cài đặt trình duyệt.');return}
   }
   await releaseDevice(user.uid);
   if(user!==account())return;
   let reg=await navigator.serviceWorker.getRegistration(path);
   if(reg?.scope!==location.origin+'/assets/community/')reg=null;
   if(!reg&&op==='subscribe')reg=await navigator.serviceWorker.register(path);
   if(reg&&!reg.active)await new Promise((resolve,reject)=>{
    const t=setTimeout(reject,8000);
    const w=reg.installing||reg.waiting;
    w?.addEventListener('statechange',()=>{if(w.state==='activated'){clearTimeout(t);resolve()}});
   });
   let sub=await reg?.pushManager.getSubscription();
   if(op==='subscribe'){
    const {key}=await api('key');
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    if(user!==account()){await sub.unsubscribe();return}
    localStorage.setItem(owner,user.uid);
    const result=await api(op,{...sub.toJSON(),messages:$('messages').checked,reminders:Number($('reminders').value),zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
    if(!result.enabled)throw Error();
    status(result);
   }else if(!sub)status({});
   else if(op==='off'){
    await api('off',{endpoint:sub.endpoint});
    await releaseDevice(null);status({});
   }else if(op==='test'){
    const response=await api('test',{endpoint:sub.endpoint});
    note(response.accepted?'Dịch vụ đã tiếp nhận. Hãy kiểm tra thông báo trên thiết bị.':'Chưa gửi được.');
   }else status(await api('status',{endpoint:sub.endpoint}));
  }catch(e){note(e.message==='limit'?'Đã đạt giới hạn thiết bị hoặc lượt thử.':'Chưa xác nhận được trạng thái. Vui lòng kiểm tra mạng và thử lại.')}
  finally{working=false}
 }
 panel.ontoggle=()=>{if(panel.open)perform('status')};
 for(const op of ['subscribe','test','off'])$(op).onclick=()=>perform(op);
 if(!supports){$('options').hidden=true;note('Trình duyệt này chưa hỗ trợ thông báo đẩy.')}
}
