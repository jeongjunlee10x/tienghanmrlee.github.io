import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {firebaseConfig,isFirebaseConfigured} from '../../firebase-config.js';
const link=document.querySelector('.cp-account');
if(link&&isFirebaseConfigured){
 const app=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(firebaseConfig),auth=getAuth(app);
 onAuthStateChanged(auth,async u=>{
  const member=u?.emailVerified;
  link.textContent=member?(u.displayName||'Tài khoản'):'Đăng nhập';
  link.href=member?'trung-tam-hoc-vien.html':'dang-nhap.html';
  if(document.documentElement.dataset.campus!=='learn')return;
  const send=detail=>window.dispatchEvent(new CustomEvent('campus:history',{detail}));
  send({});
  if(!member)return;
  try{
   const {getFirestore,collection,query,orderBy,limit,getDocs}=await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js');
   const rows=await getDocs(query(collection(getFirestore(app),'users',u.uid,'learningEvents'),orderBy('createdAt','desc'),limit(100)));
   if(auth.currentUser?.uid!==u.uid)return;
   const seen={};
   for(const doc of rows.docs){
    const x=doc.data(),m=/^(?:Cấp|Sơ cấp) ([1-6]) · Bài ([1-9]|1[0-5])$/.exec(x.title);
    if(m&&x.kind==='lesson')seen[m[1]+'-'+m[2]]=true;
   }
   send(seen);
  }catch{ /* The catalogue stays usable when history is unavailable. */ }
 });
 if(document.querySelector('.cp-hero [data-last-lesson]'))import('../studio/resume.js');
}
