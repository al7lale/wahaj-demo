// Rendered stress test. Debug kills accelerate combat while retaining the generated objectives.
const home=require("./home.cjs");
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const server=require("../lan.cjs")();
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader","--enable-precise-memory-info"]});
 try {
 const p=await b.newPage({viewport:{width:480,height:270},serviceWorkers:"block"});
 const errors=[];
 p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
 p.setDefaultTimeout(120000);
 await p.addInitScript(()=>localStorage.setItem("wahaj-ii-options",'{"quality":"low","cap":30}'));
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
 await p.waitForFunction(()=>window.__WAHAJ?.ready);
 await home.tap(p,"#start","click");
 await p.waitForFunction(()=>window.__view);
 await p.keyboard.down("j");
 const duration=Number(process.argv[2]||1800);
 const start=Date.now();
 await p.evaluate(()=>{
   let wave=0, boss=0, stage=0, last=performance.now(), prev=last, lastSwitch=0;
   const stats=window.soak={frames:0,bosses:0,stages:0,swaps:0,long:0,drift:0,watchdogs:0,defeats:0,loops:0,objectives:{},shapes:{},worlds:{}};
   const deltas=[];
   window.intervalStats=()=>{
     deltas.sort((a,b)=>b-a);
     const worst=deltas.slice(0,Math.ceil(deltas.length/100));
     const metrics={worst:deltas[0],low1:worst.length*1000/worst.reduce((sum,v)=>sum+v,0)};
     deltas.length=0;
     return metrics;
   };
   function tick(now){
     const v=window.__view, g=window.__WAHAJ;
     deltas.push(now-prev);
     if(now-prev>100) stats.long++;
     prev=now;
     stats.frames++;
     stats.drift=Math.max(stats.drift,Math.abs(v.distance-v.actual),Math.abs(v.fov-v.actualFov));
     if(now-lastSwitch>4500){document.getElementById("switch-camera").click();lastSwitch=now;stats.swaps++}
     if(g.offer) document.getElementById("ult-skip").click();
     if(g.mode==="playing"){
       if(g.wave!==wave){
         wave=g.wave;stats.stages++;stage=now;boss=0;
         for(const [key,id] of [["objectives",g.objective],["shapes",g.layout],["worlds",g.realm]]){
           stats[key][id]=(stats[key][id]||0)+1;
         }
       }
       if(g.phase==="boss" && boss!==g.bossNumber){stats.bosses++;stage=now;boss=g.bossNumber}
       if(g.phase!=="boss")boss=0;
       if(now-last>500 && (g.phase==="hunt"||boss && now-stage>2200)){g.slay();last=now}
       if(g.wave>32 || now-stage>65000){
         if(g.wave>32)stats.loops++;else stats.watchdogs++;
         g.restart();wave=0;
       }
     }else if(g.mode==="defeat"){stats.defeats++;g.restart();wave=0}
     requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
 });
 let previous=-1;
 do {
  await p.waitForTimeout(Math.max(1000,Math.min(30000,duration*1000-(Date.now()-start))));
  const state=await p.evaluate(()=>({...soak,...intervalStats(),hp:__WAHAJ.hp,buffer:__view.buffer,phase:__WAHAJ.phase,realm:__WAHAJ.realm,wave:__WAHAJ.wave,mode:__WAHAJ.mode,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),
    geometries:__view.geometries,textures:__view.textures,calls:__view.calls,triangles:__view.triangles}));
  console.log(JSON.stringify({seconds:Math.round((Date.now()-start)/1000),...state}));
  assert.deepEqual(errors,[]);assert.ok(state.frames>previous && state.drift<1e-6);previous=state.frames;
 }while(Date.now()-start<duration*1000)
 assert.equal(await p.evaluate(()=>soak.watchdogs),0,"stalled stage detected");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
