import {deckOwner} from './deck-state.js';

// Browser practice data only. A shared device profile cannot identify a learner.
// Prior keys aren't reassigned or deleted. Scores here never grant rewards.
export function learnerStore(owner, getStorage=()=>window.localStorage) {
  const keyFor=key=>'mrlee.practice.v1.'+JSON.stringify([owner?.uid,key]);
  const memory=new Map();
  let temporary=!owner;
  function apply(key, action, fallback) {
    if(owner && !owner.valid()) return null;
    if(!temporary) {
      try {return action(getStorage(),keyFor(key))}
      catch {temporary=true}
    }
    return fallback();
  }
  return {
    getItem(key){
      return apply(key,(db,k)=>{
        const value=db.getItem(k);
        if(value===null)memory.delete(key);else memory.set(key,value);
        return value;
      },()=>memory.get(key)??null);
    },
    setItem(key,value){
      if(owner && !owner.valid())return;
      memory.set(key,String(value));
      apply(key,(db,k)=>db.setItem(k,value),()=>{});
    },
    removeItem(key){
      memory.delete(key);
      apply(key,(db,k)=>db.removeItem(k),()=>{});
    },
    cloud:owner?((...args)=>import("./practice-cloud.js").then(m=>m.connector(owner)(...args))):null,
    get temporary(){return temporary}
  };
}
let pending;
export function currentStore(){
  return pending??=deckOwner(document.body).then(owner=>learnerStore(owner));
}
