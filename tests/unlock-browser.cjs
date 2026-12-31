// Flags, skulls and stars on a real page: the counters, the price, the question, a double tap, a reload and old saves.
// "node tests/unlock-browser.cjs 1/2" runs one half, so the parts can run side by side.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[],key="wahaj-expedition-v1";
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".jpg",type:"jpeg",quality:88}):null;
 const save=(more={})=>({version:1,coins:0,gems:0,daily:{},unlocks:{},chapter:1,floor:1,cleared:0,memories:0,peak:0,...more});
 const ready=async p=>{await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun)};
 const open=async(w,h,lang,store={})=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.addInitScript(store=>{if(sessionStorage.seeded)return;sessionStorage.seeded="1";for(const [k,v] of Object.entries(store))localStorage[k]=typeof v==="string"?v:JSON.stringify(v)},store);
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await ready(p);return p;
 };
 const kept=p=>p.evaluate(k=>{const s=JSON.parse(localStorage[k]);return {open:Object.keys(s.unlocks).filter(j=>s.unlocks[j]).sort(),left:Object.fromEntries(Object.entries(s.wallet).map(([n,w])=>[n,w.earned-w.spent])),coins:s.coins}},key);
 const bar=(p,box)=>p.locator(box+" .token-bar b").allInnerTexts().then(list=>list.map(t=>Number(t.trim())));
 // Inside the screen, nothing cut, no sideways scroll, every button large enough for a finger.
 const fits=(p,box)=>p.evaluate(box=>{const el=document.querySelector(box),r=el.getBoundingClientRect();
  if(r.top<0||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5)return "offscreen "+JSON.stringify(r);
  if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)return "scrolls "+el.scrollHeight+">"+el.clientHeight;
  return [...el.querySelectorAll("button")].filter(e=>{const b=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+2||b.height<44||b.width<44}).map(e=>e.id+" "+e.textContent).join()||"ok"},box);
 const card=job=>'#classes [data-key="'+job+'"]',seen=p=>p.innerText("#unlock-card");
 const leaks=(p,box,lang)=>lang==="ar"?[]:p.evaluate(box=>{const out=[],w=document.createTreeWalker(document.querySelector(box),NodeFilter.SHOW_TEXT);while(w.nextNode())if(/[\u0600-\u06ff]/.test(w.currentNode.data))out.push(w.currentNode.data);for(const e of document.querySelectorAll(box+" [aria-label]"))if(/[\u0600-\u06ff]/.test(e.getAttribute("aria-label")))out.push(e.getAttribute("aria-label"));return out},box);

 const pay=(w,h,lang)=>async()=>{
  const ar=lang==="ar",tag=w+"x"+h+"-"+lang,wallet={flags:{earned:12,spent:2},skulls:{earned:8,spent:0},stars:{earned:5,spent:0}};
  const p=await open(w,h,lang,{[key]:save({coins:200,wallet})});
  await p.tap("#start");await p.waitForSelector("#hero-picker[open]");assert.deepEqual(await bar(p,"#hero-picker"),[10,8,5]);
  assert.equal(await p.locator("#classes .locked .lock-goal").count(),11);assert.deepEqual(await p.locator("#classes .lock-goal.ready").evaluateAll(l=>l.map(e=>e.closest("button").dataset.key).sort()),["falcon","tide"]);
  assert.match(await p.innerText(card("madar")),/10\/20/);assert.deepEqual(await leaks(p,"#hero-picker",lang),[]);await shot(p,"unlock-screen-"+tag);
  // Not enough: the price, the ways to earn it and a way to play, and no button that spends.
  await p.tap(card("mirror"));await p.waitForSelector("#unlock-card[open]");assert.equal(await p.locator("#lock-open").count(),0);assert.equal(await p.locator(".unlock-ways>span").count(),5);
  assert.match(await seen(p),ar?/أنهِ فصلًا من القصة[\s\S]*5\/6/:/Finish a story chapter[\s\S]*5\/6/);assert.equal(await fits(p,"#unlock-card"),"ok",tag+" mirror");assert.deepEqual(await leaks(p,"#unlock-card",lang),[]);await shot(p,"unlock-task-"+tag);await p.tap("#lock-close");
  // Enough: the question names the cost, what stays and who else could be opened.
  await p.tap(card("tide"));await p.waitForSelector("#lock-open");assert.equal(await fits(p,"#unlock-card"),"ok",tag+" tide");await shot(p,"unlock-card-"+tag);
  const at=await p.locator("#lock-open").boundingBox();await p.touchscreen.tap(at.x+at.width/2,at.y+at.height/2);await p.touchscreen.tap(at.x+at.width/2,at.y+at.height/2);
  assert.equal(await p.getAttribute("#unlock-card","data-step"),"ask","a double tap only opens the question");assert.deepEqual((await kept(p)).open,[]);
  const text=await seen(p);assert.match(text,ar?/ستصرف 5 أعلام، ويبقى معك 5/:/This uses 5 flags\. You keep 5\./);assert.match(text,ar?/الأعلام نفسها تفتح صقر الكسوف أيضًا\. اختر واحدًا!/:/The same flags could open Eclipse Falcon too\. Pick one!/);
  assert.equal(await fits(p,"#unlock-card"),"ok",tag+" ask");assert.deepEqual(await leaks(p,"#unlock-card",lang),[]);await p.waitForSelector("#lock-yes:enabled");await shot(p,"unlock-confirm-"+tag);
  await p.waitForSelector("#lock-back:enabled");await p.tap("#lock-back");assert.equal(await p.getAttribute("#unlock-card","data-step"),"look");assert.equal((await kept(p)).left.flags,10,"going back spends nothing");
  // A device that refuses to save keeps the tokens and says so.
  await p.tap("#lock-open");await p.waitForSelector("#lock-yes:enabled");
  await p.evaluate(()=>{window.setItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("full")}});await p.tap("#lock-yes");
  assert.match(await p.innerText(".unlock-status"),ar?/تعذّر الحفظ/:/Couldn't save/);assert.equal(await fits(p,"#unlock-card"),"ok",tag+" refused");await p.evaluate(()=>{Storage.prototype.setItem=window.setItem});assert.equal((await kept(p)).left.flags,10);
  // Two quick taps on "yes" pay once and do not leave the welcome.
  await p.waitForSelector("#lock-yes:enabled");const yes=await p.locator("#lock-yes").boundingBox();for(let i=0;i<2;i++)await p.touchscreen.tap(yes.x+yes.width/2,yes.y+yes.height/2);
  assert.equal(await p.getAttribute("#unlock-card","data-step"),"done");assert.deepEqual(await kept(p),{open:["tide"],left:{flags:5,skulls:8,stars:5},coins:200});
  assert.equal(await fits(p,"#unlock-card"),"ok",tag+" welcome");await p.waitForTimeout(300);await shot(p,"unlock-welcome-"+tag);
  await p.waitForSelector("#lock-play:enabled");await p.tap("#lock-play");await p.waitForFunction(()=>!document.getElementById("unlock-card").open);
  assert.equal(await p.getAttribute(card("tide"),"aria-pressed"),"true","the new hero is chosen at once");assert.deepEqual(await bar(p,"#hero-picker"),[5,8,5]);assert.ok(await p.isEnabled("#hero-go"));
  // Gold spends no token. Then everything is still so after a reload.
  await p.tap(card("archer"));await home.pay(p,"#lock-buy","#lock-later");assert.deepEqual(await kept(p),{open:["archer","tide"],left:{flags:5,skulls:8,stars:5},coins:50});
  await p.reload();await ready(p);assert.deepEqual(await kept(p),{open:["archer","tide"],left:{flags:5,skulls:8,stars:5},coins:50});
  await p.tap("#start");assert.equal(await p.locator("#classes .locked").count(),9);await p.tap(card("tide"));await p.tap("#hero-go");await p.waitForFunction(()=>inspectRun().mode==="playing");assert.equal(await p.evaluate(()=>inspectRun().active().job),"tide");
  // A won round shows and keeps its skulls.
  await p.evaluate(()=>{const g=inspectRun();g.clearCombat();g.beginBoss();const b=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");b.shields=0;g.kill(b,g.active())});assert.equal((await kept(p)).left.skulls,11);
  await p.context().close();
 };
 const tasks=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang,{[key]:save()});assert.deepEqual((await kept(p)).left,{flags:0,skulls:0,stars:0});
  // Every task fits, and its button leads to a mode that pays the right token.
  for(const [job,goal] of Object.entries({tide:"#hero-picker",falcon:"#hero-picker",madar:"#bot-picker",dragon:"#hero-picker",gunner:"#hero-picker",shadow:"#hero-picker",mirror:"#tales",archer:"#gifts",tayf:"#podium,#market,#kit,dialog",roots:"#hero-picker",wameed:"#tales"})){
   if(!await p.evaluate(()=>document.getElementById("hero-picker").open))await p.tap("#start");
   await p.tap(card(job));await p.waitForSelector("#unlock-card[open]");assert.equal(await fits(p,"#unlock-card"),"ok",job+" "+w+lang);assert.deepEqual(await leaks(p,"#unlock-card",lang),[],job);
   await p.tap("#lock-go");await p.waitForFunction(()=>!document.getElementById("unlock-card").open);
   await p.waitForFunction(goal=>goal.split(",").some(q=>[...document.querySelectorAll(q)].some(e=>e.open)),goal);
   if(job==="falcon")assert.match(await p.innerText("#hero-mode"),lang==="ar"?/القوة والتحدي/:/Power/);
   await p.evaluate(()=>{for(const d of document.querySelectorAll("dialog[open]"))d.close()});
  }
  assert.deepEqual((await kept(p)).left,{flags:0,skulls:0,stars:0},"looking around pays nothing");await p.context().close();
 };
 const old=(lang)=>async()=>{
  // Floor seven: Tide stays, seven flags wait for Falcon. The reload in the middle changes nothing.
  let p=await open(844,390,lang,{[key]:save({peak:7,floor:8,coins:33}),"wahaj-best":{round:4}});
  const want={open:["tide"],left:{flags:7,skulls:4,stars:0},coins:33};assert.deepEqual(await kept(p),want);await p.reload();await ready(p);await p.reload();await ready(p);assert.deepEqual(await kept(p),want);
  assert.equal(await p.evaluate(k=>localStorage[k]===localStorage[k+"-backup"],key),true);await p.context().close();
  // Everything was open: everything stays open, and no closed badge is left.
  p=await open(1180,820,lang,{[key]:save({peak:30,floor:1,cleared:4,chapter:4,memories:15,unlocks:{archer:true,dragon:true,shadow:true}}),"wahaj-forge-v1":"won"});
  assert.equal((await kept(p)).open.length,11);await p.tap("#start");assert.equal(await p.locator("#classes .locked").count(),0);await p.tap("#hero-back");await p.tap("#open-modes");assert.ok(!await p.isVisible("#next-hero"));await p.context().close();
 };
 const jobs=[pay(844,390,"ar"),pay(1180,820,"en"),tasks(844,390,"en"),pay(390,844,"ar"),pay(820,1180,"ar"),tasks(390,844,"ar"),old("ar"),pay(740,360,"en")];
 const [part,of]=(process.argv[2]||"1/1").split("/").map(Number);
 try{
  for(let i=part-1;i<jobs.length;i+=of){const t=Date.now();await jobs[i]();console.log("job",i+1,((Date.now()-t)/1000).toFixed(1)+"s")}
  assert.deepEqual(errors,[]);console.log("Hero unlock browser part "+part+"/"+of+" passed");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
