const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('assert/strict'),server=require('../lan.cjs')();
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
await page.goto('http://127.0.0.1:'+server.address().port+'/?debug=1');
await page.waitForFunction(()=>window.__WAHAJ?.ready);
assert.equal(await page.locator('[data-key="gunner"].locked').count()===1,true);
const snap=name=>page.screenshot({path:'evidence/forge-'+name+'.png'});
await snap('lobby');await home.tap(page,'#story');await page.waitForFunction(()=>__WAHAJ.story);
const b=await page.locator('#btn-light').boundingBox();
const cdp=await page.context().newCDPSession(page);
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});
await page.waitForTimeout(1250);
assert.equal(await page.evaluate(()=>document.querySelector('#btn-light').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
for(let wave=1;wave<=3;wave++){
 await page.waitForFunction(w=>__WAHAJ.wave===w,wave);
 console.log(await page.evaluate(()=>[__WAHAJ.wave,__WAHAJ.realm,__WAHAJ.objective]));
 await snap('chapter'+wave);
 await page.evaluate(async()=>{for(let k=0;k<140;k++){
 if(__WAHAJ.phase==='celebrate')return;
 __WAHAJ.slay();await new Promise(requestAnimationFrame);
 }throw Error(__WAHAJ.phase)});
}
await page.waitForSelector('#end.on');await snap('victory');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage['wahaj-expedition-v1']).wallet.skulls.earned),12);
await page.tap('#home');await home.tap(page,'[data-key="gunner"]');await home.pay(page,'#lock-open','#lock-later');await snap('unlocked');await page.tap('#hero-back');await page.waitForSelector('[data-key="gunner"]:not(.locked)',{state:"attached"});
await page.reload();await page.waitForFunction(()=>window.__WAHAJ?.ready);
await home.tap(page,'[data-key="gunner"]');await home.tap(page,'#train');await page.waitForFunction(()=>__WAHAJ.style==='bazooka');
await snap('gunner');await page.tap('#btn-light');await page.waitForFunction(()=>__WAHAJ.practiceDamage>0);await snap('blast');
assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
