const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11','--enable-precise-memory-info']});
 const dir='evidence/overhaul';fs.mkdirSync(dir,{recursive:true});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,430))});
 p.setDefaultTimeout(16000);
 await p.route('**/assets/game.js*',async r=>{
  const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('window.__WAHAJ = {','window.gameTest=s;window.__WAHAJ = {')});
 });
 const snap=id=>p.screenshot({path:dir+'/'+id+'.png'});
 const enter=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&seed=2026&lightapp=1');await p.waitForFunction(()=>window.__WAHAJ?.ready)};
 await enter();await snap("home");
 await home.unlock(p,"falcon");await home.tap(p,'[data-key=falcon]');await home.tap(p,'#train');await p.waitForFunction(()=>__WAHAJ.training);
 await snap('falcon');
 await p.tap('#btn-skill');await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);await p.waitForTimeout(600);
 await p.tap('#btn-dodge');await p.waitForTimeout(420);await p.tap('.ult-btn');await p.waitForFunction(()=>gameTest.stormT>0);
 await snap('finisher');
 await p.tap('#leave-practice');await p.waitForSelector('#title.on');
 const trial=async i=>{await home.tap(p,'#trials');await snap('choices');await p.locator('#chron-actions button').nth(i).tap();await home.hero(p)};
 await trial(0);
 await p.waitForFunction(()=>gameTest.trial?.id==='survival');
 await p.waitForTimeout(1900);
 await p.evaluate(()=>{for(let i=0;i<12&&gameTest.phase==='hunt';i++){gameTest.fillMobs();gameTest.debugSlay()}});
 await p.waitForSelector('#chronicle[open]');await snap('blessings');
 await p.locator('#chron-actions button').first().tap();
 await p.waitForFunction(()=>gameTest.wave===2);await p.waitForTimeout(2100);await snap('survival');
 await enter();await p.setViewportSize({width:1024,height:768});await trial(1);
 await p.waitForFunction(()=>gameTest.trial?.id==='rush');
 await p.evaluate(()=>gameTest.active().iFrame=120);
 for(let i=0;i<4;i++){
  await p.waitForFunction(k=>gameTest.wave===k+1&&gameTest.phase==='boss',i);
  await p.waitForTimeout(1250);
  await p.tap('#btn-dodge');await p.waitForTimeout(360);await p.tap('#btn-light');
  await p.evaluate(()=>{const u=gameTest.enemies.find(x=>x.alive&&x.enemyKind==='boss');u.hp=.49*u.maxHp;gameTest.active().iFrame=90});
  await p.waitForFunction(()=>gameTest.enemies.some(x=>x.alive&&x.evolved));
  await p.waitForTimeout(1600);await snap('master'+i);
  await p.evaluate(()=>gameTest.debugSlay());
 }
 await p.waitForFunction(()=>gameTest.mode==='victory');await p.waitForTimeout(950);await snap('rush');
 assert.deepEqual(errors,[]);console.log('PASS web trial path');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
