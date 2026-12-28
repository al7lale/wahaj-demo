const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=d3d11']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 const snap=id=>p.screenshot({path:'evidence/expedition-'+id+'.png'});
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");await p.waitForFunction(()=>window.__WAHAJ?.ready);
 await snap("home");
 await home.tap(p,'#open-gifts');await p.tap('#claim');await p.tap('#gifts .accept');
 await home.tap(p,'#open-market');await snap('market');assert.match(await p.textContent('#balance'),/25/);await p.tap('#market-close');
 await home.tap(p,'#tower');
 for(let n=1;n<=30;n++){
   await p.waitForFunction(n=>__WAHAJ.wave===n&&__WAHAJ.phase==='boss',n);
   console.log('tower',n);await p.waitForTimeout(350);if([1,10,20,30].includes(n))await snap("floor"+n);
   await p.evaluate(()=>__WAHAJ.slay());
 }
 await p.waitForSelector('#end.on');await snap("win");await p.tap('#home');
 await p.evaluate(()=>{const k="wahaj-expedition-v1",s=JSON.parse(localStorage[k]);s.coins+=600;s.unlocks.dragon=true;localStorage[k]=JSON.stringify(s)});
 await p.reload();await p.waitForFunction(()=>window.__WAHAJ?.ready);
 await home.tap(p,'#open-market');await p.tap('#closet');
 for(const cost of [150,350,50,50])await p.locator('#shelves button:enabled').filter({hasText:new RegExp("^"+cost+" ")}).first().tap();
 await p.tap('#market-close');await snap('unlocked');
 for(const job of ['archer','dragon','shadow']){
   await home.tap(p,'[data-key="'+job+'"]');await home.tap(p,'#train');await p.waitForFunction(()=>__WAHAJ.training);
   await snap(job);await p.tap('#btn-light');await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);
   await p.waitForTimeout(550);await p.tap('#btn-skill');await p.waitForTimeout(385);await snap(job+'-skill');
   await p.waitForTimeout(500);await p.evaluate(()=>__WAHAJ.forceUlt());await p.waitForTimeout(160);await snap(job+'-ult');
   console.log(job,await p.evaluate(()=>[__WAHAJ.practiceDamage,__WAHAJ.storm]));
   await p.tap('#leave-practice');await p.waitForSelector('#title.on');
 }
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
