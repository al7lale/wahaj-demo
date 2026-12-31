// Use the production service worker and a v1 save. Remove network access before opening any audio.
const assert=require("node:assert/strict"),{chromium}=require("playwright");
const home=require("./home.cjs"),server=require("../lan.cjs")();
const key="wahaj-expedition-v1";
const record=(highest,solo)=>({highest,solo,tier:0,items:[],wear:[0,0,0,0,0],boxes:[]});
const profile={version:1,coins:321,gems:12,daily:{},unlocks:{},chapter:1,floor:1,cleared:0,memories:0,peak:0,
 gear:{serial:0,keys:[0,0,0],dust:0,pity:[0,0],soloBest:45,heroes:{warrior:record(23,22),ninja:record(9,8)}}};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
  await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
  const context=await browser.newContext({viewport:{width:1180,height:820},isMobile:true,hasTouch:true});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(90000);p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(([key,s])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s))},[key,profile]);
  await p.goto("http://127.0.0.1:"+server.address().port+"/?lang=en&quality=low&mute=1");
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:180000});
  const count=await p.evaluate(async()=>{
   const {extraManifest}=await import("/assets/voice-extra.js");
   const names=await caches.keys(),files=new Set();
   for(const name of names)for(const req of await (await caches.open(name)).keys())files.add(req.url);
   for(const item of ["./assets/voice-extra.js",...extraManifest]){
    if(!files.has(new URL(item,location.href).href))throw Error("Missing "+item);
   }
   return new Set(extraManifest).size;
  });
  assert.equal(count,600);console.log("Cached 600 distinct additional voice clips");
  await context.setOffline(true);
  server.close();server.closeAllConnections();
  const root=await p.reload();
  assert.ok(root.fromServiceWorker()&&root.ok());
  await p.waitForSelector("#start:enabled");
  const samples=await p.evaluate(async()=>{
   const {extraManifest}=await import("/assets/voice-extra.js");
   const ctx=new OfflineAudioContext(1,44100,44100),played=[];
   for(const mood of ["down","encourage","enter","fall","ult"])for(const lang of ["ar","en"]){
    const path=extraManifest.find(f=>f.includes("-"+mood+"-")&&f.endsWith("-"+lang+".mp3"));
    if(!path)throw Error("Missing sample "+mood+lang);
    const decoded=await ctx.decodeAudioData(await (await fetch(path)).arrayBuffer());
    if(decoded.duration>0)played.push(path);
   }
   return played;
  });
  assert.equal(samples.length,10);console.log("Decoded both languages for all five voice groups offline");
  await home.tap(p,"#highscores");
  assert.deepEqual(await p.locator("#podium .podium-row strong b").allTextContents(),["44","44","23"]);
  assert.match(await p.locator("#podium").innerText(),/Earlier best.*45/i);
  await p.tap("#podium header button");
  await home.tap(p,"#power-mode");
  const floor=()=>p.getAttribute("#route-solo","data-floor");
  assert.equal(await floor(),"23");
  // Only looking at the floors asks for none: the number still follows the hero.
  await p.tap("#hub-other");await p.tap("#hub-back");await p.tap('.hub-card[data-hero="ninja"]');
  assert.equal(await floor(),"9");await p.tap('.hub-card[data-hero="warrior"]');assert.equal(await floor(),"23");
  await p.tap("#hub-other");await p.tap('#power-hub [data-step="-1"]');await p.tap('#power-hub [data-step="1"]');await p.tap("#hub-back");
  await p.tap('.hub-card[data-hero="ninja"]');assert.equal(await floor(),"9");await p.tap('.hub-card[data-hero="warrior"]');
  await p.tap("#hub-other");await p.tap('#power-hub [data-step="-1"]');await p.tap("#hub-back");
  await p.tap('.hub-card[data-hero="ninja"]');
  assert.equal(await p.locator("#route-solo").count(),0);
  assert.match(await p.locator("#power-hub").innerText(),/floor 22/i);
  await p.tap("#hub-own");assert.equal(await floor(),"9");
  await p.tap("#route-solo");
  if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
  await p.waitForSelector("body.playing",{state:"attached"});
  const save=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  assert.deepEqual([save.version,save.gear.heroes.ninja.best,save.gear.heroes.warrior.top],[1,9,22]);
  assert.deepEqual(errors,[]);
  console.log("PASS offline v1 migration, separate Power record, explicit floor choice and 3D start");
 }finally{await browser.close();if(server.listening)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
