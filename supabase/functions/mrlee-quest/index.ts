/**
 * MR LEE QUEST: isolated verified educational-XP challenge.
 * The student's Firebase JWT is verified cryptographically; no Supabase Auth token
 * is accepted as Firebase identity. Never put service_role in the browser.
 *
 * Deploy verify_jwt=false: this function validates Firebase JWT itself.
 * IMPORTANT: SQL MRLEE_QUEST.sql must be installed first.
 */
import {createRemoteJWKSet,jwtVerify} from "npm:jose@6.1.0";
import {createClient} from "npm:@supabase/supabase-js@2";
const FIREBASE_PROJECT="tieng-han-mr-lee";
const jwks=createRemoteJWKSet(new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
),{timeoutDuration:5000,cooldownDuration:30000,cacheMaxAge:3600000});
const allowedOrigins=new Set([
 "https://jeongjunlee10x.github.io",
 "https://mrlee-b6a.pages.dev"
]);
type Json=Record<string,unknown>;
function headers(req:Request) {
 const origin=req.headers.get("Origin")||"";
 return {
  "Access-Control-Allow-Origin":allowedOrigins.has(origin)?origin:"https://mrlee-b6a.pages.dev",
  "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
  "Access-Control-Allow-Headers":"authorization,content-type",
  "Access-Control-Max-Age":"600",
  "Content-Type":"application/json; charset=utf-8",
  "Vary":"Origin",
  "Cache-Control":"no-store"
 };
}
function response(req:Request,status:number,obj:unknown) {
 return new Response(JSON.stringify(obj),{status,headers:headers(req)});
}
function httpError(message:string,status:number){return Object.assign(new Error(message),{status});}
function db(){
 const url=Deno.env.get("SUPABASE_URL")||"";
 const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key)
   throw httpError("Hệ thống điểm chưa được cấu hình.",503);
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
function vnToday(){
 const items=new Intl.DateTimeFormat("en-CA",{
  timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"
 }).formatToParts(new Date());
 const get=(kind:string)=>items.find(x=>x.type===kind)?.value||"";
 return [get("year"),get("month"),get("day")].join("-");
}
function vnWeek(){
 const day=vnToday();
 const date=new Date(day+"T00:00:00Z");
 const mondayOffset=(date.getUTCDay()+6)%7;
 date.setUTCDate(date.getUTCDate()-mondayOffset);
 return date.toISOString().slice(0,10);
}
async function verifiedFirebaseUid(req:Request) {
 const authorization=req.headers.get("Authorization")||"";
 if(!authorization.startsWith("Bearer "))throw httpError("Vui lòng đăng nhập học viên.",401);
 const token=authorization.slice(7);
 if(token.length>6500)throw httpError("Phiên đăng nhập không hợp lệ.",401);
 try {
  const {payload}=await jwtVerify(token,jwks,{
   issuer:"https://securetoken.google.com/"+FIREBASE_PROJECT,
   audience:FIREBASE_PROJECT,algorithms:["RS256"],clockTolerance:30
  });
  const uid=payload.sub;
  const now=Math.floor(Date.now()/1000);
  if(typeof uid!=="string"||uid.length<10||uid.length>128 ||
     payload.email_verified!==true ||
     typeof payload.auth_time!=="number"||payload.auth_time>now+30||
     (payload.firebase as {sign_in_provider?:string}|undefined)?.sign_in_provider==="anonymous")
    throw new Error("Unverified Firebase account");
  return {uid,name:String(payload.name||"Học viên").trim()};
 }catch{throw httpError("Hãy đăng nhập và xác minh email Firebase.",401);}
}

const units:Record<string,number[]>={"1.1":[60,4],"1.2":[58,4],"1.3":[81,4],"1.4":[79,2],"1.5":[59,4],"1.6":[64,3],"1.7":[79,3],"1.8":[71,3],"1.9":[72,3],"1.10":[62,3],"1.11":[69,4],"1.12":[73,3],"1.13":[65,3],"1.14":[77,3],"1.15":[55,3],"2.1":[60,3],"2.2":[56,4],"2.3":[59,3],"2.4":[122,3],"2.5":[73,3],"2.6":[70,3],"2.7":[68,3],"2.8":[76,3],"2.9":[108,3],"2.10":[35,3],"2.11":[59,3],"2.12":[47,3],"2.13":[123,3],"2.14":[74,3],"2.15":[73,3],"3.1":[68,4],"3.2":[68,4],"3.3":[68,4],"3.4":[68,4],"3.5":[68,4],"3.6":[68,4],"3.7":[68,4],"3.8":[68,4],"3.9":[68,4],"3.10":[68,4],"3.11":[68,4],"3.12":[68,4],"3.13":[68,4],"3.14":[68,4],"3.15":[68,4],"4.1":[68,4],"4.2":[68,4],"4.3":[68,4],"4.4":[68,4],"4.5":[68,4],"4.6":[68,4],"4.7":[68,4],"4.8":[68,4],"4.9":[68,4],"4.10":[68,4],"4.11":[68,4],"4.12":[68,4],"4.13":[68,4],"4.14":[68,4],"4.15":[68,4],"5.1":[68,4],"5.2":[68,4],"5.3":[68,4],"5.4":[68,4],"5.5":[68,4],"5.6":[68,4],"5.7":[68,4],"5.8":[68,4],"5.9":[68,4],"5.10":[68,4],"5.11":[68,4],"5.12":[68,4],"5.13":[68,4],"5.14":[68,4],"5.15":[68,4],"6.1":[68,4],"6.2":[68,4],"6.3":[68,4],"6.4":[68,4],"6.5":[68,4],"6.6":[68,4],"6.7":[68,4],"6.8":[68,4],"6.9":[68,4],"6.10":[68,4],"6.11":[68,4],"6.12":[68,4],"6.13":[68,4],"6.14":[68,4],"6.15":[68,4]};
const interviews:string[][]=[["iv1","iv2","iv3","iv4","iv5","iv6","iv7"],["iv8","iv9","iv10","iv11","iv12","iv13"],["iv14","iv15","iv16","iv17","iv18","iv19","iv20"],["iv21","iv22","iv23","iv24","iv25","iv26"],["iv27","iv28","iv29","iv30","iv31","iv32","iv33"],["iv34","iv35","iv36","iv37","iv38","iv39"],["iv40","iv41","iv42","iv43","iv44"],["study-dsq-base-1","study-dsq-base-1a","study-dsq-base-2","study-dsq-base-3","study-dsq-base-3a","study-dsq-base-4","study-dsq-base-4a","study-dsq-base-5","study-dsq-base-6","study-dsq-base-7","study-dsq-base-8","study-dsq-base-9","study-dsq-base-10","study-dsq-base-11","study-dsq-base-12","study-dsq-base-13","study-dsq-base-14","study-dsq-base-15","study-dsq-base-16","study-dsq-base-17","study-dsq-base-18","study-dsq-base-19","study-dsq-base-20","study-dsq-base-21","study-dsq-base-22","study-dsq-base-23","study-dsq-base-23a","study-dsq-base-24","study-dsq-base-25","study-dsq-base-26","study-dsq-base-27","study-dsq-base-27a","study-dsq-base-28","study-dsq-base-29","study-dsq-base-30"],["study-dsq-1-1","study-dsq-1-2","study-dsq-1-3","study-dsq-1-4","study-dsq-1-5","study-dsq-1-6","study-dsq-1-7","study-dsq-1-8","study-dsq-1-9","study-dsq-1-10","study-dsq-1-11","study-dsq-1-12","study-dsq-1-13","study-dsq-1-14"],["study-dsq-2-1","study-dsq-2-2","study-dsq-2-3","study-dsq-2-4","study-dsq-2-5","study-dsq-2-6","study-dsq-2-7","study-dsq-2-8","study-dsq-2-9","study-dsq-2-10","study-dsq-2-11","study-dsq-2-12","study-dsq-2-13","study-dsq-2-14"],["study-dsq-3-1","study-dsq-3-2","study-dsq-3-3","study-dsq-3-4","study-dsq-3-5","study-dsq-3-6","study-dsq-3-7","study-dsq-3-8","study-dsq-3-9","study-dsq-3-10"],["study-dsq-4-1","study-dsq-4-2","study-dsq-4-3","study-dsq-4-4","study-dsq-4-5","study-dsq-4-6","study-dsq-4-7","study-dsq-4-8","study-dsq-4-9","study-dsq-4-10"],["study-dsq-5-1","study-dsq-5-2","study-dsq-5-3","study-dsq-5-4","study-dsq-5-5","study-dsq-5-6","study-dsq-5-7","study-dsq-5-8","study-dsq-5-9","study-dsq-5-10"],["study-dsq-6-1","study-dsq-6-2","study-dsq-6-3","study-dsq-6-4","study-dsq-6-5"],["study-dsq-7-1","study-dsq-7-2","study-dsq-7-3","study-dsq-7-4","study-dsq-7-5"],["job26r01","job26r02","job26r03","job26r04","job26r05","job26r06","job26r07","job26r08","job26r09","job26r10","job26r11","job26r12","job26r13","job26r14","job26r15","job26r16","job26r17","job26r18","job26r19","job26r20","job26r21","job26r22","job26r23","job26r24","job26r25","job26r26","job26r27","job26r28","job26r29","job26r30"],["job26c01","job26c02","job26c03","job26c04","job26c05","job26c06","job26c07","job26c08","job26c09","job26c10","job26c11","job26c12","job26c13","job26c14","job26c15","job26c16","job26c17","job26c18","job26c19","job26c20","job26c21","job26c22","job26c23","job26c24","job26c25","job26c26","job26c27","job26c28","job26c29","job26c30"],["job26s01","job26s02","job26s03","job26s04","job26s05","job26s06","job26s07","job26s08","job26s09","job26s10","job26s11","job26s12","job26s13","job26s14","job26s15","job26s16","job26s17","job26s18","job26s19","job26s20","job26s21","job26s22","job26s23","job26s24","job26s25","job26s26","job26s27","job26s28","job26s29","job26s30"],["job26g01","job26g02","job26g03","job26g04","job26g05","job26g06","job26g07","job26g08","job26g09","job26g10"],["study1","study2","study3","study4","study5"],["study6","study7","study8","study9","study10"],["study11","study12","study13","study14","study15","study16"]];
const talks:Record<string,number>={"greetings":2,"self":2,"restaurant":2,"cafe":2,"shopping":2,"directions":2,"transport":2,"everyday":2,"school":2,"work":2,"phone":2,"home":2,"hospital":2,"travel":2,"interview":2,"bank":2,"pt-restaurant":2,"pt-cafe":2,"pt-convenience":2};
const labels:Record<string,string>={vocab:'Từ vựng',grammar:'Ngữ pháp',listen:'Nghe',speak:'Nói',hangul:'Hangul',mix:'Ghép âm',extra:'Ôn tập mở rộng',work:'Workbook',interview:'Phỏng vấn',talk:'Hội thoại',trial:'Thi phỏng vấn',test:'Kiểm tra',mock:'Thi thử TOPIK',toplisten:'TOPIK Nghe',read:'TOPIK Đọc',write:'TOPIK Viết',mark:'Mốc ôn tập',placement:'Đầu vào'};
function study(x:any){
 let {type:t,key:k,index:i,answers:a}=x,need=0,level=null;
 const bad=()=>{throw httpError('Chưa đủ dữ liệu hoàn thành bài.',422)};
 if(typeof k!=='string'||k.length>65||typeof t!=='string'||!Object.hasOwn(labels,t))bad();
 function quiz(n:number,min=0){if(!n||!Array.isArray(a)||a.length!==n||!a.every(y=>Number.isInteger(y)&&y>=min&&y<=7))bad();need=1;i=0}
 if(['vocab','grammar','listen','speak'].includes(t)&&Object.hasOwn(units,k)){
 level=Number(k[0]);need=t==='vocab'?units[k][0]:t==='grammar'?units[k][1]:10
 }else if(t==='hangul'&&/^[0-5]$/.test(k)){need=[5,5,21,19,6,10][+k];level=0}
 else if(t==='mix'&&k==='1'){if(!Array.isArray(a)||a.length!==12||new Set(a).size!==12||!a.every(c=>typeof c==='string'&&c.length===1&&'가너야이새차커비모누오유크소두조과왜귀의워위돼외한밥문옷꽃강집책닭값삶넋앉읽없많'.includes(c)))bad();need=1;i=0;level=0}
 else if(t==='extra'&&Object.hasOwn(units,k)&&Array.isArray(a)&&a.length>0&&a.length<=150&&new Set(a).size===a.length){need=1;i=0;level=Number(k[0])}
 else if(t==='work'&&/^[1-6]\.(?:[1-9]|1[0-5])\.(?:[1-9]|1[0-5])$/.test(k)){quiz(6);level=Number(k[0])}
 else if(t==='mark'&&/^[1-5]$/.test(k)&&x.count===11){need=1;i=0}
 else if(t==='test'&&/^sc[12]-[1-8]$/.test(k))quiz(10);
 else if(t==='talk'&&Object.hasOwn(talks,k))need=talks[k];
 else if(t==='interview'){let j=interviews.findIndex(group=>group.includes(k));if(j<0)bad();need=interviews[j].length;i=interviews[j].indexOf(k);k=String(j+1)}
 else if(t==='trial'&&/^(D-[24]|ĐSQ · Đề [1-7])$/.test(k)&&x.count===(k.startsWith('D')?5:interviews[7+Number(k.at(-1))].length)){need=1;i=0}
 else if(t==='mock'&&['1-pbt','1-ibt','2-pbt','2-ibt'].includes(k))quiz([70,52,104,63][['1-pbt','1-ibt','2-pbt','2-ibt'].indexOf(k)]);
 else if(t==='placement'&&k==='1'&&x.written===true)quiz(21);
 else if(/^(102|96|91|83|64|60|52|47|41|37|36|35)(\.(51|52|53|54))?$/.test(k)){
 if(['toplisten','read'].includes(t)&&!k.includes('.'))quiz(50,1);
 if(t==='write'&&k.includes('.')&&Number.isInteger(x.count)&&x.count>=(k.endsWith('54')?600:k.endsWith('53')?200:4)){need=1;i=0}}
 if(!need||!Number.isInteger(i)||i<0||i>=need)bad();
 return {id:t+':'+k,items:[i],need,level,label:labels[t]+' · '+(t==='hangul'?+k+1:k)};
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:headers(req)});
 try{
 if(req.method!=='POST'||!allowedOrigins.has(req.headers.get('Origin')||''))throw httpError('Origin',403);
 const raw=await req.text();if(raw.length>5500)throw httpError('Size',413);
 let {action,p={}}=JSON.parse(raw),u='',name='';
 const client=db();
 if(action==='board')p={};
 else if(['admin','adminTask','adminReview','adminAdjust','adminFraud'].includes(action)){
 const {data,error}=await client.auth.getUser((req.headers.get('Authorization')||'').replace(/^Bearer /,''));
 if(error||!data.user)throw httpError('Cần đăng nhập quản trị.',401);u=data.user.id
 }else{
 if(!['visit','study','request','consent','refresh'].includes(action))throw httpError('Action',400);
 const who=await verifiedFirebaseUid(req);u=who.uid;name=who.name;
 if(action==='study')p=study(p);
 if(action==='visit'||action==='consent'){
 const {data}=await client.from('mrlee_students').select('full_name').eq('firebase_uid',u).maybeSingle();
 if(data?.full_name)name=data.full_name
 }else name='';
 }
 const {data,error}=await client.rpc('mrquest_v1',{u,displayname:name,action,p});
 if(error){console.warn(error.code);throw httpError('Không thể ghi nhận. Kiểm tra quyền và dữ liệu.',error.code==='P0001'?403:503)}
 return response(req,200,data)
 }catch(e:any){return response(req,e.status||400,{error:e.status?e.message:'Yêu cầu không hợp lệ.'})}
});