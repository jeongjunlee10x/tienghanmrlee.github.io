// No grades, reward requests or identity fields are accepted by this channel.
export function connector(owner){
 let sdk;
 return async function open(collection,id){
   sdk??=import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js');
   const fs=await sdk;
   const check=()=>{if(!owner.valid())throw Error('Đã đổi tài khoản.')};
   check();
   const db=fs.getFirestore(owner.app),ref=fs.doc(db,'users',owner.uid,collection,id);
   return {
     watch(fn,fail){
       check();
       return fs.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
         if(owner.valid()&&!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)fn(snap.data());
       },fail);
     },
     async merge(values){
       check();
       await fs.setDoc(ref,{marks:fs.arrayUnion(...values)},{merge:true});
       check();
     },
     async transaction(update){
       check();
       const result=await fs.runTransaction(db,async tx=>{
         const doc=await tx.get(ref);
         check();
         const next=update(doc.data());
         if(next===null)tx.delete(ref);
         else if(next!==undefined)tx.set(ref,next);
         return doc.data();
       });
       check();
       return result;
     },
     check
   };
 };
}

export function watchWorkbook(store,key,units,paint,report){
 let stopped=false,stop,remote,timer,sending=false,queued=false,epoch=0;
 const cloudId=key.slice('MRLEE.PRO.WORKBOOK.'.length);
 function read(){try{return JSON.parse(store.getItem(key))||{}}catch{return {}}}
 let confirmed=new Set();
 async function send(){
   if(!remote||stopped)return;
   if(sending){queued=true;return}
   const history=read(),missing=[];
   units.forEach(({id},i)=>{
     const best=history[id]?.best;
     if(Number.isInteger(best)&&best>=0&&best<=6&&!confirmed.has(i*7+best))missing.push(i*7+best);
   });
   if(!missing.length)return;
   sending=true;
   report('Đang đồng bộ điểm luyện…');
   try{
     await remote.merge(missing);
     missing.forEach(m=>confirmed.add(m));
     if(!stopped)report('Đã đồng bộ điểm luyện');
   }catch{if(!stopped)report('Chờ đồng bộ điểm luyện')}
   finally{sending=false;if(queued){queued=false;kick()}}
 }
 async function connect(){
   if(stopped)return;
   const ticket=++epoch;
   stop?.();stop=null;remote=null;
   try{
     const channel=await store.cloud('workbookBest',cloudId);
     if(stopped||ticket!==epoch)return;
     stop=channel.watch(data=>{
       if(stopped||ticket!==epoch)return;
       remote=channel;
       const history=read();
       let changed=false;
       for(const mark of data?.marks||[]){
         if(!Number.isInteger(mark)||mark<0||mark>=units.length*7)continue;
         confirmed.add(mark);
         const id=units[Math.floor(mark/7)].id,best=mark%7;
         if(!history[id]||history[id].best<best){
           history[id]={attempts:0,...history[id],best};
           changed=true;
         }
       }
       if(changed){store.setItem(key,JSON.stringify(history));paint(history)}
       report('Đã đồng bộ điểm luyện');
       void send();
     },offline);
   }catch{offline()}
 }
 function offline(){if(!stopped)report('Chờ đồng bộ điểm luyện')}
 function kick(){clearTimeout(timer);timer=setTimeout(send,150)}
 window.addEventListener('online',connect);
 window.addEventListener('offline',offline);
 void connect();
 return {kick,close(){stopped=true;clearTimeout(timer);stop?.();
   window.removeEventListener('online',connect);window.removeEventListener('offline',offline)}};
}
