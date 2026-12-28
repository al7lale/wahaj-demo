const home=require("./home.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {resolve}=require("node:path");
const server=require("../lan.cjs")();
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
  try {
    await new Promise(done=>server.listen(0,"127.0.0.1",done));
    const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
    p.setDefaultTimeout(60000);
    const errors=[];
    p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
    await p.addInitScript(()=>{
      localStorage.setItem("wahaj-camera-v2",JSON.stringify({mode:"third",third:{angle:28,distance:9}}));
      localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
    });
    await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
    await p.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(p,"#start");
    await p.waitForFunction(()=>window.__view?.mode==="third");
    for(const realm of ["gold","snow","forest","volcano","desert"]){
      if(realm==="volcano"){
        await p.tap("#switch-camera");
        await p.waitForFunction(()=>__view.mode==="first");
      }
      await p.evaluate(id=>__WAHAJ.previewHazard(id),realm);
      await p.waitForFunction(id=>__WAHAJ.realm===id && __view.danger>=.22 && !document.getElementById("danger-cue").hidden,realm);
      const v=await p.evaluate(()=>__view);
      assert(Math.abs(v.actual-v.distance)<1e-6);
      assert.equal(v.actualFov,v.fov);
      if(process.env.CAPTURES)await p.screenshot({path:resolve(process.env.CAPTURES,realm+"-cue.png")});
      await p.waitForFunction(()=>__view.danger<0 && document.getElementById("danger-cue").hidden);
      console.log(realm,v.mode,"danger cue appeared and cleared");
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
