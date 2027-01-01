import {readFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const read=path=>readFile('dist/'+path,'utf8');
const manifest=JSON.parse(await read('mr-release.json'));
for(const [path,hash] of Object.entries(manifest)){
 assert.match(path,/^(?:[a-z0-9-]+\.html|university-map\/universities\.json)$/);
 assert.equal(hash,createHash('sha256').update(await read(path)).digest('hex').slice(0,32));
}
for(const name of ['index.html','future.html','university-map/universities.json'])assert.ok(manifest[name]);
assert.ok((await stat('dist/mr-release.json')).size<12000);
const w={};
for(const file of ['mrlee-topik-v8-audio-manifest.js','mrlee-topik-v11-audio.js','mrlee-topik-v121-library-data.js']){
 vm.runInNewContext(await read(file),{window:w},{timeout:1000});
}
const a=w.MRLEE_TOPIK_V11_AUDIO.sources;
const catalog=new Map(JSON.parse(await read('MRLEE_AUDIO/catalog.json')).filter(row=>row.old).map(row=>[row.old,'MRLEE_AUDIO/'+row.file]));
assert.equal(new Set(w.MRLEE_TOPIK_LIBRARY_121.map(q=>q.id)).size,124);
assert.equal(new Set(Object.values(a)).size,124);
for(const {id} of w.MRLEE_TOPIK_LIBRARY_121){
 const path=a[id];
 assert.equal(path,w.MRLEE_TOPIK_AUDIO_V8.sources[id]);
 assert.equal(path,catalog.get('topik-audio/'+id+'.mp3'));
 assert.match(path,/^MRLEE_AUDIO\/03_TOPIK\/[\w/-]+\.mp3$/);
 assert.ok((await stat('dist/'+path)).size>1000);
}
for(const page of ['index','future','hoc-tieng-han','hoc-theo-bai','trung-tam-hoc-vien','cong-dong','bang-diem-tuan-v12','tuyen-sinh','tra-cuu-truong-dai-hoc','kiem-tra-online','kiem-tra-topik','tai-ung-dung']){
 const html=await read(page+'.html');
 assert.equal(html.split('/assets/community/nav.js').length,2,page);
 if(html.includes('assets/mrlee-live/live.js'))assert.ok(html.includes('name="mr-release-index"'),page);
}
console.log('PASS 124 audio tracks, version index and navigation');
