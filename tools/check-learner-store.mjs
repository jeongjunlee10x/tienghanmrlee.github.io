import assert from 'node:assert/strict';
import {learnerStore} from '../assets/studio/learner-store.js';
const data=new Map([['practice','legacy']]);
const storage=()=>({
  getItem:key=>data.get(key)??null,
  setItem:(key,value)=>data.set(key,value),
  removeItem:key=>data.delete(key)
});
let active='A';
const forUser=uid=>learnerStore({uid,valid:()=>uid===active},storage);
const a=forUser('A');
assert.equal(a.getItem('practice'),null);
a.setItem('practice','1');
active='B';
const b=forUser('B');
assert.equal(b.getItem('practice'),null);
b.setItem('practice','2');
a.setItem('practice','3');
a.removeItem('practice');
assert.equal(a.getItem('practice'),null);
assert.equal(b.getItem('practice'),'2');
active='A';
assert.equal(forUser('A').getItem('practice'),'1');
for(const owner of [null,{uid:'A',valid:()=>true}]){
  const ram=learnerStore(owner,()=>{throw Error('blocked')});
  ram.setItem('practice','4');
  assert.equal(ram.temporary,true);
  assert.equal(ram.getItem('practice'),'4');
  ram.removeItem('practice');
  assert.equal(ram.getItem('practice'),null);
}
assert.equal(data.get('practice'),'legacy');
assert.equal(data.size,3);
console.log('PASS isolated practice storage');
