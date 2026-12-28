// Simulate the local WebView asset route in a touch browser. Does not test Android OS.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle="+(process.env.TEST_ANGLE||"swiftshader")]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,160))});
 p.setDefaultTimeout(85000);
 await p.route("**/*",route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=="appassets.androidplatform.net"||!/^\/(index\.html|manifest\.webmanifest|(assets|models|icons)\/[a-zA-Z0-9_.-]+)$/.test(url.pathname))return route.abort();
  return route.fulfill({path:path.resolve(__dirname,"../android/build/verify/assets","."+url.pathname)});
 });
 await p.goto("https://appassets.androidplatform.net/index.html?lightapp=1&debug=1&seed=2026");
 await p.waitForFunction(()=>window.__WAHAJ?.ready);
 await home.tap(p,"#start");
 await p.waitForFunction(()=>window.__view?.distance>0);
 const start=await p.evaluate(()=>__view);
 const cdp=await p.context().newCDPSession(p);
 const dispatch=(type,touchPoints=[])=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 const box=await p.locator("#btn-light").boundingBox();
 const fingers=[{x:90,y:274,id:1},{x:box.x+box.width/2,y:box.y+box.height/2,id:2},{x:440,y:140,id:3}];
 await dispatch("touchStart",fingers);fingers[0].x+=45;fingers[2].x+=52;await dispatch("touchMove",fingers);
 await p.waitForFunction(()=>__view.pointers===3);
 const during=await p.evaluate(()=>__view);
 await dispatch("touchEnd");
 await p.waitForFunction(()=>__view.pointers===0);
 assert.ok(Math.abs(during.actual-start.distance)<.00001);
 assert.ok(Math.abs(during.actualFov-start.fov)<.00001);
 assert.deepEqual(errors,[]);
 console.log("three contacts, release, camera and errors OK",during.mode,during.actual,during.actualFov);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
