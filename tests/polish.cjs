const {chromium}=require("playwright"),server=require("../lan.cjs")(),fs=require("node:fs");
const label=process.argv[2],base="evidence/polish/"+label;
fs.mkdirSync("evidence/polish",{recursive:true});
(async()=>{
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-gpu","--ignore-gpu-blocklist","--use-angle=d3d11","--enable-unsafe-swiftshader"]});
try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
 await p.waitForFunction(()=>window.__WAHAJ?.ready);await p.tap("#start");await p.waitForFunction(()=>window.__view?.mode==="classic");
 const result=await p.evaluate(async()=>{
 const gl=document.querySelector("canvas").getContext("webgl2"),renderer=gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
 const wait=()=>new Promise(requestAnimationFrame);
 __WAHAJ.previewStage(1);
 for(let i=0;i<15;i++)await wait();
 let start=performance.now(),last=start,peak=0,tris=0,drift=0,frames=[];
 for(let i=0;i<240;i++){
 if(i%18===0)document.body.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,code:"Space",key:" "}));
 if(i%18===9)document.body.dispatchEvent(new KeyboardEvent("keyup",{bubbles:true,code:"Space",key:" "}));
 await wait();const now=performance.now();frames.push(now-last);last=now;
 peak=Math.max(peak,__view.calls);tris=Math.max(tris,__view.triangles);drift=Math.max(drift,Math.abs(__view.actual-__view.distance),Math.abs(__view.actualFov-__view.fov));
 }
 return {renderer,fps:240000/(last-start),ms:(last-start)/240,worst:Math.max(...frames),peak,tris,drift,buffer:__view.buffer,mode:__WAHAJ.mode,realm:__WAHAJ.realm,combo:__WAHAJ.combo}
 });
 console.log(result);await p.screenshot({path:base+".png"});await p.keyboard.press("c");await p.waitForTimeout(400);await p.screenshot({path:base+"-third.png"});
 fs.writeFileSync(base+".json",JSON.stringify({...result,errors},null,2));if(errors.length||result.drift>.001||result.mode!=="playing")throw Error(JSON.stringify(errors));
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})


