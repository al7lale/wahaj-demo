// Five lights for five strikes, and taking over a teammate, in a real page: both languages, phones and a tablet.
// Set BATCH_DIR to keep the pictures. "node tests/v13-batch2-browser.cjs 1/2" runs one half.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});return p;
 };
 const bots=async p=>{
  await home.tap(p,"#open-room");await p.tap("#pick-next");// Heroes a new player owns: only those can be taken over.
  for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  for(const job of ["ninja","mage","heavy"])await p.tap('#pick-grid [data-hero="'+job+'"]');
  await p.tap("#pick-go");
  if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForSelector("body.coop #btn-light");await p.waitForFunction(()=>window.inspectRun&&inspectRun().party);
 };
 // Nobody dies by accident and no round ends in the middle of a check.
 const calm=p=>p.evaluate(()=>{const g=inspectRun();setInterval(()=>{for(const e of g.enemies)if(e.team!=="ally")e.hp=e.maxHp=1e6;for(const h of [g.active(),...g.remoteFighters.map(x=>x.hero)])if(h.alive&&!h.held){h.maxHp=9999;h.hp=9999}},40)});
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".png"}):null;
 const cross=(a,b)=>a.l<b.r-1&&a.r>b.l+1&&a.t<b.b-1&&a.b>b.t+1;
 const boxes=p=>p.evaluate(()=>{
  const box=e=>{const r=e.getBoundingClientRect();return {id:e.id||e.className,l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
  return {bar:[...document.querySelectorAll("#takeover button,.take-title")].filter(e=>e.offsetWidth).map(box),others:[...document.querySelectorAll("#actions .act,.ult-btn,#boss.on,#heroplate,#coop-hud,#btn-pause")].filter(e=>e.offsetWidth).map(box),
   dir:getComputedStyle(document.getElementById("takeover")).direction,on:[innerWidth,innerHeight]};
 });

 const strikes=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&__WAHAJ.mode==="playing");await calm(p);
  assert.equal(await p.locator("#combo-pips s").count(),5);assert.equal(await p.locator("#combo-pips .lit").count(),0);
  await p.evaluate(()=>{const g=inspectRun();window.pipLog=[];window.swings=new Set;const look=()=>{g.active().iFrame=1;const n=document.querySelectorAll("#combo-pips .lit").length,s=g.active().swing;if(pipLog.at(-1)!==n)pipLog.push(n);if(s)swings.add(s.step+s.name);requestAnimationFrame(look)};look()});
  const b=await p.locator("#btn-light").boundingBox(),touch=await p.context().newCDPSession(p),at=[{x:b.x+b.width/2,y:b.y+b.height/2}];
  await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:at});
  await p.waitForFunction(()=>pipLog.filter(n=>n===5).length>=2);
  await p.waitForFunction(()=>document.querySelectorAll("#combo-pips .lit").length===5);await shot(p,"pips-"+w+"-"+lang);
  await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const {log,names}=await p.evaluate(()=>({log:pipLog,names:[...swings]}));
  assert.equal(names.length,5,names.join());for(let n=1;n<=5;n++)assert.ok(log.includes(n),"light "+n+" in "+log);
  await p.waitForFunction(()=>document.querySelectorAll("#combo-pips .lit").length===0);
  const pips=await p.evaluate(()=>[...document.querySelectorAll("#combo-pips s")].map(e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}}));
  pips.forEach((a,i)=>{assert.ok(a.l>=0&&a.r<=w&&a.t>=0&&a.b<=h);for(const c of pips.slice(i+1))assert.ok(!cross(a,c),"lights keep apart")});
  assert.ok(lang==="ar"?pips[0].l>pips[4].l:pips[0].l<pips[4].l,"they fill in reading order");
  await p.context().close();
 };

 const fall=p=>p.evaluate(()=>{const g=inspectRun(),h=g.active();h.hp=0;h.alive=false;g.party.players[0].rescued=true});
 const steer=p=>p.evaluate(()=>inspectRun().party.steer);
 const takeover=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),at="takeover-"+w+"-"+lang;await bots(p);await calm(p);assert.equal(await p.isVisible("#takeover"),false);
  // Freeze the countdown so the choice itself can be looked at.
  await p.evaluate(()=>{const t=inspectRun().party;Object.defineProperty(t,"waitT",{get:()=>0,set(){},configurable:true})});
  await fall(p);await p.waitForSelector("#takeover:visible");assert.equal(await p.locator("#takeover .take-face .hero-face").count(),3);await p.waitForTimeout(200);await shot(p,at+"-choose");
  const b=await boxes(p);assert.equal(b.dir,lang==="ar"?"rtl":"ltr");
  for(const x of b.bar){
   if(x.id!=="take-title")assert.ok(x.w>=48&&x.h>=48,JSON.stringify(x));assert.ok(x.l>=0&&x.t>=0&&x.r<=b.on[0]&&x.b<=b.on[1],at+" on screen "+JSON.stringify(x));
   for(const o of b.others)assert.ok(!cross(x,o),at+" "+JSON.stringify([x,o]));
  }
  const words=await p.locator(".take-title b").textContent();assert.match(words,lang==="ar"?/[\u0600-\u06ff]/:/^[A-Za-z !]+$/);
  // One tap.
  await p.tap('#takeover [data-slot="2"]');assert.equal(await steer(p),2);
  await p.evaluate(()=>{const g=inspectRun(),x=g.party.players[2];x.hero.held=true;x.hero.hp=1234;x.controller.ultCharge[0]=37});
  await p.waitForFunction(()=>inspectRun().hud.heroHp<=1234&&inspectRun().hud.ults[0].charge>=37&&inspectRun().hud.ults[0].charge<100);
  assert.equal(await p.getAttribute('#takeover [data-slot="2"]',"aria-pressed"),"true");
  const look=await p.evaluate(()=>{const g=inspectRun();return {pilot:g.pilot()===g.party.players[2].hero,name:document.getElementById("heroName").textContent,job:g.pilot().job}});assert.ok(look.pilot);assert.ok(look.name);
  // The stick, the buttons and the camera follow the body.
  await p.evaluate(()=>{const g=inspectRun(),h=g.pilot();h.hp=h.maxHp;h.held=false;h.pos.set(0,0,0);window.from=h.pos.clone()});
  await p.keyboard.down("d");await p.waitForFunction(()=>inspectRun().pilot().pos.distanceTo(from)>2);await p.keyboard.up("d");
  await p.evaluate(()=>{const g=inspectRun();window.lit=new Set;const see=()=>{g.pilot().iFrame=1;lit.add(document.querySelectorAll("#combo-pips .lit").length);requestAnimationFrame(see)};see()});
  await p.keyboard.down("j");await p.waitForFunction(()=>[1,2,3,4,5].every(n=>lit.has(n)));await p.keyboard.up("j");await p.waitForTimeout(500);
  await shot(p,at+"-steer");
  await p.evaluate(()=>{const g=inspectRun(),c=g.helm();c.stormT=0;c.ultCharge[0]=100;c.nextHype=0;g.nextHype=0;g.pilot().anim="idle";g.pilot().swing=null});
  await p.waitForSelector(".ult-btn.ready");await p.tap(".ult-btn");await p.waitForSelector("#ult-cutin:visible");assert.ok(await p.evaluate(()=>inspectRun().helm().stormT>0));
  // Round the living with the switch button, and by portrait.
  await p.tap("#takeover .take-next");assert.equal(await steer(p),3);await p.tap('#takeover [data-slot="1"]');assert.equal(await steer(p),1);
  // The one being played falls: the other two are offered, and waiting is enough.
  await p.evaluate(()=>{const t=inspectRun().party;delete t.waitT;t.waitT=0;const h=t.players[1].hero;h.hp=0;h.alive=false;t.players[1].rescued=true});
  await p.waitForFunction(()=>inspectRun().party.steer===null);
  // The bar is drawn at most every 32 ms, a little after the rules change.
  await p.waitForFunction(()=>[...document.querySelectorAll("#takeover [data-slot]")].filter(e=>e.offsetWidth).length===2);
  await p.waitForFunction(()=>inspectRun().party.steer>1);
  // Nobody may simply pick the hero up. The boss of the milestone round falls, and control comes home.
  assert.equal(await p.evaluate(()=>{const t=inspectRun().party;return t.rescue(t.players[0],t.lead)}),false);assert.ok(await steer(p)>1);
  await p.evaluate(()=>{const g=inspectRun();g.wave=5;g.applyRound(5);g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);b.shields=0;g.kill(b,g.pilot())});
  await p.waitForFunction(()=>inspectRun().party.steer===null);await p.waitForSelector("#takeover",{state:"hidden"});
  // calm() refills health between frames, so the screen may be one frame behind. It has to catch up.
  await p.waitForFunction(()=>{const g=inspectRun();return g.pilot()===g.active()&&g.active().alive&&g.hud.heroHp===g.active().hp&&!g.active().teammate});
  // The victory pause ends first: during it nobody is offered, and the round change lifts the team.
  await p.waitForFunction(()=>{const g=inspectRun();return g.wave===6&&g.phase!=="celebrate"});
  // A new run in the same party clears it too.
  await fall(p);await p.waitForSelector("#takeover:visible");await p.tap('#takeover [data-slot="3"]');assert.equal(await steer(p),3);
  await p.evaluate(()=>inspectRun().startRun());await p.waitForSelector("#takeover",{state:"hidden"});assert.equal(await steer(p),null);
  assert.ok(await p.evaluate(()=>inspectRun().party.players.every(x=>x.hero.alive&&Number.isFinite(x.hero.pos.x))));
  // Leaving while steering takes nothing along.
  await fall(p);await p.waitForSelector("#takeover:visible");await p.tap('#takeover [data-slot="2"]');await p.tap("#btn-pause");await p.waitForSelector("#takeover",{state:"hidden"});
  await p.tap("#retitle");await p.waitForSelector("#title.on");assert.equal(await p.isVisible("#takeover"),false);
  await p.context().close();
 };
 try{
  const jobs=[takeover(844,390,"ar"),strikes(844,390,"en"),takeover(390,844,"en"),strikes(390,844,"ar"),takeover(1180,820,"en"),takeover(640,360,"ar"),takeover(360,740,"ar"),strikes(1180,820,"ar")];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];assert.ok(todo.length);
  while(todo.length)await Promise.all(todo.splice(0,2).map(f=>f().catch(e=>failed.push((e.stack||e.message).slice(0,1500)))));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Five strikes and teammate takeover PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
