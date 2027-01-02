// This function is embedded in the downloaded document. It has no network dependencies.
function studyOffline(){
 const data=JSON.parse(document.querySelector('#data').textContent);
 function add(parent,tag,text){
  const item=document.createElement(tag);item.textContent=text;parent.append(item);return item;
 }
 const root=document.querySelector('main');
 add(root,'strong','MR LEE · Ôn ngoại tuyến');
 add(root,'h1',data.title);
 add(root,'p',data.word+' · '+data.mean+' · '+data.form);
 if(data.studio){
  const {words,ko,vi,question,rule,gap,why,tip}=data.studio;
  add(root,'h2','Từ theo chủ đề');
  for(const [k,v] of words){
   const d=add(root,'details',null);add(d,'summary',k);add(d,'p',v);
  }
  add(root,'h2',rule);add(root,'p',gap);add(root,'p',why);add(root,'p',tip);
  add(root,'h2','Đọc và viết');add(root,'p',ko);add(root,'p',question);
  const d=add(root,'details',null);add(d,'summary','Bản dịch');add(d,'p',vi);
  add(root,'h2','Hội thoại');
 }
 for(const [ko,vi] of data.lines){
  const item=add(root,'details',null);
  add(item,'summary',ko);add(item,'p',vi);
 }
 for(const [src,ko,vi] of data.audio){
  const audio=add(root,'audio',null);
  add(root,'small','MP3 số '+root.querySelectorAll('audio').length);audio.onplay=()=>root.querySelectorAll('audio').forEach(a=>{if(a!==audio)a.pause()});
  audio.controls=true;audio.preload='none';audio.src=src;
  const item=add(root,'details',null);add(item,'summary','Xem câu nghe');add(item,'p',ko+' · '+vi);
 }
 const key='mrlee.portable.'+data.id+(data.studio&&data.id!=='1-1'?'.2.'+Boolean(data.audio.length):'');
 const notice=add(root,'p','Bài tự luyện trên máy này. Không tính thưởng hoặc gửi lên mạng.');
 let answers={};
 try{answers=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const total=add(root,'h2','');
 const bank=data.bank;
 function tally(){total.textContent='Đúng '+bank.filter((q,i)=>q[2]===answers[i]).length+'/'+bank.length}
 bank.forEach(([question,options,solution,why],i)=>{
  const box=add(root,'section',null);
  add(box,'b',(i+1)+'. '+question);
  const controls=add(box,'div',null),result=add(box,'p','');
  const show=()=>{
   [...controls.children].forEach((el,n)=>el.setAttribute('aria-pressed',String(n===answers[i])));
   result.textContent=Number.isInteger(answers[i])?(solution===answers[i]?'Đúng. ':'Thử lại. ')+why:'';
   tally();
  };
  options.forEach((choice,n)=>{
   add(controls,'button',choice).onclick=()=>{
    answers[i]=n;
    try{localStorage.setItem(key,JSON.stringify(answers))}catch{notice.textContent='Trình duyệt chỉ giữ kết quả trong phiên này.'}
    show();
   };
  });
  show();
 });
}
async function mp3(file,expected){
 if(!/^MRLEE_PRO_AUDIO\/[\w/]+\.mp3$/.test(file))throw Error();
 const response=await fetch(file,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error();
 const data=await response.arrayBuffer();
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 if(Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')!==expected)throw Error();
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;
  reader.readAsDataURL(new Blob([data],{type:'audio/mpeg'}));
 });
}
export async function download(lesson,title,id,withAudio){
 const {word,mean,form,lines,practice,clips,studio}=lesson;
 const audio=[];
 if(withAudio&&clips?.length){
  const index=await (await fetch('/mr-updates.json',{cache:'no-store'})).json();
  for(const [file,ko,vi] of clips)audio.push([await mp3(file,index.components.speech.files[file]),ko,vi]);
 }
 // Choose the translation of each actual utterance when there is no dedicated bank.
 const meanings=[...new Set(lines.map(pair=>pair[1]))];
 const bank=practice?.flat().filter(q=>withAudio||!q[0].startsWith('Nghe MP3 số '))||lines.map(([ko,vi])=>{
  const options=[...meanings].sort();
  return [ko,options,options.indexOf(vi),vi];
 });
 const data=JSON.stringify({word,mean,form,lines,bank,audio,title,id,studio}).replaceAll('<','\\u003c');
 const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';media-src data:;style-src 'unsafe-inline';script-src 'unsafe-inline'"><title>MR LEE · Ôn ngoại tuyến</title>
 <style>body{font:17px/1.55 system-ui;background:#eff6f1;color:#103830}main{max-width:43rem;margin:auto;padding:14px}section,details{background:white;padding:16px;border-radius:14px;margin:12px 0}summary,button{cursor:pointer}button{font:inherit;display:block;text-align:left;width:100%;margin-top:8px;border:1px solid #96b9ab;background:white;color:inherit;border-radius:10px;padding:12px}button[aria-pressed=true]{background:#00604f;color:white}audio{max-width:100%}</style>
 <main></main><script type="application/json" id="data">${data}</script><script>(${studyOffline.toString()})()</script></html>`;
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 a.download='MRLEE-'+id+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
