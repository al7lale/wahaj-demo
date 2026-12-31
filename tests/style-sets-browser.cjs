const home=require("./home.cjs");
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const server=require("../lan.cjs")();
const key="wahaj-expedition-v1";
const heroes={
 warrior:["sunknight-head-01","sunknight-face-01","ninja-neck_back-01","sunknight-hands-01","ninja-feet-01","sunknight-weapon-01"],
 heavy:["ninja-head-03","ninja-face-07","ninja-neck_back-03","ninja-hands-02","ninja-feet-08","ninja-weapon-04"],
 samurai:["samurai-head-01","samurai-face-01","samurai-neck_back-01","samurai-hands-01","samurai-feet-01","samurai-weapon-01"],
 shadow:["ice-head-02","ice-face-03","ice-neck_back-02","ice-hands-08","ice-feet-01","ice-weapon-01"],
 gunner:["ninja-head-04","ninja-face-04","ninja-neck_back-01","ninja-hands-06","ninja-feet-08","ninja-weapon-04"],
 mage:["ice-head-01","ice-face-01","ice-neck_back-01","ice-hands-01","ice-feet-01","ice-weapon-01"]
};
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]});
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 page.setDefaultTimeout(20000);
 const errors=[],shots="evidence/style-sets";await mkdir(shots,{recursive:true});
 page.on("pageerror",error=>errors.push(error.message));page.on("console",message=>{if(message.type()==="error")errors.push(message.text())});
 await page.route("**/assets/game.js*",async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {").replace("dress(h,fit.suit??","window.inspectStyleHero=h;dress(h,fit.suit??")})});
 const base="http://127.0.0.1:"+server.address().port+"/?debug=1&seed=29";
 const save={version:1,coins:5000,gems:33,unlocks:Object.fromEntries(["warrior","ninja","samurai","mage","lancer","heavy","archer","dragon","shadow","gunner","falcon","roots","tide","mirror","tayf","wameed","madar","watar"].map(job=>[job,true])),daily:{},styleSets:{own:{},wear:{},missions:{}}};
 for(const [job,items] of Object.entries(heroes)){save.styleSets.wear[job]={};for(const id of items){save.styleSets.own[id]=true;save.styleSets.wear[job][id.split("-").slice(1,-1).join("-")]=id}}
 try{
  await page.goto(base+"&lang=en");await page.waitForSelector("#start:enabled");
  await page.evaluate(([k,value])=>{localStorage[k]=JSON.stringify(value);localStorage["wahaj-camera-intro-hidden"]="1";localStorage["wahaj-forge-v1"]="won"},[key,save]);
  await page.reload();await page.waitForSelector("#start:enabled");await home.tap(page,"#open-market");
  assert.equal(await page.locator('#market-tabs [data-tab="sets"]').isVisible(),false);await page.tap("#market-close");
  await page.goto(base+"&lang=en&previewStyleSets=1");await page.waitForSelector("#start:enabled");await home.tap(page,"#open-market");
  await page.tap('#market-tabs [data-tab="sets"]');assert.equal(await page.locator('#market-tabs [data-tab="sets"] .tab-count').innerText(),"240");
  for(const slot of ["head","face","neck_back","hands","feet","weapon"]){
   await page.tap(`#style-set-tabs [data-set-slot="${slot}"]`);assert.equal(await page.locator("#shelves .style-set").count(),6,slot);
   assert.equal(await page.locator(".style-set-pages output").innerText(),"1 / 7",slot);
   await page.locator(".style-set-pages button").last().tap();assert.equal(await page.locator("#shelves .style-set").count(),6,slot+" page 2");
   assert.equal(await page.locator(".style-set-pages output").innerText(),"2 / 7",slot);
   await page.locator(".style-set-pages button").first().tap();
  }
  await page.tap('#style-set-tabs [data-set-slot="head"]');await page.locator(".style-set-pages button").last().tap();await page.locator('[data-style-set-buy="ninja-head-02"]').tap();await page.waitForSelector("#market .fanfare",{state:"attached"});
  const bought=await page.evaluate(k=>JSON.parse(localStorage[k]),key);
  assert.equal(bought.coins,4970);assert.equal(bought.styleSets.own["ninja-head-02"],true);assert.equal(bought.styleSets.wear.warrior.head,"ninja-head-02");
  console.log("PASS default gate, 240 items, six seven-page slot tabs, gold purchase and equip");
  const checked=[];
  const showItem=async id=>{
   const [,style,slot,n]=id.match(/^([^-]+)-(.+)-(\d+)$/),target=Math.floor(({sunknight:0,ninja:10,ice:20,samurai:30}[style]+Number(n)-1)/6)+1;
   await page.tap(`#style-set-tabs [data-set-slot="${slot}"]`);
   while(Number((await page.locator(".style-set-pages output").innerText()).split(" /")[0])<target)await page.locator(".style-set-pages button").last().tap();
  };
  for(const [job,items] of Object.entries(heroes)){
   if(await page.locator("#fit-hero").getAttribute("data-hero")!==job){
    await page.tap("#fit-hero");await page.waitForSelector("#hero-picker[open]");await page.tap(`#classes [data-key="${job}"]`);await page.tap("#hero-go");await page.waitForSelector("#hero-picker:not([open])",{state:"attached"});
   }
   const id=items[2];await showItem(id);
   const card=page.locator(`[data-style-set="${id}"] .try-on`);await card.scrollIntoViewIfNeeded();await card.tap();await page.waitForTimeout(180);
   const attachment=await page.evaluate(()=>({job:inspectStyleHero.job,pieces:inspectStyleHero.styleSetPieces.map(p=>({id:p.item.id,groups:p.groups.length,finite:p.groups.every(g=>[...g.position.toArray(),...g.scale.toArray()].every(Number.isFinite)),draws:p.groups.map(g=>g.children.length)}))}));
   assert.equal(attachment.job,job);assert.equal(attachment.pieces.length,6,job);assert.ok(attachment.pieces.every(p=>p.finite&&p.draws.every(n=>n<=2)),job);
   const front=await page.locator("#fitting").evaluate(c=>c.toDataURL());assert.ok(front.length>3000,job+" nonblank");
   await page.locator("#fitting").screenshot({path:`${shots}/${job}-front.png`});await page.tap("#turn-fit");await page.waitForTimeout(100);
   const back=await page.locator("#fitting").evaluate(c=>c.toDataURL());assert.notEqual(front,back,job+" back");await page.locator("#fitting").screenshot({path:`${shots}/${job}-back.png`});
   await page.tap("#turn-fit");checked.push({job,items,attachment});console.log("RENDERED",job,items.join(","));
  }
  await showItem("ice-face-03");const shadowFace=page.locator('[data-style-set="ice-face-03"] .try-on');await shadowFace.scrollIntoViewIfNeeded();await shadowFace.tap();await page.waitForTimeout(100);await page.locator("#fitting").screenshot({path:`${shots}/shadow-face.png`});
  await page.goto(base+"&lang=ar&previewStyleSets=1");await page.waitForSelector("#start:enabled");await home.tap(page,"#open-market");await page.tap('#market-tabs [data-tab="sets"]');
  assert.equal(await page.locator("#market").evaluate(e=>getComputedStyle(e).direction),"rtl");assert.match(await page.locator("#shelves .style-set strong").first().innerText(),/[\u0600-\u06ff]/);
  await page.screenshot({path:`${shots}/market-ar.png`});await page.tap("#market-close");
  await page.goto(base+"&lang=en");await page.waitForSelector("#start:enabled");await home.tap(page,"#open-market");assert.equal(await page.locator('#market-tabs [data-tab="sets"]').isVisible(),false);
  assert.equal(await page.evaluate(()=>inspectRun().account.state.styleSets.own["ninja-head-02"]),true);
  assert.deepEqual(errors,[]);console.log("PASS Arabic RTL, ownership retained while hidden, zero browser errors");console.log("VISUAL_COVERAGE "+JSON.stringify(checked.map(entry=>entry.job)));
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
