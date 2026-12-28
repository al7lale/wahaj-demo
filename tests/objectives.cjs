// Seeded stage selection in the shipped game. Accelerate kills, leave the real
// recruitment, intermission timer, follow-up spawns and camera code running.
const home=require("./home.cjs");
const {chromium}=require("playwright");
const {resolve}=require("node:path");
const assert=require("node:assert/strict");
const server=require("../lan.cjs")();
(async()=>{
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
  try {
    const p=await browser.newPage({viewport:{width:900,height:480},hasTouch:true,isMobile:true,serviceWorkers:"block"});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,150))});
    await p.addInitScript(()=>{
      localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
      localStorage.setItem("wahaj-camera-v2",JSON.stringify({classic:{distance:22,angle:60}}));
    });
    p.setDefaultTimeout(80000);
    await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
    await p.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(p,"#start");
    await p.waitForFunction(()=>window.__view?.mode==="classic");
    const capture=async name=>{
      assert(Math.abs(await p.evaluate(()=>__view.actual-22))<1e-6);
      if(process.env.CAPTURES)await p.screenshot({path:resolve(process.env.CAPTURES,name+".png")});
    };
    for(const [wave,id,count] of [[25,"rescue",0],[32,"rooms",0],[5,"duel",2],[11,"rush",3]]){
      await p.evaluate(w=>__WAHAJ.previewStage(w),wave);
      await p.waitForFunction(w=>__WAHAJ.wave===w,wave);
      assert.equal(await p.evaluate(()=>__WAHAJ.objective),id);
      await capture(id);
      for(let i=1;i<=count;i++){
        await p.waitForFunction(n=>{
          if(__WAHAJ.phase==="hunt") __WAHAJ.slay();
          return __WAHAJ.phase==="boss" && __WAHAJ.bossNumber===n;
        },i);
        assert.equal(await p.evaluate(()=>__WAHAJ.wave),wave);
        await capture(id+"-"+i);
        await p.waitForFunction(()=>{
          if(__WAHAJ.phase==="boss")__WAHAJ.slay();
          return __WAHAJ.phase==="celebrate";
        });
      }
      if(count)await p.waitForFunction(w=>__WAHAJ.wave===w+1,wave);
      console.log(wave,id,count,"boss transitions");
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
