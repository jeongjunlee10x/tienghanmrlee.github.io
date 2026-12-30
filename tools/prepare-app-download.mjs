// Run only after release QA. Read stable GitHub Releases, never expiring Actions artifacts.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const repository='jeongjunlee10x/tienghanmrlee.github.io';
const formats={win:['x64-Setup.exe','EXE · Windows 64-bit','MZ'],android:['Android.apk','APK · Android','PK']};
export function selectAsset(release,platform,version){
 if(!Object.hasOwn(formats,platform)||!/^\d+\.\d+\.\d+$/.test(version))throw Error('Unknown platform or version');
 const tag='app-v'+version;
 if(release.tag_name!==tag||release.draft!==false||release.prerelease!==false||!release.published_at)throw Error('Not a published release');
 const name='MR-LEE-'+version+'-'+formats[platform][0];
 const url='https://github.com/'+repository+'/releases/download/'+tag+'/'+name;
 const asset=release.assets.find(a=>a.name===name&&a.state==='uploaded'&&a.browser_download_url===url);
 if(!asset||!Number.isSafeInteger(asset.size)||asset.size<100000||asset.size>536870912||!/^sha256:[0-9a-f]{64}$/.test(asset.digest))throw Error('Unverified asset');
 return asset;
}
export async function verifyFile(asset,platform,bytes){
 const hash=createHash('sha256');let count=0,signature='';
 for await(const chunk of bytes){
  count+=chunk.length;
  if(count>asset.size)throw Error('Unexpected size');
  if(signature.length<2)signature+=Buffer.from(chunk).subarray(0,2-signature.length).toString('latin1');
  hash.update(chunk);
 }
 if(count!==asset.size||signature!==formats[platform][2]||'sha256:'+hash.digest('hex')!==asset.digest)throw Error('Integrity check failed');
}
export function inject(html,platform,version,asset){
 const start='<article id="'+platform+'">',pos=html.indexOf(start);
 const end=html.indexOf('</article>',pos);
 if(pos<0||end<0)throw Error('Missing device panel');
 const panel=html.slice(pos,end),from=panel.indexOf('<small>');
 if(from<0)throw Error('Missing release area');
 const text='Tải '+formats[platform][1]+' · '+version+' · '+(asset.size/1048576).toFixed(1)+' MiB';
 return html.slice(0,pos+from)+'<small>Phiên bản '+version+'</small><div class="row"><a class="primary" href="'+asset.browser_download_url+'">'+text+'</a></div><code>'+asset.digest+'</code>'+html.slice(end);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,platform,version,expected]=process.argv;
 if(!/^\d+\.\d+\.\d+$/.test(version)||!/^sha256:[0-9a-f]{64}$/.test(expected))throw Error('Supply platform, version and SHA-256 of tested release');
 const meta=await fetch('https://api.github.com/repos/'+repository+'/releases/tags/app-v'+version,{redirect:'error'});
 if(!meta.ok)throw Error('Release unavailable');
 const asset=selectAsset(await meta.json(),platform,version);
 if(asset.digest!==expected)throw Error('Release differs from QA build');
 const response=await fetch(asset.browser_download_url,{signal:AbortSignal.timeout(180000)});
 if(!response.ok||new URL(response.url).protocol!=='https:')throw Error('Download unavailable');
 await verifyFile(asset,platform,response.body);
 const file=new URL('../tai-ung-dung.html',import.meta.url);
 await writeFile(file,inject(await readFile(file,'utf8'),platform,version,asset));
}
