// Batch 3 in a real page: the four chapters, the milestone after a loss, a freed guardian, the bot team and the version.
// Set BATCH_DIR to keep the pictures. "node tests/v13-batch3-browser.cjs 1/2" runs one half.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang,chapter=1)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});
  if(chapter>1){await p.evaluate(async n=>{const {profile}=await import("./assets/progression.js"),a=profile(localStorage);for(let i=1;i<n;i++)a.dawnWin(i,"fight")},chapter);await p.reload();await p.waitForSelector("#start:enabled",{state:"attached"})}
  return p;
 };
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".png"}):null;
 const arabic=/[\u0600-\u06ff]/,right=(text,lang)=>{assert.ok(text.trim());assert.equal(arabic.test(text),lang==="ar",text)};
 // Nobody is hurt by accident, and shades leave the hero alone.
 const calm=p=>p.evaluate(()=>{const g=inspectRun();window.hit=(foe,n)=>g.damage(foe,n,g.pilot().pos,0,0,0,0,foe.accent,null,false,false);setInterval(()=>{if(window.fragile)return;const h=g.pilot();h.iFrame=9;if(h.alive)h.hp=h.maxHp},30)});
 const start=async(p,n)=>{await home.tap(p,"#dawn");await p.waitForSelector("#tales[open]");await p.tap('[data-chapter="'+n+'"]');await home.hero(p);await p.waitForFunction(()=>inspectRun().reading&&inspectRun().shard);await p.locator("#chron-actions button").first().tap();await p.waitForFunction(()=>!inspectRun().reading);await calm(p)};
 // Walk to wherever the arrow points, as a player who follows it would.
 const follow=(p,n)=>p.evaluate(async n=>{const g=inspectRun(),s=g.shard,end=performance.now()+20000;while(s.road&&s.index<n){if(performance.now()>end)throw Error("stuck at "+s.index);g.pilot().pos.copy(s.steps[s.index].p);await new Promise(requestAnimationFrame)}},n);
 const inside=async(p,sel,w,h)=>{const b=await p.locator(sel).boundingBox();assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=w+1&&b.y+b.height<=h+1,sel+" "+JSON.stringify(b));return b};
 const apart=(a,b)=>a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1;
 const fps=p=>p.evaluate(()=>new Promise(ok=>{let n=0,t=performance.now();const f=()=>{if(++n<40)requestAnimationFrame(f);else ok(Math.round(40000/(performance.now()-t)))};f()}));

 const chapter=(n,w,h,lang)=>async()=>{
  const p=await open(w,h,lang,n),tag=n+"-"+w+"-"+lang;await start(p,n);
  const kinds=await p.evaluate(()=>inspectRun().shard.steps.map(s=>s.kind));assert.ok(kinds.includes(["carry","aim","escort","portal"][n-1]),kinds.join());
  await follow(p,2);
  // Stand a little before the goal to see the task itself.
  await p.evaluate(()=>{const g=inspectRun(),s=g.shard,a=s.steps[1].home,b=s.steps[2].p;g.pilot().pos.lerpVectors(a,b,.62)});await p.waitForTimeout(450);
  right(await p.textContent("#quest b"),lang);await inside(p,"#quest",w,h);assert.ok(await p.isVisible("#quest .quest-saved"),"the milestone flag");await shot(p,"road-"+tag);
  // The chapter is lost here. The button says so and goes back to this very stop.
  await p.evaluate(()=>{window.fragile=true;inspectRun().defeatHero()});await p.waitForSelector("#end.on");await p.waitForSelector("#replay-chapter:visible");
  right((await p.textContent("#again")).replace(/[\d/]/g,""),lang);right(await p.textContent("#replay-chapter"),lang);assert.match(await p.textContent("#again"),/2\/5/);
  for(const id of ["#again","#replay-chapter"]){await p.locator(id).scrollIntoViewIfNeeded();const b=await inside(p,id,w,h);assert.ok(b.height>=44,id)}
  await shot(p,"lost-"+tag);await p.tap("#again");await p.waitForFunction(()=>inspectRun().mode==="playing"&&inspectRun().shard.index===2);assert.equal(await p.evaluate(()=>inspectRun().reading),false);
  await p.evaluate(()=>{window.fragile=false});await follow(p,5);await p.waitForFunction(()=>!inspectRun().shard.road);
  if(n===3)await p.evaluate(()=>{const g=inspectRun();g.challenge.elapsed=13.99});
  if(n%2){await p.waitForSelector("#chronicle[open]");await p.locator("#chron-actions button").first().tap()}
  // The mirror guardian still offers friendship to whoever found the memory. Here it is a duel.
  const refuse=async()=>{if(n===2&&await p.evaluate(()=>inspectRun().shard.found)){await p.waitForSelector("#chronicle[open]");assert.equal(await p.locator("#chron-actions button").count(),2);await p.locator("#chron-actions button").nth(1).tap()}};await refuse();
  await p.waitForFunction(()=>inspectRun().phase==="boss"&&inspectRun().shard.arena?.now&&!inspectRun().reading);
  assert.equal(await p.evaluate(()=>inspectRun().shard.arena.kind),["lamps","mirrors","crystal","eclipse"][n-1]);
  await p.evaluate(()=>{const b=inspectRun().shard.arena.boss;b.hp=b.maxHp=1e5});await p.waitForTimeout(700);await p.waitForSelector("#quest:visible");right((await p.textContent("#quest b")).replace(/[\d/%]/g,""),lang);
  const card=await inside(p,"#quest",w,h),bar=await p.locator("#boss").boundingBox(),more=await p.locator("#hud-more").boundingBox();assert.ok(apart(card,bar),"card and health bar "+JSON.stringify([card,bar]));assert.ok(apart(card,more));
  await shot(p,"arena-"+tag);const rate=await fps(p);console.log(tag,"frames/s",rate);
  // Lose in the arena: the retry opens in the arena again.
  await p.evaluate(()=>{window.fragile=true;inspectRun().defeatHero()});await p.waitForSelector("#end.on");await p.tap("#again");await p.waitForFunction(()=>inspectRun().mode==="playing"&&inspectRun().phase==="boss"&&inspectRun().shard.arena);await refuse();await p.evaluate(()=>{window.fragile=false});
  // Follow the goal until the guardian is exposed.
  if(n===3)await p.evaluate(()=>{inspectRun().shard.arena.pulse=8});
  await p.evaluate(async()=>{const g=inspectRun(),a=g.shard.arena,b=a.boss,end=performance.now()+25000;b.hp=b.maxHp=1e5;while(!(b.exposed>g.simClock)){if(performance.now()>end)throw Error("never exposed");if(a.now)g.pilot().pos.copy(a.now.p);await new Promise(requestAnimationFrame)}});await shot(p,"open-"+tag);
  if(n===3){
   // Half its life gone while it is open: the shield rises and the card asks for the shield, not the boss.
   await p.evaluate(()=>{const b=inspectRun().shard.arena.boss;b.stagger=b.broken=0;b.hp=b.maxHp*.49});
   for(let left=3;left;left--){
    await p.waitForFunction(k=>{const g=inspectRun(),a=g.shard.arena;return a.boss.shields===k&&a.now?.icon==="shards"},left);await p.waitForTimeout(350);
    const words=await p.textContent("#quest b");assert.ok(words.includes((4-left)+"/3")&&words.includes(lang==="ar"?"الدرع":"shield"),words);await inside(p,"#quest",w,h);if(left===3)await shot(p,"shield-"+tag);
    assert.deepEqual(await p.evaluate(()=>{const g=inspectRun(),a=g.shard.arena,b=a.boss,hp=b.hp,open=b.exposed>g.simClock;hit(b,500);const node=g.enemies.find(e=>e.alive&&e.anchor===b&&e.pos===a.now.p);if(node)hit(node,500);return [open,b.hp===hp,!!node]}),[false,true,true]);
   }
   await p.waitForFunction(()=>{const g=inspectRun(),a=g.shard.arena;return a.boss.shields===0&&a.boss.exposed>g.simClock&&a.now?.p===a.boss.pos});
  }
  if(n===4){
   await p.evaluate(()=>{const g=inspectRun(),b=g.shard.arena.boss;window.day=g.scene.background.getHex();b.exposed=0;b.hp=b.maxHp*.3});await p.waitForFunction(()=>inspectRun().shard.arena.phase===2);await p.waitForTimeout(900);await shot(p,"chains-"+tag);
   // However hard the blow, the chains keep the guardian standing in the dark.
   assert.deepEqual(await p.evaluate(()=>{const g=inspectRun(),b=g.shard.arena.boss;for(let i=0;i<6;i++)hit(b,1e6);return [g.phase,b.alive,b.hp>0,g.scene.background.getHex()!==day]}),["boss",true,true,true]);
   await p.evaluate(async()=>{const g=inspectRun(),a=window.arena=g.shard.arena,end=performance.now()+25000;while(a.boss.chained){if(performance.now()>end)throw Error("chains never broke");if(a.now)g.pilot().pos.copy(a.now.p);await new Promise(requestAnimationFrame)}});
   assert.ok(await p.evaluate(()=>arena.posts.every(m=>m.on&&!m.link.visible)));
  }
  // Free the guardian: chains, sun and words first, the scene after them.
  await p.evaluate(()=>{const g=inspectRun(),b=g.shard.arena.boss;for(let i=0;i<8&&g.phase==="boss";i++)hit(b,1e6);if(g.phase!=="celebrate")throw Error("still standing")});
  await p.waitForSelector("#freed.open");assert.equal(await p.isVisible("#chronicle"),false);assert.ok(await p.evaluate(()=>inspectRun().shard.freed.links>=8));
  assert.equal(await p.locator("#freed .sun-part.lit").count(),n);assert.ok(await p.isVisible("#freed .hero-face"));if(n===4)assert.ok(await p.evaluate(()=>inspectRun().scene.background.getHex()===day&&[...arena.posts,...arena.portals,...arena.zones].every(m=>!m.ring.parent&&!m.art?.parent&&!m.link?.parent)),"daylight and an empty field");
  right((await p.textContent("#freed b")),lang);right((await p.textContent("#freed small")).replace(/[\d/·]/g,""),lang);await inside(p,"#freed",w,h);
  await p.waitForTimeout(500);await shot(p,"freed-"+tag);
  await p.waitForSelector("#chronicle[open]");assert.equal(await p.isVisible("#freed"),false);
  if(n===4)await p.locator("#chron-actions button").first().tap();
  assert.equal(await p.evaluate(()=>inspectRun().account.state.cleared),n);assert.equal(await p.evaluate(()=>inspectRun().account.path(inspectRun().wave)),0);
  // Home again: the same piece shines there.
  await p.evaluate(()=>document.getElementById("chronicle").close());await p.evaluate(()=>document.getElementById("retitle").click());await p.waitForSelector("#title.on");
  await p.waitForFunction(n=>document.querySelectorAll("#dawn .sun-part.lit").length===n,n);await p.context().close();
 };
 const milestone=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;assert.match(await p.textContent(".home .build-badge"),/^v\d+\.\d+\.\d+(-[a-z]+)?$/);await start(p,1);
  assert.match(await p.textContent("#hud-more .build-badge"),/^v\d+\.\d+\.\d+(-[a-z]+)?$/);const badge=await inside(p,"#hud-more .build-badge",w,h);assert.ok(await p.isVisible("#hud-more .build-badge")&&badge.y<h/2);
  await follow(p,3);await p.reload();await p.waitForSelector("#start:enabled",{state:"attached"});
  // Closing the app keeps the place: the chapter card carries a flag and asks.
  await home.tap(p,"#dawn");await p.waitForSelector("#tales[open]");assert.equal(await p.getAttribute('[data-chapter="1"]',"data-kept"),"3");await shot(p,"kept-"+tag);
  await p.tap('[data-chapter="1"]');await p.waitForSelector("#chronicle[open]");assert.equal(await p.locator("#chron-actions button").count(),3);await shot(p,"ask-"+tag);
  await p.locator("#chron-actions button").first().tap();await home.hero(p);await p.waitForFunction(()=>inspectRun().shard?.index===3&&inspectRun().mode==="playing");
  await p.evaluate(()=>document.getElementById("retitle").click());await p.waitForSelector("#title.on");await home.tap(p,"#dawn");await p.tap('[data-chapter="1"]');await p.locator("#chron-actions button").nth(1).tap();await home.hero(p);
  await p.waitForFunction(()=>inspectRun().shard?.index===0&&inspectRun().reading);await p.context().close();
 };
 // Replaying an old chapter leaves the milestone of a later one alone.
 const apartPlaces=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang,4);await p.evaluate(()=>{if(!inspectRun().account.trail(4,5))throw Error("not kept")});await start(p,1);await follow(p,1);
  await p.reload();await p.waitForSelector("#start:enabled",{state:"attached"});await home.tap(p,"#dawn");await p.waitForSelector("#tales[open]");
  assert.deepEqual(await p.evaluate(()=>[1,2,3,4].map(n=>document.querySelector('[data-chapter="'+n+'"]').dataset.kept??null)),["1",null,null,"5"]);
  await shot(p,"places-"+w+"-"+lang);await p.context().close();
 };
 // A device that refuses the save: the place is still offered, but nothing ever claims to be saved.
 const refused=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang;await start(p,1);
  await p.evaluate(()=>{const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith("wahaj-expedition"))throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)}});
  await follow(p,2);await p.waitForTimeout(300);assert.ok(await p.isVisible("#quest"));assert.equal(await p.isVisible("#quest .quest-saved"),false);
  await p.evaluate(()=>{window.fragile=true;inspectRun().defeatHero()});await p.waitForSelector("#end.on");
  const again=await p.textContent("#again");right(again.replace(/[\d/]/g,""),lang);assert.ok(again.includes(lang==="ar"?"لم يُحفظ":"not saved"),again);await p.locator("#again").scrollIntoViewIfNeeded();await inside(p,"#again",w,h);await shot(p,"refused-"+tag);
  await p.tap("#again");await p.waitForFunction(()=>inspectRun().mode==="playing"&&inspectRun().shard.index===2);await p.waitForTimeout(400);
  assert.ok(await p.isVisible("#quest"));assert.equal(await p.isVisible("#quest .quest-saved"),false,"a retry saves nothing");
  await p.evaluate(()=>document.getElementById("retitle").click());await p.waitForSelector("#title.on");await home.tap(p,"#dawn");await p.waitForSelector("#tales[open]");
  assert.equal(await p.getAttribute('[data-chapter="1"]',"data-kept"),"2");assert.equal(await p.locator('[data-chapter="1"] .tale-kept').count(),0);
  await p.reload();await p.waitForSelector("#start:enabled",{state:"attached"});await home.tap(p,"#dawn");await p.waitForSelector("#tales[open]");assert.equal(await p.getAttribute('[data-chapter="1"]',"data-kept"),null);await p.context().close();
 };
 const squad=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing");
  const sample=()=>p.evaluate(()=>{const g=inspectRun(),roll=g.compositionRoll,wave=g.wave;g.wave=20;g.squadPlan=null;g.compositionRoll=()=>.99;const u=g.spawnEnemy("brute",2,2),out=[u.maxHp,g.threat(100),g.goalFor(20)];u.alive=false;u.remove=true;g.compositionRoll=roll;g.wave=wave;return out});
  assert.deepEqual(await sample(),[SOLO20.brute,SOLO20.hit,SOLO20.goal],"solo is untouched");
  await p.evaluate(()=>document.getElementById("retitle").click());await p.waitForSelector("#title.on");
  await home.tap(p,"#open-room");await home.lead(p);await p.tap("#pick-random");await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForSelector("body.coop #btn-light");await p.waitForFunction(()=>inspectRun().party?.bots);
  const [hp,hit]=await p.evaluate(()=>{const g=inspectRun(),t=g.party;g.wave=20;const f=t.pressure();const u={enemyKind:"boss",speed:1,hp:1000,maxHp:1000};t.scaleEnemy(u);const online=t.bots;t.bots=false;const v={enemyKind:"boss",speed:1,hp:1000,maxHp:1000};t.scaleEnemy(v);const low=g.threat(100);t.bots=online;return [u.maxHp/v.maxHp,g.threat(100)/low,f]});
  assert.ok(hp>1.35&&hit>1.15,hp+" "+hit);await p.context().close();
 };
 const SOLO20={brute:622,hit:221,goal:48};
 try{
  const jobs=[chapter(1,844,390,"ar"),chapter(2,844,390,"en"),chapter(3,390,844,"ar"),chapter(4,1180,820,"en"),milestone(844,390,"ar"),milestone(390,844,"en"),chapter(2,390,844,"ar"),chapter(4,844,390,"ar"),squad(844,390,"en"),chapter(1,1180,820,"en"),apartPlaces(844,390,"en"),refused(390,844,"ar"),refused(844,390,"en")];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];assert.ok(todo.length);
  // Three pages at a time keeps the graphics card within reach of real frame rates.
  await Promise.all([0,1,2].map(async()=>{while(todo.length)await todo.shift()().catch(e=>failed.push((e.stack||e.message).slice(0,1200)))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Story variety, milestones, freed guardians and team pressure PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
