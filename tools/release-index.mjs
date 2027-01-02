import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const sha=data=>createHash('sha256').update(data).digest('hex');
export async function buildUpdates(out){
 const read=p=>readFile(join(out,p));
 const book=['assets/textbook/lesson.css','mrlee-lesson-page.js','hoc-theo-bai.html','bai-tu-vung.html','bai-ngu-phap.html','bai-workbook.html','assets/textbook/index.json','assets/textbook/greeting.webp','assets/textbook/jobs.webp','assets/textbook/items.webp','bo-sach.html','assets/textbook/book.js','assets/textbook/portable.js','assets/textbook/book.css','giao-trinh.html'];
 for(let n=1;n<=6;n++)book.push('assets/textbook/scenes/'+n+'.webp');
 const speech=['bai-nghe-noi.html','mrlee-speaking-app.js'];
 for(let i=0;i<90;i++){
   const path='assets/textbook/'+(1+Math.floor(i/15))+'-'+(i%15+1)+'.json';
   const d=JSON.parse(await read(path));
   if(!d.word||!d.mean||!d.form||!d.lines?.length)throw Error(path);
   book.push(path);
   for(const [file] of d.clips||[]){
     if(!/^MRLEE_PRO_AUDIO\/[\w/]+\.mp3$/.test(file))throw Error(path);
     speech.push(file);
   }
 }
 const groups={web:['index.html','future.html','mr-release.json','mrlee.webmanifest'],book,speech,
  cards:['bai-tu-vung.html','mrlee-vocab-bank.js','assets/studio/deck-state.js'],
  topik:['kiem-tra-topik.html','mrlee-topik-v121-library-data.js','mrlee-topik-v11-audio.js'],
  workbook:['bai-workbook.html'],app:['tai-ung-dung.html','assets/community/install.js'],ai:['ai-tro-ly.html']};
 const components={};
 for(const [name,paths] of Object.entries(groups)){
   const files={};
   for(const path of paths)files[path]=sha(await read(path));
   components[name]={files,digest:sha(JSON.stringify(files))};
 }
 const install=(await read('tai-ung-dung.html')).toString();
 const packages=[...install.matchAll(/class="primary package-link" href="(https:\/\/github.com\/jeongjunlee10x\/tienghanmrlee.github.io\/releases\/download\/app-v([\d.]+)\/[^"]+\.(exe|apk))"[^]*?<code>([0-9a-f]{64})<\/code>/g)].map(([,url,version,type,digest])=>({url,version,type,digest}));
 if(new Set(packages.map(p=>p.type)).size!==2)throw Error('Missing signed-package references');
 await writeFile(join(out,'mr-updates.json'),JSON.stringify({schema:1,components,packages}));
}
