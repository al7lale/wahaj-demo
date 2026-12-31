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
 await p.evaluate(()=>{
   const g=gameTest;g.boxRandom=()=>1;g.bonusRandom=()=>1;
   for(const job of [g.discipline,"ninja","mage","heavy"]){
     for(let slot=0;slot<4;slot++)g.account.gear(job,{type:"pickup",item:{rank:slot+1,set:slot%3,level:0,slot,locked:false,subs:[4,5,6].slice(0,slot+1)},tier:3,boss:true});
     g.account.gear(job,{type:"best"});
   }
 });
 await home.tap(p,"#power-mode");await snap("checkpoints");
 await p.tap("#route-gear");await p.selectOption("#kit-hero","mage");await p.waitForTimeout(510);await snap("mage-kit");
 await p.tap("#kit-close");await p.tap("#route-team");// The hero was chosen before the levels, so only allies are asked for.
 assert.equal(await p.getAttribute("#bot-picker","data-step"),"ally");
 for(const job of ["ninja","mage","heavy"])await p.tap('#pick-grid [data-hero="'+job+'"]');
 await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForSelector("body.coop #btn-light");
 await p.evaluate(()=>{gameTest.active().iFrame=50});
 await p.tap("#btn-light");await p.waitForTimeout(700);await snap("squad");
 console.log(await p.evaluate(()=>gameTest.party.players.map(v=>[v.hero.job,v.hero.gearMeshes.length])));
 assert.deepEqual(await p.evaluate(()=>gameTest.party.players.map(v=>v.hero.job)),["warrior","ninja","mage","heavy"],"the player and three allies");
 assert.ok(await p.evaluate(()=>gameTest.party.players.every(v=>v.hero.gearMeshes.length===7)));
 // Companions are quick; hold their hits so the test alone decides when a round ends.
 await p.evaluate(()=>{gameTest.damage=()=>0});
 const win=async()=>{await p.evaluate(()=>{
   const g=gameTest;
   for(let i=0;i<30&&g.phase==="hunt";i++){
     g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.hunter&&!u.node));
   }
   if(g.phase==="boss")g.kill(g.enemies.find(u=>u.enemyKind==="boss"&&u.alive));
 })};
 // Rounds run on by themselves: no window may open between them.
 const flow=async n=>{await win();await p.waitForFunction(n=>gameTest.wave===n&&!gameTest.reading,n);assert.equal(await p.locator("dialog[open]").count(),0)};
 assert.equal(await p.locator(".round-track i").count(),10);
 await flow(2);await p.waitForTimeout(580);await snap("oasis");
 await p.tap("#btn-pause");await p.tap("#route-pause");await snap("loot");
 await p.tap("#round-loot .play-route button");await p.tap("#round-loot .play-route button:last-child");
 await p.tap("#kit-close");await p.tap("#route-next");await p.tap("#resume");
 for(const [i,venue] of ["black-ice","bridge","round5","round6"].entries()){await flow(i+3);await p.waitForTimeout(570);await snap(venue)}
 const {factors}=await import("../assets/floors.js");
 assert.deepEqual(await p.evaluate(()=>[gameTest.wave,gameTest.squadPlan.step,gameTest.trial.hit]),[6,1,factors(6).hit]);
 await p.evaluate(()=>{delete gameTest.damage});
 await p.tap("#btn-light");await p.tap("#btn-dodge");await p.waitForTimeout(850);
 await p.tap("#btn-pause");await p.tap("#retitle");await p.waitForSelector("#title.on");
 await p.waitForSelector("#open-batch");await p.tap("#chest-close");
 await p.evaluate(()=>gameTest.account.gear(gameTest.discipline,{type:"round",wave:30,cleared:true}));
 await home.tap(p,"#power-mode");await snap("eclipse-menu");await p.tap("#route-solo");
 if(await p.isVisible('#welcome-go'))await p.tap('#welcome-go');
 await p.waitForSelector("#btn-light");
 assert.equal(await p.evaluate(()=>gameTest.wave),31);
 await p.evaluate(()=>{gameTest.active().iFrame=45});
 await p.waitForTimeout(1000);await snap("eclipse");
 console.log(await p.evaluate(async()=>{
   window.drawTimes=[];const start=performance.now();
   while(drawTimes.length<601 && performance.now()-start<20000)await new Promise(requestAnimationFrame);const times=drawTimes.slice(1).map((t,i)=>t-drawTimes[i]);
   return {frames:times.length,fps:times.length*1000/times.reduce((s,v)=>s+v,0),p95:times.sort((a,b)=>a-b)[Math.floor(times.length*.95)],tier:gameTest.trial.tier};
 }));
 await p.tap("#btn-pause");await p.tap("#retitle");
 await p.waitForSelector('#open-batch');await p.tap('#chest-close');
 await p.setViewportSize({width:1024,height:768});
 await home.tap(p,"#power-mode");await p.tap("#route-team");await p.tap("#pick-random");await p.tap("#pick-go");
 await p.waitForSelector("body.coop #btn-light");
 await p.evaluate(()=>{gameTest.active().iFrame=45});
 await p.tap("#btn-skill");await p.waitForTimeout(750);await snap("tablet-party");
 console.log(await p.evaluate(async()=>{
   window.drawTimes=[];const start=performance.now();
   while(drawTimes.length<361 && performance.now()-start<15000)await new Promise(requestAnimationFrame);
   const times=drawTimes.slice(1).map((t,i)=>t-drawTimes[i]);
   return {party:gameTest.party.players.length,frames:times.length,fps:times.length*1000/times.reduce((s,v)=>s+v,0),p95:times.sort((a,b)=>a-b)[Math.floor(times.length*.95)],tier:gameTest.trial.tier};
 }));
 assert.deepEqual(errors,[]);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
