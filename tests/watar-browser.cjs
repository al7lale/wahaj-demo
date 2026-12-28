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
 const card=p.locator('[data-key="watar"]');
 await home.tap(p,'[data-key="watar"]');await p.waitForFunction(()=>gameTest.discipline==="watar"||document.querySelector('[data-key="watar"]').getAttribute("aria-pressed")==="true");
 await p.waitForTimeout(250);
 await snap("watar-menu");
 await p.evaluate(async()=>{
  const img=document.createElement("div");
  img.style.cssText=document.querySelector('[data-key="watar"] .portrait').style.cssText;
  img.style.width=img.style.height="256px";
  const pane=document.createElement("div");pane.id="compare";
  pane.style="position:fixed;inset:0;z-index:999999;background:#1a1024;display:flex;align-items:center;justify-content:center";
  document.body.appendChild(pane);pane.appendChild(img);
  const canvas=document.createElement("canvas");canvas.width=canvas.height=350;pane.appendChild(canvas);
  gameTest.previewOutfit(canvas,"watar",0,true,false);
 });
 await snap("watar-compare");
 await p.evaluate(()=>document.querySelector("#compare").remove());
 await home.tap(p,"#train");
 await p.waitForSelector("#leave-practice");
 await p.tap('#practice-picks [data-job="watar"]');
 await p.waitForFunction(()=>gameTest.active().job==="watar");
 await p.waitForTimeout(500);await p.tap("#btn-skill");
 await p.waitForFunction(()=>gameTest.active().chord?.targets.length>=2);
 const initial=await p.evaluate(()=>gameTest.practiceDamage);
 await p.tap("#btn-light");await p.waitForFunction(n=>gameTest.practiceDamage>n,initial);
 await snap("watar-live");
 await p.tap("#leave-practice");await home.tap(p,'[data-key="watar"]');await home.tap(p,"#power-mode");await p.tap("#route-solo");
 if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
 await p.waitForSelector("#btn-light");
 await p.waitForFunction(()=>gameTest.enemies.find(f=>f.alive&&f.pos.distanceTo(gameTest.active().pos)<8));
 await p.tap("#btn-skill");await p.waitForFunction(()=>gameTest.active().chord?.targets.length>0);
 await p.evaluate(()=>window.drawTimes=[]);await p.tap("#btn-light");await p.waitForTimeout(850);await snap("watar-power");
 await p.waitForTimeout(4200);
 console.log("combat",await p.evaluate(()=>({job:gameTest.active().job,hp:gameTest.active().hp,frames:drawTimes.length,fps:Math.round(1000*(drawTimes.length-1)/(drawTimes.at(-1)-drawTimes[0]))})));
 assert.deepEqual(errors,[]);
 console.log("PASS Watar portrait, touch training, solo power, resonance");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
