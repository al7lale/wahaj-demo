const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const server=require("../lan.cjs")();
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
 try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const url="http://127.0.0.1:"+server.address().port+"/?debug=1";
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>{console.log(e);errors.push(e.message)});
 page.on("console",m=>{if(["warning","error"].includes(m.type()))console.log(m.text().slice(0,180))});
 page.setDefaultTimeout(95000);
 const wait=fn=>page.waitForFunction(fn);
 const snap=name=>page.screenshot({path:"evidence/after/"+name+".png"});
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const view=()=>page.evaluate(()=>window.__view);
 await page.goto(url);
 await wait(()=>window.__WAHAJ?.ready);
 await page.tap("#open-options");
 await page.tap("#options .open-camera");
 await page.fill("#view-distance","14.5");await page.fill("#view-fov","47");
 await snap("settings");
 await page.tap("#view-close");
 await page.tap("#options .accept");
 await page.tap("#start");
 await wait(()=>window.__view?.distance===14.5);
 console.log(await view());
 await snap("classic");
 const cdp=await page.context().newCDPSession(page);
 const touch=(type,touchPoints=[])=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 const b=await page.locator("#btn-light").boundingBox();
 const pts=[{x:100,y:270,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2},{x:502,y:151,id:3}];
 const original=await view();
 await touch("touchStart",pts);
 pts[0].x+=65;pts[2].x+=65;
 await touch("touchMove",pts);
 await wait(()=>__view.pointers===3);
 await frame();
 const moved=await view();
 console.log("multi",moved,await page.evaluate(()=>[__WAHAJ.pos,__WAHAJ.combo]));
 assert.notEqual(original.yaw,moved.yaw);
 assert.equal(moved.distance,14.5);
 await touch("touchCancel");
 await wait(()=>__view.pointers===0);
 await page.mouse.move(523,150); await page.mouse.wheel(0,400);
 await page.setViewportSize({width:390,height:844});await frame();
 assert.equal((await view()).distance,14.5);
 await page.setViewportSize({width:844,height:390});
 await page.evaluate(()=>__WAHAJ.forceUlt());await frame();await snap("ultimate");
 await page.evaluate(()=>__WAHAJ.unlockPath());await frame();
 console.log("round",await page.evaluate(()=>__WAHAJ.wave));
 assert.equal((await view()).actualFov,47);
 await page.goto(url+"&shot=boss");
 await wait(()=>window.__view?.distance===14.5);
 assert.equal((await view()).actualFov,47);
 await snap("boss");
 const samples=[];
 for(const mode of ["third","first","classic"]){
   await page.keyboard.press("c");await frame();
   const v=await view();samples.push(v);
   assert.equal(v.mode,mode);
   await snap(mode+"-boss");
 }
 await page.goto(url);
 await wait(()=>window.__WAHAJ?.ready);
 await page.tap("#train");
 await page.tap("#btn-light");
 await wait(()=>window.__view?.mode==="classic");
 await page.keyboard.press("c");
 await frame();
 for(const id of ["gold","snow","forest","desert","volcano"]){
   await page.evaluate(id=>__WAHAJ.previewWorld(id),id);await frame();await snap(id);
 }
 await page.keyboard.press("c");await frame();
 await snap("first");
 for(const job of ["warrior","lancer","heavy"]){
   await page.selectOption("#practice-class",job);
   await frame();
   await page.tap("#btn-light");await frame();await snap(job);
   samples.push(await view());
 }
 await page.reload();
 await wait(()=>window.__WAHAJ?.ready);
 await page.tap("#start");await wait(()=>window.__view?.mode==="first");
 await page.keyboard.press("c");await frame();
 assert.equal((await view()).distance,14.5);
 await page.evaluate(()=>document.getElementById("camera-debug").hidden=false);await frame();await snap("diagnostics");
 samples.push(original,moved,await view());
 console.log("max errors", Math.max(...samples.map(v=>Math.abs(v.actual-v.distance))),Math.max(...samples.map(v=>Math.abs(v.actualFov-v.fov))));
 for(const v of samples){assert.ok(Math.abs(v.actual-v.distance)<1e-6);assert.equal(v.fov,v.actualFov)}
 assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
