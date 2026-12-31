self.addEventListener('push',event=>{
 let data;
 try{data=event.data.json()}catch{return}
 if(!['test','study','chat'].includes(data.kind))return;
 const chat=data.kind==='chat',study=data.kind==='study';
 const peer=chat&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(data.peer)?data.peer:'';
 const url=study?'/hoc-tieng-han':'/cong-dong'+(peer?'?peer='+peer:'')+'#chat';
 const body=study?'Hôm nay bạn có muốn ôn thêm một bài tiếng Hàn?':chat?'Bạn có tin nhắn mới.':'Thiết bị đã nhận thông báo thử.';
 event.waitUntil(self.registration.showNotification('Tiếng Hàn MR LEE',{
  body,tag:'mrlee-'+data.kind+peer,icon:'/assets/community/app192.png',data:{url}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const url=new URL(event.notification.data.url,self.location.origin);
 if(url.origin!==self.location.origin)return;
 event.waitUntil(self.clients.openWindow(url.href));
});
