// A child's first visit: read the pictures, open the story, follow the arrows, meet a closed hero.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
const dir=process.env.KIDS_DIR,shot=(p,id)=>dir?p.screenshot({path:dir+"/"+id+".png"}):null;
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]}),errors=[];
 const visit=async(lang,width,height)=>{
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await context.newPage();
  p.setDefaultTimeout(18000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=7&lang="+lang);await p.waitForSelector("#start:enabled");
  // Specify a current balance. A legacy profile also earns migration credit for chapters, memories and gift days.
  await p.evaluate(()=>{localStorage["wahaj-expedition-v1"]=JSON.stringify({version:1,coins:160,gems:0,unlocks:{},daily:{},chapter:2,cleared:1,memories:1,peak:4,wallet:{flags:{earned:4,spent:0},skulls:{earned:0,spent:0},stars:{earned:3,spent:0}}})});
  await p.reload();await p.waitForSelector("#start:enabled");return p;
 };
 const clipped=p=>p.evaluate(()=>[...document.querySelectorAll("#title .menu-tile b,.home button span,#unlock-card[open] button,#unlock-card[open] strong,#tales[open] strong")]
  .filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=="inline"||e.getBoundingClientRect().left<-1||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent));
 try{
  await Promise.all([["ar",844,390],["en",390,844],["ar",1180,820]].map(async([lang,w,h])=>{
   const p=await visit(lang,w,h),tag=lang+w,ar=lang==="ar";
   assert.equal(await p.locator("#title .menu-tile .boost").count(),11);assert.equal(await p.locator("#next-hero>.coin").count(),1);assert.equal(await p.locator(".play-options>:not(#home-rank) .boost").count(),2);assert.equal(await p.locator(".home-bar .boost").count(),6);
   assert.equal(await p.textContent("#dawn"),ar?"طور القصّة":"Story Mode");assert.equal(await p.textContent("#highscores"),ar?"القوة والتحدي":"Power & Challenge");
   if(w>h){
    // In landscape every mode is in sight at once inside its window.
    await p.tap("#open-modes");
    const boxes=await p.evaluate(()=>[...document.querySelectorAll("#modes-sheet .menu-tile:not([hidden])")].map(e=>e.getBoundingClientRect().toJSON()));
    const box=await p.locator("#modes-sheet").boundingBox();
    assert.ok(boxes.length>=10&&boxes.every(b=>b.top>=box.y&&b.bottom<=box.y+box.height+1&&b.left>=box.x&&b.right<=box.x+box.width&&b.height>=44),JSON.stringify([box,boxes]));
    assert.deepEqual(await clipped(p),[]);await shot(p,tag+"-modes");await p.tap("#modes-sheet .sheet-close");
   }
   assert.deepEqual(await clipped(p),[]);await shot(p,tag+"-home");
   // A closed hero: picture, progress and one button that leads to the right mode.
   await p.evaluate(()=>document.querySelector('[data-key="archer"]').click());
   await p.waitForSelector("#unlock-card[open]");assert.ok(await p.isVisible("#lock-buy"));
   assert.equal(await p.getAttribute("#lock-goal [role=progressbar]","aria-valuemax"),"7");await p.tap("#lock-close");
   await p.evaluate(()=>document.querySelector('[data-key="mirror"]').click());
   assert.equal(await p.textContent(".unlock-count"),"3/6");assert.equal(await p.locator(".unlock-meter .on").count(),3);
   assert.ok(await p.isVisible(".unlock-hero .hero-face"));assert.deepEqual(await clipped(p),[]);await shot(p,tag+"-lock");
   await p.tap("#lock-go");await p.waitForSelector("#tales[open]");
   assert.equal(await p.locator(".tale-card:not(:disabled)").count(),2);assert.deepEqual(await clipped(p),[]);await shot(p,tag+"-tales");
   await p.tap('[data-chapter="1"]');await home.hero(p);await p.waitForFunction(()=>inspectRun().reading);await p.locator("#chron-actions button").tap();
   await p.waitForSelector("#quest-pin span");await p.waitForTimeout(500);
   // The pin points along the way; pushing the stick up moves the hero toward it.
   const far=()=>p.evaluate(()=>{const g=inspectRun();return g.pilot().pos.distanceTo(g.shard.steps[0].p)});
   const start=await far();await p.keyboard.down("w");await p.waitForTimeout(600);await p.keyboard.up("w");assert.ok(await far()<start-1);
   const pin=await p.locator("#quest-pin span").boundingBox(),card=await p.locator("#quest").boundingBox();
   assert.ok(pin.x>=0&&pin.x+pin.width<=w&&pin.y>=0&&pin.y+pin.height<=h&&card.x>=0&&card.x+card.width<=w);
   const bar=await p.locator("#hud-more").boundingBox();
   assert.ok(card.x>=bar.x+bar.width||card.y>=bar.y+bar.height,"guide card stays clear of the buttons");
   await shot(p,tag+"-road");
   await p.evaluate(async()=>{const g=inspectRun(),s=g.shard;g.pilot().iFrame=99;const end=performance.now()+25000;while(s.road&&s.index<s.steps.length){if(performance.now()>end)throw Error("stuck at "+s.index);g.pilot().iFrame=99;g.pilot().pos.copy(s.steps[s.index].p);await new Promise(requestAnimationFrame)}});
   await p.waitForTimeout(900);await shot(p,tag+"-light");
   await p.waitForFunction(()=>!inspectRun().shard?.road);await p.context().close();
  }));
  assert.deepEqual(errors,[]);console.log("Kids first visit PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
