// Batch 1 in a real page: the changed Dune Sultan never freezes the game in any view, a cornered boss turns red
// and calms down again, the wider arena, and weight, light and trails only where a blow lands.
// It also covers the camera that grew with the arena and a new drawing surface when edge smoothing changes.
// Set BATCH_DIR to keep the pictures. "node tests/v14-batch1-browser.cjs 1/2" runs one half.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang,scale=1,kept=null)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:scale,isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error"||/webgl|shader|THREE\./i.test(m.text())&&m.type()==="warning")errors.push(m.text())});
  p.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))errors.push("outside request "+r.url())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  if(kept)await p.addInitScript(all=>{for(const [k,v] of Object.entries(all))if(!localStorage[k])localStorage[k]=JSON.stringify(v)},kept);
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});return p;
 };
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".png"}):null;
 const inside=async(p,sel,w,h)=>{const b=await p.locator(sel).boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=w+1&&b.y+b.height<=h+1,sel+" "+JSON.stringify(b));return b};
 const apart=(a,b)=>a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1;
 // The hero is kept alive and the boss is found again after a restart.
 const calm=p=>p.evaluate(()=>{window.foe=()=>inspectRun().enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");setInterval(()=>{const h=inspectRun().pilot();if(h.alive&&!window.fragile)h.hp=h.maxHp},30)});
 const tower=async p=>{await p.evaluate(()=>document.getElementById("tower").click());await home.hero(p,"click");await p.waitForFunction(()=>window.inspectRun&&inspectRun().tower&&inspectRun().mode==="playing"&&inspectRun().phase==="boss");await calm(p)};
 const view=async(p,mode)=>{await p.evaluate(m=>{const s=document.getElementById("view-mode");s.value=m;s.dispatchEvent(new Event("change"))},mode);await p.waitForFunction(m=>window.__view?.mode===m,mode)};

 const sultan=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;await tower(p);assert.equal(await p.evaluate(()=>inspectRun().wave),1);
  await p.evaluate(()=>{const b=foe();b.maxHp=b.hp=1e6;b.hp=b.maxHp*.45});await p.waitForFunction(()=>foe().evolved);assert.equal(await p.evaluate(()=>foe().master),0);
  for(const mode of ["third","first","classic"]){
   await view(p,mode);
   // Count frames and warnings while the real pattern runs twice.
   const seen=await p.evaluate(()=>new Promise((ok,no)=>{
    const g=inspectRun(),out={rings:0,done:0,frames:0,top:-1,gap:0},rings=new Set(),end=performance.now()+30000,sim=g.simClock;let last=performance.now();
    const f=now=>{
     out.frames++;out.gap=Math.max(out.gap,now-last);last=now;out.top=Math.max(out.top,__view.danger);const b=foe();
     if(!b.sequence&&b.ai==="chase")b.variant=null;
     for(const t of g.telegraphs)if(t.kind==="ring"){if(!Number.isFinite(t.dir?.x+t.dir?.z))return no(Error("no direction"));rings.add(t)}
     out.rings=rings.size;out.done=[...rings].filter(t=>t.done||!g.telegraphs.includes(t)).length;out.sim=g.simClock-sim;
     if(out.done>=2)return ok(out);if(now>end)return no(Error("no ring "+JSON.stringify(out)));requestAnimationFrame(f)};
    requestAnimationFrame(f)}));
   assert.ok(seen.sim>1&&seen.frames>40,mode+JSON.stringify(seen));if(mode!=="classic")assert.ok(seen.top>=0,mode+" warns about the ring");console.log(tag,mode,JSON.stringify(seen));
   if(mode!=="classic"){await p.waitForFunction(()=>inspectRun().telegraphs.some(t=>t.kind==="ring"&&!t.done&&t.t>.4)).catch(()=>{});await shot(p,"ring-"+mode+"-"+tag)}
  }
  // Even a warning with nothing in it cannot stop the picture.
  await view(p,"third");await p.evaluate(()=>inspectRun().telegraphs.push({kind:"ring"},{kind:"line",pos:null,dur:NaN},null,7,{kind:"ring",visual:{}},{kind:"ring",crossed:{}},{kind:"ring",dmg:9,pos:{x:0,z:0},radius:4,dur:.4,visual:{},crossed:{}}));
  await p.evaluate(()=>new Promise((ok,no)=>{const g=inspectRun(),t=g.simClock,end=performance.now()+8000,f=()=>g.simClock>t+1.5?ok():performance.now()>end?no(Error("frozen")):requestAnimationFrame(f);f()}));
  await p.context().close();
 };
 const enrage=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;await tower(p);
  assert.deepEqual(await p.evaluate(()=>{const b=foe();return [b.enraged,b.enrageDamageMult]}),[false,1]);assert.equal(await p.isVisible("#enrage"),false);await shot(p,"calm-"+tag);
  await p.evaluate(()=>{const g=inspectRun(),b=foe();window.before=g.threat(1000,b);window.coldRim=b.rim.value.getHex();b.maxHp=b.hp=1e6;b.hp=b.maxHp*.14});
  await p.waitForSelector("#enrage.on");await p.waitForTimeout(260);
  assert.equal((await p.textContent("#enrage")).trim(),lang==="ar"?"غضب الزعيم!":"BOSS ENRAGED!");const word=await inside(p,"#enrage",w,h);assert.ok(apart(word,await p.locator("#boss").boundingBox()));
  assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById("enrage")).pointerEvents),"none");await shot(p,"enraged-"+tag);
  const now=await p.evaluate(()=>{const g=inspectRun(),b=foe(),glow=[];b.rig.traverse(o=>{for(const m of [o.material].flat())if(m?.emissive&&!m.userData.face)glow.push([m.emissive.r*m.emissiveIntensity,m.emissive.b*m.emissiveIntensity])});
   return {on:b.enraged,mult:b.enrageDamageMult,ratio:g.threat(1000,b)/before,rim:[b.rim.value.r,b.rim.value.g,b.rim.value.b],red:glow.some(([r,b])=>r>.15&&r>b*2),frame:document.getElementById("boss").classList.contains("enraged")}});
  assert.ok(now.on&&now.mult===1.22&&Math.abs(now.ratio-1.22)<.01&&now.red&&now.frame&&now.rim[0]>1&&now.rim[0]>now.rim[1]*6,JSON.stringify(now));
  await p.waitForSelector("#enrage.on",{state:"detached"});assert.equal(await p.evaluate(()=>inspectRun().mode),"playing","the fight goes on under the words");
  // Lost: the next try starts calm.
  await p.evaluate(()=>{window.fragile=true;inspectRun().defeatHero()});await p.waitForSelector("#end.on");await p.tap("#again");await p.waitForFunction(()=>inspectRun().mode==="playing"&&foe());await p.evaluate(()=>{window.fragile=false});await p.waitForTimeout(300);
  await p.waitForFunction(()=>!document.getElementById("boss").classList.contains("enraged"));const fresh=()=>p.evaluate(()=>{const b=foe();return [b.enraged,b.enrageDamageMult,b.rim.value.getHex()===coldRim,document.getElementById("boss").classList.contains("enraged"),document.getElementById("enrage").classList.contains("on")]});
  assert.deepEqual(await fresh(),[false,1,true,false,false]);
  // Beaten: the red leaves with it.
  await p.evaluate(()=>{const b=window.old=foe();b.hp=b.maxHp*.1});await p.waitForFunction(()=>old.enraged);await p.evaluate(()=>inspectRun().kill(old));
  await p.waitForTimeout(200);assert.deepEqual(await p.evaluate(()=>[old.enraged,old.enrageDamageMult,document.getElementById("enrage").classList.contains("on")]),[false,1,false]);
  await p.context().close();
 };
 const arena=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;await tower(p);
  const got=await p.evaluate(async()=>{
   const g=inspectRun(),{arenaSpread}=await import("./assets/arena.js"),out={spread:arenaSpread,all:[]};
   for(let i=0;i<40;i++){for(const u of [g.pilot(),foe()]){out.all.push(Math.hypot(u.pos.x,u.pos.z)+u.radius-g.arenaRadius());out.whole=(out.whole??true)&&g.layout.contains(u.pos,u.radius)}await new Promise(requestAnimationFrame)}
   out.radius=g.arenaRadius();out.base=g.arenaRadius()/arenaSpread*1.11;return out});
  assert.ok(got.spread/1.11>=1.35&&got.spread/1.11<=1.45,"width "+got.spread);assert.ok(got.all.every(d=>d<=.01)&&got.whole,"whole bodies stay inside");
  // Run outward in eight directions: the hero always stops on the floor, further out than the old wall.
  const far=await p.evaluate(()=>{const g=inspectRun(),h=g.pilot(),b=foe(),out=[];for(let i=0;i<8;i++)for(const u of [h,b]){u.pos.set(60*Math.sin(i*.785),0,60*Math.cos(i*.785));g.clampPos(u.pos,u.radius);if(!g.layout.contains(u.pos,u.radius))throw Error("over the edge");out.push(Math.hypot(u.pos.x,u.pos.z)+u.radius)}h.pos.set(0,0,2);b.pos.set(0,0,-4);return out});
  assert.ok(Math.max(...far)<=got.radius+.01&&Math.max(...far)>got.base,JSON.stringify([far,got.radius]));
  await p.evaluate(()=>{const g=inspectRun(),h=g.pilot();h.pos.set(0,0,99);g.clampPos(h.pos,h.radius)});await p.waitForTimeout(500);await shot(p,"edge-"+tag);await p.context().close();
 };
 const feel=(w,h,lang,scale)=>async()=>{
  const p=await open(w,h,lang,scale),tag=w+"-"+lang;await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing");await calm(p);
  const setup=await p.evaluate(()=>{const g=inspectRun(),gl=document.querySelector("canvas").getContext("webgl2");
   return {aa:gl.getContextAttributes().antialias,error:gl.getError(),env:!!g.scene.environment,strength:g.scene.environmentIntensity,names:["Ground scorch","Blade trails"].map(n=>!!g.scene.getObjectByName(n)),ratio:document.querySelector("canvas").width/innerWidth}});
  assert.ok(setup.aa&&setup.env&&setup.strength>0&&setup.strength<1&&setup.names.every(Boolean)&&!setup.error,JSON.stringify(setup));
  assert.ok(setup.ratio>=.74&&setup.ratio<=1.76&&(scale<3||setup.ratio>1.4),"pixels "+setup.ratio);
  // Nothing in reach: a finisher through empty air.
  const strike=hit=>p.evaluate(async hit=>{
   const g=inspectRun(),h=g.pilot();g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=dt=>{for(const e of g.enemies)e.flash=Math.max(0,e.flash-dt*4.5)};g.hitStop=0;g.nextHeavyStop=g.nextLightStop=0;h.pos.set(0,0,0);h.yaw=0;
   let f;if(hit){f=g.spawnEnemy("brute",0,1.7);f.hp=f.maxHp=1e6}
   // Let the new body be drawn first: loading it is not part of the blow.
   for(let i=0;i<12;i++)await new Promise(requestAnimationFrame);h.pos.set(0,0,0);h.yaw=0;if(f)f.pos.set(0,0,1.7);
   // Real time guards the measurement too: a simulation that stands still must fail here, never hang.
   const limit=performance.now()+15000;
   return new Promise((ok,no)=>{g.startLight();h.swing.finisher=true;const out={stop:0,trail:false,scorch:false,flash:0,press:1,punch:0},real=g.punch,end=g.simClock+.7;g.punch=function(...a){out.punch++;return real.apply(this,a)};
   let last=performance.now();out.gap=0;
   const step=()=>{const now=performance.now();out.gap=Math.max(out.gap,now-last);last=now;out.stop=Math.max(out.stop,g.hitStop);out.trail||=g.vfx.blades.mesh.visible;if(g.hitStop>0)out.held=Math.max(out.held||0,...g.vfx.blades.slots.map(s=>s.points.length&&s.points[0].tip.distanceTo(s.points.at(-1).tip)));out.scorch||=g.vfx.scorch.live;
    if(f){out.press=Math.min(out.press,f.pose.scale.y);f.rig.traverse(o=>{for(const m of [o.material].flat())if(m?.emissive&&!m.userData.face)out.flash=Math.max(out.flash,Math.min(m.emissive.r,m.emissive.g,m.emissive.b)*m.emissiveIntensity)})}
    if(now>limit){delete g.punch;return no(Error("the simulation stood still at "+g.simClock+" of "+end))}
    if(g.simClock<end)requestAnimationFrame(step);else{delete g.punch;if(f){out.after=f.pose.scale.y;out.white=f.flash}ok(out)}};step()})},hit);
  // The first swing of a page is only a warm-up.
  await strike(false);// The look of a blow is judged on a swing that was drawn at a normal rate; a busy test machine may need another go.
  const smooth=async hit=>{let got;for(let i=0;i<4;i++){got=await strike(hit);if(got.gap<40)break}return got};
  const miss=await smooth(false),hit=await smooth(true);console.log(tag,JSON.stringify([miss,hit]));
  assert.equal(miss.stop,0);assert.equal(miss.punch,0);assert.equal(miss.scorch,false);assert.ok(miss.trail,"the blade still leaves its light");
  assert.ok(hit.stop>0&&hit.stop<=.09&&hit.punch===1&&hit.scorch&&hit.trail,JSON.stringify(hit));assert.ok(hit.flash>.3,"white flash "+hit.flash);assert.ok(hit.held>.3,"the cut stays on show through the freeze "+hit.held);assert.equal(hit.white,0,"the flash is over");assert.ok(hit.press<.99&&hit.press>.8&&Math.abs(hit.after-1)<.02,"pressed and back "+hit.press+" "+hit.after);
  // One shadow under each body.
  assert.ok(await p.evaluate(()=>{const g=inspectRun();return [g.pilot(),...g.enemies.filter(e=>e.alive)].every(u=>!u.blob.visible)}));
  if(process.env.BATCH_DIR){await p.evaluate(()=>{const g=inspectRun(),h=g.pilot();g.nextHeavyStop=0;h.pos.set(0,0,0);g.startLight();h.swing.finisher=true;h.swing.wind=.12});await p.waitForFunction(()=>inspectRun().hitStop>0).catch(()=>{});await shot(p,"hit-"+tag);await p.waitForTimeout(120);await shot(p,"after-"+tag);
   await p.evaluate(()=>{const g=inspectRun(),h=g.pilot();g.clearCombat();g.startLight();h.swing.finisher=true});await p.waitForFunction(()=>{const g=inspectRun(),n=g.pilot().swing;if(!n||n.t<n.wind+n.active*.6)return false;g.hitStop=2;return true});await p.waitForTimeout(120);await shot(p,"trail-"+tag);await p.evaluate(()=>{inspectRun().hitStop=0})}
  // An ultimate marks the floor and a new round cleans it.
  await p.evaluate(()=>{const g=inspectRun();g.vfx.finisher(g.pilot().pos,g.pilot().accent)});assert.ok(await p.evaluate(()=>inspectRun().vfx.scorch.live));await p.waitForTimeout(180);await shot(p,"ultimate-"+tag);
  await p.evaluate(()=>{const g=inspectRun();g.applyRound(2)});assert.equal(await p.evaluate(()=>inspectRun().vfx.scorch.live),false);
  // Every realm repaints the reflection and keeps only one.
  const maps=await p.evaluate(async()=>{const g=inspectRun(),seen=new Set();for(const id of ["volcano","mirage","abyss"]){g.onBiome(id);seen.add(g.scene.environment.uuid);await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))}return [seen.size,g.scene.environment.image.width]});
  assert.ok(maps[0]>=2&&maps[1]<=256,JSON.stringify(maps));
  // Going round the realms again frees every old reflection: no texture is left behind.
  const round=()=>p.evaluate(async()=>{const g=inspectRun(),freed=[];let made=0;for(const id of ["volcano","mirage","abyss"]){const old=g.scene.environment;old.addEventListener("dispose",()=>freed.push(old.uuid));g.onBiome(id);made++;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)}return {made,freed:new Set(freed).size,textures:__view.textures}});
  await round();const second=await round(),third=await round();assert.deepEqual([second.freed,third.freed],[3,3]);assert.ok(third.textures<=second.textures+1,JSON.stringify([second,third]));
  const calls=await p.evaluate(()=>__view.calls);assert.ok(calls<420,"draw calls "+calls);assert.equal(await p.evaluate(()=>document.querySelector("canvas").getContext("webgl2").getError()),0);
  await p.context().close();
 };
 // The lens shows everything that can reach the hero, and did not change with the wider floor.
 const framing=(w,h,lang)=>async()=>{
  const {reachSpread}=await import("../assets/arena.js"),half=f=>Math.tan(f*Math.PI/360),start=async kept=>{const p=await open(w,h,lang,1,kept);await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing"&&window.__view);await calm(p);return p};
  let p=await start(null);
  for(const [mode,distance,fov] of [["classic",17.5,40],["third",6,58],["first",0,72]]){
   await view(p,mode);const v=await p.evaluate(()=>({...__view}));
   assert.ok(Math.abs(v.actual-v.distance)<1e-6&&v.actualFov===v.fov&&v.distance===distance,mode+JSON.stringify(v));
   const grown=half(v.fov)/half(fov);assert.ok(Math.abs(grown/(mode==="first"?1:reachSpread)-1)<.01,mode+" shows "+grown);await shot(p,"frame-"+mode+"-"+w+"-"+lang);
  }
  await p.context().close();
  const saved=[["untouched",{classic:{distance:17.5,fov:40},third:{distance:6,fov:58},mode:"classic",wide:1},44,17.5,63],
   ["own distance",{classic:{distance:9,fov:40},third:{distance:8,fov:58},mode:"classic",wide:1},40,9,58],["own lens",{classic:{distance:17.5,fov:52},third:{distance:6,fov:70},mode:"classic",wide:1},52,17.5,70],
   ["chosen since",{classic:{distance:17.5,fov:40},third:{distance:6,fov:58},mode:"classic",wide:2},40,17.5,58]];
  for(const [name,camera,fov,distance,third] of saved){
   p=await start({"wahaj-camera-v2":camera});const v=await p.evaluate(()=>[__view.fov,__view.distance]);await view(p,"third");assert.deepEqual([...v,await p.evaluate(()=>__view.fov)],[fov,distance,third],name);await p.context().close();
  }
 };
 // Edge smoothing belongs to the surface: each flip brings exactly one new canvas, and the fight goes on in it.
 const surface=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await p.evaluate(()=>{window.lost=0;window.first=document.querySelector("#c")});
  const pick=v=>p.evaluate(async v=>{const s=document.getElementById("quality");s.value=v;s.dispatchEvent(new Event("change"));for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
   const c=document.querySelector("#c"),gl=c.getContext("webgl2"),same=c===window.last;window.last=c;return {aa:gl.getContextAttributes().antialias,same,count:document.querySelectorAll("#c").length,error:gl.getError(),lost:gl.isContextLost(),fits:c.width>0&&Math.abs(c.width/c.height-innerWidth/innerHeight)<.02}},v);
  const good=(v,aa,same)=>assert.deepEqual(v,{aa,same,count:1,error:0,lost:false,fits:true});
  good(await pick("auto"),true,false);good(await pick("low"),false,false);good(await pick("medium"),false,true);good(await pick("auto"),true,false);good(await pick("ultra"),true,true);good(await pick("low"),false,false);
  assert.ok(await p.evaluate(()=>first.getContext("webgl2").isContextLost()&&!first.isConnected),"the old surface is given back");
  await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing"&&window.__view);await calm(p);
  const drawn=()=>p.evaluate(async()=>{const t=inspectRun().simClock;for(let i=0;i<20;i++)await new Promise(requestAnimationFrame);const c=document.querySelector("#c"),gl=c.getContext("webgl2");
   // Read inside the frame that drew it.
   const seen=new Set(),px=new Uint8Array(4);await new Promise(ok=>requestAnimationFrame(()=>{for(let i=1;i<10;i++){gl.readPixels(c.width*i/10|0,c.height*(i%4+3)/10|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);seen.add(px.join())}ok()}));
   return {colours:seen.size,calls:__view.calls,moved:inspectRun().simClock>t,error:gl.getError(),env:!!inspectRun().scene.environment,camera:[__view.mode,__view.distance,__view.fov]}});
  const before=await drawn();assert.ok(before.colours>2&&before.calls>20&&before.moved&&!before.error,JSON.stringify(before));
  // In the middle of a fight, in every view, there and back.
  for(const mode of ["classic","third","first"]){
   await view(p,mode);const was=(await drawn()).camera;
   for(const [quality,aa] of [["auto",true],["low",false]]){good(await pick(quality),aa,false);const now=await drawn();assert.ok(now.colours>2&&now.calls>20&&now.moved&&now.env&&!now.error,mode+quality+JSON.stringify(now));assert.deepEqual(now.camera,was)}
  }
  good(await pick("auto"),true,false);await view(p,"classic");await drawn();await shot(p,"surface-"+w+"-"+lang);
  // The new canvas still turns the camera and follows a resize.
  const yaw=await p.evaluate(()=>__view.yaw);await p.evaluate(()=>{const c=document.querySelector("#c"),e=(t,x)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,button:0,clientX:x,clientY:200,bubbles:true}));c.setPointerCapture=()=>{};e("pointerdown",300);e("pointermove",380);e("pointerup",380)});
  await p.waitForFunction(y=>Math.abs(__view.yaw-y)>.1,yaw);await p.setViewportSize({width:h,height:w});await p.waitForFunction(()=>{const c=document.querySelector("#c");return Math.abs(c.width/c.height-innerWidth/innerHeight)<.02});
  // Lost and restored by the system, exactly like the first surface.
  await p.evaluate(()=>{const ext=document.querySelector("#c").getContext("webgl2").getExtension("WEBGL_lose_context");window.back=false;document.querySelector("#c").addEventListener("webglcontextrestored",()=>window.back=true);window.quiet=true;ext.loseContext();setTimeout(()=>ext.restoreContext(),200)});
  await p.waitForFunction(()=>window.back);const after=await drawn();assert.ok(after.colours>2&&!after.error,JSON.stringify(after));
  await p.context().close();
 };
 try{
  const jobs=[surface(844,390,"ar"),framing(844,390,"en"),sultan(844,390,"ar"),enrage(844,390,"ar"),feel(915,412,"en",3.5),arena(1180,820,"ar"),enrage(390,844,"en"),feel(1180,820,"ar",2),arena(390,844,"en"),sultan(390,844,"en")];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];assert.ok(todo.length);
  // Three pages at a time keeps the graphics card within reach of real frame rates.
  await Promise.all([0,1,2].map(async()=>{while(todo.length)await todo.shift()().catch(e=>failed.push((e.stack||e.message).slice(0,1200)))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("No freeze, boss rage, wider arena and combat weight PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
