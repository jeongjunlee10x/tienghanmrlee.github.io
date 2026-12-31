/* Firebase-authenticated Arena room API.
 * Tokens stay in Authorization header; no service_role key or hidden opponent cards in browser.
 */
import {firebaseConfig,isFirebaseConfigured} from "../../firebase-config.js";
const BASE="https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-arena-rooms";
let sdk=null;
async function getAuthSDK(){
 if(sdk)return sdk;
 sdk=Promise.all([
  import("https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js"),
  import("https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js")
 ]).then(([app,auth])=>({app,auth})).catch(err=>{sdk=null;throw err;});
 return sdk;
}
async function credential(){
 if(!isFirebaseConfigured)throw new Error("Chưa có cấu hình đăng nhập Firebase.");
 const {app,auth}=await getAuthSDK();
 const instance=app.getApps().find(x=>x.name==="[DEFAULT]")||app.initializeApp(firebaseConfig);
 const authInstance=auth.getAuth(instance);
 if(typeof authInstance.authStateReady==="function")await authInstance.authStateReady();
 const user=authInstance.currentUser;
 if(!user||!user.emailVerified)throw new Error("Cần đăng nhập và xác minh email để tham gia PvP.");
 return "Bearer "+await user.getIdToken();
}
export async function roomRequest(action,params={},method="POST"){
 const headers={Authorization:await credential()};
 const url=new URL(BASE);url.searchParams.set("action",action);
 if(method==="GET")for(const [key,value] of Object.entries(params))url.searchParams.set(key,String(value));
 else headers["Content-Type"]="application/json";
 const response=await fetch(url.href,{
  method,headers,
  body:method==="GET"?undefined:JSON.stringify(params),
  cache:"no-store",signal:AbortSignal.timeout(15000)
 });
 let data;
 try{data=await response.json();}catch{throw new Error("Máy chủ phòng trả dữ liệu không hợp lệ.");}
 if(!response.ok||!data.ok){
  const err=new Error(data.error||"Không thể thao tác với phòng.");
  err.status=response.status;throw err;
 }
 return data;
}
export function normalizeRoomCode(value){
 return String(value||"").trim().toUpperCase().replace(/[\s-]+/g,"");
}
export const GOLD_TIERS=Object.freeze([5,10,50,100,500,1000,5000,10000,50000,100000,500000,1000000]);
export const GOLD_PER_POINT=10;
export const LIABILITY_CARDS=Object.freeze({chess:1,xiangqi:1,tienlen:16,colors:20});
export function requiredGold(game,stake){return (LIABILITY_CARDS[game]||13)*Number(stake||0);}
export function formatG(value){
 const number=Math.max(0,Math.trunc(Number(value)||0));
 if(number<1000)return number+"G";
 const base=number>=1000000?1000000:1000,unit=base===1000000?"M":"K";
 const v=number/base;
 const display=Number(v.toFixed(2)).toLocaleString("en-US",{maximumFractionDigits:2});
 return display+unit+" G";
}
export function affordableTier(gold,game="tienlen"){
 const amount=Math.max(0,Number(gold)||0);
 return GOLD_TIERS.filter(x=>requiredGold(game,x)<=amount).at(-1)||0;
}
export function gameCapacity(game){return ["chess","xiangqi"].includes(game)?2:4;}
export const GAME_LABELS=Object.freeze({chess:"Cờ vua",xiangqi:"Cờ Tướng / Cờ Úp",tienlen:"Tiến lên miền Nam",colors:"Bài Màu Đại Chiến"});

export async function arenaSocial(payload){
 const res=await fetch("https://pkxqsboyotlyoizzxizb.supabase.co/functions/v1/mrlee-social",{
  method:"POST",headers:{Authorization:await credential(),"Content-Type":"application/json"},
  body:JSON.stringify({...payload,tab:"chat",active:"yes"}),
  cache:"no-store",signal:AbortSignal.timeout(15000)
 });
 if(!res.ok)throw Error("Không thể truy cập Trò chuyện.");
 const data=await res.json();
 if(data.error)throw Error("Không thể gửi lời mời.");
 return data;
}
