// CPU profile of the bench scene (phone profile): where does the page spend its time, and which frames are slow?
// node qa-gamedev/tools/profile.cjs [seconds]   It reuses the scene of tools/bench.cjs, so both look at the same fight.
const {readFileSync}=require("node:fs"),{createServer}=require("node:http"),{resolve,extname}=require("node:path");
const home=require("../../tests/home.cjs"),root=resolve(__dirname,"../.."),seconds=Number(process.argv[2]||8);
const source=readFileSync(resolve(root,"tools/bench.cjs"),"utf8");
const {prepare,measure}=new Function(source.slice(source.indexOf("function prepare("),source.indexOf("const sum="))+";return {prepare,measure}")();
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".webp":"image/webp",".svg":"image/svg+xml",".glb":"model/gltf-binary",".woff2":"font/woff2"};
const server=createServer((q,r)=>{try{const p=new URL(q.url,"http://x").pathname,b=readFileSync(resolve(root,"."+(p==="/"?"/index.html":p)));r.writeHead(200,{"content-type":mime[extname(p)]||(p==="/"?"text/html":"application/octet-stream")});r.end(b)}catch{r.writeHead(404);r.end()}});
server.listen(0,"127.0.0.1",async()=>{
 const {chromium}=require("playwright"),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11","--disable-frame-rate-limit","--disable-gpu-vsync"]});
 try{
  const context=await browser.newContext({viewport:{width:915,height:412},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:"block",locale:"en-US"});
  await context.addInitScript(prepare,{"wahaj-ii-options":JSON.stringify({quality:"high",cap:0,music:false,master:0}),"wahaj-cap-60":"1"});
  const page=await context.newPage(),cdp=await context.newCDPSession(page);
  await page.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&mute=1&lang=en&seed=2026");
  await page.waitForSelector("#start:enabled",{timeout:60000});
  const run=page.evaluate(measure,{frames:seconds*60,warm:180,wave:6,seed:2026});run.catch(()=>{});
  await home.tap(page,"#start");
  await page.waitForFunction(()=>window.__WAHAJ?.mode==="playing");
  await cdp.send("Profiler.enable");await cdp.send("Profiler.setSamplingInterval",{interval:250});await cdp.send("Profiler.start");
  const raw=await run,{profile}=await cdp.send("Profiler.stop");
  const self=new Map(),byId=new Map(profile.nodes.map(n=>[n.id,n])),parent=new Map();
  for(const n of profile.nodes)for(const c of n.children||[])parent.set(c,n.id);
  const label=n=>n.callFrame.functionName+" "+n.callFrame.url.split("/").pop()+":"+(n.callFrame.lineNumber+1),total=new Map();let all=0;
  profile.samples.forEach((id,i)=>{const d=profile.timeDeltas[i]/1000;all+=d;const k=label(byId.get(id));self.set(k,(self.get(k)||0)+d);
   const seen=new Set();for(let at=id;at;at=parent.get(at)){const l=label(byId.get(at));if(!seen.has(l)){seen.add(l);total.set(l,(total.get(l)||0)+d)}}});
  const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>(100*v/all).toFixed(1).padStart(6)+"%  "+k).join("\n");
  console.log("SELF\n"+top(self,28)+"\nTOTAL\n"+top(total,45));
  const sorted=raw.times.slice().sort((a,b)=>a-b);
  console.log("median",sorted[sorted.length>>1].toFixed(2),"p99",sorted[Math.floor(sorted.length*.99)].toFixed(2));
  console.log("slow frames",raw.times.map((t,i)=>[i,+t.toFixed(1),raw.calls[i]]).sort((a,b)=>b[1]-a[1]).slice(0,14).map(String).join(" | "));
 }finally{await browser.close();server.close()}
});
