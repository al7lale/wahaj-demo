const home=require("./home.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const server=require("../lan.cjs")();
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle=d3d11"]});
 try{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const page=await b.newPage({viewport:{width:900,height:480},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
 page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,240))});
 page.setDefaultTimeout(100000);
 await page.addInitScript(()=>{
  localStorage.setItem("wahaj-camera-v2",JSON.stringify({mode:"third",third:{angle:7,distance:6}}));
  localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
 });
 await page.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
 await page.waitForFunction(()=>window.__WAHAJ?.ready);
 await home.tap(page,"#start");
 await page.waitForFunction(()=>window.__view?.mode==="third");
 const seen=new Set();
 for(let wave=1;wave<=10;wave++){
   await page.evaluate(w=>__WAHAJ.previewStage(w),wave);
   await page.waitForFunction(w=>__WAHAJ.wave===w,wave);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
   const m=await page.evaluate(()=>({realm:__WAHAJ.realm,goal:__WAHAJ.objective,shape:__WAHAJ.layout,d:__view.actual,foes:__WAHAJ.enemies}));
   console.log(wave,m);seen.add(m.realm);
   assert.ok(Math.abs(m.d-6)<1e-6);
   await page.screenshot({path:"evidence/polish/"+m.realm+".png"});
   // Let respawns refill before advancing the kill objective.
   for(let i=0;i<45;i++){
     const phase=await page.evaluate(()=>{if(__WAHAJ.phase==="hunt")__WAHAJ.slay();return __WAHAJ.phase});
     if(phase!=="hunt")break;
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(true))));
   }
   await page.waitForFunction(()=>__WAHAJ.phase==="boss");
   await page.waitForTimeout(420);await page.screenshot({path:"evidence/polish/"+m.realm+"-boss.png"});
 }
 assert.deepEqual([...seen].sort(),["castle","cavern","cosmic","desert","forest","gold","ocean","sky","snow","volcano"]);
 assert.deepEqual(errors,[]);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
