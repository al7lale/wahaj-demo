const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11','--enable-precise-memory-info']});
 const dir='android/build/gear-check';fs.mkdirSync(dir,{recursive:true});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,430))});
 p.setDefaultTimeout(16000);
 await p.route('**/assets/game.js*',async r=>{
  const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('view.render(X, t),','(view.render(X, t),window.drawTimes?.push(performance.now())),').replace('window.__WAHAJ = {','window.gameTest=s;window.__WAHAJ = {')});
 });
 const snap=id=>p.screenshot({path:dir+'/'+id+'.png'});
 const enter=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&seed=2026&lightapp=1');await p.waitForFunction(()=>window.__WAHAJ?.ready)};

 await enter();
 await snap("prize-home");
 await home.tap(p,"#highscores");assert.equal(await p.locator("#podium input,#podium form").count(),0);
 await p.tap("#podium header button");
 await p.evaluate(()=>{gameTest.boxRandom=()=>1;gameTest.bonusRandom=()=>0});
 await home.tap(p,"#power-mode");await p.tap("#route-solo");
 if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
 await p.waitForSelector("#btn-light");
 await p.evaluate(()=>{gameTest.active().iFrame=60});
 await p.waitForSelector("#boss.on.prize");await p.waitForTimeout(450);await snap("bonus-start");
 await p.waitForTimeout(1630);await snap("bonus-clock");
 await p.tap("#btn-light");await p.tap("#btn-dodge");
 console.log(await p.evaluate(async()=>{
   window.drawTimes=[];const start=performance.now();
   while(drawTimes.length<601&&performance.now()-start<16000)await new Promise(requestAnimationFrame);
   const frames=drawTimes.slice(1).map((t,i)=>t-drawTimes[i]);
   return {frames:frames.length,fps:frames.length*1000/(drawTimes.at(-1)-drawTimes[0]),
     p95:frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)],boss:gameTest.hud.boss?.name};
 }));
 await p.evaluate(()=>{
   const g=gameTest;
   g.kill(g.trial.encounter.foe);
   for(let i=0;i<20&&g.phase==="hunt";i++){
     g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.hunter&&!u.node));
   }
 });
 await p.tap("#route-skip");await snap("bonus-card");
 await p.waitForFunction(()=>gameTest.wave===5);
 assert.equal(await p.evaluate(()=>gameTest.account.state.gear.spent),1);
 await p.reload();await p.waitForFunction(()=>window.__WAHAJ?.ready);
 await home.tap(p,"#highscores");await snap("bonus-best");
 assert.ok((await p.locator(".podium-list bdi").first().textContent()).length>1);
 assert.equal(await p.evaluate(()=>gameTest.account.state.gear.soloBest),1);
 console.log("Bonus clock, skip 2–4, personal best and name restored. Errors:",errors);
 assert.deepEqual(errors,[]);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
