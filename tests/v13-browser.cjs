// The living sun, next hero, wide camera, green Resume, Customize and the boss theme in a real page.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const ready=p=>p.waitForSelector("#start:enabled",{state:"attached"});
 const open=async(w,h,lang,query="",before)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  if(before)await c.addInitScript(before);
  // The running game, for this test only.
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.inspectMusic=()=>maestro;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang+query);await ready(p);return p;
 };
 const big=async(p,...all)=>{for(const s of all){await p.waitForSelector(s);const b=await p.locator(s).boundingBox();assert.ok(b.height>=48&&b.width>=48,s+" "+JSON.stringify(b))}};
 const play=async p=>{await p.tap("#start");await p.waitForFunction(()=>window.__view&&__WAHAJ.mode==="playing")};
 const near=(p,d)=>p.waitForFunction(d=>Math.abs(__view.distance-d)<.02,d);

 const sun=async(w,h,lang)=>{
  const p=await open(w,h,lang),lit=()=>p.locator("#dawn .sun-part.lit").count(),free=()=>p.locator("#dawn .guardian.free").count();
  assert.deepEqual([await lit(),await free()],[0,0]);
  // Forge chapters are another road and never touch the sun.
  await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>{try{return "chapters" in JSON.parse(localStorage[k])}catch{return false}});if(k){const v=JSON.parse(localStorage[k]);v.chapters=3;localStorage[k]=JSON.stringify(v)}});
  await p.reload();await ready(p);assert.equal(await lit(),0);
  for(let n=1;n<=4;n++){
   await p.evaluate(async n=>{const {profile}=await import("./assets/progression.js");profile(localStorage).dawnWin(n,"share")},n);
   await p.reload();await ready(p);assert.deepEqual([await lit(),await free()],[n,n]);
   assert.match(await p.getAttribute("#dawn","aria-label"),n<4?new RegExp(n+"/4"):lang==="ar"?/عادت الشمس/:/whole sun/);
  }
  await p.tap("#dawn");await p.waitForSelector("dialog[open]");await p.reload();await ready(p);
  const chip=await p.locator("#next-hero").evaluate(e=>({job:e.dataset.job,text:e.textContent,h:e.getBoundingClientRect().height}));
  assert.ok(chip.job&&chip.h>=44&&(lang==="ar"?/البطل القادم/:/Next hero/).test(chip.text));
  const target=await p.getAttribute("#next-hero","data-target");
  await p.evaluate(id=>document.getElementById(id).addEventListener("click",()=>window.reached=id),target);
  await p.tap("#next-hero");assert.equal(await p.evaluate(()=>window.reached),target);
  await p.context().close();
 };
 // A cutout at the top takes room from the menu: it scrolls inside its own box and never covers the leaderboard.
 const room=async(w,h,lang)=>{
  const p=await open(w,h,lang);
  for(const inset of [0,40])for(const run of [false,true]){
   const at=[lang,w+"x"+h,"inset",inset,run?"saved run":""].join(" ");
   await p.evaluate(([inset,run])=>{
    document.getElementById("room-inset")?.remove();
    if(inset){const s=document.createElement("style");s.id="room-inset";s.textContent="#title{--edge-top:"+inset+"px!important}";document.head.append(s)}
    document.getElementById("continue").hidden=!run;document.querySelector("#title .extras").scrollTop=0;
   },[inset,run]);
   await p.waitForTimeout(100);if(process.env.V13_DIR)await p.screenshot({path:process.env.V13_DIR+"/"+at.trim().replace(/ /g,"-")+".png"});
   const r=await p.evaluate(()=>{
    const menu=document.querySelector("#title .extras"),box=menu.getBoundingClientRect(),clips=getComputedStyle(menu).overflowY!=="visible",board=document.getElementById("home-board").getBoundingClientRect().top;
    const tiles=[...menu.querySelectorAll(".menu-tile")].filter(e=>e.offsetParent),top=e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2))};
    const seen=()=>Math.max(...tiles.map(e=>e.getBoundingClientRect().bottom).map(b=>clips?Math.min(b,box.bottom):b));
    const first=box.top,bottoms=[],pencil=[],heights=tiles.map(e=>e.getBoundingClientRect().height);
    for(const y of [0,1e4]){menu.scrollTop=y;bottoms.push(seen());pencil.push(top(document.getElementById("guest-edit")))}
    const lost=tiles.filter(e=>{e.scrollIntoView({block:"nearest"});return !top(e)}).map(e=>e.id);menu.scrollTop=0;
    return {clips,first,board,bottoms,pencil,lost,low:Math.min(...heights)};
   });
   assert.equal(r.first,inset||8,at);assert.equal(r.clips,inset>0,at+" scrolls only when the rows do not fit");
   assert.ok(r.bottoms.every(b=>b<=r.board),at+" "+JSON.stringify(r));
   assert.deepEqual([r.pencil,r.lost],[[true,true],[]],at);assert.ok(r.low>=44,at+" "+r.low);
  }
  await p.context().close();
 };
 const guide=async(w,h,lang)=>{
  const p=await open(w,h,lang,"&guide=1");await p.waitForSelector("#quick-guide[open]");
  assert.ok(!await p.isVisible("#guide-story"));await p.tap("#guide-next");await p.tap("#guide-next");
  assert.equal(await p.textContent("#guide-word"),lang==="ar"?"حرّر الحارس":"Free the guardian");
  await big(p,"#guide-story","#guide-next");await p.evaluate(()=>document.getElementById("dawn").addEventListener("click",()=>window.story=1));
  await p.tap("#guide-story");await p.waitForFunction(()=>window.story===1);assert.equal(await p.evaluate(()=>window.story),1);assert.ok(!await p.isVisible("#quick-guide"));
  await p.context().close();
 };
 const camera=async(w,h,lang)=>{
  let p=await open(w,h,lang);await play(p);await near(p,17.5);
  const [d,r,s]=["default","resume","save"].map(x=>'#pause [data-action="zoom-'+x+'"]');
  await p.tap("#btn-pause");await big(p,d,r,s);
  const x=await p.evaluate(()=>[...document.querySelectorAll("#pause .zoom-actions button")].map(b=>b.getBoundingClientRect()).map(b=>[b.left,b.top]));
  assert.ok(x.every(b=>b[1]===x[0][1])&&(lang==="ar"?x[0][0]>x[1][0]&&x[1][0]>x[2][0]:x[0][0]<x[1][0]&&x[1][0]<x[2][0]),"one row in reading order, Resume in the middle");
  assert.equal(await p.textContent(r),lang==="ar"?"متابعة اللعب":"Resume");assert.ok(await p.locator("#resume").count());
  await p.fill("#pause-zoom","130");await p.waitForSelector("#pause.adjusting");
  assert.ok(await p.isVisible(r)&&await p.isVisible(d)&&await p.isVisible(s));
  await p.tap(r);assert.deepEqual(await p.evaluate(()=>[inspectRun().paused,document.getElementById("pause").classList.contains("adjusting")]),[false,false]);await near(p,10);
  await p.tap("#btn-pause");await p.fill("#pause-zoom","80");await p.tap(s);assert.match(await p.textContent(s),lang==="ar"?/تم/:/Saved/);
  await p.tap("#resume");await near(p,16.25);
  await p.reload();await ready(p);await play(p);await near(p,16.25);
  await p.tap("#btn-pause");await p.tap(d);await p.tap(r);await near(p,17.5);
  await p.context().close();
  // The old untouched default moves once; a zoom somebody picked does not.
  for(const [old,now] of [[13,17.5],[9,9]]){
   p=await open(w,h,lang,"","if(!localStorage['wahaj-camera-v2'])localStorage['wahaj-camera-v2']=JSON.stringify({classic:{distance:"+old+"},mode:'classic'})");
   await play(p);await near(p,now);await p.context().close();
  }
 };
 const shop=async(w,h,lang)=>{
  const p=await open(w,h,lang),kept=()=>p.evaluate(async()=>(await import("./assets/progression.js")).profile(localStorage).state.fits||{});
  const enter=async(slot,id)=>{if(!await p.isVisible("#fashion-tabs"))await p.tap("#open-market");await p.tap('#fashion-tabs [data-slot="'+slot+'"]');if(id)await p.locator('.look[data-style="'+id+'"] .try-on').tap()};
  await enter("hat","sail");assert.equal((await p.textContent("#fit-tune")).trim(),lang==="ar"?"تخصيص":"Customize");
  await p.tap("#fit-tune");const step=(k,n)=>'[data-fit="'+k+'"] [data-step="'+n+'"]';
  await big(p,"#fit-default","#fit-close",...["size","tilt","turn"].flatMap(k=>[step(k,-1),step(k,1)])).catch(e=>{if(h>480)throw e});
  for(let i=0;i<12;i++)if(await p.isEnabled(step("size",1)))await p.tap(step("size",1));
  await p.tap(step("turn",-1));const job=Object.keys(await kept())[0];
  assert.deepEqual((await kept())[job].sail,{size:140,tilt:0,turn:-5});
  await p.reload();await ready(p);assert.equal((await kept())[job].sail.size,140);
  await enter("hat","sail");await p.tap("#fit-tune");assert.match(await p.textContent('[data-fit="size"] output'),/140/);
  await p.tap("#fit-default");assert.deepEqual(await kept(),{});assert.match(await p.textContent('[data-fit="size"] output'),/100/);
  await p.tap("#fit-close");await enter("flash");assert.ok(!await p.isVisible("#fit-tune"),"strike effects have nothing to adjust");
  await p.context().close();
 };
 const music=async()=>{
  const p=await open(844,390,"en"),is=t=>p.waitForFunction(t=>__WAHAJ.music===t,t);
  await play(p);await is("round");
  await p.evaluate(()=>{inspectRun().wave=5});await is("boss");
  await p.tap("#btn-pause");await is("");await p.tap("#resume");await is("boss");
  // Pause and mute as fast as frames allow: silence each time, and one opening afterwards.
  for(const flip of [()=>p.evaluate(()=>{const g=inspectRun();g.paused=!g.paused}),()=>p.evaluate(()=>document.getElementById("mute").click())]){
   for(let i=0;i<8;i++){await flip();await is("");await flip();await is("boss");assert.ok(await p.evaluate(()=>inspectMusic().voices)<60)}
   await flip();await is("");await p.waitForFunction(()=>inspectMusic().voices===0);await flip();await is("boss");
  }
  await p.evaluate(()=>{inspectRun().wave=6});await is("round");
  await p.evaluate(()=>{inspectRun().wave=10});await is("boss");
  await p.tap("#btn-pause");await p.tap("#resume");await is("boss");await p.tap("#btn-pause");await p.tap("#retitle");await p.waitForFunction(()=>inspectRun().mode==="title");await is("");await p.waitForTimeout(500);await is("");
  await p.context().close();
 };
 // Two real players in a room: the host's pause silences the teammate too, and both get the theme back.
 const team=async()=>{
  const [host,mate]=await Promise.all([open(844,390,"en"),open(844,390,"ar")]),is=(p,t)=>p.waitForFunction(t=>__WAHAJ.music===t,t);
  await Promise.all([host,mate].map(p=>p.tap("#open-room")));
  await host.tap("#create-room");await host.waitForSelector("#copy-room");const key=await host.textContent("#copy-room");
  await mate.fill("#room-code",key);await mate.tap("#join-room");
  await host.waitForFunction(()=>document.querySelector("#team-list").textContent.split("/").length===2);await host.tap("#begin-room");
  await Promise.all([is(host,"round"),is(mate,"round")]);
  for(const w of [2,3,4,5]){await host.evaluate(w=>{inspectRun().wave=w},w);await mate.waitForFunction(w=>inspectRun().wave===w,w)}await Promise.all([is(host,"boss"),is(mate,"boss")]);
  for(let i=0;i<2;i++){
   await host.tap("#btn-pause");await Promise.all([is(host,""),is(mate,"")]);
   assert.deepEqual(await mate.evaluate(()=>[inspectRun().paused,inspectRun().party.frozen]),[false,true]);
   await mate.waitForFunction(()=>inspectMusic().voices===0);await mate.waitForTimeout(300);await is(mate,"");
   await host.tap("#resume");await Promise.all([is(host,"boss"),is(mate,"boss")]);
  }
  await Promise.all([host,mate].map(p=>p.context().close()));
 };
 // One finger drag sends many moves; the preview draws at most once per screen frame.
 const drag=async()=>{
  const p=await open(844,390,"en");await p.tap("#open-market");await p.waitForSelector("#fashion-tabs");
  await p.tap('#fashion-tabs [data-slot="hat"]');await p.locator('.look[data-style="sail"] .try-on').tap();await p.waitForTimeout(200);
  const r=await p.evaluate(async()=>{
   const c=document.querySelector("#market canvas"),proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;let draws=0,frames=0;
   proto.drawImage=function(...a){if(this.canvas===c)draws++;return draw.apply(this,a)};
   const send=(type,x)=>c.dispatchEvent(new PointerEvent(type,{pointerId:9,button:0,clientX:x,bubbles:true}));
   c.setPointerCapture=()=>{};send("pointerdown",0);
   for(let i=0;i<20;i++){for(let k=0;k<12;k++)send("pointermove",i*12+k);await new Promise(requestAnimationFrame);frames++}
   send("pointerup",240);proto.drawImage=draw;return {draws,frames};
  });
  assert.ok(r.draws>=5&&r.draws<=r.frames+1,JSON.stringify(r));await p.context().close();
 };
 try{
  const jobs=[()=>sun(844,390,"ar"),()=>sun(390,844,"en"),...[[640,360],[667,375]].flatMap(([w,h])=>["ar","en"].map(l=>()=>room(w,h,l))),()=>camera(844,390,"ar"),()=>camera(1180,820,"en"),()=>shop(844,390,"ar"),()=>shop(390,844,"en"),()=>guide(844,390,"ar"),()=>guide(390,844,"en"),music,drag,team];
  while(jobs.length)await Promise.all(jobs.splice(0,3).map(f=>f()));
  assert.deepEqual(errors,[]);console.log("Living sun, camera, Customize and boss theme PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
