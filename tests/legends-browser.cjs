const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const server=require("../lan.cjs")();
const names=["lancer","shadow","watar"];
const dir="android/build/gear-check";
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
  const p=await b.newPage({viewport:{width:1080,height:810},hasTouch:true,isMobile:true,serviceWorkers:"block"});
  const errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  p.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
  await p.route("**/assets/game.js*",async r=>{
   const res=await r.fetch();
   await r.fulfill({response:res,body:(await res.text()).replace("window.__WAHAJ = {","window.gameTest=s;window.__WAHAJ = {")});
  });
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&lightapp=1");
  await p.waitForFunction(()=>window.gameTest?.previewOutfit);
  const png=await p.evaluate(async names=>{
   const img=new Image();img.src="./assets/legends.webp";await img.decode();
   const sheet=document.createElement("canvas"),tile=document.createElement("canvas"),size=300;
   sheet.width=size*3;sheet.height=size*3;tile.width=tile.height=size;
   const ctx=sheet.getContext("2d");
   names.forEach((job,i)=>{
    ctx.drawImage(img,320*i,0,320,320,i*size,0,size,size);
    for(const front of [true,false]){
     gameTest.previewOutfit(tile,job,0,front,false);
     ctx.drawImage(tile,i*size,(front?1:2)*size);
    }
   });
   return sheet.toDataURL();
  },names);
  fs.writeFileSync(dir+"/trio.png",Buffer.from(png.split(",")[1],"base64"));
  await p.setViewportSize({width:390,height:780});
  const snap=async id=>{await p.waitForTimeout(310);await p.screenshot({path:dir+"/trio-"+id+".png"})};
  await home.tap(p,'[data-key="watar"]');await snap("title");
  await home.tap(p,"#open-room");await home.lead(p);
  await p.waitForSelector("#pick-grid button");
  // The lead stays enabled: a tap goes back to the first step and keeps the hero until another one takes over.
  const lead=p.locator("#pick-grid [data-hero=watar].lead");
  assert.equal(await lead.count(),1);assert.ok(await lead.isEnabled());assert.equal(await lead.getAttribute("aria-current"),"true");
  await lead.tap();assert.equal(await p.getAttribute("#bot-picker","data-step"),"lead");assert.equal(await lead.count(),1,"kept");assert.ok(await p.locator("#pick-go").isDisabled());
  await home.lead(p);assert.equal(await lead.count(),1);
  assert.equal(await p.locator("#pick-grid button").count(),18);
  await snap("watar");
  await p.reload();await p.waitForFunction(()=>window.gameTest?.previewOutfit);
  await home.tap(p,'[data-key="warrior"]');await home.tap(p,"#open-room");await home.lead(p);
  for(const [i,job] of names.entries()){
   const faces=await p.evaluate(job=>[
    document.querySelector('[data-key="'+job+'"] .portrait'),
    document.querySelector('#practice-picks [data-job="'+job+'"]'),
    document.querySelector('#pick-grid [data-hero="'+job+'"] .hero-face')
   ].map(el=>{const s=getComputedStyle(el);return [s.backgroundImage,s.backgroundPositionX,s.backgroundSize]}),job);
   for(const [img,pos,size] of faces){
    assert.match(img,/legends\.webp/);assert.equal(pos,i*50+"%");assert.equal(size,"300% 100%");
   }
   await p.tap('#pick-grid [data-hero="'+job+'"]');
  }
  await snap("bots");
  await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
  await p.waitForSelector("body.coop #btn-light");
  await p.setViewportSize({width:844,height:390});
  await p.waitForTimeout(850);
  const actual=await p.evaluate(()=>gameTest.party.players.slice(1).map(({hero:h})=>[h.job,h.heroId,h.rig.getObjectByName("chosen-weapon").children[0].name,h.rig.getObjectByName("guild-locks").visible]));
  console.log(actual);
  assert.deepEqual(actual,[["lancer","rashid","spear",true],["shadow","rashid","eclipse-scythe",true],["watar","noura","sunset-lyre",true]]);
  await snap("team");
  assert.deepEqual(errors,[]);console.log("PASS portraits, sockets, companion rules and live trio");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
