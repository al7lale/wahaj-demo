// Fixed-scene performance benchmark. The same fight, the same camera path and the same number of drawn frames every
// time, in headless Chromium, on a phone and on an iPad sized screen.
//
//   npm run bench                                  this folder, written to bench-results/latest.json
//   npm run bench -- --a main --b HEAD             two commits, branches or folders, side by side
//   options: --seconds 12  --runs 3  --only phone|ipad  --out file.json  --shot (saves a picture beside the result)
//
// Scene time advances by exactly 1/60 s for each drawn frame, so a slow build draws the same pictures as a fast one and
// only the real time between frames differs. The frame limit of the browser is off: numbers above 60 are headroom.
// The numbers are relative. They belong to the computer they were measured on, not to a Galaxy S24 Ultra or an iPad.
const {createServer}=require("node:http");
const {readFile,mkdir,mkdtemp,rm,writeFile}=require("node:fs/promises");
const {existsSync,statSync}=require("node:fs");
const {execFileSync}=require("node:child_process");
const {join,resolve,extname,dirname,sep}=require("node:path");
const os=require("node:os");
const home=require("../tests/home.cjs");

const root=resolve(__dirname,"..");
const args=process.argv.slice(2),flag=name=>args.includes("--"+name);
const option=(name,fallback)=>{const i=args.indexOf("--"+name);return i<0?fallback:args[i+1]};
const seconds=Number(option("seconds",12)),runs=Number(option("runs",3)),only=option("only","");
const out=resolve(root,option("out","bench-results/latest.json"));
const SEED=2026,WAVE=6,WARM=180;   // the scene: map seed, wave, and drawn frames before the measuring starts
const screens={
 phone:{viewport:{width:915,height:412},deviceScaleFactor:3},
 ipad:{viewport:{width:1180,height:820},deviceScaleFactor:2}
};
if(!(seconds>=2&&seconds<=120)||!(runs>=1&&runs<=20)||only&&!screens[only])throw Error("Check --seconds (2-120), --runs (1-20) and --only (phone or ipad)");

const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",
 ".svg":"image/svg+xml",".glb":"model/gltf-binary",".woff2":"font/woff2",".woff":"font/woff",".mp3":"audio/mpeg",".webmanifest":"application/manifest+json"};
// The library takes the numbers of its objects from Math.random, like the fight. A build that makes fewer objects would
// then play another fight, so those numbers get dice of their own, in every build alike.
const ownNumbers=file=>"const idRandom=(n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296))(7);\n"+file.toString("utf8").replaceAll("Math.random()","idRandom()");
function serve(folder){
 const server=createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,"http://x").pathname),file=resolve(folder,"."+(path==="/"?"/index.html":path));
   if(!file.startsWith(resolve(folder)+sep))throw Error("outside");
   let body=await readFile(file);
   if(file.endsWith("three-runtime.js"))body=ownNumbers(body);
   res.writeHead(200,{"content-type":mime[extname(file)]||"application/octet-stream","cache-control":"no-store"});res.end(body);
  }catch{res.writeHead(404);res.end()}
 });
 return new Promise(ok=>server.listen(0,"127.0.0.1",()=>ok(server)));
}
// A folder is used as it is. A commit is unpacked into a temporary folder, without touching any checkout.
async function build(name,temporary){
 const git=(...list)=>execFileSync("git",list,{cwd:root,maxBuffer:1<<30,stdio:["ignore","pipe","pipe"]});
 if(existsSync(resolve(name))&&statSync(resolve(name)).isDirectory()){
  const folder=resolve(name);let commit=null,changed=null;
  try{commit=execFileSync("git",["rev-parse","--short","HEAD"],{cwd:folder,stdio:["ignore","pipe","ignore"]}).toString().trim();
   changed=!!execFileSync("git",["status","--porcelain","--","assets","models","index.html"],{cwd:folder,stdio:["ignore","pipe","ignore"]}).toString().trim()}catch{}
  return {name,folder,commit,changed};
 }
 const commit=git("rev-parse","--short",name+"^{commit}").toString().trim(),folder=await mkdtemp(join(os.tmpdir(),"wahj-bench-"));
 temporary.push(folder);
 execFileSync("tar",["-xf","-"],{cwd:folder,input:git("archive","--format=tar",commit,"index.html","manifest.webmanifest","assets","models","icons"),maxBuffer:1<<30});
 return {name,folder,commit,changed:false};
}

// Runs before the page's own code: a clock that follows the drawn frames, and a pointer the page may capture.
function prepare(options){
 for(const [k,v] of Object.entries(options))if(!localStorage.getItem(k))localStorage.setItem(k,v);
 const real=performance.now.bind(performance),ask=window.requestAnimationFrame.bind(window),step=1000/60;
 let clock=real(),stamp=-1;
 performance.now=()=>clock;
 window.requestAnimationFrame=call=>ask(t=>{if(t!==stamp){stamp=t;clock+=step}call(clock)});
 window.__bench={real,ask};
 // The dice are fixed too. They are thrown again from the start when the fight begins, so loading cannot change it.
 let dice=2026;window.__bench.reset=seed=>{dice=seed};
 Math.random=()=>((dice=Math.imul(1664525,dice)+1013904223>>>0)/4294967296);
 const capture=Element.prototype.setPointerCapture;
 Element.prototype.setPointerCapture=function(id){try{capture.call(this,id)}catch{}};
}
// Runs in the page. One turn of the camera around the hero with a slow nod, while the hero runs, strikes and casts.
function measure({frames,warm,wave,seed}){
 return new Promise((done,fail)=>{
  const {real,ask,reset}=window.__bench,held=new Set();
  let canvas;
  const key=(code,down)=>{if(held.has(code)===down)return;down?held.add(code):held.delete(code);document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{bubbles:true,cancelable:true,code}))};
  const pointer=(type,x,y)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:77,button:0,clientX:x,clientY:y}));
  const times=[],calls=[],triangles=[],turn=2*Math.PI/.006/frames;
  let n=-warm,last=0,most=0;
  // The measuring joins on the first drawn frame of the fight, never after a wait in real seconds.
  function join(){
   if(window.__WAHAJ?.mode!=="playing"||!window.__view)return ask(join);
   reset(seed);window.__WAHAJ.previewStage(wave);canvas=document.querySelector("canvas");pointer("pointerdown",400,200);ask(frame);
  }
  function frame(){
   const now=real();
   if(n>0){
    times.push(now-last);
    const v=window.__view;calls.push(v?.calls??null);triangles.push(v?.triangles??null);most=Math.max(most,v?.enemies??0);
   }
   last=now;
   if(n>=frames){
    pointer("pointerup",400,200);for(const code of [...held])key(code,false);
    const {mode,wave,kills,defeated,pos}=window.__WAHAJ;
    return done({times,calls,triangles,most,scene:{mode,wave,kills,defeated,hero:[pos.x,pos.z].map(v=>+v.toFixed(2)),buffer:window.__view?.buffer}});
   }
   if(window.__WAHAJ.mode!=="playing")return fail(Error("the fight ended early"));
   const at=Math.max(0,n);
   pointer("pointermove",400+at*turn,200+24*Math.sin(at/frames*4*Math.PI));
   // Two seconds in each direction, attack held, a skill every three seconds and the second one in between.
   const way=Math.floor(at/120)%4;["KeyW","KeyD","KeyS","KeyA"].forEach((code,i)=>key(code,i===way));
   key("KeyJ",true);key("KeyE",at%180<4);key("KeyF",at%180>=90&&at%180<94);
   n++;ask(frame);
  }
  ask(join);
 });
}
const sum=list=>list.reduce((a,b)=>a+b,0),near=(n,d=2)=>n==null||!Number.isFinite(n)?null:+n.toFixed(d);
const middle=list=>{const a=list.filter(n=>n!=null).sort((x,y)=>x-y);return a.length?a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2:null};
function digest({times,calls,triangles,most,scene}){
 const slow=times.slice().sort((a,b)=>b-a),worst=slow.slice(0,Math.max(1,Math.ceil(times.length/100))),seen=calls.filter(n=>n!=null);
 return {frames:times.length,avgFps:near(1000*times.length/sum(times)),low1Fps:near(1000*worst.length/sum(worst)),frameP95Ms:near(slow[Math.ceil(times.length*.05)-1]),
  drawCalls:seen.length?near(sum(seen)/seen.length,1):null,drawCallsMax:seen.length?Math.max(...seen):null,triangles:near(middle(triangles),0),enemiesMost:most,scene};
}
async function once(browser,url,screen){
 const context=await browser.newContext({...screens[screen],isMobile:true,hasTouch:true,serviceWorkers:"block",locale:"en-US"});
 try{
  // Quality is fixed, or the automatic setting would hide a slow build by drawing less.
  await context.addInitScript(prepare,{"wahaj-ii-options":JSON.stringify({quality:"high",cap:0,music:false,master:0}),"wahaj-cap-60":"1"});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.goto(url+"/?debug=1&mute=1&lang=en&seed="+SEED);
  await page.waitForSelector("#start:enabled",{timeout:60000});
  const measured=page.evaluate(measure,{frames:Math.round(seconds*60),warm:WARM,wave:WAVE,seed:SEED});measured.catch(()=>{});
  await home.tap(page,"#start");
  const raw=await measured;
  const renderer=await page.evaluate(()=>{const gl=document.querySelector("canvas").getContext("webgl2"),info=gl?.getExtension("WEBGL_debug_renderer_info");return gl?gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER):null});
  if(flag("shot"))await page.screenshot({path:out.replace(/\.json$/,"")+"-"+screen+".png"});
  if(errors.length)throw Error("page errors: "+errors.join(" | "));
  return {...digest(raw),renderer};
 }finally{await context.close()}
}

(async()=>{
 const {chromium}=require("playwright");
 if(!process.env.CHROMIUM_PATH)throw Error("Set CHROMIUM_PATH to the Chrome or Chromium program");
 await mkdir(dirname(out),{recursive:true});
 const temporary=[],servers=[];let browser;
 try{
  const compare=args.includes("--a")||args.includes("--b"),builds={};
  if(compare){builds.a=await build(option("a","main"),temporary);builds.b=await build(option("b","."),temporary)}
  else builds.a=await build(root,temporary);
  for(const b of Object.values(builds)){const server=await serve(b.folder);servers.push(server);b.url="http://127.0.0.1:"+server.address().port;b.results={}}
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle="+(process.env.BENCH_ANGLE||(process.platform==="win32"?"d3d11":"default")),"--disable-frame-rate-limit","--disable-gpu-vsync","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
  let renderer=null;
  for(const screen of Object.keys(screens).filter(s=>!only||s===only)){
   const found=Object.fromEntries(Object.keys(builds).map(k=>[k,[]]));
   // One unrecorded pass fills the shader cache of each build. Then a, b, b, a ... so a warming laptop favours neither.
   for(let run=-1;run<runs;run++)for(const k of run%2?Object.keys(builds):Object.keys(builds).reverse()){
    const r=await once(browser,builds[k].url,screen);renderer=r.renderer;delete r.renderer;
    if(run>=0){found[k].push(r);console.log(screen,compare?k+" "+builds[k].name:"","run",run+1,"avg",r.avgFps,"1% low",r.low1Fps,"p95",r.frameP95Ms+" ms","calls",r.drawCalls)}
   }
   for(const [k,list] of Object.entries(found)){
    const of=name=>near(middle(list.map(r=>r[name])));
    builds[k].results[screen]={viewport:screens[screen].viewport,deviceScaleFactor:screens[screen].deviceScaleFactor,avgFps:of("avgFps"),low1Fps:of("low1Fps"),frameP95Ms:of("frameP95Ms"),drawCalls:of("drawCalls"),drawCallsMax:of("drawCallsMax"),triangles:of("triangles"),runs:list};
   }
  }
  const software=/swiftshader|llvmpipe|basic render/i.test(renderer||"");
  const report={note:"Headless numbers of one computer. Good for comparing builds, not a measurement of a Galaxy S24 Ultra or an iPad.",
   date:new Date().toISOString(),machine:{cpu:os.cpus()[0]?.model.trim(),renderer,software,chromium:browser.version(),platform:process.platform},
   scene:{seed:SEED,wave:WAVE,seconds,frames:Math.round(seconds*60),runs,quality:"high",camera:"one full turn, two slow nods"},
   builds:Object.fromEntries(Object.entries(builds).map(([k,b])=>[k,{name:b.folder===root?"working folder":b.name,commit:b.commit,uncommittedChanges:b.changed,results:b.results}]))};
  if(compare){
   const change=(a,b)=>a&&b!=null?near(100*(b-a)/a,1):null;
   report.changePercent=Object.fromEntries(Object.keys(builds.a.results).map(s=>[s,Object.fromEntries(["avgFps","low1Fps","frameP95Ms","drawCalls"].map(k=>[k,change(builds.a.results[s][k],builds.b.results[s][k])]))]));
   console.table(report.changePercent);
  }
  await writeFile(out,JSON.stringify(report,null,1)+"\n");
  for(const [k,b] of Object.entries(builds))console.table(Object.fromEntries(Object.entries(b.results).map(([s,r])=>[(compare?k+" ":"")+s,{avgFps:r.avgFps,low1Fps:r.low1Fps,frameP95Ms:r.frameP95Ms,drawCalls:r.drawCalls}])));
  if(software)console.log("Drawn without a graphics card: compare draw calls, not speed.");
  console.log("written",out);
 }finally{
  await browser?.close();
  for(const server of servers){server.closeAllConnections?.();await new Promise(ok=>server.close(ok))}
  for(const folder of temporary)await rm(folder,{recursive:true,force:true});
 }
})().catch(error=>{console.error(error);process.exitCode=1});
