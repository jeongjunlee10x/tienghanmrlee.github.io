import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec('create role anon;create role authenticated;create role service_role;create schema mrquest;create table mrquest.log(uid text,category text,ts timestamptz);')
for(const name of fs.readdirSync('supabase/migrations').filter(f=>f.includes('social')).sort())await db.exec(fs.readFileSync('supabase/migrations/'+name,'utf8'))
async function rpc(u,p,fn='inbox'){return (await db.query('select public.mrlee_'+fn+'_v1($1,$2::jsonb) as val',['isolated-'+u,JSON.stringify(p)])).rows[0].val}
let a=await rpc('a',{op:'join',body:'Alpha'}),b=await rpc('b',{op:'join',body:'Beta'})
await rpc('a',{op:'request',invite:b.invite})
await rpc('b',{op:'accept',target:a.id})
let device={endpoint:'https://push.example.invalid/isolated',keys:{},messages:true,reminders:3,op:'subscribe',zone:'UTC'}
assert((await rpc('b',device,'device')).enabled)
assert(!(await rpc('a',device,'device')).enabled)
await rpc('b',{...device,op:'test'},'device')
await assert.rejects(()=>rpc('b',{...device,op:'test'},'device'))
const msg={op:'send',room:b.id,body:'안녕',item:crypto.randomUUID()}
await rpc('a',msg);await rpc('a',msg)
assert.equal((await db.query('select count(*) n from mrlee_social.delivery')).rows[0].n,1)
await db.exec("update mrlee_social.delivery set due=now();update mrlee_social.device set zone='Etc/GMT'||case when extract(hour from now())<12 then '-' else '+' end||abs(extract(hour from now())-12)::int;")
const batch=async()=> (await db.query('select public.mrlee_push_batch_v1() jobs')).rows[0].jobs
let jobs=await batch();assert.equal(jobs.length,1);assert.equal(jobs[0].peer,a.id)
assert.deepEqual(await batch(),[])
await db.exec("update mrlee_social.delivery set due=now()")
await rpc('b',{op:'read',room:a.id,active:'yes'})
assert.deepEqual(await batch(),[])
await db.query("select public.mrlee_push_result_v1($1,410)",[jobs[0].id])
assert(!(await rpc('b',{...device,op:'status'},'device')).enabled)
await rpc('b',device,'device')
const original=fs.readFileSync('supabase/migrations/20261231180000_social_push.sql','utf8')
const func=original.slice(original.indexOf('create function public.mrlee_push_batch'),original.indexOf('revoke all on function public.mrlee_push_batch')).replace('create function','create or replace function').replace('event_key,kind,due)','event_key,kind,due,created)').replace("'study',now()","'study',now(),now()")
for(const [clock,expected] of [['06:30',1],['06:31',0],['08:10',0],['11:30',1],['15:00',0],['19:30',1],['21:30',0],['22:00',0]]){
 await db.exec(func.replaceAll("now()","timestamptz '2027-01-04 "+clock+":00+00'"))
 assert.equal((await batch()).length,expected,clock)
 await db.exec("update mrlee_social.delivery set state='accepted'")
}
await rpc('b',{...device,reminders:5},'device')
await db.exec(func.replaceAll('now()', "timestamptz '2027-01-04 21:30:00+00'"))
assert.equal((await batch()).length,1)
await db.exec("insert into mrquest.log values ('isolated-b','lesson','2027-01-05 06:10:00+00')")
await db.exec(func.replaceAll('now()', "timestamptz '2027-01-05 06:30:00+00'"))
assert.equal((await batch()).length,0)
console.log('PASS reminder schedule, optional slots, quiet hours, lesson suppression')
console.log('PASS notification privacy, test throttle, de-duplication, read suppression, lease and expiration')
await db.close()
