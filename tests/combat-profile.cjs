const home=require("./home.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {mkdir,writeFile}=require("node:fs/promises");
const {resolve}=require("node:path");
(async()=>{
  const dir=resolve("evidence",process.argv[2]||"overhaul");
  await mkdir(dir,{recursive:true});
  const server=require("../lan.cjs")();
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:["--use-angle=d3d11","--enable-precise-memory-info"]});
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.setDefaultTimeout(25000);
    // Extend ONLY the debug preview's immunity to avoid timing a defeat screen.
    await page.route("**/assets/game.js*",async route=>{
      const response=await route.fetch();
      const body=await response.text();
      assert(body.includes("s.pilot().iFrame=45"));
      await route.fulfill({response,body:body.replace("s.pilot().iFrame=45","s.pilot().iFrame=180")});
    });
    await page.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
    await page.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(page,"#start");
    await page.waitForFunction(()=>window.__view?.mode==="classic");
    const result=await page.evaluate(async frames=>{
      const gl=document.querySelector("canvas").getContext("webgl2");
      const ext=gl.getExtension("WEBGL_debug_renderer_info");
      const renderer=gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
      let rendered=false;
      const draw=gl.drawElements.bind(gl);gl.drawElements=(...args)=>{rendered=true;return draw(...args)};
      const load=performance.getEntriesByType("navigation")[0].loadEventEnd;
      const sample=async count=>{
        let last=performance.now(),drift=0;
        const intervals=[];
        for(let i=0;i<count;i++){
          rendered=false;do{await new Promise(requestAnimationFrame)}while(!rendered);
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
      // Keep this stage alive without killing enemies.
      __WAHAJ.previewStage(1);
      await sample(90);
      const steady=await sample(frames);
      return {renderer,load,realm:__WAHAJ.realm,startup,steady};
    },Number(process.env.SAMPLE_FRAMES||3600));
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
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
