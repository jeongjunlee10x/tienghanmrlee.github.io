import {chromium} from 'playwright-core';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 const origin='http://127.0.0.1:8123/';
 // Isolate the local static lesson views from sign-in, analytics and backend writes.
 await page.route('**/*',route=>{
   const url=route.request().url();
   if(!url.startsWith(origin))return route.abort();
   if(url===origin+'auth-guard.js')return route.fulfill({contentType:'application/javascript',body:"document.documentElement.dataset.mrleeAuth='verified'"});
   if(route.request().resourceType()==='script' && !/\/(?:mrlee-(?:lesson-page|roadmap-bank|vocab-bank|pro-lesson-data|sc-lesson-data|advanced-lesson-data|listening-plus)|card-resample|listen|lesson-structure-v1|review|path)\.js(?:\?|$)/.test(url))
     return route.fulfill({contentType:'application/javascript',body:''});
   return route.continue();
 });
 page.on('pageerror',error=>console.log(error.message));
 const go=async url=>page.goto(origin+url,{waitUntil:'domcontentloaded'});

for(const [width,height,cap,bai,k] of [[1366,768,1,1,0],[390,844,1,1,0],[1366,768,1,1,2],[1366,768,2,1,0],[390,844,4,4,0],[1440,900,6,1,0]]){
 await page.setViewportSize({width,height});
 await go('bai-tu-vung.html?cap='+cap+'&bai='+bai);
 await page.waitForSelector('.leeStops',{timeout:5000});
 if(k)await page.locator('.leeStops button').nth(k).click();
 await page.waitForTimeout(650);
 await page.evaluate(()=>scrollTo(0,0));
 const b=(await page.screenshot({type:'jpeg',quality:65})).toString('base64');
 for(let x=0;x<b.length;x+=6000)console.log('SHOT'+width+'-'+cap+'-'+k+' '+b.slice(x,x+6000));
}
}finally{await browser.close()}