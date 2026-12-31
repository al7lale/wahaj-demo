const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e.stack.slice(0,220))});
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 const shot=name=>process.env.SHOT_DIR&&p.screenshot({path:process.env.SHOT_DIR+"/"+name+".png"});
 p.setDefaultTimeout(18000);
 await p.route("**/assets/game.js*",async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")});
 });
 const tap=id=>home.tap(p,"#"+id),ready=()=>p.waitForSelector("#start:enabled");
 const reload=async()=>{await p.reload();await ready()};
 const modal=()=>p.waitForSelector("#chronicle[open]");
 const saved=()=>p.evaluate(()=>localStorage.getItem("wahaj-journey-v1"));
 const back=()=>p.evaluate(()=>{
   const e=document.querySelector("#chronicle[open]");
   if(e.dispatchEvent(new Event("cancel",{cancelable:true})))e.close();
 });
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026&lang=en");
 await ready();
 for(const [origin,button,job,mode] of [["market","fit-hero","tide","tower"],["tree","tree-hero","gunner","story"]]){
   await tap("open-"+origin);await p.tap("#"+button);
   await p.tap('#classes [data-key="'+job+'"]');await p.tap("#lock-go");
   assert.deepEqual(await p.locator("dialog[open]").evaluateAll(list=>list.map(e=>e.id)),["hero-picker"],origin);
   await home.hero(p);
   await p.waitForFunction(mode=>inspectRun()[mode]&&inspectRun().mode==="playing",mode);
   assert.equal(await p.locator("dialog[open]").count(),0);
   await shot(origin+"-battle");
   await p.tap("#btn-pause");await p.tap("#resume");
   await p.evaluate(mode=>{
     const g=inspectRun();
     if(mode==="tower"){
       for(let floor=1;floor<=5;floor++)g.account.towerWin(floor);if(g.account.state.unlocks.tide)throw Error("tide opened by itself");
       g.defeatHero();
     }else{
       g.account.earn({skulls:12});g.wave=3;g.phase="celebrate";g.advanceRound();
     }
   },mode);
   await p.tap("#change-heroes");
   const card=p.locator('#classes [data-key="'+job+'"]');await card.tap();await home.pay(p);
   assert.equal(await card.evaluate(e=>e.matches(".locked,[aria-label]")||!!e.querySelector(".lock-goal")),false,job);
   await card.tap();assert.equal(await card.getAttribute("aria-pressed"),"true");
   await shot(job+"-unlocked");
   if(mode==="tower"){
     await p.tap("#hero-back");await p.tap("#home");await ready();
   }else{
     await p.tap("#classes [data-key=archer]");await p.tap("#lock-go");
     await p.waitForSelector("#gifts[open] #claim");await shot("results-gifts");
     await p.tap("#gifts .accept");await ready();
     assert.equal(await p.locator("dialog[open]").count(),0);
   }
 }
 console.log("PASS market and tree unlock shortcuts leave battle controls usable");
 console.log("PASS results open Tide and Gunner for what was earned and open Daily Gift for Archer");
 await tap("start");
 await p.evaluate(()=>{const g=inspectRun();g.beginBoss();const b=g.enemies.find(x=>x.enemyKind==="boss");g.kill(b,g.active());g.advanceRound()});
 const original=await saved();assert.equal(JSON.parse(original).wave,2);
 await reload();await tap("start");await modal();
 assert.equal(await p.textContent("#chron-actions button"),"Resume Saved Run");
 await back();assert.equal(await saved(),original);
 await tap("start");await modal();await p.tap("#chron-actions button");
 await p.waitForFunction(()=>inspectRun().wave===2&&inspectRun().mode==="playing");
 await tap("btn-pause");await tap("restart");await modal();
 await p.keyboard.press("Escape");assert.equal(await saved(),original);
 assert.ok(await p.evaluate(()=>inspectRun().paused&&!inspectRun().reading));
 await tap("restart");await modal();await p.getByRole("button",{name:"Start New Run",exact:true}).tap();
 await p.waitForFunction(()=>inspectRun().wave===1&&!inspectRun().paused);
 assert.equal(await saved(),original);
 console.log("PASS saved-run prompt, resume, pause restart, cancel, new run preserves old data until next checkpoint");
 await reload();await tap("dawn");await p.waitForSelector("#tales[open]");await p.tap("[data-chapter='1']");await home.hero(p);
 await p.waitForFunction(()=>inspectRun().dawn&&inspectRun().reading);
 await p.keyboard.press("Escape");await p.waitForFunction(()=>!inspectRun().reading&&inspectRun().simClock>.15);
 await reload();await tap("trials");await modal();await p.tap("#chron-actions button");await home.hero(p);
 for(let wave=1;wave<=2;wave++){
   await p.evaluate(()=>{const g=inspectRun();g.phase="celebrate";g.celebrateT=.01});
   await modal();
   if(wave===1)await back();else await p.evaluate(()=>document.getElementById("chronicle").close());
   await p.waitForFunction(old=>!inspectRun().reading&&inspectRun().wave===old+1&&!inspectRun().trial.choices,wave);
 }
 console.log("PASS Escape, Android cancel simulation, native close, consecutive blessing recovery");
 await reload();await tap("open-room");await home.lead(p);
 await p.locator("#pick-grid [data-hero=mage]").tap();await tap("pick-go");
 await p.waitForSelector("body.playing #hud-more");
 await tap("hud-more");await tap("feedback-menu");
 await p.fill("#note","keep this draft");const clock=await p.evaluate(()=>inspectRun().simClock);
 await p.waitForTimeout(290);assert.equal(await p.evaluate(()=>inspectRun().simClock),clock);
 await p.keyboard.press("Escape");await p.waitForFunction(t=>inspectRun().simClock>t,clock);
 await tap("hud-more");await tap("feedback-menu");assert.equal(await p.inputValue("#note"),"keep this draft");
 console.log("PASS bot pause, draft preserved, resume");
 await p.keyboard.press("Escape");
 await p.evaluate(()=>inspectRun().defeatHero());
 await p.tap("#change-heroes");await p.tap("#pick-grid [data-hero=dragon]");await p.tap("#lock-go");
 await p.tap("#classes [data-key=mage]");await p.tap("#hero-go");await modal();
 assert.ok(await p.evaluate(()=>inspectRun().party?.bots));
 await p.getByRole("button",{name:"Resume Saved Run"}).tap();
 await p.waitForFunction(()=>inspectRun().mode==="playing"&&!inspectRun().party);
 const checkpoint=JSON.parse(original);
 assert.deepEqual(await p.evaluate(()=>[inspectRun().discipline,inspectRun().wave]),[checkpoint.job,checkpoint.wave]);
 assert.equal(await p.locator("dialog[open],#end.on").count(),0);
 await shot("bot-results-resume");
 assert.deepEqual(errors,[]);console.log("PASS saved solo run restored from bot results through Dragon");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
