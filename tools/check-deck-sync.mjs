import assert from 'node:assert/strict';
import {syncMarks} from '../assets/studio/deck-sync.js';
import {deckState} from '../assets/studio/deck-state.js';

let active=true;
const owner={uid:'A',valid:()=>active};
const remote=new Set([1]),listeners=new Set(),writes=[];
const transport={
  watch(fn){ listeners.add(fn);fn([...remote]);return ()=>listeners.delete(fn) },
  async add(ids){
    writes.push(ids);
    for(const id of ids)remote.add(id);
    for(const fn of listeners)fn([...remote]);
  }
};
const device=()=>deckState(owner,'2.15',Array(12));
const first=device(),second=device();
const start=state=>syncMarks(owner,state,transport,()=>{},()=>{});
const a=start(first),b=start(second);
first.mark(3);first.mark(3);second.mark(4);
await Promise.all([a.send(),b.send()]);
for(const d of [first,second])assert.deepEqual([...d.known].sort(),[1,3,4]);
assert.deepEqual(writes,[[3],[4]]);
a.close();
first.mark(6);
second.mark(5);
await b.send();
const again=start(first);
await again.send();
assert.deepEqual([...remote].sort(),[1,3,4,5,6]);
assert.equal(second.known.has(6),true);
first.mark(7);active=false;
await again.send();
assert.equal(remote.has(7),false);
again.close();b.close();
assert.equal(listeners.size,0);
active=true;
const denied=syncMarks(owner,first,{...transport,add:async()=>{throw {code:'permission-denied'}}},()=>{},()=>{});
await denied.send();
assert.ok(first.known.has(7)&&!remote.has(7));
denied.close();
console.log('PASS deck merge, duplicate, offline, rejoin, stale account, denied write and teardown');

// A late snapshot must not cause a second upload of the same known indexes.
const resumed=device(),sent=[];
resumed.mark(1);
let publish,complete;
const session=syncMarks(owner,resumed,{
  watch(fn){publish=fn;fn([]);return ()=>{}},
  async add(ids){sent.push(ids);if(sent.length===1)await new Promise(r=>complete=r)}
},()=>{},()=>{});
const saving=session.send();
resumed.mark(2);
complete();
await saving;
publish([]);
await session.send();
session.close();
assert.deepEqual(sent,[[1],[2]]);
console.log('PASS delayed snapshot and local change during upload');
