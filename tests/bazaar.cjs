const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 p.setDefaultTimeout(16000);
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e)});
 const snap=id=>p.screenshot({path:"evidence/bazaar-"+id+".png"});
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&lightapp=1");
 await ready();await snap("title");
 assert.match(await p.textContent("#open-gifts"),/هدية اليوم.*اليوم 1$/);
 await home.tap(p,"#open-gifts");await p.tap("#claim");await p.tap("#gifts .accept");
 await home.tap(p,'[data-key="roots"]');await snap("goal");
 await p.tap('#lock-close');await home.unlock(p,"roots","tide");await home.tap(p,'#train');await p.tap('[data-job="roots"]');await p.waitForFunction(()=>__WAHAJ.training);
 await p.waitForTimeout(400);await snap("roots");
 await p.tap('[data-job="tide"]');await p.waitForTimeout(400);await snap("tide");
 await p.tap('#leave-practice');await p.waitForSelector("#title.on");
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage["wahaj-ii-options"]).job),'warrior');
 await p.evaluate(()=>{const k="wahaj-expedition-v1",s=JSON.parse(localStorage[k]);s.coins=400;localStorage[k]=JSON.stringify(s)});
 await home.tap(p,'[data-key="ninja"]');await home.tap(p,'#open-market');
 await snap("shop");const frame=()=>p.evaluate(()=>document.querySelector("#fitting").toDataURL());
 const a=await frame();await p.tap('[data-id="-4"] .try-on');assert.notEqual(a,await frame());
 const front=await frame();await snap("ninja");await p.tap("#turn-fit");assert.notEqual(front,await frame());
 await snap("rear");await p.tap('[data-wear="-4"]');await snap("equipped");
 await p.tap("#market-close");await p.reload();await ready();
 const state=await p.evaluate(()=>JSON.parse(localStorage["wahaj-expedition-v1"]));
 assert.equal(state.coins,140);assert.equal(state.wear.ninja,-4);
 assert.match(await p.textContent("#open-gifts"),/✓/);
 await home.tap(p,"#open-league");await snap("scores");await p.tap("#close-league");
 await p.setViewportSize({width:390,height:844});await home.tap(p,'#open-market');await snap("portrait");
 assert.deepEqual(errors,[]);console.log("PASS");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
