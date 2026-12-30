// The Pages export reuses MAIN's verified contacts and the original page controllers.
const pages = {
 'tuyen-sinh':'admit','ban-do-dai-hoc-han-quoc':'map','bang-diem-tuan-v12':'rank',
 'hoc-tieng-han':'learn','kiem-tra-topik':'exam'
};
export function campusPages(home,lessons){
 const contacts=home.match(/<footer class="site-footer studio-contacts"[\s\S]*?<\/footer>/)[0];
 const names=Array.from({length:6},(_,c)=>Array.from({length:15},(_,i)=>lessons[(c+1)+'-'+String(i+1).padStart(2,'0')].title));
 return (html,file)=>{
  const name=file.replace(/\.html$/,''),page=pages[name];
  if(!page)return html;
  let head='<link rel="stylesheet" href="assets/campus/pages.css"><link rel="preload" as="image" href="assets/campus/'+page+'.webp">';
  if(!html.includes('assets/mrlee-live/live.js'))head+='<link rel="stylesheet" href="assets/mrlee-live/live.css"><script type="module" src="assets/mrlee-live/live.js"></script>';
  const catalogue=page==='learn'?'<script type="application/json" id="cpNames">'+JSON.stringify(names).replaceAll('<','\\u003c')+'</script>':'';
  return html.replace('<html ','<html data-campus="'+page+'" ').replace('</head>',head+'</head>')
   .replace('<script defer src="assets/compact/menu.js"></script>','')
   .replace('</body>',catalogue+'<template id="cpContacts">'+contacts+'</template><script src="assets/campus/pages.js"></script><script type="module" src="assets/campus/account.js"></script></body>');
 };
}
