const {chromium}=require("playwright"),assert=require("node:assert/strict");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,what){for(let i=0;i<440;i++){if(fn())return;await sleep(70)}throw Error("Timeout "+what)}
(async()=>{
 const natural=process.argv[4]==="natural";
 const remote=process.argv[2]?.startsWith("https://");
 const rooms=new Map(),server=remote?null:require("../lan.cjs")({rooms});
 if(server)await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const url=remote?process.argv[2]:"http://127.0.0.1:"+server.address().port+"/?debug=1&lightapp=1";
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const pages=[],errors=[],frames=[],count=Number(process.argv[3])||2;
 const all=fn=>Promise.all(pages.map(fn));
 const snap=async name=>pages[0].screenshot({path:"android/build/gear-check/raid-"+name+".png"});
 try{
  for(let i=0;i<count;i++){
   const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
   pages.push(p);frames[i]=[];p.setDefaultTimeout(remote?80000:24000);
   p.on("pageerror",e=>{errors.push(e.message);console.log(e.stack.slice(0,310))});
   p.on("console",m=>{if(m.type()==="error")console.log("error",m.text().slice(0,160))});
   p.on("websocket",ws=>ws.on("framereceived",({payload})=>{
     const f=JSON.parse(payload);if(f.type==="frame")frames[i].push(f);
   }));
   if(!remote)await p.addInitScript(()=>{
     const orig=AudioContext.prototype.createBiquadFilter;
     window.filters=0;
     AudioContext.prototype.createBiquadFilter=function(){window.filters++;return orig.call(this)};
     localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
   });
  }
  await all(async(p,i)=>{
   const response=await p.goto(url);
   assert.equal(response.status(),200);
   if(remote)await p.tap('#language-welcome [data-language="ar"]');
   await p.waitForSelector("#title.on #start:not([disabled])");
   await p.tap('[data-key="'+(natural?"ninja":i===1&&process.argv[4]==="watar"?"watar":["warrior","ninja","mage","heavy"][i])+'"]');
   await p.tap("#power-mode");
   if(i===0)await snap("menu");
   await p.tap("#route-online");
  });
  const host=pages[0];await host.tap("#coop-create");await host.waitForSelector("#coop-code");
  const code=await host.textContent("#coop-code");
  for(const [i,p] of pages.entries())if(i){
   await p.fill("#coop-key",code);await p.tap("#coop-join");await p.waitForSelector("#coop-code");
  }
  await snap("room");
  await all(p=>p.tap("#coop-ready"));
  const room=rooms.get(code);
  if(!remote){
   await until(()=>room.game,"start");
   const g=room.game;assert.ok(room.power);g.trial.encounter.pending=true;
   if(!natural){
     for(const x of g.party.players)x.hero.iFrame=120;
     if(!g.enemies.some(u=>u.hunter)){g.trial.treasure=true;g.fillMobs()}
   }
  }
  await all(p=>p.waitForSelector('body.dedicated #coop-hud[data-preparing="false"]'));
  await all(p=>p.tap("#btn-light"));
  await until(()=>frames.every(a=>a.some(f=>f.power&&f.tick>12)),"simulation");
  await all(async(p,i)=>{
    await p.waitForSelector('#coop-hud[data-remaining="5"] .team-member');
    const slots=await p.locator(".team-member").evaluateAll(rows=>rows.map(r=>Number(r.dataset.slot)));
    assert.deepEqual(slots,pages.map((_,n)=>n).filter(n=>n!==i));
    assert.equal(await p.locator(".team-face[data-number]").count(),count-1);
  });
  console.log("joined",count,"power clients with teammate bars");
  // Warrior and Ninja can both use their second technique without a nearby target.
  if(!natural && !process.argv[4]){
   await Promise.all(pages.slice(0,2).map(p=>p.tap("#btn-second")));
   await until(()=>frames.every(a=>a.some(f=>f.players.slice(0,2).every(x=>x.secondCd>0))),"second skill shared cooldown");
   console.log("PASS synced second skills");
  }
  if(remote){
   if(process.argv[4]==="watar"){
    await sleep(1850);await pages[1].tap("#btn-skill");
    await until(()=>frames.every(a=>a.some(f=>f.events.some(e=>e[0]==="chord"))),"shared chord");
    console.log("PASS Watar chord on both clients");
   }
   await all(p=>p.tap("#btn-dodge"));await sleep(1200);await snap("external");
    assert.ok(frames[0].some(f=>f.tick>0&&frames[1].some(x=>x.tick===f.tick&&x.wave===f.wave)));
    assert.deepEqual(errors,[]);console.log("PASS public tunnel, private power room, movement",frames.map(a=>a.length));return;
  }
  const g=room.game;
  await all(p=>p.waitForSelector("#boss.prize.on"));
  await snap("boss");
  const shared=frames[0].find(f=>f.power.left>0&&frames.every(a=>a.some(x=>x.tick===f.tick)));
  assert.ok(shared);const boss=shared.units.find(u=>u.prize);
  for(const a of frames){
   const frame=a.find(f=>f.tick===shared.tick);
   assert.equal(frame.units.find(u=>u.prize).hp,boss.hp);assert.equal(frame.power.left,shared.power.left);
  }
  if(natural){
   await all(p=>p.keyboard.down("j"));
   await until(()=>g.trial.encounter.won||g.mode==="defeat"||g.trial.time>31,"fight");
   console.log("natural",g.trial.encounter.won,g.trial.time,g.party.players.map(p=>[p.hero.hp,p.contribution]));
   assert.ok(g.trial.encounter.won);
   await all(p=>p.keyboard.up("j"));
   await until(()=>frames.every(a=>a.some(f=>f.events.some(e=>e[0]==="cry"))),"boss cry");
   assert.ok(frames.every(a=>a.some(f=>f.events.some(e=>e[0]==="laugh"))));
   await all(p=>p.waitForFunction(()=>JSON.parse(localStorage.getItem("wahaj-expedition-v1"))?.gear?.hunts===1));
   assert.deepEqual(errors,[]);return;
  }
  await all(p=>p.tap("#btn-skill"));
  await sleep(750);
  const q=g.trial.encounter;
  for(const u of g.enemies)if(u.hunter&&u.alive)g.kill(u);
  assert(q.foe?.alive);g.kill(q.foe);
  await until(()=>room.members.every(m=>m.due.length===0),"loot");
  await all(p=>p.waitForFunction(()=>JSON.parse(localStorage.getItem("wahaj-expedition-v1"))?.gear?.hunts===1));
  const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("wahaj-expedition-v1")).gear);
  const before=await all(read);
  if(count===2){
   const old=room.members[1].socket;old.terminate();
   await until(()=>room.members[1].socket&&room.members[1].socket!==old,"resume");
  }
  for(let i=0;i<20&&g.phase==="hunt";i++){g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.node&&!u.hunter))}
  await all(p=>p.waitForSelector("#round-loot[open]"));
  await snap("payout");
  const bags=await all(read);
  for(const [i,gear] of bags.entries()){
    assert.equal(gear.hunts,1);assert.equal(gear.onlineBest,1);
    assert.equal(Object.keys(gear.deliveries).length,1);assert.ok(gear.deliveries[room.members[i].run]);
    assert.equal(Object.keys(gear.heroes).length,1);
    assert.equal(Object.values(gear.heroes)[0].boxes.length,1);
    assert.equal(Object.values(gear.heroes)[0].items.length,0);
    assert.equal(before[i].hunts,1);
  }
  await all(p=>p.tap("#route-boxes"));
  await all(p=>p.tap("#open-batch"));
  await all(p=>p.waitForSelector(".treasure span"));
  await all(p=>p.tap("#chest-close"));
  await all(p=>p.tap("#round-loot .play-route button:first-child"));
  for(const p of g.party.players)p.hero.hp=p.hero.maxHp*.65;
  await all(p=>p.tap("#route-next"));
  await until(()=>g.wave===2,"advance");
  await all(p=>p.waitForSelector("#round-loot",{state:"hidden"}));
  assert.ok(g.party.players.every(p=>p.hero.bonus.score>100));
  assert.ok(g.party.players.every(p=>Math.abs(p.hero.hp/p.hero.maxHp-.65)<.001));
  await all(p=>p.waitForFunction(()=>document.querySelector('#coop-hud[data-remaining="4"]') &&
    [...document.querySelectorAll('.team-member strong')].every(el=>el.textContent==="65%")));
  await all(p=>p.waitForFunction(()=>document.querySelector("#team-percent").textContent==="65%"));
  await sleep(400);await snap("second");
  console.log("PASS timed boss, personal awards, equip & next",g.party.players.map(p=>p.hero.bonus.score),await all(p=>p.evaluate(()=>window.filters)));
  assert.deepEqual(errors,[]);
 }finally{await b.close();server?.close()}
})().catch(e=>{console.error(e.stack?.slice(0,680));process.exitCode=1});
