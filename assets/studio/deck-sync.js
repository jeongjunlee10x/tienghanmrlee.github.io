// Only the monotonic set of learned card indexes is shared. Cursors stay local.
export function syncMarks(owner,state,transport,change,status) {
  let confirmed=null, timer, sending=false, closed=false, failures=0;
  const live=()=>!closed && owner.valid();
  function pending(){
    return [...state.known].filter(i=>Number.isInteger(i)&&i>=0&&i<256&&!confirmed.has(i));
  }
  function schedule(delay=1200){
    clearTimeout(timer);
    if(!live()||sending||!confirmed)return;
    if(!pending().length){status('synced');return}
    status('pending');
    timer=setTimeout(send,delay);
  }
  async function send(){
    clearTimeout(timer);
    if(!live()||sending||!confirmed)return;
    const ids=pending();
    if(!ids.length)return;
    sending=true;
    try{
      await transport.add(ids);
      if(!live())return;
      for(const index of ids)confirmed.add(index);
      failures=0;
    }catch(error){
      if(!live())return;
      status('local');
      failures++;
      if(error?.code==='permission-denied'||failures>=3){confirmed=null;return}
    }finally{sending=false}
    schedule(failures?3000*failures:1200);
  }
  state.onMark=()=>schedule();
  const stop=transport.watch(ids=>{
    if(!live()||!Array.isArray(ids))return;
    // An older snapshot may arrive after a successful write. Confirmed marks
    // only grow under the deck rules, so never enqueue them twice.
    if(confirmed&&ids.every(i=>confirmed.has(i)))return;
    confirmed??=new Set();
    for(const id of ids)confirmed.add(id);
    if(state.include(ids))change();
    schedule();
  },()=>{
    if(live()){confirmed=null;status('local')}
  });
  return {send,close(){
    closed=true;clearTimeout(timer);stop();state.onMark=null;
  }};
}

export async function connectDeck(owner,id,state,change,status){
  if(!owner?.valid()||!/^[1-6][.]([1-9]|1[0-5])$/.test(id))return;
  let session,epoch=0;
  function disconnect(){
    epoch++;
    session?.close();
    session=null;
  }
  async function connect(){
    disconnect();
    if(!owner.valid()||document.hidden)return;
    if(!navigator.onLine){status('local');return}
    const ticket=epoch;
    status('pending');
    try{
      const fs=await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js');
      if(ticket!==epoch||!owner.valid())return;
      const ref=fs.doc(fs.getFirestore(owner.app),'users',owner.uid,'deckProgress',id);
      session=syncMarks(owner,state,{
        watch:updateWatch,
        add:ids=>fs.setDoc(ref,{known:fs.arrayUnion(...ids)},{merge:true})
      },change,status);
      function updateWatch(receive,error){
        return fs.onSnapshot(ref,{includeMetadataChanges:true},snapshot=>{
          if(snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
          receive(snapshot.data()?.known??[]);
        },error);
      }
    }catch{
      if(ticket===epoch&&owner.valid())status('local');
    }
  }
  function suspend(){
    session?.send();
    disconnect();
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',event=>{if(event.persisted&&!session)connect()});
  window.addEventListener('offline',()=>{disconnect();if(owner.valid())status('local')});
  window.addEventListener('online',connect);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else if(!session)connect();
  });
  await connect();
}
