import {readFileSync as read,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const data=p=>JSON.parse(read(p,'utf8'));
const registry=data('university-map/universities.json').schools;
const index=data('dist/universities-index.json'),audit=data('dist/university-audit.json');
assert.equal(registry.length,index.length);
assert.equal(new Set(index.map(x=>x.path)).size,index.length);
const sitemap=read('dist/sitemap-universities.xml','utf8');
for(const x of index){
 const original=registry.find(r=>r.id===x.id);
 assert.equal(original.ko,x.ko);
 for(const c of original.campuses)assert(x.campuses.some(y=>y.region===c.region&&(!c.address||y.address===c.address)));
 assert(x.campuses.every(c=>c.address));
 const doc=read('dist/'+x.path+'.html','utf8');
 assert.equal(doc.match(/<h1>/g)?.length,1);
 assert(doc.includes('rel="canonical" href="https://mrlee-b6a.pages.dev/'+x.path+'"'));
 assert.equal(sitemap.includes('/'+x.path+'</loc>'),!doc.includes('noindex'));
 const record=audit.find(a=>a.id===x.id&&a.path===x.path);
 assert(record&&record.campuses.length===x.campuses.length);
 for(const [i,c] of x.campuses.entries()){
  assert.equal(record.campuses[i].address,c.address);
  assert.equal(record.campuses[i].phone,c.phone);
  if(c.ref)assert(record.sources.includes(c.ref));
 }
 for(const [url] of x.gallery||[])assert(record.sources.includes(url));
 assert(!doc.includes('>undefined<'));
 for(const [,url] of doc.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(!/^(?:[a-z]+:|\/|#)/i.test(url))assert(existsSync('dist/'+url.split(/[?#]/)[0]),url);
 }
 if(x.point)assert(x.wiki&&x.campuses.length===1&&x.campuses[0].address);
 if(x.dormPhoto)assert(x.dormPhoto[3].startsWith('https://commons.wikimedia.org/'));
}
console.log(index.length,'profiles checked, no broken internal links');
