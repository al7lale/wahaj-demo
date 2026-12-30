const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 for(const [lang,width,height] of [["ar",844,390],["en",390,844],["en",1024,768]]){
  const en=lang==="en";
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:"block"});
  p.setDefaultTimeout(24000);
  const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  const tap=s=>p.tap(s),snap=name=>p.screenshot({path:"android/build/v11-"+width+"-"+name+".png"});
  await p.addInitScript(()=>{
    window.cues=[];
    const ramp=AudioParam.prototype.exponentialRampToValueAtTime;
    AudioParam.prototype.exponentialRampToValueAtTime=function(value,at){
      if([523,659,988].includes(Math.round(value/1.01))&&Math.abs(value/1.01-Math.round(value/1.01))<.001)
        window.cues.push([Math.round(value/1.01),at]);
      return ramp.call(this,value,at);
    };
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text}}});
  });
  // The debug object is a copy that may be a moment old. This reads the phase as it is.
  await p.route("**/assets/game.js*",async r=>{const t=require("node:fs").readFileSync(require("node:path").join(__dirname,"../assets/game.js"),"utf8"),out=t.replace("window.__WAHAJ = {","window.livePhase=()=>s.phase;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({contentType:"text/javascript; charset=utf-8",body:out})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&lang="+lang);
  await p.waitForSelector("#start:enabled");
  const version=await p.textContent(".home .build-badge");
  assert.match(version,/^v\d+\.\d+\.\d+$/);
  await snap("title");
  await home.tap(p,'[data-key="ninja"]');await home.tap(p,"#open-options");await tap("#account-settings");
  await snap("guest");
  await tap("#reset-save");await p.fill("#reset-word","no");
  assert.equal(await p.isDisabled("#erase"),true);
  await tap("#keep");await tap("#guest");await tap("#feedback-settings");
  assert.equal(await p.locator("#topic option").count(),4);
  assert.ok(await p.isDisabled("#copy-report"));
  await p.selectOption("#topic",{index:2});await p.fill("#note","Test 1");
  await tap("#copy-report");
  const copied=await p.evaluate(()=>window.copied);
  assert.ok(copied.startsWith(en?"[Wahj] Problem\nWahj "+version+" · Menu · Ninja · Round none · FPS ":"[وهج] مشكلة\nوهج "+version+" · القائمة · النينجا · الجولة لا يوجد · FPS "),copied);
  assert.ok(copied.includes(await p.evaluate(()=>navigator.userAgent))&&/ · \d+x\d+ @\d/.test(copied),copied);
  assert.ok(copied.endsWith(en?"\nBalance\nTest 1":"\nتوازن\nTest 1"),copied);
  assert.match(await p.textContent("#feedback-destination"),en?/Copy the report and paste it/:/انسخ التقرير والصقه/);
  assert.match(await p.textContent("#feedback-destination"),en?/Google Play/:/قوقل بلاي/);
  await snap("report");
  await tap("#report header button");await tap("#options .accept");await home.tap(p,"#start");
  await p.waitForSelector("body.playing #hud-more");
  assert.ok(!await p.isVisible("#feedback-menu"));
  assert.equal(await p.textContent("#hud-more .build-badge"),version);
  assert.ok(await p.isVisible("#hud-more .build-badge"));
  await snap("hud");
  assert.ok((await p.locator("#hud-more").boundingBox()).height>=44);
  await tap("#hud-more");await snap("menu");await tap("#feedback-menu");
  await p.waitForFunction(()=>__WAHAJ.paused);assert.equal(await p.inputValue("#note"),"Test 1");
  await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error("blocked")};document.execCommand=()=>false});
  await p.fill("#note","<test>");await tap("#copy-report");
  await p.waitForSelector("#manual-copy:visible");assert.match(await p.inputValue("#manual-copy"),en?/Solo/:/فردي/);
  await tap("#report header button");await p.waitForFunction(()=>!__WAHAJ.paused);
  if(width===844){
    // Groups arrive at the pace of the frames, so go by the clock and not by a number of tries.
    for(const end=Date.now()+24000;Date.now()<end;){
     // One step on the live phase, or a boss that has just arrived falls unseen and a second one joins.
     if(await p.evaluate(()=>livePhase()==="boss"||(__WAHAJ.slay(),false)))break;await p.waitForTimeout(140)
    }
    await p.waitForFunction(()=>__WAHAJ.phase==="boss");await snap("boss");
    await p.evaluate(()=>__WAHAJ.slay());await p.waitForSelector(".ally-join");
    await p.waitForTimeout(360);
    // The card stays 1.5 s and a picture can take longer: measure first.
    const r=await p.locator(".ally-join").boundingBox();await snap("bond");
    const notes=await p.evaluate(()=>window.cues);
    assert.deepEqual(notes.map(n=>n[0]),[523,659,988]);
    assert.ok(notes[2][1]-notes[1][1]>=.22&&notes[1][1]-notes[0][1]>=.22);
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<width&&r.y+r.height<height);
    await p.waitForSelector(".ally-join",{state:"detached"});
  }
  await p.evaluate(()=>{localStorage.setItem("unrelated","test");localStorage.setItem("wahaj-best",'{"test":1}')});
  await p.reload();await p.waitForSelector("#start:enabled");await home.tap(p,"#open-options");await tap("#account-settings");
  await tap("#reset-save");await p.fill("#reset-word",en?"DELETE":"حذف");
  await Promise.all([p.waitForEvent("load"),tap("#erase")]);await p.waitForSelector("#start:enabled");
  assert.deepEqual(await p.evaluate(()=>[localStorage.getItem("unrelated"),localStorage.getItem("wahaj-best")]),["test",null]);
  assert.deepEqual(errors,[]);await p.close();
  console.log("PASS",lang,width,height,"reports, guest, reset, combat and touch");
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
