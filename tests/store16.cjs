// Simulate the local WebView asset route in a touch browser. Does not test Android OS.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle="+(process.env.TEST_ANGLE||"swiftshader")]});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,160))});
 p.setDefaultTimeout(85000);
 await p.route("**/*",route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=="appassets.androidplatform.net"||!/^\/(index\.html|manifest\.webmanifest|(assets|models|icons)\/[a-zA-Z0-9_.-]+)$/.test(url.pathname))return route.abort();
  return route.fulfill({path:path.resolve(__dirname,"../android/build/verify/assets","."+url.pathname)});
 });

 const snap=id=>p.screenshot({path:"evidence/store16/"+id+".png"});
 await p.goto("https://appassets.androidplatform.net/index.html?lightapp=1");
 await p.waitForSelector("#start:enabled");
 await snap("menu");
 const overlaps=await p.evaluate(()=>[...document.querySelectorAll('#classes .portrait')].filter(el=>{
  const card=el.closest("button").getBoundingClientRect(),box=el.getBoundingClientRect();
  return box.top<card.top-1||box.bottom>card.bottom+1;
 }).length);
 assert.equal(overlaps,0);
 await home.tap(p,'[data-key="ninja"]');await home.tap(p,'#open-market');await p.tap('[data-id="-4"] .try-on');await snap('wardrobe');await p.tap('#market-close');
 await home.tap(p,'[data-key="samurai"]');await home.tap(p,'#dawn');await snap('chapters');await p.tap('[data-chapter="1"]');await home.hero(p);await snap('chapter');await p.locator('#chron-actions button').first().tap();
 await p.waitForSelector("#btn-light");
 await p.waitForTimeout(650);await snap("story");
 await p.keyboard.down("Space");await p.waitForTimeout(2600);await snap("battle");
 await p.keyboard.up("Space");
 await p.tap("#btn-pause");await p.tap("#retitle");await home.tap(p,"#tower");
 await p.waitForTimeout(960);await snap("tower");
 assert.deepEqual(errors,[]);console.log("Store preview PASS")
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
