// The market end to end: buy with gold, see the gain, wear it into a fight, drink from the belt.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
const key="wahaj-expedition-v1";
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]});
 const errors=[],url="http://127.0.0.1:"+server.address().port+"/?debug=1&seed=23&lang=";
 const open=async(lang,width,height,save)=>{
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:"block"});p.setDefaultTimeout(18000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async route=>{const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")})});
  await p.goto(url+lang);await p.waitForSelector("#start:enabled");
  await p.evaluate(([k,v])=>{localStorage[k]=v;localStorage["wahaj-camera-intro-hidden"]="1"},[key,JSON.stringify({version:1,coins:0,gems:0,unlocks:{},daily:{},...save})]);
  await p.reload();await p.waitForSelector("#start:enabled");return p;
 };
 try{
  const p=await open("en",844,390,{coins:400,gems:33});
  const state=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key);
  await home.tap(p,"#open-market");await p.waitForSelector("#market[open]");
  await p.evaluate(()=>{const g=inspectRun(),play=g.tone;window.notes=0;g.tone=(...a)=>{window.notes++;return play?.(...a)}});
  await p.tap('#market-tabs [data-tab="weapons"]');
  const card=p.locator('.ware[data-ware="gale"]');await card.scrollIntoViewIfNeeded();
  assert.match(await card.innerText(),/Rare[^]*Affordable/);
  assert.doesNotMatch(await p.locator('.ware[data-ware="verdict"]').innerText(),/Affordable/);
  await card.locator("strong").first().tap();
  const attack=await p.locator('#fit-stats [data-stat="atk"]').innerText();assert.match(attack,/\d+\s*→\s*\d+/);
  await p.locator('[data-buy="gale"]').tap();await p.waitForSelector("#market .fanfare",{state:"attached"});
  let s=await state();assert.deepEqual([s.coins,s.gems,s.market.wear.weapon],[250,33,"gale"]);
  assert.match(await p.innerText("#balance"),/250/);assert.ok(await p.evaluate(()=>window.notes>0),"purchase sound");
  await p.tap('#market-tabs [data-tab="potions"]');await p.locator('[data-buy="draught"]').tap();
  await p.tap('#market-tabs [data-tab="style"]');await p.tap('#fashion-tabs [data-slot="aura"]');
  await p.locator('[data-buy="tides"]').scrollIntoViewIfNeeded();await p.locator('[data-buy="tides"]').tap();
  s=await state();assert.deepEqual([s.coins,s.market.stock.draught,s.market.wear.aura],[82,1,"tides"]);
  await p.tap('#market-tabs [data-tab="deals"]');const day=s.market.deals;
  await p.locator("#reroll-deals").scrollIntoViewIfNeeded();await p.tap("#reroll-deals");
  s=await state();assert.equal(s.coins,62);assert.equal(s.market.deals.roll,(day?.roll||0)+1);assert.equal(s.market.deals.list.length,3);
  console.log("PASS gold purchase, before and after stats, celebration, deal refresh");

  await p.reload();await p.waitForSelector("#start:enabled");
  await p.evaluate(()=>{document.getElementById("start").click();document.querySelector('#classes [data-key="warrior"]').click();document.getElementById("hero-go").click()});
  await p.waitForFunction(()=>inspectRun().mode==="playing"&&inspectRun().simClock>.4);
  const rig=await p.evaluate(()=>{const names=[];inspectRun().active().root.traverse(o=>names.push(o.name));return names});
  assert.ok(rig.includes("ware-weapon")&&rig.includes("ware-aura"));
  await p.evaluate(()=>{const h=inspectRun().active();h.iFrame=99;h.hp=20});
  await p.tap('#potion-belt [data-potion="draught"]');
  assert.ok(await p.evaluate(()=>inspectRun().active().hp>40));assert.ok(!(await state()).market.stock.draught);
  // The belt goes quiet while a spirit is being chosen, and the bottle survives.
  await p.evaluate(()=>{const g=inspectRun();g.account.state.coins=40;if(!g.account.market({type:"buy",id:"draught",quote:18}))throw Error("setup");g.debugOpenSoul();g.simClock+=9});
  await p.waitForSelector("#potion-belt.locked");const bottles=(await state()).market.stock.draught;
  assert.ok(await p.locator('#potion-belt [data-potion="draught"]').isDisabled());
  await p.keyboard.press("Digit1");assert.equal((await state()).market.stock.draught,bottles);
  await p.evaluate(()=>inspectRun().chooseSoul(""));await p.waitForSelector("#potion-belt:not(.locked)",{state:"attached"});
  // An open ultimate offer keeps one drawing instead of rebuilding it with every HUD update.
  const redraws=await p.evaluate(async()=>{const g=inspectRun(),wait=ms=>new Promise(ok=>setTimeout(ok,ms));g.offerId="ice";await wait(200);
   const art=document.querySelector("#offer-badge").firstElementChild;await wait(400);const same=art&&art===document.querySelector("#offer-badge").firstElementChild;g.offerId=null;return same});
  assert.equal(redraws,true);
  await p.close();console.log("PASS saved loadout is worn in combat and the belt spends a real bottle");

  // Lobby, market and combat quote one cooldown. Nested windows refresh the market when they close.
  const n=await open("en",844,390,{coins:900,skill:2,market:{own:{sands:true},wear:{relics:["sands",""]}}});
  const cd=await n.evaluate(async()=>{const {sheet}=await import("./assets/wares.js"),g=inspectRun();return sheet(g.account.state,g.discipline,{levels:g.progress.levels}).cd});
  await n.evaluate(()=>document.getElementById("second-name").click());
  assert.ok((await n.locator("#skill-info strong").first().innerText()).includes(" "+cd+"s"));
  await n.evaluate(()=>document.getElementById("skill-info").close());
  await home.tap(n,"#open-market");await n.tap('#market-tabs [data-tab="deals"]');
  assert.ok((await n.locator('#fit-stats [data-stat="cd"]').innerText()).includes(String(cd)));
  await n.getByRole("button",{name:"Open",exact:true}).tap();await n.waitForSelector("#chests[open]");
  await n.locator("#chests .black-list button:enabled").first().tap();
  const left=await n.evaluate(k=>JSON.parse(localStorage[k]).coins,key);assert.ok(left<900);
  await n.tap("#chest-close");await n.waitForSelector("#chests:not([open])",{state:"attached"});
  await n.waitForFunction(v=>document.querySelector("#balance .gold b").textContent===String(v),left);
  assert.match(await n.locator("#shelves h4").nth(1).innerText(),/1\/120/);
  assert.equal(await n.evaluate(c=>[...document.querySelectorAll("#shelves .price:enabled")].every(b=>+b.querySelector("span").textContent<=c),left),true);
  // Rendering the quest list is free. Only a tap on the quoted upgrade spends the saved balance.
  await n.tap("#closet");
  const progress=()=>n.evaluate(k=>{const {coins,weapon,skill}=JSON.parse(localStorage[k]);return [coins,weapon,skill]},key);
  assert.deepEqual(await progress(),[left,0,2]);
  await n.locator("#shelves .row").filter({hasText:"Weapon power"}).locator("button").tap();
  assert.deepEqual(await progress(),[left-50,1,2]);
  await n.locator("#shelves .row").filter({hasText:"Skill speed"}).locator("button").tap();
  assert.deepEqual(await progress(),[left-150,1,3]);
  await n.close();console.log("PASS one cooldown everywhere, market refresh after nested windows");

  for(const [lang,w,h] of [["ar",390,844],["en",390,844],["ar",740,360],["ar",844,390],["ar",915,515],["ar",1180,820]]){
   const q=await open(lang,w,h,{coins:640,gems:120});await home.tap(q,"#open-market");
   assert.equal(await q.evaluate(()=>getComputedStyle(document.getElementById("market")).direction),lang==="ar"?"rtl":"ltr");
   for(const tab of ["weapons","relics","potions","style","deals"]){
    await q.tap('#market-tabs [data-tab="'+tab+'"]');
    const bad=await q.evaluate(()=>{const d=document.getElementById("market").getBoundingClientRect();
     return [...document.querySelectorAll("#market button")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<d.left-1||r.right>d.right+1||r.height<34)}).map(e=>e.id||e.textContent)});
    assert.deepEqual(bad,[],lang+" "+w+" "+tab);
    // Every name is fully inside its card, uncut, on at most two lines.
    const cut=await q.evaluate(()=>[...document.querySelectorAll("#shelves :is(.look,.ware) strong,#fit h3")].filter(e=>{const r=e.getBoundingClientRect(),box=e.closest(".look,.ware,#fit").getBoundingClientRect(),style=getComputedStyle(e);
     return r.width&&(e.scrollWidth>e.clientWidth+1||r.top<box.top||r.bottom>box.bottom+1||style.textOverflow==="ellipsis"||r.height>parseFloat(style.lineHeight)*2+2)}).map(e=>e.textContent));
    assert.deepEqual(cut,[],lang+" "+w+" "+tab+" names");
   }
   await q.close();
  }
  assert.deepEqual(errors,[]);console.log("PASS both languages, phone and tablet layouts, zero errors");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
