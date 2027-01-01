// Frame time of two builds (or of one build with and without ?polish=1) on exactly the same fight, frame by frame.
// node meter.cjs --a <folder> --b <folder> [--qa ""] [--qb "&polish=1"] [--screen phone] [--runs 3] [--frames 600] [--wave 6] [--out file.json]
// The runs alternate (a b b a ...). Every frame gets its middle value over the runs, so a hiccup of the laptop in one run
// does not count, and a slow frame of the game itself stays. "work" is the page's own script time, "frame" the full gap.
const {writeFileSync}=require("node:fs"),{serve,launch,open,root}=require("./lib.cjs"),home=require("../../tests/home.cjs");
const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf("--"+n);return i<0?d:args[i+1]};
const screen=opt("screen","phone"),runs=+opt("runs",3),frames=+opt("frames",600),wave=+opt("wave",6);
const mid=l=>{const a=[...l].sort((x,y)=>x-y);return a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2},r2=n=>+n.toFixed(2);
async function once(browser,url,query){
 const {context,page,errors}=await open(browser,url,screen,{query,camera:opt("camera","")});
 const done=page.evaluate(({frames,wave})=>new Promise(ok=>{
  const {after,reset}=window.__fixed,held=new Set(),gap=[],work=[],calls=[],tri=[];let canvas,n=-180;
  const key=(code,down)=>{if(held.has(code)===down)return;down?held.add(code):held.delete(code);document.body.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{bubbles:true,cancelable:true,code}))};
  const pointer=(type,x,y)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:77,button:0,clientX:x,clientY:y}));
  const turn=2*Math.PI/.006/720;
  let wait=40;
  const join=()=>{if(!document.body.classList.contains("playing")||wait-->0)return after(join);reset(2026);window.__WAHAJ.previewStage(wave);canvas=document.querySelector("canvas");pointer("pointerdown",400,200);after(frame)};
  const frame=()=>{
   if(n>0){gap.push(window.__fixed.gap());work.push(window.__fixed.work());calls.push(window.__view.calls);tri.push(window.__view.triangles)}
   if(n>=frames){const w=window.__WAHAJ;return ok({gap,work,calls,tri,end:[w.kills,w.enemies,w.pos.x,w.pos.z,w.hp]})}
   const at=Math.max(0,n);pointer("pointermove",400+at*turn,200+24*Math.sin(at/720*4*Math.PI));
   const way=Math.floor(at/120)%4;["KeyW","KeyD","KeyS","KeyA"].forEach((c,i)=>key(c,i===way));
   key("KeyJ",true);key("KeyE",at%180<4);key("KeyF",at%180>=90&&at%180<94);n++;after(frame)};
  after(join)}),{frames,wave});
 done.catch(()=>{});await home.tap(page,"#start");const raw=await done;await context.close();
 if(errors.length)throw Error(errors.join(" | "));return raw;
}
(async()=>{const a=await serve(opt("a",root)),b=await serve(opt("b",root)),browser=await launch(),found={a:[],b:[]};
 try{for(let i=-1;i<runs;i++)for(const k of i%2?["a","b"]:["b","a"]){const raw=await once(browser,(k==="a"?a:b).url,opt("q"+k,""));if(i>=0)found[k].push(raw)}}
 finally{await browser.close();a.server.close();b.server.close()}
 const report={screen,camera:opt("camera","classic"),wave,frames,runs,note:"Laptop browser, relative numbers. Not a measurement of a real phone or iPad."};
 for(const k of "ab"){const per=name=>found[k][0][name].map((_,i)=>mid(found[k].map(r=>r[name][i]))),sorted=per("gap").sort((x,y)=>x-y),work=per("work").sort((x,y)=>x-y),at=(l,q)=>r2(l[Math.min(l.length-1,Math.floor(l.length*q))]);
  const slow=sorted.slice(-Math.ceil(sorted.length/100));
  report[k]={build:opt(k,"working folder"),query:opt("q"+k,""),medianMs:at(sorted,.5),p95Ms:at(sorted,.95),p99Ms:at(sorted,.99),slowest1PercentMs:r2(slow.reduce((x,y)=>x+y)/slow.length),workMedianMs:at(work,.5),workP99Ms:at(work,.99),calls:r2(found[k][0].calls.reduce((x,y)=>x+y)/found[k][0].calls.length),callsMax:Math.max(...found[k][0].calls),triangles:Math.round(found[k][0].tri.reduce((x,y)=>x+y)/found[k][0].tri.length),sameFight:new Set(found[k].map(r=>JSON.stringify(r.end))).size===1,end:found[k][0].end}}
 console.table({a:report.a,b:report.b},["medianMs","p95Ms","p99Ms","slowest1PercentMs","workMedianMs","workP99Ms","calls","callsMax","triangles","sameFight"]);
 console.log("end",String(report.a.end),"|",String(report.b.end));
 if(opt("out"))writeFileSync(opt("out"),JSON.stringify(report,null,1)+"\n")})().catch(e=>{console.error(e);process.exitCode=1});
