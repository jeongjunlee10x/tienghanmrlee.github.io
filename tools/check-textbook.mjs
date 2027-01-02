import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync('assets/textbook/'+name+'.json','utf8'));
const catalog=read('index');
assert.equal(catalog.length,90);
const turns=new Set();
let count=0;
for(const [i,[title,vi,page,wb]] of catalog.entries()){
 const id=(1+Math.floor(i/15))+'-'+(1+i%15);
 assert(title&&vi&&page>0&&wb>0,id);
 if(i%15)assert(page>catalog[i-1][2]&&wb>catalog[i-1][3],id);
 const {word,mean,form,lines}=read(id);
 assert(word&&mean&&form&&lines.length>=2&&lines.length%2===0,id);
 for(const [ko,v] of lines){assert(/[가-힣]/.test(ko)&&v.length>1,id);count++}
 assert(!turns.has(lines[0][0]),id);turns.add(lines[0][0]);
}
console.log('PASS',catalog.length,'topics and workbook references,',count,'dialogue turns');
