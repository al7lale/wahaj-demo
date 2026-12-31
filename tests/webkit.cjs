// Playwright WebKit, on this machine's OS. Mobile viewport emulation only.
const home=require("./home.cjs");
const {webkit}=require("playwright");
const {resolve}=require("node:path");
const assert=require("node:assert/strict");
const server=require("../lan.cjs")();
(async()=>{
  const b=await webkit.launch({headless:true,timeout:90000});
  try{
    await new Promise(done=>server.listen(0,"127.0.0.1",done));
    const url="http://127.0.0.1:"+server.address().port+"/?debug=1&safe=1&seed=2026";
    const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:"block"});
    const errors=[];
    p.on("pageerror",e=>{console.error(e.message);errors.push(e.message)});
    p.on("console",m=>{if(m.type()==="error")console.error(m.text().slice(0,210))});
    p.setDefaultTimeout(90000);
    const gpu=await p.evaluate(()=>!!document.createElement("canvas").getContext("webgl2"));
    console.log("WebKit",b.version(),"WebGL 2",gpu);
    await p.goto(url);
    const meta=await p.getAttribute('meta[name="viewport"]',"content");
    assert(!/maximum-scale|user-scalable/i.test(meta));
    if(!gpu){
      await p.waitForSelector("#nowebgl.on");
      console.log("WebGL unavailable. Fallback detected. Gameplay untested.");
      process.exitCode=2;
      return;
    }
    // A WebGL canvas can be cleared while the window compositor resizes.
    // Sample actual screenshots, including after the first new-size frame.
    const capture=async name=>{
      for(let attempt=0;attempt<4;attempt++){
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
        const shot=await p.screenshot({scale:"css"});
        const colors=await p.evaluate(async bytes=>{
          const image=new Image();
          image.src="data:image/png;base64,"+bytes;
          await image.decode();
          const c=document.createElement("canvas");
          c.width=image.width;c.height=image.height;
          const ctx=c.getContext("2d");
          ctx.drawImage(image,0,0);
          const pixels=new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer);
          const colors=new Set();
          for(let y=Math.round(c.height*.36);y<c.height*.60;y+=5)
            for(let x=Math.round(c.width*.22);x<c.width*.78;x+=5)colors.add(pixels[y*c.width+x]);
          return colors.size;
        },shot.toString("base64"));
        console.log(name,"capture",attempt+1,"central colors",colors);
        if(colors>70){
          if(process.env.CAPTURES){
            const fs=require("node:fs/promises");
            await fs.mkdir(process.env.CAPTURES,{recursive:true});
            await fs.writeFile(resolve(process.env.CAPTURES,name+".png"),shot);
          }
          return;
        }
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
      }
      throw Error(name+" scene still blank after resize");
    };
    await p.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(p,"#open-options");
    await p.tap("#options .open-camera");
    await p.fill("#view-distance","15.5");
    await p.fill("#view-fov","48");
    await p.tap("#view-close");
    await p.tap("#options .accept");
    await home.tap(p,"#start");
    await p.waitForFunction(()=>window.__view?.distance===15.5);
    const check=async(mode,distance,fov)=>{
      await p.waitForFunction(m=>__view.mode===m,mode);
      const state=await p.evaluate(()=>({v:__view,scale:visualViewport.scale,
        input:getComputedStyle(document.querySelector("#c")).touchAction}));
      console.log(mode,state.v.viewport,state.v.actual,state.v.actualFov,state.scale,state.input);
      assert.equal(state.input,"none");
      assert(Math.abs(state.scale-1)<.01);
      assert(Math.abs(state.v.actual-distance)<1e-6);
      assert.equal(state.v.actualFov,fov);
    };
    await p.tap("#btn-light");
    await check("classic",15.5,48);
    await capture("landscape");
    await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>__view.viewport[0]===390);
    await check("classic",15.5,48);
    await capture("portrait");
    await p.tap("#switch-camera");await check("third",6,63);await capture("third");
    await p.tap("#switch-camera");await check("first",0,72);await capture("first");
    await p.tap("#switch-camera");
    await p.setViewportSize({width:844,height:390});
    await p.waitForFunction(()=>__view.viewport[0]===844);
    await check("classic",15.5,48);
    await capture("rotated-back");
    for(const [width,height] of [[1180,820],[820,1180]]){
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>__view.viewport[0]===w,width);
      await check("classic",15.5,48);
      await capture("tablet-"+width);
    }
    await p.reload();await p.waitForFunction(()=>window.__WAHAJ?.ready);
    await home.tap(p,"#start");
    await p.waitForFunction(()=>window.__view);
    await check("classic",15.5,48);
    assert.deepEqual(errors,[]);
  }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
