// An even frame: when it is due, what it writes to the page, how often programs are looked up, and what a change of hero leaves behind.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,saved} from "./harness.mjs";
import {framePacer,onePass,ownShadow,programKeeper,setHidden,sharedShadows} from "../assets/steady.js";
import {graphicsResources,partyAPI,portraitStudio,titleBeside} from "../assets/game.js";
import {M0 as Scene,De as Basic} from "../assets/three-runtime.js";

// The same text whether the checkout has Windows or Unix line endings.
const read=async file=>(await readFile(new URL("../"+file,import.meta.url),"utf8")).replace(/\r\n/g,"\n");
const pen=()=>new Proxy({},{get:(own,key)=>key in own?own[key]:/^create\w+Gradient$/.test(key)?()=>({addColorStop(){}}):()=>{}});
globalThis.document??={createElement:()=>({getContext:pen})};

// A callback starts on the first screen refresh after the one before it has finished.
function play(due,cap,hz,work,jitter,refreshes=6000){
 let seed=11;const roll=()=>(seed=seed*16807%2147483647)/2147483647-.5,step=1000/hz,times=[];
 for(let v=0;v<refreshes;){const now=1000+v*step;let cost=.05;if(due(now+roll()*2*jitter,cap)){times.push(now);cost=work}v+=Math.max(1,Math.ceil(cost/step-1e-6))}
 const gaps=times.slice(30).map((t,i)=>t-times[i+29]);
 return {fps:1000*gaps.length/gaps.reduce((a,b)=>a+b),worst:Math.max(...gaps)};
}
test("the 60 cap gives an even 60 on 60 and 120 Hz screens, also when the clock is a little early",()=>{
 for(const hz of [60,120])for(const jitter of [0,.5,1,1.5]){
  const {fps,worst}=play(framePacer(),60,hz,7,jitter),name=hz+" Hz, jitter "+jitter;
  assert.ok(Math.abs(fps-60)<.5,name+": "+fps);assert.ok(worst<17,name+" never skips to a third refresh: "+worst);
 }
});
// The cap as it was before: a callback more than .75 ms early was turned away.
function fixedMargin(){
 let next=0;
 return (now,cap)=>{if(cap&&now<next-.75)return false;if(cap)next=next&&now-next<1000/cap?next+1000/cap:now+1000/cap;return true};
}
// Callbacks at these moments: how many were turned away.
const turnedAway=(due,times,cap=60)=>times.filter(t=>!due(t,cap)).length;
test("a callback that comes early keeps its refresh, where the fixed margin lost it",()=>{
 const step=1000/60,from=n=>Array.from({length:n},(_,i)=>1000+i*step);
 // One late start puts the due time late, and every punctual callback after it is early by as much.
 const late=from(600).map((t,i)=>i===0?t+1.2:t);
 // Every other callback is early.
 const uneven=from(600).map((t,i)=>i%2?t-1.2:t);
 for(const [name,times] of Object.entries({late,uneven})){
  assert.equal(turnedAway(framePacer(),times),0,name);
  assert.ok(turnedAway(fixedMargin(),times)>0,name+": the sequence tells the two apart");
 }
});
test("a workload that swings around the refresh loses no more than the frames that overran",()=>{
 // Light and heavy frames in turn on a 60 Hz screen: 6 ms, 14 ms and now and then 20 ms, which costs one refresh.
 const run=due=>{
  let v=0,drawn=0,overran=0,seed=5;const step=1000/60;
  while(v<6000){
   seed=seed*16807%2147483647;const early=seed/2147483647*2.4-1.2;let cost=.05;
   if(due(1000+v*step+early,60)){drawn++;cost=drawn%50===0?20:drawn%2?6:14;if(cost>step)overran++}
   v+=Math.max(1,Math.ceil(cost/step));
  }
  return 6000-drawn-overran;
 };
 assert.ok(run(framePacer())<=1,"lost: "+run(framePacer()));assert.ok(run(fixedMargin())>100,"the old one lost: "+run(fixedMargin()));
});
test("every cap keeps its rate on every screen, and none draws each refresh",()=>{
 for(const [cap,hz] of [[30,60],[30,120],[45,60],[45,120],[60,90],[60,96],[60,144],[90,120],[120,120]]){
  const {fps}=play(framePacer(),cap,hz,3,.4);assert.ok(Math.abs(fps-cap)<cap*.02,cap+" on "+hz+" Hz: "+fps);
 }
 assert.ok(Math.abs(play(framePacer(),0,120,3,.4).fps-120)<.5);
 const due=framePacer();for(let t=1000;t<2000;t+=1000/60)due(t,60);
 assert.equal(due(9000,60),true,"back after a pause");assert.equal(due(9001,60),false);assert.equal(due(9000+1000/60,60),true);
});
test("an unchanged element is not written again",()=>{
 let writes=0,kept=false;const element={get hidden(){return kept},set hidden(v){writes++;kept=v}};
 for(const on of [false,0,true,1,true,undefined])setHidden(element,on);
 assert.equal(writes,2);assert.equal(kept,false);
});
test("the frame loop never asks the window for its size and leaves no page-wide :has rule",async()=>{
 const game=await read("assets/game.js");
 const part=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert.ok(a>0&&b>a,from);return game.slice(a,b)};
 for(const code of [part("function iv(s, e, t, n, i) {","const elementGifts"),part("function aidMarkers(","\nfunction "),part("const drawFrame = (Z) => {","requestAnimationFrame(de);\n"),part("    const i = new R(),\n      r = pageWidth()","  clear() {")])
  assert.doesNotMatch(code,/(?<!page)\binner(Width|Height)\b/);
 assert.match(game,/viewportDirty=false;\s*measurePage\(\);/,"measured when the window changes");
 for(const file of ["assets/quest.js","assets/camera.js"])assert.doesNotMatch(await read(file),/(card|pin|cue|arrow)\.hidden=/);
 for(const [,file] of (await read("index.html")).matchAll(/href="\.\/(assets\/[^"]+\.css)"/g))assert.doesNotMatch(await read(file),/(^|[\s,}])(html|body)[.\w-]*:has\(/,file);
});
test("a program outlives its last material, once and only where it can be found again",()=>{
 const programs=[{usedTimes:1,type:"MeshStandardMaterial"},{usedTimes:2,type:"ShaderMaterial"}],keep=programKeeper();
 keep({});keep({info:{programs}});keep({info:{programs}});
 assert.deepEqual(programs.map(p=>p.usedTimes),[2,2]);
 programs.push({usedTimes:1,type:"MeshBasicMaterial"});keep({info:{programs}});assert.deepEqual(programs.map(p=>p.usedTimes),[2,2,2]);
 const fresh=[{usedTimes:1,type:"MeshBasicMaterial"}];keep({info:{programs:fresh}});assert.equal(fresh[0].usedTimes,2,"a new drawing surface");
 // One goes as another comes: the same list, as long as before, and the newcomer is not always the last.
 programs.splice(1,1,{usedTimes:1,type:"MeshStandardMaterial"});keep({info:{programs}});assert.deepEqual(programs.map(p=>p.usedTimes),[2,2,2]);
});
test("ground marks are drawn in one pass and skinned bodies cast with a shadow material of their own",()=>{
 assert.equal(onePass(new Basic()).forceSinglePass,true);
 saved.clear();const g=run(),bodies=[];g.active().rig.traverse(m=>{if(m.isSkinnedMesh)bodies.push(m)});
 assert.equal(g.active().marker.material.forceSinglePass,true);assert.ok(bodies.length>3);
 let copies=0;const shared={clone(){copies++;return new Basic()}};
 for(const m of bodies)if(!m.customDepthMaterial)m.onBeforeShadow(null,m,null,null,null,shared);
 assert.ok(copies<=1);assert.equal(new Set(bodies.map(m=>m.customDepthMaterial)).size,1);assert.ok(!Object.hasOwn(bodies[0],"onBeforeShadow"));
 const again=bodies[0].customDepthMaterial;ownShadow(bodies[0]);assert.equal(bodies[0].customDepthMaterial,again);
});
test("a retired drawing surface lets go of the shared shadow material and the warm-up pieces, each once",async()=>{
 saved.clear();const g=run(),bodies=[];g.active().rig.traverse(m=>{if(m.isSkinnedMesh)bodies.push(m)});
 const depth=()=>new Basic();for(const m of bodies)if(!m.customDepthMaterial)m.onBeforeShadow(null,m,null,null,null,{clone:depth});
 const [shared,...more]=sharedShadows();assert.equal(shared,bodies[0].customDepthMaterial);assert.equal(more.length,0);
 assert.ok(graphicsResources(g.active().root).has(shared),"worn");assert.ok(!graphicsResources(new Scene()).has(shared),"nobody wears it, so it is asked for by name");
 const game=await read("assets/game.js"),from=game.indexOf("function releaseGraphics(){"),body=game.slice(from,game.indexOf("function watchSurface(",from));
 // The very lines of the release, run on a scene, a waiting boss that wears the shared material and detached pieces.
 const lines=body.slice(body.indexOf("const resources="),body.indexOf("clearIdentitySpares();"));
 const warm=new Scene(),piece=bodies[0].clone();piece.material=new Basic();warm.add(piece);
 const spare=new Basic();
 const count=new Map([shared,piece.material,spare].map(m=>[m,0]));for(const m of count.keys())m.addEventListener("dispose",()=>count.set(m,count.get(m)+1));
 const release=new Function("graphicsResources","sharedShadows","t","a","o",lines);
 release(graphicsResources,sharedShadows,g.scene,{prepared:{root:g.active().root}},{warm,resting:()=>[spare]});assert.deepEqual([...count.values()],[1,1,1]);
 release(graphicsResources,sharedShadows,new Scene(),{},{resting:()=>[]});assert.deepEqual([...count.values()],[2,1,1],"an empty stage, nothing warmed up yet");
});
// What the renderer does with a material: one remembered entry per program key until the material is let go.
function memory(){
 const known=new Map();
 return material=>{
  if(!known.has(material)){known.set(material,new Map());material.addEventListener("dispose",()=>known.delete(material))}
  const entries=known.get(material),key=material.customProgramCacheKey();
  if(!entries.has(key)){const shader={uniforms:{},vertexShader:"",fragmentShader:""};material.onBeforeCompile(shader);entries.set(key,shader.uniforms)}
  return entries.get(key);
 };
}
test("after a change of hero every reused material carries the new hero's shade",()=>{
 saved.clear();const g=run("archer"),draw=memory(),rig=g.active().rig;let reused=0;const seen=new Set();
 for(const job of ["archer","dragon","warrior","shadow","archer","mage","shadow","dragon"]){
  g.discipline=job;g.startRun();const hero=g.active();assert.equal(hero.job,job);
  const wanted=[];hero.root.traverse(m=>{if(m.isMesh)for(const x of [m.material].flat())if(x.isMeshStandardMaterial)wanted.push(x)});
  for(const material of new Set(wanted)){
   if(seen.has(material))reused++;seen.add(material);
   const shown=draw(material),fresh={uniforms:{},vertexShader:"",fragmentShader:""};
   const now={...shown};material.onBeforeCompile(fresh);
   for(const key of new Set([...Object.keys(now),...Object.keys(fresh.uniforms)]))if(key!=="wahajGrain")assert.equal(now[key],fresh.uniforms[key],job+" "+key);
   assert.deepEqual(now.wahajGrain?.value,fresh.uniforms.wahajGrain?.value,job+" grain");
  }
 }
 assert.ok(rig&&reused>10,"the body and the cape are reused: "+reused);
});
test("the previews prepare the bodies for devices that cannot bend them, and never judge the driver",async()=>{
 saved.clear();const hero=partyAPI(run()).hero("archer",run().lib),order=[];
 const draw=portraitStudio(scene=>{assert.equal(hero.root.parent,scene,"already in the studio");order.push("bake")});
 draw({render(){order.push("draw")}},new Scene(),hero,0);assert.deepEqual(order,["bake","draw"]);
 const game=await read("assets/game.js"),still=game.slice(game.indexOf("  draw.still = (scene) => {"),game.indexOf("  draw.attach = attach;"));
 assert.match(still,/if \(!fallback\) return;/);assert.match(still,/traverseVisible\(bake\)/);assert.doesNotMatch(still,/probe/);
 // While the hero is inspected only the studio is shown, so only the studio bends the body. The driver is still judged.
 assert.match(game,/a\.inspecting \? drawCharacters\.watch\(a\.active\(\)\) : drawCharacters\(t, a\.active\(\)\),/);
 const watch=game.slice(game.indexOf("  draw.watch = (hero) => {"),game.indexOf("  // The previews only take part"));assert.match(watch,/probe\(hero\)/);assert.doesNotMatch(watch,/still|bake/);
 const preview=game.slice(game.indexOf("function renderPreview(dt){"),game.indexOf("controlLayout(u,preferences);"));
 assert.ok(preview.indexOf("drawCharacters.still(t)")>0&&preview.indexOf("drawCharacters.still(t)")<preview.indexOf("view.render("));
});
test("beside its name a master's plate shows only the phase",()=>{
 assert.equal(titleBeside("سيد الصدى","التحوّل · سيد الصدى"),"التحوّل");assert.equal(titleBeside("Echo Lord","Phase II · Echo Lord"),"Phase II");
 assert.equal(titleBeside("جلمود","الدرع القرمزي"),"الدرع القرمزي");assert.equal(titleBeside("Echo Lord","Echo Lord"),"");
});
test("the shipped files include the new module",async()=>{
 assert.match(await read("sw.js"),/"\.\/assets\/steady\.js"/);
});
