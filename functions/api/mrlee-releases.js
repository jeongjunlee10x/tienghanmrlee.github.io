// Public, read-only release fingerprints. Never forward visitor credentials.
export async function onRequestGet(){
 try{
  const result=await fetch('https://pkxqsboyotlyoizzxizb.supabase.co/rest/v1/mrlee_release_current?select=component,digest,id',{
   headers:{apikey:'sb_publishable_3BacezFjGR1-l6-1_E5tRg_o2qauZIz'},signal:AbortSignal.timeout(5000),redirect:'error'
  });
  if(!result.ok)throw Error();
  const items=(await result.json()).filter(r=>/^[a-z]{2,12}$/.test(r.component)&&/^[a-f0-9]{64}$/.test(r.digest)&&Number.isSafeInteger(r.id));
  return Response.json(items,{headers:{'Cache-Control':'public,max-age=120'}});
 }catch{return Response.json([],{status:503,headers:{'Cache-Control':'no-store'}})}
}
