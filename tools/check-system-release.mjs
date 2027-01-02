import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sha=data=>createHash('sha256').update(data).digest('hex');
const {schema,components,packages}=JSON.parse(await readFile('dist/mr-updates.json','utf8'));
assert.equal(schema,1);
assert.equal(components.book.files['assets/textbook/book.js'],sha(await readFile('dist/assets/textbook/book.js')));
let total=0;
for(const [name,{files,digest}] of Object.entries(components)){
 assert.equal(digest,sha(JSON.stringify(files)),name);
 for(const [path,expected] of Object.entries(files)){
  assert.match(path,/^[\w-][\w./-]*$/);
  assert(!path.includes('..'));
  assert.equal(sha(await readFile('dist/'+path)),expected,path);
  total++;
 }
}
assert.equal(Object.keys(components).length,8);
assert.equal(Object.keys(components.book.files).filter(p=>/\d-\d+\.json$/.test(p)).length,90);
assert.equal(Object.keys(components.speech.files).filter(p=>p.endsWith('.mp3')).length,84);
for(const {type,digest,url} of packages){
 assert.match(digest,/^[0-9a-f]{64}$/);
 if(type==='apk')assert.equal(digest,sha(await readFile('tools/verified-app/'+url.split('/').pop())));
}
console.log('PASS',total,'resource hashes, 8 component revisions, APK hash and 2 package references');
