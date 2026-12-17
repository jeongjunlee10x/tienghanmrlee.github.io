// Existing account name is authoritative; no separate ranking registration.
import {doc,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
export async function syncAccountRanking(db,user,{createPublic=false}={}){
 const name=typeof user.displayName==='string'?user.displayName.trim():'';
 if(!user.emailVerified||name.length<2||name.length>80)return 'missing-account-name';
 const profile=doc(db,'users',user.uid),wallet=doc(db,'users',user.uid,'studyPoints','wallet'),ranking=doc(db,'mrleePublicLeaderboard',user.uid);
 return runTransaction(db,async tx=>{
   const p=await tx.get(profile),w=await tx.get(wallet),r=await tx.get(ranking);
   if(!p.exists())tx.set(profile,{displayName:name,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
   else if(p.data().displayName!==name)tx.update(profile,{displayName:name,updatedAt:serverTimestamp()});
   if(!w.exists()||(!r.exists()&&!createPublic))return 'profile-only';
   const {balance:points,loginStreak:streak}=w.data();
   if(!Number.isSafeInteger(points)||points<0||!Number.isSafeInteger(streak)||streak<0)return 'invalid-wallet';
   const prev=r.data()||{};
   if(prev.alias===name&&prev.points===points&&prev.streak===streak)return 'unchanged';
   tx.set(ranking,{alias:name,points,streak,updatedAt:serverTimestamp()});
   return 'updated';
 });
}
