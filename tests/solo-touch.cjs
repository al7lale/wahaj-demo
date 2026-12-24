const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(18000);
 const snap=key=>p.screenshot({path:"android/build/feedback-"+key+".png"});
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
 await p.waitForSelector("#start:enabled");
 await p.tap('[data-key="warrior"]');await p.tap('#start');
 await p.waitForSelector("body.playing #hud-more");
 assert.equal(await p.isVisible("#mute"),false);
 await p.tap("#hud-more");assert.ok(await p.isVisible("#mute"));await p.tap("#hud-more");
 await p.tap("#btn-second");await p.waitForFunction(()=>+document.getElementById('secondCd').textContent>0);
 await snap("guard");
 for(let i=0;i<15;i++){
  if(await p.evaluate(()=>__WAHAJ.phase==="boss"))break;
  await p.evaluate(()=>__WAHAJ.slay());await p.waitForTimeout(130)
 }
 await p.waitForFunction(()=>__WAHAJ.phase==="boss");
 await p.evaluate(()=>__WAHAJ.slay());await p.waitForFunction(()=>__WAHAJ.phase==="celebrate");
 await p.waitForTimeout(250);await snap("loot");
 await p.waitForFunction(()=>__WAHAJ.wave===2);await p.waitForTimeout(1500);await snap("spirit");
 await p.reload();await p.waitForSelector("#start:enabled");await p.tap('#open-tree');await snap("tree");
 await p.tap("#mastery");assert.match(await p.textContent("#mastery"),/1\/5/);
 await p.reload();await p.waitForSelector("#start:enabled");await p.tap('#open-tree');
 assert.match(await p.textContent("#mastery"),/1\/5/);await p.tap("#tree .accept");
 await p.tap('[data-key="ninja"]');await p.tap('#open-tree');assert.match(await p.textContent("#mastery"),/0\/5/);
 await p.tap("#tree .accept");await p.tap("#start");
 await p.getByRole("button",{name:"بدء جولة جديدة",exact:true}).tap();
 await p.waitForSelector("body.playing #btn-skill");await p.waitForTimeout(1950);await snap("ninja");
 assert.deepEqual(errors,[]);console.log("PASS touch, shield, boss reward, XP purchase, reload and independent ranks")
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
