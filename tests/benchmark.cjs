const home=require("./home.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {mkdir,writeFile}=require("node:fs/promises");
const {resolve}=require("node:path");
(async()=>{
  const dir=resolve("evidence",process.argv[2]||"profile");
  await mkdir(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--enable-precise-memory-info"]});
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto("http://127.0.0.1:"+(process.env.PORT||3141)+"/?debug=1&seed=2026");
    await page.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(page,"#start");
    await page.waitForFunction(()=>window.__view?.mode==="classic");
    const result=await page.evaluate(async()=>{
      const gl=document.querySelector("canvas").getContext("webgl2");
      const ext=gl.getExtension("WEBGL_debug_renderer_info");
      const renderer=gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
      const load=performance.getEntriesByType("navigation")[0].loadEventEnd;
      const sample=async count=>{
        let last=performance.now(),drift=0;
        const intervals=[];
        for(let i=0;i<count;i++){
          await new Promise(requestAnimationFrame);
          const now=performance.now();
          intervals.push(now-last);
          last=now;
          drift=Math.max(drift,Math.abs(__view.actual-13),Math.abs(__view.actualFov-__view.fov));
        }
        intervals.sort((a,b)=>b-a);
        const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
        const {calls,triangles,particles,textures,geometries,enemies,buffer}=__view;
        return {count,drift,ms:mean(intervals),fps:1000/mean(intervals),
          low1:count>=100?1000/mean(intervals.slice(0,Math.ceil(count/100))):null,
          worst:intervals[0],over50:intervals.filter(x=>x>50).length,heapMiB:performance.memory?.usedJSHeapSize/1048576,
          calls,triangles,particles,textures,geometries,enemies,buffer,game:__WAHAJ.mode};
      };
      const startup=await sample(40);
      // Keep this single stage alive with the normal debug preview's immunity.
      __WAHAJ.previewStage(1);
      const steady=await sample(200);
      return {renderer,load,realm:__WAHAJ.realm,startup,steady};
    });
    console.log(JSON.stringify(result));
    await writeFile(resolve(dir,"profile.json"),JSON.stringify(result,null,2)+"\n");
    await page.screenshot({path:resolve(dir,"battle.png")});
    await page.setViewportSize({width:390,height:844});
    await page.waitForFunction(()=>__view.viewport[0]===390&&Math.abs(__view.actual-13)<1e-6);
    for(const m of [result.startup,result.steady]){
      assert.equal(m.game,"playing");
      assert(m.drift<1e-6);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
