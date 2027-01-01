// What runs inside the slowest frames of the fixed fight. node slow.cjs [query]
const {serve,launch,open,root}=require("./lib.cjs"),home=require("../../tests/home.cjs");
(async()=>{const {server,url}=await serve(root),browser=await launch();
 try{const {context,page}=await open(browser,url,"phone",{query:process.argv[2]||""}),cdp=await context.newCDPSession(page);
  const done=page.evaluate(()=>new Promise(ok=>{const {after,reset}=window.__fixed,held=new Set(),list=[];let canvas,n=-180;
   const key=(code,down)=>{if(held.has(code)===down)return;down?held.add(code):held.delete(code);document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{bubbles:true,cancelable:true,code}))};
   let wait=40;
  const join=()=>{if(!document.body.classList.contains("playing")||wait-->0)return after(join);reset(2026);window.__WAHAJ.previewStage(6);after(frame)};
   const frame=()=>{if(n>0)list.push([window.__fixed.start(),window.__fixed.work(),window.__fixed.gap(),window.__view.calls]);if(n>=600)return ok(list);const at=Math.max(0,n),way=Math.floor(at/120)%4;["KeyW","KeyD","KeyS","KeyA"].forEach((c,i)=>key(c,i===way));key("KeyJ",true);key("KeyE",at%180<4);key("KeyF",at%180>=90&&at%180<94);n++;after(frame)};after(join)}));
  await home.tap(page,"#start");await cdp.send("Performance.enable");await cdp.send("Profiler.enable");await cdp.send("Profiler.setSamplingInterval",{interval:200});await cdp.send("Profiler.start");
  const list=await done,{profile}=await cdp.send("Profiler.stop"),m=Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x=>[x.name,x.value]));
  const origin=m.NavigationStart*1e6,byId=new Map(profile.nodes.map(n=>[n.id,n])),parent=new Map();for(const n of profile.nodes)for(const c of n.children||[])parent.set(c,n.id);
  const label=n=>n.callFrame.functionName+":"+(n.callFrame.lineNumber+1);let t=profile.startTime;const samples=profile.samples.map((id,i)=>(t+=profile.timeDeltas[i],[(t-origin)/1000,id,profile.timeDeltas[i]/1000]));
  const sum=(from,to)=>{const s=new Map();for(const [at,id,d] of samples)if(at>=from&&at<to){const seen=new Set();for(let k=id;k;k=parent.get(k)){const l=label(byId.get(k));if(!seen.has(l)){seen.add(l);s.set(l,(s.get(l)||0)+d)}}}return s};
  const usual=sum(list[0][0],list.at(-1)[0]),frames=list.length;
  const slow=list.map((v,i)=>[i,...v]).sort((a,b)=>b[2]-a[2]).slice(0,9);
  for(const [i,start,work,gap,calls] of slow){const s=sum(start,start+work);console.log("frame",i+1,"work",work.toFixed(1),"calls",calls,"| more than usual:",[...s].map(([k,v])=>[k,v-(usual.get(k)||0)/frames]).sort((a,b)=>b[1]-a[1]).slice(3,17).map(([k,v])=>k+" +"+v.toFixed(1)).join(", "))}
 }finally{await browser.close();server.close()}})();
