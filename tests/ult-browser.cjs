// The ultimate strip, teammate chip, callouts and the boss cheer in a real page, in both languages and on five screens.
// Set ULT_DIR to keep the pictures. "node tests/ult-browser.cjs 1/3" runs one third, so the parts can run side by side.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 const {calls,cheers,talk}=await import("../assets/hype.js"),said=(list,lang)=>list.map(x=>x[lang==="ar"?0:1]);
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang,reducedMotion="no-preference")=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});return p;
 };
 const solo=async p=>{await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing")};
 const bots=async p=>{
  await home.tap(p,"#open-room");await home.lead(p);
  // A fixed team.
  for(const job of ["mage","archer","ninja"])await p.tap('#pick-grid [data-hero="'+job+'"]');await p.tap("#pick-go");
  if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForSelector("body.coop #btn-light");await p.waitForFunction(()=>window.inspectRun&&inspectRun().party);
 };
 const calm=p=>p.evaluate(()=>{const g=inspectRun();for(const h of g.party?g.party.players.map(x=>x.hero):[g.active()])h.hp=h.maxHp=99999;if(g.party)for(const x of g.party.players.slice(1)){x.controller.ultCharge[0]=0;x.controller.tickUltimate=()=>{}}});
 // Fire, then stop the strip part way so it can be measured.
 const fire=(p,at=420)=>p.evaluate(at=>{
  const g=inspectRun();g.stormT=0;g.ultCharge[0]=100;g.nextHype=0;g.tryUlt(0);
  const strip=document.getElementById("ult-cutin"),moves=strip.getAnimations({subtree:true});
  for(const a of moves){a.pause();a.currentTime=at}window.moves=moves;
  const box=e=>{const r=e.getBoundingClientRect();return {id:e.id||e.className,l:r.left,t:r.top,r:r.right,b:r.bottom}};
  const seen=[...document.querySelectorAll("#boss.on,#btn-light,#btn-dodge,#btn-skill,#btn-second,.ult-btn,#btn-pause,#heroplate")].filter(e=>e.offsetWidth).map(box);
  const words=strip.querySelector(".cut-words b"),hole=strip.querySelector(".cut-words");
  return {hidden:strip.hidden,strip:box(strip),parts:[...strip.children].map(box),seen,name:words.textContent,fits:words.scrollWidth<=words.clientWidth+1&&words.offsetHeight<=hole.clientHeight+2,
   length:Math.max(...moves.map(a=>a.effect.getTiming().duration)),touch:getComputedStyle(strip).pointerEvents,dir:getComputedStyle(strip).direction,moves:moves.length,
   props:[...new Set(moves.flatMap(a=>a.effect.getKeyframes().flatMap(Object.keys)))].filter(k=>!["offset","computedOffset","easing","composite"].includes(k)),on:[innerWidth,innerHeight]};
 },at);
 const free=p=>p.evaluate(()=>{for(const a of window.moves)a.play()});
 const shot=(p,name)=>process.env.ULT_DIR?p.screenshot({path:process.env.ULT_DIR+"/"+name+".png"}):null;
 const cross=(a,b)=>a.l<b.r-1&&a.r>b.l+1&&a.t<b.b-1&&a.b>b.t+1;

 const strip=(w,h,lang,mode)=>async()=>{
  const p=await open(w,h,lang),at=[mode,w+"x"+h,lang].join("-");await (mode==="team"?bots:solo)(p);await calm(p);
  for(const boss of [false,true]){
   if(boss){await p.evaluate(()=>{const g=inspectRun();g.stormT=0;g.beginBoss();for(const b of g.enemies)b.hp=b.maxHp=1e6;g.combo=12;g.rageT=5});await p.waitForSelector("#boss.on");await p.waitForTimeout(300)}
   const r=await fire(p);
   await p.waitForTimeout(120);await shot(p,at+(boss?"-boss":""));
   assert.equal(r.hidden,false,at);assert.equal(r.touch,"none");assert.equal(r.dir,lang==="ar"?"rtl":"ltr");assert.ok(r.length>=750&&r.length<=950);
   assert.deepEqual(r.props.sort(),["opacity","transform"],"only cheap properties move");
   for(const part of r.parts){
    assert.ok(part.l>=-8&&part.r<=r.on[0]+8&&part.t>=0,at+" off screen "+JSON.stringify(part));
    for(const s of r.seen)assert.ok(!cross(part,s),at+(boss?" boss ":" ")+JSON.stringify([part,s]));
   }
   assert.ok(r.strip.t<r.on[1]*.4,at+" stays high "+r.strip.t);assert.ok(r.fits,at+" name fits: "+r.name);
   await p.waitForFunction(()=>!document.getElementById("banner").classList.contains("on")||!(inspectRun().cutT>0));
   await free(p);await p.waitForFunction(()=>document.getElementById("ult-cutin").hidden);
  }
  await p.context().close();
 };
 const names=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await solo(p);
  const bad=await p.evaluate(async()=>{
   const {classes}=await import("./assets/embers.js"),{seals}=await import("./assets/marks.js"),{en}=await import("./assets/locale.js"),{impacts}=await import("./assets/hype.js"),g=inspectRun(),out=[];
   const arts=Object.fromEntries((await Promise.all(Object.keys(impacts).map(async k=>{g.loadout=[k];g.syncHud();return [k,g.hud.ults[0].id===k&&!Object.values(seals).some(s=>s.includes(g.hud.ults[0].name))?g.hud.ults[0].name:""]}))));g.loadout=[classes[g.active().job].ult];
   const el=document.getElementById("ult-cutin");
   const look=(tag)=>{const b=el.querySelector(".cut-words b"),box=el.querySelector(".cut-words"),em=el.querySelector(".cut-boom em"),burst=el.querySelector(".cut-boom");if(b.scrollWidth>b.clientWidth+1||b.offsetHeight>box.clientHeight+2||em.offsetWidth>burst.clientWidth)out.push([tag,b.textContent,em.textContent,em.offsetWidth,burst.clientWidth])};
   for(const [job,c] of Object.entries(classes)){g.onUltimate({own:true,index:0,job,kind:c.ult,native:true,name:seals[job][en?1:0]});look(job)}
   for(const kind of Object.keys(impacts)){g.onUltimate({own:true,index:0,job:"mage",kind,native:false,name:arts[kind]||kind});look(kind)}
   return out;
  });
  assert.deepEqual(bad,[],w+lang);await p.context().close();
 };
 const team=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),at="hype-"+w+"-"+lang;await bots(p);await calm(p);
  // Only the second bot may fire here, so no other chip can take its place. No boss may arrive: teammates give up their callouts for it.
  await p.evaluate(()=>{const g=inspectRun();for(const i of [1,3])g.party.players[i].controller.tryUlt=()=>{};g.fillMobs=()=>{};g.killGoal=1e9;g.stormT=0;g.ultCharge[0]=100;g.nextHype=0;g.hypeRandom=()=>.3;const say=g.onHype;window.answered=[];g.onHype=x=>{answered.push([x.text,g.simClock,x.unit.job]);say(x)};window.castAt=g.simClock;g.tryUlt(0)});
  // Two answers with different words, one after the other, and both after the player's own shout.
  await p.waitForFunction(()=>answered.length===2);await p.waitForSelector(".team-say:not([hidden])");await shot(p,at);
  const got=await p.evaluate(()=>({answered,castAt}));assert.ok(got.answered.every(x=>said(calls,lang).includes(x[0])));assert.equal(new Set(got.answered.map(x=>x[0])).size,2);assert.equal(new Set(got.answered.map(x=>x[2])).size,2);
  assert.ok(got.answered[0][1]>=got.castAt+talk.ult&&got.answered[1][1]>=got.answered[0][1]+talk.call,JSON.stringify(got));
  // Measured without callouts: the chip steps aside for those, and v14-batch3-browser.cjs checks that meeting.
  await p.waitForFunction(()=>!document.querySelector(".team-say:not([hidden])"));
  // A bot's ultimate while the strip is up waits for it, then shows only a chip.
  const both=await p.evaluate(()=>{const g=inspectRun();g.stormT=0;g.ultCharge[0]=100;g.tryUlt(0);const c=g.party.players[2].controller;c.stormT=0;c.ultCharge[0]=100;c.tryUlt(0);return [document.getElementById("ult-cutin").hidden,document.getElementById("ult-chip").hidden]});
  assert.deepEqual(both,[false,true]);
  await p.waitForFunction(()=>document.getElementById("ult-cutin").hidden&&!document.getElementById("ult-chip").hidden);
  // Hold it part way, or a slow machine measures it after it has gone.
  await p.evaluate(()=>{const [a]=document.getElementById("ult-chip").getAnimations();a.pause();a.currentTime=400});await p.waitForTimeout(250);await shot(p,at+"-chip");
  const c=await p.evaluate(()=>{const b=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}},chip=document.getElementById("ult-chip");
   return {chip:b(chip),row:b(document.querySelector('.team-member[data-slot="2"]')),others:[...document.querySelectorAll("#boss.on,#actions .act,.ult-btn,#coop-hud")].filter(e=>e.offsetWidth).map(b),w:innerWidth}});
  assert.ok(c.chip.l>=0&&c.chip.r<=c.w&&c.chip.r-c.chip.l<c.w*.46&&Math.abs((c.chip.t+c.chip.b)-(c.row.t+c.row.b))<4,JSON.stringify(c));
  assert.ok(c.others.every(o=>!cross(c.chip,o)),JSON.stringify(c));
  await p.evaluate(()=>document.getElementById("ult-chip").getAnimations()[0].play());await p.waitForFunction(()=>document.getElementById("ult-chip").hidden);
  await p.context().close();
 };
 // The player's last blow is cheered by the whole living team; a bot's is met with silence.
 const cheer=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await bots(p);await calm(p);
  const beat=slot=>p.evaluate(slot=>{
   const g=inspectRun(),t=g.party,who=t.players[slot];g.hypes=[];g.beginBoss();for(const e of g.enemies)if(e.enemyKind!=="boss")e.alive=false;
   const boss=g.enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");boss.hp=1;
   window.seenCheers=[];if(!window.watchCheers){const real=g.onHype;window.watchCheers=true;g.onHype=say=>{if(say.proud)seenCheers.push([say.text,t.players.findIndex(x=>x.hero===say.unit)]);real(say)}}
   for(let i=0;i<40&&boss.hp>0&&g.phase!=="celebrate";i++)who.controller.damage(boss,99999,who.hero.pos,0,0,3,0,who.hero.accent,null,true,true);
   return g.bossKill;
  },slot);
  assert.deepEqual(await beat(2),{index:2,human:false});await p.waitForTimeout(3600);assert.deepEqual(await p.evaluate(()=>seenCheers),[]);assert.equal(await p.locator(".team-say.win:visible").count(),0);
  await p.waitForFunction(()=>inspectRun().phase!=="celebrate"&&inspectRun().mode==="playing",null,{timeout:20000}).catch(()=>{});await p.evaluate(()=>{const g=inspectRun();g.phase==="celebrate"&&(g.phase="hunt")});await calm(p);
  assert.deepEqual(await beat(0),{index:0,human:true});await p.waitForFunction(()=>seenCheers.length===3);await shot(p,"cheer-"+w+"-"+lang);
  const seen=await p.evaluate(()=>seenCheers),lines=said(cheers,lang);
  assert.deepEqual(seen.map(x=>x[1]).sort(),[1,2,3]);assert.equal(new Set(seen.map(x=>x[0])).size,3);assert.ok(seen.every(x=>lines.includes(x[0])),JSON.stringify(seen));
  await p.context().close();
 };
 const still=async()=>{
  const p=await open(844,390,"en","reduce");await solo(p);const r=await fire(p);assert.deepEqual(r.props,["opacity"]);assert.equal(r.moves,1);
  await free(p);await p.waitForFunction(()=>document.getElementById("ult-cutin").hidden);
  // Leaving in the middle of a strip never carries it onto the menu.
  await fire(p);await p.tap("#btn-pause");await p.tap("#retitle");await p.waitForSelector("#title.on");assert.equal(await p.isVisible("#ult-cutin"),false);
  await p.context().close();
 };
 try{
  const jobs=[strip(844,390,"ar","solo"),strip(844,390,"en","team"),strip(640,360,"ar","team"),strip(390,844,"ar","team"),strip(390,844,"en","solo"),strip(1180,820,"en","team"),strip(1180,820,"ar","solo"),strip(360,740,"en","team"),
   names(640,360,"ar"),names(640,360,"en"),names(390,844,"en"),team(844,390,"ar"),team(390,844,"en"),cheer(844,390,"ar"),cheer(390,844,"en"),still];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];assert.ok(todo.length);
  while(todo.length)await Promise.all(todo.splice(0,2).map(f=>f().catch(e=>failed.push((e.stack||e.message).slice(0,1500)))));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Ultimate strip, chip, callouts and cheer PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
