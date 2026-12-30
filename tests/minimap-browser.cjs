// The radar in a real page: seen in every battle mode, over no control and no bar, in both languages, on a phone and
// a tablet, on both hands and upright; and its switch in Settings. BATCH_DIR keeps pictures. "1/2" runs one half.
const home=require("./home.cjs"),{chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[],browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const open=async(w,h,lang)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled");return p;
 };
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/map-"+name+".png"}):null;
 // What the radar shows, and every control, bar or written line that it touches.
 const look=p=>p.evaluate(()=>{
  const map=document.getElementById("minimap"),m=map.getBoundingClientRect(),over=[];
  for(const e of document.querySelectorAll("body *")){
   if(e===map||e.closest("#fxlayer,#banner,#hint,#c,svg")||e.closest("dialog:not([open])"))continue;
   const written=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()),part=e.matches("button,select,input,#stick,#boss,#heroplate,#wave,#quota,#coop-hud,#potion-belt,.bar,.act,.ult-btn");
   if(!written&&!part)continue;
   const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||!r.height||s.visibility!=="visible"||s.display==="none")continue;
   let o=1;for(let x=e;x;x=x.parentElement)o*=+getComputedStyle(x).opacity;if(o<.05)continue;
   if(r.left<m.right-1&&r.right>m.left+1&&r.top<m.bottom-1&&r.bottom>m.top+1)over.push(e.id||e.className||e.textContent.trim().slice(0,30));
  }
  // The first arrow of the story stands on the stick and hops 11 px up.
  const stick=document.getElementById("stick"),arrow=getComputedStyle(stick,"::before");
  if(document.getElementById("hud").classList.contains("first-step")&&arrow.content!=="none"){const r=stick.getBoundingClientRect(),y=r.top+stick.clientTop+parseFloat(arrow.top)-11,x=r.left+r.width/2;if(y<m.bottom&&y+51>m.top&&x-22<m.right&&x+22>m.left)over.push("first arrow "+y)}
  const tones={foe:0,ally:0,guardian:0,self:0,rim:0};
  if(m.width&&map.width){const d=map.getContext("2d").getImageData(0,0,map.width,map.height).data;for(let i=0;i<d.length;i+=4){const [r,g,b]=[d[i],d[i+1],d[i+2]];if(d[i+3]<200)continue;
   if(r>240&&g<90&&b<80)tones.foe++;else if(r<90&&g>210&&b<150)tones.ally++;else if(r<100&&g>165&&g<195&&b>240)tones.guardian++;else if(r>250&&g>250&&b>250)tones.self++;else if(r>240&&g>195&&g<222&&b>125&&b<150)tones.rim++}}
  return {on:m.width>0,round:getComputedStyle(map).borderRadius==="50%",box:[m.left,m.top,m.right,m.bottom],inside:m.left>=0&&m.top>=0&&m.right<=innerWidth&&m.bottom<=innerHeight,touch:getComputedStyle(map).pointerEvents,over:[...new Set(over)],tones};
 });
 const good=(v,tag)=>{assert.ok(v.on&&v.round&&v.inside&&v.touch==="none",tag+" "+JSON.stringify(v));assert.deepEqual(v.over,[],tag);assert.ok(v.tones.self>8&&v.tones.rim>20,tag+" hero and wall "+JSON.stringify(v.tones));assert.ok(v.box[2]-v.box[0]>=70,tag)};
 // Starts a mode the way its menu does in the end, past the pictures and questions before it.
 const begin=(p,args)=>p.evaluate(async args=>{const g=inspectRun();g.startRun(...args);for(let i=0;i<8;i++){for(const d of document.querySelectorAll("dialog[open]"))d.close();g.reading=false;g.paused=false;await new Promise(requestAnimationFrame)}g.pilot().iFrame=99},args);
 const settle=p=>p.waitForTimeout(260);
 const modes={story:[false,true],dawn:[false,true,false,1],tower:[false,false,true],survival:[false,false,false,0,"survival"],rush:[false,false,false,0,"rush"],hunt:[false,false,false,0,"farm0"],power:[false,false,false,0,"power1"],"power-high":[false,false,false,0,"power21"]};
 const solo=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"x"+h+"-"+lang;assert.equal((await look(p)).on,false,"not on the home screen");
  await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&inspectRun().mode==="playing");
  await p.evaluate(()=>{const g=inspectRun();g.pilot().iFrame=99;g.fillMobs()});await settle(p);let v=await look(p);good(v,tag+" solo");assert.ok(v.tones.foe>10,tag+" enemies "+JSON.stringify(v.tones));await shot(p,"solo-"+tag);
  await p.evaluate(()=>{const g=inspectRun();g.wave=2;g.beginBoss();});await settle(p);await settle(p);const boss=await look(p);good(boss,tag+" boss");assert.ok(boss.tones.foe>v.tones.foe*.5,"guardian "+JSON.stringify(boss.tones));await shot(p,"boss-"+tag);
  // Turned upright and back: the same rules hold.
  await p.setViewportSize({width:h,height:w});await settle(p);await settle(p);good(await look(p),tag+" turned");await shot(p,"turned-"+tag);await p.setViewportSize({width:w,height:h});await settle(p);
  await p.evaluate(()=>document.body.classList.add("southpaw"));await settle(p);good(await look(p),tag+" left hand");await p.evaluate(()=>document.body.classList.remove("southpaw"));
  for(const [name,args] of Object.entries(modes)){await begin(p,args);await settle(p);assert.equal(await p.evaluate(()=>inspectRun().mode),"playing",name);good(await look(p),tag+" "+name);if(["power","dawn"].includes(name))await shot(p,name+"-"+tag)}
  await p.evaluate(()=>document.getElementById("retitle").click());await settle(p);assert.equal((await look(p)).on,false,"gone with the battle");
  await home.tap(p,"#train");await p.waitForSelector("body.training",{state:"attached"});await settle(p);good(await look(p),tag+" training");await p.context().close();
 };
 const team=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"x"+h+"-"+lang;await p.tap("#open-room");await home.lead(p);
  await p.tap("#pick-random").catch(()=>{});await p.tap("#pick-go");await p.waitForFunction(()=>window.inspectRun&&inspectRun().mode==="playing"&&inspectRun().party);
  await p.evaluate(()=>{const g=inspectRun();g.pilot().iFrame=99;g.beginBoss()});await settle(p);await settle(p);
  // Friends begin at the hero's side, under the arrow: a step away shows their dots.
  await p.evaluate(()=>{const g=inspectRun(),h=g.pilot().pos;[...g.allies,...g.remoteFighters.map(f=>f.hero)].forEach((a,i)=>a.pos.set(h.x+7,a.pos.y,h.z-4+i*3))});await p.waitForTimeout(110);
  const v=await look(p);good(v,tag+" team");assert.ok(v.tones.ally>10,tag+" friends "+JSON.stringify(v.tones));await shot(p,"team-"+tag);
  await p.setViewportSize({width:h,height:w});await settle(p);await settle(p);good(await look(p),tag+" team turned");await shot(p,"team-turned-"+tag);await p.context().close();
 };
 // The switch, by hand: off, still off after a reload, and on again.
 const setting=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),box="#minimap-toggle",say=lang==="ar"?"الخريطة المصغرة":"Minimap",play=async()=>{await home.tap(p,"#start");await p.waitForFunction(()=>window.inspectRun&&inspectRun().mode==="playing");await p.evaluate(()=>{inspectRun().pilot().iFrame=99});await settle(p)};
  assert.equal(await p.evaluate(()=>document.documentElement.dir),lang==="ar"?"rtl":"ltr");
  await p.tap("#open-options");assert.equal(await p.isChecked(box),true);assert.equal((await p.locator("label:has("+box+")").innerText()).trim(),say);await p.locator(box).uncheck();
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage["wahaj-ii-options"])["minimap-toggle"]),false);
  await p.reload();await p.waitForSelector("#start:enabled");await play();assert.equal((await look(p)).on,false,"stays off");
  await p.evaluate(()=>{const e=document.getElementById("minimap-toggle");e.checked=true;e.dispatchEvent(new Event("change"))});await settle(p);good(await look(p),lang+" on again");
  assert.equal(await p.getAttribute("#minimap","aria-label"),say);await p.context().close();
 };
 try{
  const jobs=[solo(844,390,"ar"),solo(1024,768,"en"),team(844,390,"en"),setting(844,390,"ar"),solo(844,390,"en"),solo(1024,768,"ar"),team(1024,768,"ar"),setting(1024,768,"en")];
  const [k,n]=(process.argv[2]||"1/1").split("/").map(Number),mine=jobs.filter((_,i)=>Math.floor(i*n/jobs.length)===k-1);
  // Two pages at a time keep the frame rate honest.
  await Promise.all([0,1].map(async()=>{while(mine.length)await mine.shift()()}));
  assert.deepEqual(errors,[]);console.log("minimap PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
