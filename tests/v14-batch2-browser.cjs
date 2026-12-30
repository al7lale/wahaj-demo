// The Shadow Summon look, the amber ring and the milestone return in a real page: every guardian body on dark and
// bright floors, the plain-material fallback, power saver, a lost drawing surface, and no leaked graphics memory.
// Set BATCH_DIR to keep the pictures. "node tests/v14-batch2-browser.cjs 1/2" runs one half.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang,{extra="",options=null}={})=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error"||/webgl|shader|THREE\./i.test(m.text())&&m.type()==="warning"&&!p.quiet)errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  if(options)await p.addInitScript(o=>localStorage["wahaj-ii-options"]??=JSON.stringify(o),options);
  await p.goto(url+"?debug=1&seed=5&lang="+lang+extra);await p.waitForSelector("#start:enabled",{state:"attached"});return p;
 };
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".png"}):null;
 // A saved journey with three chosen guardians, held still before the camera.
 const squad=async(p,ids,realm)=>{
  await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&inspectRun().mode==="playing");
  await p.evaluate(([ids,realm])=>{
   const g=inspectRun();localStorage["wahaj-journey-v1"]=JSON.stringify({wave:9,job:"warrior",realm,type:"mixed",mod:"none",boss:0,arts:["bolt"],charges:[0],drops:0,defeated:9,recruited:3,team:ids.map(id=>({wave:id+1,id}))});
   if(!g.resumeRun())throw Error("the journey did not load");
   g.fillMobs=()=>{};g.updateAllies=()=>{};
   window.empty=()=>{for(const e of g.enemies){e.alive=false;e.remove=true}};empty();
   window.hold=()=>{const h=g.active();h.hp=h.maxHp;h.pos.set(0,0,3);h.yaw=Math.PI;g.allies.forEach((a,i)=>{a.pos.set((i-1)*3.1,0,-1);a.yaw=0;a.vel.set(0,0,0);a.anim="idle";a.scale=Math.min(a.scale,1.8)})};
   window.holding=setInterval(hold,16);hold();
   const s=document.getElementById("view-mode");s.value="third";s.dispatchEvent(new Event("change"));
  },[ids,realm]);
  await p.waitForFunction(()=>inspectRun().allies.length===3);await p.waitForTimeout(1500);
 };
 const state=p=>p.evaluate(()=>{const g=inspectRun();return {slots:g.allies.map(a=>a.shadowSlot),amount:g.allies.map(a=>a.shadow.amount.value),smoke:g.vfx.smoke.points.visible,
  eyes:g.allies.map(a=>{let n=0;a.rig.traverseVisible(m=>{if(m.isMesh&&!m.userData.cpuDisplay&&(m.name==="shadow-eyes"||/Eyes/.test(m.name)))n++});return n}),cpu:document.querySelector("#c").dataset.characters}});

 const look=(ids,realm,tag,extra="")=>async()=>{
  const p=await open(844,390,"en",{extra});await squad(p,ids,realm);const s=await state(p);
  assert.deepEqual([s.slots,s.amount,s.eyes],[[0,1,2],[1,1,1],[1,1,1]],tag);
  if(extra){
   assert.equal(s.cpu,"cpu");
   // The plain copies really carry the colours: a dark body with a share of the bond colour, and bright eyes.
   const baked=await p.evaluate(async()=>{const {bonds}=await import("/assets/shadow.js"),C=inspectRun().active().accent.constructor;
    return inspectRun().allies.map(a=>{const bond=bonds[a.shadowSlot],lit=new C(bond.accent).getHex(),want=new C(bond.body).lerp(new C(bond.accent),.09),got=[],eyes=[];
     a.rig.traverseVisible(m=>{if(m.name==="shadow-eyes")eyes.push(m.material.color.getHex()===bond.core);
      // A guardian with an identity of its own has rigid eyes, drawn as they are: both bond colours at full strength.
      if(m.name==="Guardian_Eyes"&&m.isMesh&&!m.isSkinnedMesh)eyes.push(m.material.visible&&m.material.color.getHex()===bond.core&&m.material.emissive.getHex()===lit&&m.material.emissiveIntensity>=2.5);
      if(!m.isSkinnedMesh||!m.cpuSkin)return;const c=m.cpuSkin.material.color;
      if(m.material.shadowLook)got.push(Math.max(Math.abs(c.r-want.r),Math.abs(c.g-want.g),Math.abs(c.b-want.b)));else if(/Eyes/.test(m.name))eyes.push(Math.max(c.r,c.g,c.b)>.5)});return {got,eyes}})});
   for(const {got,eyes} of baked){assert.ok(got.length>=3&&got.every(d=>d<.02),"baked body "+got);assert.ok(eyes.length&&eyes.every(Boolean),"baked eyes")}
  }else assert.ok(s.smoke,tag);
  await shot(p,"summon-"+tag);await p.context().close();
 };
 const saver=async()=>{
  const p=await open(844,390,"ar",{options:{thermal:true}});await squad(p,[0,3,6],"snow");const s=await state(p);
  assert.equal(s.smoke,false);assert.deepEqual(s.slots,[0,1,2]);await shot(p,"summon-saver");await p.context().close();
 };
 const memory=async()=>{
  const p=await open(844,390,"en");await squad(p,[3,1,4],"gold");
  const cycle=n=>p.evaluate(async n=>{const g=inspectRun(),frame=()=>new Promise(requestAnimationFrame);
   for(let i=0;i<n;i++){g.resumeRun();empty();hold();for(let k=0;k<5;k++)await frame()}
   await new Promise(r=>setTimeout(r,2500));await frame();return [__view.geometries,__view.textures]},n);
  const first=await cycle(4),later=await cycle(12);assert.ok(later[0]<=first[0]+3&&later[1]<=first[1]+3,"memory "+first+" then "+later);console.log("memory",first.join(),later.join());
  // The surface is lost twice before this, the second time with one guardian's eyes taken off. The shared eyes are asked
  // for exactly once each time.
  await p.evaluate(async()=>{const {eyeResources}=await import("/assets/shadow.js");window.freed=eyeResources().map(()=>0);eyeResources().forEach((r,i)=>r.addEventListener("dispose",()=>freed[i]++))});
  p.quiet=true;
  for(let n=1;n<=2;n++){
   if(n===2)await p.evaluate(()=>{for(const a of inspectRun().allies)if(a.shadowEyes){window.bare=[a.shadowEyes,a.shadowEyes.parent];a.shadowEyes.removeFromParent();break}});
   await p.evaluate(()=>{const c=document.querySelector("#c"),ext=c.getContext("webgl2").getExtension("WEBGL_lose_context");window.back=false;c.addEventListener("webglcontextrestored",()=>window.back=true,{once:true});ext.loseContext();setTimeout(()=>ext.restoreContext(),200)});
   await p.waitForFunction(()=>window.back);await p.waitForTimeout(700);assert.ok((await p.evaluate(()=>freed)).every(x=>x===n),"loss "+n+": "+await p.evaluate(()=>freed));
  }
  await p.evaluate(()=>{window.bare?.[1].add(window.bare[0])});
  await p.evaluate(()=>{const c=document.querySelector("#c"),ext=c.getContext("webgl2").getExtension("WEBGL_lose_context");window.back=false;c.addEventListener("webglcontextrestored",()=>window.back=true);ext.loseContext();setTimeout(()=>ext.restoreContext(),200)});
  await p.waitForFunction(()=>window.back);await p.waitForTimeout(1200);p.quiet=false;assert.deepEqual((await state(p)).amount,[1,1,1]);await shot(p,"summon-restored");
  // The player falls and borrows the first guardian: the smoke stays, the ring turns amber.
  await p.evaluate(()=>{clearInterval(holding);const g=inspectRun();g.kill(g.active());g.chooseSoul(g.allies[0].uid)});
  await p.waitForFunction(()=>inspectRun().pilot().driven&&inspectRun().pilot().marker.material.color.getHex()===0xffb830);
  await p.waitForTimeout(700);assert.ok(await p.evaluate(()=>{const u=inspectRun().pilot();return u.shadowSlot===0&&u.shadow.amount.value===1}));await shot(p,"summon-driven");
  await p.evaluate(()=>{const g=inspectRun(),a=g.allies[1];a.pos.copy(g.pilot().pos);a.pos.x+=3;g.assistCue(a)});await p.waitForTimeout(90);await shot(p,"assist");
  await p.context().close();
 };
 // A guardian steps between the camera and the hero: its smoke leaves the picture with it, and returns with it.
 const cutaway=async()=>{
  const p=await open(844,390,"en");await squad(p,[0,2,3],"gold");
  await p.evaluate(()=>{const g=inspectRun(),cam=g.vfx.camera,a=g.allies[1];clearInterval(holding);g.poseHold=true;window.shownLog=[];const pts=g.vfx.smoke.points;pts.onBeforeRender=()=>shownLog.push(g.vfx.smoke.uniforms.shown.value.toArray().join(""));
   window.block=true;setInterval(()=>{const h=g.active();h.hp=h.maxHp;h.pos.set(0,0,3);h.yaw=Math.PI;g.allies.forEach((u,i)=>{u.vel.set(0,0,0);u.pos.set((i-1)*3.1,0,-1)});if(block){const dx=cam.position.x-h.pos.x,dz=cam.position.z-h.pos.z,d=Math.hypot(dx,dz)||1;a.pos.set(h.pos.x+dx/d*1.7,0,h.pos.z+dz/d*1.7)}},8)});
  await p.waitForFunction(()=>shownLog.at(-1)==="101");await shot(p,"cutaway");
  assert.deepEqual(await p.evaluate(()=>inspectRun().vfx.smoke.uniforms.shown.value.toArray()),[1,1,1],"only for that picture");
  await p.evaluate(()=>{window.block=false});await p.waitForFunction(()=>shownLog.slice(-5).every(x=>x==="111"));await p.context().close();
 };
 const picker=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",badge=ar?/🔒 للبوت فقط/:/🔒 AI only/;await p.waitForFunction(()=>window.inspectRun);
  const pick=async jobs=>{for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();for(const j of jobs)await p.tap('#pick-grid [data-hero="'+j+'"]')},note=()=>p.locator("#pick-warning").textContent();
  await home.tap(p,"#open-room");await home.lead(p);
  assert.match(await p.locator('#pick-grid [data-hero="archer"]').textContent(),badge);assert.match(await p.getAttribute('#pick-grid [data-hero="archer"]',"aria-label"),ar?/غير قابل للتحكم حتى تفتحه/:/not controllable until unlocked/);assert.doesNotMatch(await p.locator('#pick-grid [data-hero="mage"]').textContent(),badge);
  await pick(["mage"]);assert.equal(await p.isVisible("#pick-warning"),false);
  await p.tap('#pick-grid [data-hero="archer"]');assert.match(await note(),ar?/للبوت فقط/:/AI bot only/);assert.match(await p.locator("#pick-slots .bot-only").textContent(),/🔒/);
  await pick(["archer","tide"]);assert.match(await note(),ar?/ما عندك بديل/:/No backup you can control/);assert.ok(await p.isVisible("#pick-warning.alone"));
  const fits=await p.evaluate(()=>{const b=document.getElementById("bot-picker").getBoundingClientRect(),go=document.getElementById("pick-go").getBoundingClientRect(),grid=document.getElementById("pick-grid").getBoundingClientRect(),wide=[...document.querySelectorAll(".bot-lock")].filter(e=>{const r=e.getBoundingClientRect(),c=e.parentElement.getBoundingClientRect();return r.left<c.left-1||r.right>c.right+1}).length,cut=[...document.querySelectorAll("#pick-grid button")].filter(e=>e.scrollHeight-e.clientHeight>1).length;return {go:go.bottom<=innerHeight&&go.top>=grid.bottom-1,grid:grid.height,wide,cut,b:b.top>=0&&b.bottom<=innerHeight+1}});
  assert.ok(fits.go&&fits.b&&fits.wide===0&&fits.cut===0&&fits.grid>90,JSON.stringify(fits));await shot(p,"picker-"+w+"-"+lang);
  // Random teams get the same words.
  await p.evaluate(()=>{window.keep=Math.random;const cards=[...document.querySelectorAll("#pick-grid button")],i=cards.findIndex(c=>c.classList.contains("bot-only"));Math.random=()=>(i+.5)/cards.length});await p.tap("#pick-random");await p.evaluate(()=>{Math.random=keep});
  assert.ok(await p.locator("#pick-slots .bot-only").count()>=1);assert.ok((await note()).length>5);
  await p.tap("#pick-back");await p.tap("#pick-back");await p.evaluate(()=>{const g=inspectRun();for(const k of ["wahaj-bots-v1:","wahaj-power-bots-v1:"])localStorage[k+g.discipline]='["archer","tide"]';g.pickBots()});
  assert.equal(await p.locator("#pick-slots .slot.empty").count(),4,"a team kept by an older version is not brought back");await home.lead(p);await pick(["archer","tide"]);
  assert.equal(await p.locator("#pick-slots .bot-only").count(),2);assert.ok(await p.isVisible("#pick-warning.alone"));
  // The challenge offers the same heroes, with the same words.
  await p.tap("#pick-back");await p.tap("#pick-back");await p.evaluate(()=>inspectRun().pickBots("power1"));assert.equal(await p.locator("#pick-slots .slot.empty").count(),4);await home.lead(p);await pick(["archer","tide"]);assert.equal(await p.locator("#pick-slots .bot-only").count(),2);assert.match(await p.locator('#pick-grid [data-hero="archer"]').textContent(),badge);
  await p.context().close();
 };
 // An armed skip card in the challenge: with the hero down it is held back, explained, and not spent.
 const skip=lang=>async()=>{
  const p=await open(844,390,lang);await p.waitForFunction(()=>window.inspectRun);
  await p.evaluate(()=>{const g=inspectRun(),gear=g.account.gear.bind(g.account);gear(g.discipline,{type:"round",wave:1,cleared:true,squad:true});});
  await p.evaluate(()=>inspectRun().pickBots("power1"));await home.lead(p);for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();for(const j of ["mage","heavy"])await p.tap('#pick-grid [data-hero="'+j+'"]');
  await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>inspectRun().party&&inspectRun().trial?.power);
  await p.evaluate(()=>{const g=inspectRun();g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}setInterval(()=>{for(const x of g.party.players)if(x.hero.alive)x.hero.hp=x.hero.maxHp=9999},40);const v=g.account.state.gear;v.hunts=(v.spent||0)+1;g.wave=2;g.syncRoute(true)});
  await p.waitForSelector("#route-skip:visible");assert.equal(await p.getAttribute("#route-skip","aria-disabled"),"false");
  await p.evaluate(()=>{const g=inspectRun();g.kill(g.active())});await p.waitForFunction(()=>document.getElementById("route-skip").getAttribute("aria-disabled")==="true");
  await p.locator("#route-skip").dispatchEvent("click");assert.equal(await p.evaluate(()=>!!inspectRun().trial.skip),false);
  assert.match(await p.locator("#gift-toast").textContent(),lang==="ar"?/بطلك يرجع بعد الجولة 5/:/returns after Round 5/);await shot(p,"skip-held-"+lang);await p.context().close();
 };
 // Alone on the machine: three guardians, their smoke, and the time between pictures.
 const pace=async()=>{
  const p=await open(844,390,"en");await squad(p,[0,2,3],"gold");
  const r=await p.evaluate(async()=>{const g=inspectRun(),t=[];let last=0,smoke=0;for(let i=0;i<240;i++){const now=await new Promise(requestAnimationFrame);if(last)t.push(now-last);last=now;smoke+=g.vfx.smoke.points.visible}t.sort((a,b)=>a-b);return {mid:t[t.length>>1],p95:t[Math.floor(t.length*.95)],smoke}});
  console.log("frame ms",r.mid.toFixed(1),"p95",r.p95.toFixed(1));assert.ok(r.smoke>200);assert.ok(r.mid<18.5,"median "+r.mid);assert.ok(r.p95<34,"p95 "+r.p95);await p.context().close();
 };
 const milestone=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;await home.tap(p,"#open-room");await home.lead(p);
  for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  for(const job of ["ninja","mage","heavy"])await p.tap('#pick-grid [data-hero="'+job+'"]');
  await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>window.inspectRun&&inspectRun().party);
  await p.evaluate(()=>{const g=inspectRun();setInterval(()=>{for(const x of g.remoteFighters)if(x.hero.alive)x.hero.hp=x.hero.maxHp=9999},40);g.wave=5;g.applyRound(5);g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kill(g.active())});
  const want=lang==="ar"?/يرجع بعد الجولة 5/:/Returns after round 5/;
  await p.waitForFunction(s=>new RegExp(s).test(document.getElementById("banner").textContent),want.source);await shot(p,"down-"+tag);
  const box=await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector("#banner .big"));const b=r.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}});const panel=await p.locator("#coop-hud").boundingBox();assert.ok(box.x>=-1&&box.x+box.width<=w+1,JSON.stringify(box));assert.ok(box.y>=panel.y+panel.height-1||box.x>=panel.x+panel.width-1||box.x+box.width<=panel.x+1,"the cue keeps clear of the team panel "+JSON.stringify([box,panel]));
  await p.waitForSelector("#takeover:visible");await p.tap('#takeover [data-slot="1"]');
  await p.waitForFunction(()=>inspectRun().pilot().marker.material.color.getHex()===0xffb830);
  assert.match(await p.locator("#coop-hud").textContent(),lang==="ar"?/بطلك يرجع بعد الجولة 5/:/Hero back after round 5/);assert.equal(await p.locator("#team-call").textContent(),"");assert.equal(await p.locator("#rescue-pins b:visible").count(),0);
  await p.waitForTimeout(500);await shot(p,"steer-"+tag);
  await p.evaluate(()=>{const g=inspectRun();g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);b.shields=0;g.kill(b,g.pilot())});
  await p.waitForFunction(()=>{const g=inspectRun();return g.active().alive&&g.party.steer===null&&g.pilot()===g.active()});await p.waitForTimeout(400);await shot(p,"back-"+tag);
  await p.context().close();
 };
 try{
  const jobs=[look([0,2,3],"snow","snow-a"),look([1,6,7],"snow","snow-b"),look([0,2,3],"volcano","dark-a"),look([4,5,6],"cosmic","dark-b"),look([3,1,7],"gold","fallback","&safe=1"),saver,memory,milestone(844,390,"ar"),milestone(390,844,"en"),milestone(1180,820,"ar"),cutaway,picker(844,390,"ar"),picker(390,844,"en"),picker(1180,820,"en"),skip("ar"),skip("en")];
  const [half,of]=(process.argv[2]||"1/1").split("/").map(Number),mine=jobs.filter((_,i)=>i%of===half-1);
  // Pages are independent. A few at a time keep the graphics card free.
  const failed=[];await Promise.all([0,1,2].map(async()=>{for(let job;job=mine.shift();)await job().catch(e=>failed.push(e.stack))}));
  if(half===1)await pace().catch(e=>failed.push(e.stack));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Shadow Summon, amber ring and milestone return PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
