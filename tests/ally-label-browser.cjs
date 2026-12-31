// "AI only" on the ally picker: gone everywhere the moment a hero is really unlocked, still there for the closed ones.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[],key="wahaj-expedition-v1";
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const closed=["falcon","tide","madar","mirror","tayf","roots","wameed","archer","dragon","shadow","gunner"];
 // What wins each hero in the saved journey. The first ones leave out the unlock itself, as an interrupted save did.
 const won={falcon:{peak:10},tide:{peak:5},madar:{peak:30},mirror:{cleared:2,chapter:3},tayf:{cleared:3,chapter:4},roots:{cleared:4,chapter:4},wameed:{memories:15},archer:{unlocks:{archer:true}},dragon:{unlocks:{dragon:true}},shadow:{unlocks:{shadow:true}}};
 const open=async lang=>{
  const c=await browser.newContext({viewport:{width:932,height:430},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun);return p;
 };
 const card=job=>'#pick-grid [data-hero="'+job+'"]';
 const look=p=>p.evaluate(()=>{const words=/للبوت|AI only|AI bot only/;return {
  tags:[...document.querySelectorAll("#pick-grid .bot-lock")].map(e=>e.closest("button").dataset.hero),styled:[...document.querySelectorAll("#bot-picker .bot-only")].map(e=>e.dataset.hero),
  spoken:[...document.querySelectorAll("#bot-picker [aria-label],#bot-picker [title]")].filter(e=>words.test(e.getAttribute("aria-label")+e.title)).map(e=>e.dataset.hero),
  slots:[...document.querySelectorAll("#pick-slots .slot")].map(e=>e.textContent),note:document.getElementById("pick-warning").hidden?"":document.getElementById("pick-warning").textContent}});
 for(const lang of ["ar","en"]){
  const p=await open(lang);
  await p.tap("#open-room");await p.tap(card("warrior"));
  let seen=await look(p);assert.deepEqual([...seen.tags].sort(),[...closed].sort(),"closed heroes keep the label");
  await p.tap(card("tide"));seen=await look(p);assert.match(seen.slots.join(),/🔒/);assert.match(seen.note,lang==="ar"?/للبوت فقط/:/AI bot only/);
  if(process.env.BATCH_DIR)await p.screenshot({path:process.env.BATCH_DIR+"/ally-closed-"+lang+".png"});
  await p.tap("#pick-back");await p.tap("#pick-back");
  for(const [i,job] of closed.entries()){
   // Won while this page is open: only the saved journey changes, nothing draws the home screen again.
   await p.evaluate(([key,job,won])=>{
    if(job==="gunner"){inspectRun().gunnerUnlocked=true;return}
    const s={version:1,coins:0,gems:0,daily:{},unlocks:{},...JSON.parse(localStorage[key]||"{}")};
    for(const [k,v] of Object.entries(won))s[k]=k==="unlocks"?{...s.unlocks,...v}:Math.max(s[k]||0,v);localStorage[key]=JSON.stringify(s);
   },[key,job,won[job]]);
   await p.tap("#open-room");await p.tap(card(job));
   assert.equal(await p.locator("#unlock-card[open]").count(),0,job+" is not closed");
   assert.equal(await p.locator("#pick-grid .lead").getAttribute("data-hero"),job,job+" leads");
   await p.tap(card(job==="archer"?"mage":"archer"));
   await p.tap("#pick-clear");await p.tap(card("warrior"));await p.tap(card(job));
   seen=await look(p);
   for(const part of ["tags","styled","spoken"])assert.ok(!seen[part].includes(job),job+" "+part);
   assert.ok(!seen.slots.join().includes("🔒"),job+" stands in the team without a lock");assert.equal(seen.note.includes("🔒"),false);
   // `have` counts what else the same task has opened.
   const still=await p.evaluate(async list=>{const {available}=await import("/assets/progression.js");return list.filter(j=>!available(inspectRun(),j))},closed);
   assert.deepEqual([...seen.tags].sort(),still.sort(),"the others keep it");assert.ok(!still.includes(job));
   if(i<closed.length-1){await p.tap("#pick-back");await p.tap("#pick-back")}
  }
  assert.deepEqual((await look(p)).tags,[]);
  if(process.env.BATCH_DIR)await p.screenshot({path:process.env.BATCH_DIR+"/ally-open-"+lang+".png"});
  // Such an ally is taken over in the fight like any other.
  await p.tap("#pick-go");await p.waitForFunction(()=>inspectRun().mode==="playing");
  assert.equal(await p.evaluate(async()=>{const {available}=await import("/assets/progression.js"),g=inspectRun();return available(g,g.party.players[1].hero.job)}),true);
  await p.context().close();
 }
 assert.deepEqual(errors,[]);console.log("PASS the ally label leaves every unlocked hero, in both languages");await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
