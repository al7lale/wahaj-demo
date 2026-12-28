const home=require("./home.cjs");
const { chromium }=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11","--enable-unsafe-swiftshader"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 const labels=async(id,expected)=>{
 const items=await p.locator("#"+id+"-zoom").evaluate(el=>[el.previousElementSibling,el,el.nextElementSibling].map(n=>[n.textContent,n.getBoundingClientRect().x]));
 assert.deepEqual(items.map(x=>x[0]),[expected[0],"",expected[1]]);
 assert.ok(items[0][1]<items[1][1]&&items[1][1]<items[2][1],JSON.stringify(items));
 };
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&lang=ar");await ready();
 await home.tap(p,"#open-options");await labels("menu",["تبعيد","تقريب"]);
 await p.fill("#text-scale","125");
 await p.locator("#tuning summary").nth(1).tap();
 await p.fill("#opt-master","65");await p.uncheck("#motion");
 await p.fill("#menu-zoom","145");
 await p.reload();await ready();await home.tap(p,"#open-options");
 assert.equal(await p.inputValue("#menu-zoom"),"145");
 assert.equal(await p.inputValue("#text-scale"),"125");
 assert.equal(await p.inputValue("#opt-master"),"65");
 assert.ok(!await p.isChecked("#motion"));
 await p.locator("#menu-zoom").scrollIntoViewIfNeeded();await p.screenshot({path:"evidence/settings-zoom.png"});
 await p.tap("#options .accept");await home.tap(p,"#start");
 await p.waitForFunction(()=>window.__view?.mode==="classic");
 const check=async(mode,scale)=>{
 const base=mode==="classic"?13:6;
 const wanted=Math.max(3,Math.min(26,base*100/scale));
 await p.waitForFunction(([mode,wanted])=>__view.mode===mode&&Math.abs(__view.actual-wanted)<1e-5,[mode,wanted],{timeout:8000});
 console.log(mode,scale,await p.evaluate(()=>__view.actual));
 };
 await check("classic",145);
 for(const [mode,values] of [["classic",[50,100,241,433]],["third",[23,100,111,200]]]){
 if(mode==="third")await p.tap("#switch-camera");
 for(const value of values){
 await p.tap("#btn-pause");await p.waitForSelector("#pause-zoom",{timeout:4000});await labels("pause",["تبعيد","تقريب"]);
 await p.fill("#pause-zoom",String(value));
 await p.tap('#pause [data-action="zoom-save"]');await p.tap("#resume");await check(mode,value);
 }
 }
 await p.reload();await ready();await home.tap(p,"#open-options");
 assert.equal(await p.inputValue("#menu-zoom"),"200");
 assert.deepEqual(errors,[]);
 console.log("PASS");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
