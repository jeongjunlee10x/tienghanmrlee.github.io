import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {getFirestore,collection,query,orderBy,limit,startAfter,getDocs,where} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import {firebaseConfig,isFirebaseConfigured} from '../../firebase-config.js';

const link = document.querySelector('[data-last-lesson]');
function lessonFromRecord(data) {
  if (data.kind !== 'lesson') return null;
  const current = /^Cấp ([1-6]) · Bài ([1-9]|1[0-5])$/.exec(data.title);
  const older = /^Sơ cấp ([12]) · Bài ([1-9]|1[0-5])$/.exec(data.title);
  const match = current || older;
  if (!match) return null;
  const page = ["bai-tu-vung.html","bai-ngu-phap.html","bai-nghe-noi.html","bai-workbook.html"].includes(data.page) ? data.page : 'bai-tu-vung.html';
  const sample = page === 'bai-ngu-phap.html' && /^Mẫu ([1-9]\d?) · /.exec(data.detail);
  return {cap:match[1], bai:match[2], page, suffix:sample ? '&mau='+sample[1] : ''};
}
async function showLastLesson(user, auth, db) {
  link.hidden = true;
  link.removeAttribute('href');
  if (!user?.emailVerified) return;
  const events = collection(db,'users',user.uid,'learningEvents');
  // A filtered query needs a composite index. Keep a bounded fallback for older deployments.
  let cursor, filtered=true, pages=0;
  while (auth.currentUser?.uid === user.uid && pages < 3) {
    const constraints = [orderBy('createdAt','desc')];
    if(filtered) constraints.unshift(where('kind','==','lesson'));
    if (cursor) constraints.push(startAfter(cursor));
    const size=filtered ? 5 : 25;
    let snapshot;
    try {
      snapshot = await getDocs(query(events,...constraints,limit(size)));
    } catch(error) {
      if(!filtered || error.code!=='failed-precondition') throw error;
      filtered=false;
      cursor=undefined;
      continue;
    }
    pages++;
    if (auth.currentUser?.uid !== user.uid) return;
    const lesson = snapshot.docs.map(doc => lessonFromRecord(doc.data())).find(Boolean);
    if (lesson) {
      link.href = lesson.page+'?cap='+lesson.cap+'&bai='+lesson.bai+lesson.suffix;
      link.textContent = 'Học tiếp · Cấp '+lesson.cap+' · Bài '+lesson.bai;
      link.hidden = false;
      return;
    }
    if (snapshot.size < size) return;
    cursor = snapshot.docs[snapshot.size-1];
  }
}
if (link && isFirebaseConfigured) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  onAuthStateChanged(auth,user => showLastLesson(user,auth,getFirestore(app)).catch(error => console.warn('Lịch sử học:',error.code)));
}
