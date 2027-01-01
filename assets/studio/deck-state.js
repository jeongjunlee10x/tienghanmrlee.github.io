// Only learning UI state belongs here. No tokens, grades, or reward decisions.
// Older device-wide keys do not identify a learner. Leave them untouched.
export async function deckOwner(box) {
  try {
    const [appSdk, authSdk, config] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js'),
      import('../../firebase-config.js')
    ]);
    if (!config.isFirebaseConfigured) return null;
    const app = appSdk.getApps()[0] || appSdk.initializeApp(config.firebaseConfig);
    const auth = authSdk.getAuth(app);
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user?.uid || !user.emailVerified) return null;
    const valid = () => auth.currentUser?.uid === user.uid && auth.currentUser.emailVerified;
    let changing = false;
    function check() {
      if (changing || valid()) return;
      changing = true;
      box.replaceChildren();
      box.onclick = null;
      window.LeeListen?.cancel();
      location.reload();
    }
    authSdk.onAuthStateChanged(auth,check);
    window.addEventListener('pageshow',check);
    return {uid:user.uid,valid,app};
  } catch {
    return null;
  }
}

export function deckState(owner, id, cards) {
  const known = new Set();
  const state = {known, saved:false, cursor:null, flipped:false, review:null};
  const valid = i => Number.isInteger(i) && i>=0 && i<cards.length;
  const key = 'mrlee.deck.v4.'+JSON.stringify([owner?.uid,id]);
  const read = (store,name) => {
    const value = store.getItem(name);
    if (!value) return null;
    try {return JSON.parse(value)} catch {return null}
  };
  function merge() {
    const values = read(localStorage,key);
    if(Array.isArray(values)) for(const i of values) if(valid(i)) known.add(i);
  }
  if(owner?.valid()) {
    try {
      merge();
      const tab = read(sessionStorage,key);
      const cursor = valid(tab?.index) ? tab.index : read(localStorage,key+'.cursor');
      state.cursor = valid(cursor) ? cursor : null;
      state.flipped = tab?.index===state.cursor && tab?.flipped===true;
      state.review = tab?.review;
      state.saved=true;
    } catch { state.saved=false; }
  }
  state.include = indexes => {
    if(!owner?.valid())return false;
    const before=known.size;
    for(const index of indexes)if(valid(index))known.add(index);
    if(before===known.size)return false;
    try{
      merge();
      localStorage.setItem(key,JSON.stringify([...known]));
    }catch{state.saved=false}
    return true;
  };
  state.mark = index => {
    if(!valid(index)) return;
    known.add(index);
    if(!owner?.valid()) return;
    try {
      merge();
      localStorage.setItem(key,JSON.stringify([...known]));
    } catch {state.saved=false;}
    state.onMark?.();
  };
  state.remember = (index,flipped,review=null) => {
    if(!owner?.valid() || !valid(index)) return;
    try {
      localStorage.setItem(key+'.cursor',JSON.stringify(index));
      sessionStorage.setItem(key,JSON.stringify({index,flipped,review}));
    } catch {state.saved=false;}
  };
  return state;
}
