const home=require("./home.cjs");
const assert=require("node:assert/strict");const {chromium}=require("playwright"),server=require("../lan.cjs")();
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
try{const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:960,height:450},deviceScaleFactor:1,serviceWorkers:"block"});
const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
p.setDefaultTimeout(65000);
await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");await p.waitForFunction(()=>window.__WAHAJ?.ready);
await home.tap(p,"#start");await p.waitForFunction(()=>window.__view?.distance>0);
const snap=async n=>{await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))));await p.screenshot({path:"evidence/"+process.argv[2]+n+".png"})};
await snap("classic");const baseline=await p.evaluate(()=>[__view.distance,__view.fov,__view.mode]);await p.tap("#compare-light");await snap("old");assert.deepEqual(await p.evaluate(()=>[__view.distance,__view.fov,__view.mode]),baseline);assert.equal(await p.getAttribute("#compare-light","aria-pressed"),"false");await p.tap("#compare-light");await p.keyboard.press("c");await snap("third");await p.tap("#compare-light");await snap("back");assert.deepEqual(errors,[]);console.log(await p.evaluate(()=>[__view.distance,__view.mode]))
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
