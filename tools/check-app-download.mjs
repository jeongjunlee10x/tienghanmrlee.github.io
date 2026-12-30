import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {selectAsset,verifyFile,inject} from './prepare-app-download.mjs';
const html=await readFile(new URL('../tai-ung-dung.html',import.meta.url),'utf8');
for(const [os,ext,magic] of [['win','x64-Setup.exe','MZ'],['android','Android.apk','PK']]){
 const bytes=Buffer.alloc(100001);bytes.write(magic);
 const name='MR-LEE-0.0.0-'+ext;
 const asset={name,state:'uploaded',browser_download_url:'https://github.com/jeongjunlee10x/tienghanmrlee.github.io/releases/download/app-v0.0.0/'+name,size:bytes.length,digest:'sha256:'+createHash('sha256').update(bytes).digest('hex')};
 const r={tag_name:'app-v0.0.0',draft:false,prerelease:false,published_at:'fixture',assets:[asset]};
 const pick=x=>selectAsset({...r,...x},os,'0.0.0');
 assert.equal(pick({}),asset);
 for(const wrong of [{draft:true},{prerelease:true},{assets:[]},{assets:[{...asset,browser_download_url:'https://example.org'}]},{assets:[{...asset,name:'debug.apk'}]}])assert.throws(()=>pick(wrong));
 await verifyFile(asset,os,[bytes.subarray(0,1),bytes.subarray(1)]);
 await assert.rejects(verifyFile(asset,os,[bytes.subarray(0,99999)]));
 bytes[44]=1;await assert.rejects(verifyFile(asset,os,[bytes]));
 const once=inject(html,os,'0.0.0',asset);
 assert.equal(inject(once,os,'0.0.0',asset),once);
 assert(once.includes(asset.browser_download_url));
 console.log(os,'selection and integrity gates OK');
}
