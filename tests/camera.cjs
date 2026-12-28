const home=require("./home.cjs");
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
 await home.tap(page,"#open-options");
 await page.tap("#options .open-camera");
 await page.fill("#view-distance","14.5");await page.fill("#view-fov","47");
 await snap("settings");
 await page.tap("#view-close");
 await page.locator("#tuning summary").first().tap();
 await page.selectOption("#quality","ultra");
 await page.fill("#opt-resolution","75");
 await page.locator("#opt-resolution").scrollIntoViewIfNeeded();
 await snap("graphics");
 await page.selectOption("#quality","auto");
 await page.fill("#opt-resolution","100");
 await page.tap("#options .accept");
 await home.tap(page,"#start");
 await wait(()=>window.__view?.distance===14.5);
 console.log(await view());
 await snap("classic");
 const cdp=await page.context().newCDPSession(page);
 const touch=(type,touchPoints=[])=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 const b=await page.locator("#btn-light").boundingBox();
 const pts=[{x:100,y:270,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2},{x:502,y:151,id:3}];
 const original=await view();
 await page.evaluate(()=>document.addEventListener("pointerdown",e=>{
   if(e.target.closest("#btn-light"))window.touchAttack=true;
 },true));
 await touch("touchStart",pts);
 pts[0].x+=65;pts[2].x+=65;
 await touch("touchMove",pts);
 await wait(()=>__view.pointers===3);
 await frame();
 const moved=await view();
 console.log("multi",moved,await page.evaluate(()=>[__WAHAJ.pos,__WAHAJ.combo]));
 assert.notEqual(original.yaw,moved.yaw);
 assert.equal(await page.evaluate(()=>window.touchAttack),true);
 assert.ok(Math.hypot(moved.target[0]-original.target[0],moved.target[2]-original.target[2])>.01);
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
 await home.tap(page,"#train");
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
 await page.setViewportSize({width:390,height:844});
 await wait(()=>__view.viewport[0]===390);
 for(const job of ["warrior","lancer","heavy"]){
   await page.selectOption("#practice-class",job);
   await wait(()=>__WAHAJ.inspecting && document.getElementById("reticle").hidden);
   await page.tap("#btn-light");
   await wait(()=>!__WAHAJ.inspecting && !document.getElementById("reticle").hidden);
   await frame();
   await snap("portrait-"+job);
   if(job==="heavy"){
     await page.waitForTimeout(900);
     await snap("portrait-axe-rest");
   }
   const v=await view();
   assert.equal(v.mode,"first");
   samples.push(v);
 }
 await page.setViewportSize({width:844,height:390});
 await page.reload();
 await wait(()=>window.__WAHAJ?.ready);
 await home.tap(page,"#start");
 // unlockPath persisted a solo checkpoint before the practice session.
 await page.getByRole("button",{name:"بدء جولة جديدة",exact:true}).tap();
 await wait(()=>window.__view?.mode==="first");
 await page.keyboard.press("c");await frame();
 assert.equal((await view()).distance,14.5);
 await page.evaluate(()=>document.getElementById("camera-debug").hidden=false);await frame();await snap("diagnostics");
 samples.push(original,moved,await view());
 console.log("max errors", Math.max(...samples.map(v=>Math.abs(v.actual-v.distance))),Math.max(...samples.map(v=>Math.abs(v.actualFov-v.fov))));
 for(const v of samples){assert.ok(Math.abs(v.actual-v.distance)<1e-6);assert.equal(v.fov,v.actualFov)}
 const loss=await page.evaluate(()=>{
   const gl=document.querySelector("#c").getContext("webgl2"),ext=gl.getExtension("WEBGL_lose_context");
   if(!ext)return false;
   gl.canvas.addEventListener("webglcontextrestored",()=>window.restored=true,{once:true});
   ext.loseContext();setTimeout(()=>ext.restoreContext(),300);
   return true;
 });
 if(loss){
   await wait(()=>window.restored);await frame();
   await page.keyboard.press("c");await wait(()=>__view.mode==="third");
   console.log("WebGL context restored and drawing");
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
