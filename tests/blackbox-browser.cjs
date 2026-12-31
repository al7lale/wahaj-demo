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
   const g=gameTest;g.bonusRandom=()=>1;g.boxRandom=()=>0;
   for(let i=0;i<13;i++)g.account.gear(g.discipline,{type:"reward",kind:"boss",wave:40,tier:3});
 });
 await home.tap(p,"#open-chests");await snap("box-market");
 await p.tap("#onyx-mythic");await p.waitForTimeout(690);await snap("box-market-win");
 await p.tap("#chest-equip");await p.tap("#kit-actions button");await p.waitForTimeout(500);
 await snap("box-kit");await p.tap("#kit-close");
 await home.tap(p,"#power-mode");await p.tap("#route-solo");
 if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
 await p.waitForSelector("#btn-light");
 await p.evaluate(()=>{gameTest.active().iFrame=90});
 await p.waitForSelector(".whp[data-box]");await p.waitForTimeout(2600);await snap("box-arrow");
 const pos=await p.locator(".whp[data-box]").first().boundingBox();
 assert.ok(pos.x>0&&pos.x+pos.width<844&&pos.y>20&&pos.y<390,JSON.stringify(pos));
 await p.evaluate(()=>{
   const g=gameTest,u=g.enemies.find(x=>x.hunter);
   u.pos.copy(g.active().pos);u.pos.x+=2;u.pos.z+=1;u.boundUntil=g.simClock+1;
 });
 await p.waitForTimeout(200);await snap("box-monster");
 await p.evaluate(()=>{const g=gameTest;g.kill(g.enemies.find(u=>u.hunter))});
 await p.waitForFunction(()=>document.querySelector(".box-meter b:last-child")&&gameTest.account.state.gear.heroes[gameTest.discipline].boxes.length===1);
 await p.waitForTimeout(440);await snap("box-payout");
 await p.evaluate(()=>{
   const g=gameTest;
   g.clearCombat();g.wave=10;g.killGoal=g.goalFor(10);g.boxRandom=()=>1;g.applyRound(10);g.fillMobs();
   for(let i=0;i<20&&g.phase==="hunt";i++){
     g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.hunter&&!u.node));
   }
   g.kill(g.enemies.find(u=>u.alive&&u.enemyKind==="boss"));
 });
 // Ten rounds are done: tap three of the six chests, then go back to the tier cards.
 await p.waitForSelector("#tier-chests[open]");await snap("box-checkpoint");
 assert.equal(await p.locator(".pick-chest").count(),6);
 for(const n of [1,3,5]){await p.locator(".pick-chest").nth(n).tap();await p.waitForTimeout(900)}
 assert.equal(await p.locator(".pick-chest.open").count(),3);await snap("box-picked");
 await p.tap("#pick-done");await p.waitForSelector("#power-hub[open]");
 await p.tap("#hub-other");
 assert.equal(await p.locator("#power-hub .tier-cards button:not(:disabled)").count(),2);await snap("box-tiers");
 await p.tap("#route-solo");await p.waitForFunction(()=>gameTest.wave===11&&gameTest.mode==="playing");
 await p.evaluate(()=>gameTest.defeatHero());
 await p.waitForSelector("#open-batch");
 await snap("box-defeat");
 await p.tap("#open-batch");await p.waitForTimeout(850);await snap("box-reveal");
 assert.equal(await p.locator("#chests .treasure span").count(),2);
 await p.reload();await p.waitForFunction(()=>window.__WAHAJ?.ready);
 assert.deepEqual(await p.evaluate(()=>{
   const b=gameTest.account.state.gear.heroes[gameTest.discipline];
   return [b.checkpoint,b.boxes.length,b.items.length>=3,b.picks.every(set=>!set.left)];
 }),[11,0,true,true]);
 await home.tap(p,"#power-mode");await p.tap("#route-solo");
 if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
 await p.waitForSelector("#btn-light");
 await p.evaluate(()=>{const g=gameTest;g.trial.treasure=true;g.fillMobs();for(const u of g.enemies)if(u.hunter)g.kill(u)});
 await p.tap("#btn-pause");await p.tap("#retitle");
 await p.waitForSelector("#open-batch");await p.tap("#open-batch");await p.waitForSelector(".treasure span");
 await p.tap("#chest-close");
 await p.evaluate(()=>{
   const g=gameTest;
   for(let i=0;i<4;i++)g.account.gear("ninja",{type:"pickup",item:{slot:4,set:1,rank:3,subs:[0,4,6],level:0,locked:false}});
 });
 await home.tap(p,"#open-gear");await p.selectOption("#kit-hero","ninja");
 await p.tap("#kit-actions button");await p.waitForTimeout(400);await snap("box-blades");
 const coins=()=>p.evaluate(()=>gameTest.account.state.coins);
 const total=await coins();
 await p.tap("#kit-manage");await p.locator("#kit-items .equipment:not(:has(.worn))").first().tap();await p.tap("#sell-piece");
 if(await p.isVisible("#kit-yes"))await p.tap("#kit-yes");
 assert.equal(await coins(),total+85);
 await p.tap("#sell-copies");await p.tap("#kit-yes");
 assert.equal(await coins(),total+255);
 await p.tap("#kit-manage");await p.tap("#gear-market");await p.tap("#onyx-epic");
 assert.equal(await coins(),total+75);
 assert.deepEqual(await p.evaluate(()=>gameTest.account.state.gear.heroes.ninja.items.map(x=>x.rank)),[3,2]);
 assert.deepEqual(errors,[]);console.log("PASS market, timed chase, HUD, round 10, death, opening, reload, home exit, another hero, individual and bulk sales");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
