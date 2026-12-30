// First lessons, Guardian Book, blessings, the week of gifts, the pause card and clean languages in a real page.
// "node tests/v14-batch4-browser.cjs 1/3" runs one third, so the parts can run side by side.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/b4-"+name+".png"}):null;
 // person: a browser that is not automated, so the guide and the gift window behave as on a phone.
 const open=async(w,h,lang,{person=false,save=null,listen=false,query="debug=1&seed=5"}={})=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(15000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.addInitScript(([person,save])=>{
   if(person)Object.defineProperty(Navigator.prototype,"webdriver",{get:()=>false});
   if(save&&!sessionStorage.seeded){sessionStorage.seeded="1";for(const [k,v] of Object.entries(save))localStorage[k]=typeof v==="string"?v:JSON.stringify(v)}
  },[person,save]);
  if(listen)await p.addInitScript(()=>{
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(to,...more){
    if(to instanceof AudioDestinationNode&&!window.loudest){
     const ear=new AnalyserNode(to.context,{fftSize:2048}),data=new Float32Array(2048);connect.call(this,ear);
     window.loudest=async ms=>{let top=0;for(const end=performance.now()+ms;performance.now()<end;){ear.getFloatTimeDomainData(data);for(const v of data)top=Math.max(top,Math.abs(v));await new Promise(r=>setTimeout(r,15))}return top};
    }
    return connect.call(this,to,...more);
   };
  });
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=(await s.text()).replace(/\r\n/g,"\n"),out=t.replace("  requestAnimationFrame(de);\n  if(wantsGuide","  window.inspectRun=()=>a;\n  requestAnimationFrame(de);\n  if(wantsGuide");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?"+query+"&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});await p.waitForFunction(()=>window.inspectRun);return p;
 };
 const fits=(p,box)=>p.evaluate(box=>{const r=document.querySelector(box).getBoundingClientRect();if(!r.width||r.top<0||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5)return "offscreen "+JSON.stringify(r);return [...document.querySelectorAll(box+" button")].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().height<43.5)).map(e=>e.id+":"+e.textContent).join()||"ok"},box);
 // Everything a player can read or hear read aloud, in open and in closed windows. The brand and the language switch keep both scripts.
 const foreign=(p,script)=>p.evaluate(script=>{
  const free=".epithet,#language,#language-welcome,#nowebgl,#view-language,script,style,[data-language],option[lang]",bad=new Set(),wrong=script==="arabic"?/[\u0600-\u06ff]/:/[A-Za-z]{4,}/;
  const known=/Wahj|WASD|Space|Shift|WHJ|Wi-?Fi|Android|Enter|Tab|Google|Chrome|https?:|\.com/i;
  const test=(text,e)=>{if(text&&wrong.test(text)&&!(script==="latin"&&known.test(text)))bad.add((e.id||e.className||e.tagName)+": "+text.trim().slice(0,90))};
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){const e=walk.currentNode.parentElement;if(!e.closest(free))test(walk.currentNode.data,e)}
  for(const e of document.querySelectorAll("[aria-label],[title],[placeholder]"))if(!e.closest(free))for(const k of ["aria-label","title","placeholder"])test(e.getAttribute(k),e);
  return [...bad];
 },script);
 const finish=p=>p.evaluate(()=>{const g=inspectRun();for(const e of g.enemies)e.alive=false;g.phase="celebrate";g.celebrateT=.02});

 // A new player: pictures, then four lessons inside the real fight.
 const lessons=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang,{person:true,query:"seed=5"}),ar=lang==="ar",tag="learn-"+w+"-"+lang;
  await p.waitForSelector("#quick-guide[open]");for(let i=0;i<3;i++)await p.tap("#guide-next");await home.hero(p);
  await p.waitForSelector("body.playing #coach:visible");assert.equal(await p.textContent("#coach b"),ar?"حرّك العصا":"Move");await p.waitForTimeout(600);assert.equal(await fits(p,"#coach"),"ok",tag);await shot(p,tag+"-move");
  // The card never lies over a control the lesson needs.
  assert.deepEqual(await p.evaluate(()=>{const c=document.getElementById("coach").getBoundingClientRect();return ["btn-light","btn-dodge","btn-pause","ult-slots","stick"].filter(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top})}),[]);
  const clock=await p.evaluate(()=>inspectRun().simClock),lesson=id=>p.waitForFunction(id=>inspectRun().coach.lesson===id,id);
  await p.keyboard.down("KeyD");await lesson("attack");await p.keyboard.up("KeyD");assert.ok(await p.evaluate(()=>document.getElementById("btn-light").classList.contains("coach-target")));await shot(p,tag+"-attack");
  for(let i=0;i<14&&await p.evaluate(()=>inspectRun().coach.lesson)==="attack";i++){await p.tap("#btn-light");await p.waitForTimeout(260)}
  await lesson("dodge");for(let i=0;i<8&&await p.evaluate(()=>inspectRun().coach.lesson)==="dodge";i++){await p.tap("#btn-dodge");await p.waitForTimeout(250)}
  await lesson("ult");await shot(p,tag+"-ult");for(let i=0;i<8&&await p.evaluate(()=>inspectRun().coach.active);i++){await p.tap("#ult-slots button");await p.waitForTimeout(250)}
  await p.waitForSelector("#coach.done");assert.equal(await p.locator(".coach-target").count(),0);assert.ok(await p.evaluate(()=>inspectRun().simClock)>clock,"the fight went on all the time");
  await p.waitForSelector("#coach",{state:"hidden"});await p.goto(url+"?lang="+lang);await p.waitForSelector("#start:enabled");await p.waitForTimeout(400);
  assert.equal(await p.locator("#quick-guide[open]").count(),0,"never twice");assert.equal(await p.locator("#coach:visible").count(),0);await p.context().close();
 };
 const skipping=async()=>{
  const p=await open(844,390,"en",{person:true,query:"seed=5"});await p.waitForSelector("#quick-guide[open]");for(let i=0;i<3;i++)await p.tap("#guide-next");await home.hero(p);
  await p.waitForSelector("#coach:visible");await p.tap("#coach-skip");assert.ok(!await p.isVisible("#coach"));assert.equal(await p.evaluate(()=>inspectRun().coaching),false);
  await p.tap("#btn-pause");await p.tap("#retitle");await home.tap(p,"#start");await p.waitForSelector("body.playing");await p.waitForTimeout(300);assert.ok(!await p.isVisible("#coach"));
  // Settings can bring the lessons back, in the practice arena.
  await p.tap("#btn-pause");await p.tap("#retitle");await p.tap("#open-options");await p.locator("#tutorial-replay").scrollIntoViewIfNeeded();await p.tap("#tutorial-replay");await p.waitForSelector("body.training #coach:visible");await p.waitForTimeout(400);assert.equal(await fits(p,"#coach"),"ok");await shot(p,"replay");
  await p.tap("#coach-skip");await p.tap("#leave-practice");await p.waitForSelector("#title.on");await p.context().close();
 };
 // A player of the last release: nothing asks, nothing is lost.
 const veteran=async()=>{
  const today=await(async()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000})();
  const save={"wahaj-expedition-v1":{version:1,coins:735,gems:42,daily:{},unlocks:{archer:true},chapter:3,floor:7,cleared:2,memories:0,peak:6},
   "wahaj-ii-embers":{unlocked:2,suit:0,lastDay:today-2,streak:4,points:19,secret:false,levels:{heart:1,edge:0,bond:0,forge:0,echo:0}},
   "wahaj-best":{round:9,kills:120},"wahaj-ii-options":{splatter:true,music:false,quality:"low",cap:60}};
  const p=await open(844,390,"en",{person:true,save,query:"seed=5"});await p.waitForTimeout(500);
  assert.equal(await p.locator("#quick-guide[open]").count(),0);assert.equal(await p.textContent(".home .build-badge"),"v1.4.6-playtest");
  // One day was missed: four suns stay lit, the fifth is waiting.
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll("#open-book .week-pips i")].map(e=>e.className)),["got","got","got","got","today","",""]);
  await p.tap("#open-book");await p.waitForSelector("#guardian-book[open]");assert.equal(await fits(p,"#guardian-book"),"ok");
  assert.match(await p.textContent('#book-tabs [data-page="heroes"] strong'),/^10\/18$/);const known=await p.locator("#book-list .book-card.beat").count();assert.ok(known>=6,"old victories: "+known);await shot(p,"book-veteran");
  await p.tap("#book-week");await p.waitForSelector("#gifts[open]");await p.tap("#claim");await p.waitForFunction(()=>document.getElementById("claim").disabled);assert.equal(await p.evaluate(()=>inspectRun().progress.streak),5);await p.tap("#gifts .accept");
  assert.equal(await p.locator("#open-book .week-pips .got").count(),5);
  await p.tap("#open-options");assert.equal(await p.locator("#splatter").count(),0);assert.doesNotMatch(await p.textContent("#options"),/blood/i);assert.equal(await p.isChecked("#music"),false);assert.equal(await p.inputValue("#quality"),"low");
  await p.locator("#fps-toggle").check();assert.ok(!("splatter" in await p.evaluate(()=>JSON.parse(localStorage["wahaj-ii-options"]))));await p.tap("#options .accept");
  await home.tap(p,"#start");await p.waitForFunction(()=>document.body.classList.contains("playing")||document.getElementById("view-welcome").open);if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
  await p.waitForSelector("body.playing");await p.waitForTimeout(400);assert.ok(!await p.isVisible("#coach"));assert.equal(await p.evaluate(()=>inspectRun().account.state.coins>=735),true);await p.context().close();
 };
 const book=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag="book-"+w+"-"+lang,v=await p.evaluate(home.look);
  assert.ok(v.clear>.55,tag+" "+v.clear);assert.deepEqual([v.touching,v.outside,v.hidden,v.small],[[],[],[],[]],tag);await shot(p,"home-"+w+"-"+lang);
  await p.evaluate(()=>{const b=inspectRun().book;for(let i=0;i<8;i++)i<6?b.beat({originBoss:i,master:i%4}):b.meet({originBoss:i})});
  await p.tap("#open-book");await p.waitForSelector("#guardian-book[open]");assert.equal(await p.textContent("#book-heading"),ar?"سجل الحُرّاس":"Guardian Book");assert.equal(await fits(p,"#guardian-book"),"ok",tag);
  assert.equal(await p.locator("#book-list .boss").count(),12);assert.equal(await p.locator("#book-list .beat").count(),10);assert.equal(await p.locator("#book-list .met").count(),2);assert.equal(await p.locator("#book-week .week-suns>span").count(),7);await shot(p,tag);
  await p.locator("#book-list .boss").last().scrollIntoViewIfNeeded();await shot(p,tag+"-end");
  await p.tap('#book-tabs [data-page="heroes"]');assert.equal(await p.locator("#book-list .hero").count(),18);await shot(p,tag+"-heroes");
  await p.locator('#book-list [data-id="dragon"]').tap();await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-close");
  // Bought on top of the open book: the card and the total follow without closing it.
  const total=()=>p.textContent('#book-tabs [data-page="heroes"] strong'),was=await total();await p.evaluate(()=>{localStorage["wahaj-expedition-v1"]=JSON.stringify({...inspectRun().account.state,coins:5000});inspectRun().account.refresh()});
  await p.locator('#book-list [data-id="shadow"]').tap();await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-buy");await p.waitForSelector('#book-list [data-id="shadow"].open');assert.notEqual(await total(),was);assert.ok(await p.isVisible("#guardian-book"));await shot(p,tag+"-bought");
  await p.evaluate(()=>window.wahjBack?.());await p.waitForFunction(()=>!document.getElementById("guardian-book").open);await p.context().close();
 };
 const gifts=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang,{query:"debug=1&seed=5&bless=1"}),tag="gift-"+w+"-"+lang;await home.tap(p,"#start");await p.waitForSelector("body.playing");
  // A thumb that is still attacking when the window opens does not choose.
  await p.evaluate(()=>{const box=document.getElementById("blessing"),show=box.showModal;box.showModal=function(){show.call(box);document.querySelector("#blessing-cards button").click();window.early=box.open}});
  await finish(p);await p.waitForSelector("#blessing[open]");assert.equal(await p.evaluate(()=>window.early),true);assert.equal(await p.locator("#blessing-cards button").count(),3);const at=await p.evaluate(()=>inspectRun().simClock);
  await p.waitForTimeout(600);assert.equal(await fits(p,"#blessing"),"ok",tag);assert.equal(await p.evaluate(()=>inspectRun().simClock),at,"the fight waits");await shot(p,tag);
  const id=await p.locator("#blessing-cards button").nth(1).getAttribute("data-blessing");await p.locator("#blessing-cards button").nth(1).tap();
  await p.waitForFunction(at=>!inspectRun().reading&&inspectRun().simClock>at,at);assert.deepEqual(await p.evaluate(()=>inspectRun().blessed),{[id]:1});await shot(p,tag+"-taken");
  await p.tap("#btn-pause");await p.waitForSelector("#pause.on");assert.equal(await p.locator("#pause-blessings .chip").count(),1);await p.tap("#resume");
  // Round 2 offers nothing, round 3 does, and Back also takes a gift.
  await finish(p);await p.waitForFunction(()=>inspectRun().wave===3);assert.equal(await p.locator("#blessing[open]").count(),0);await p.evaluate(()=>{if(inspectRun().offerId)inspectRun().chooseUlt(-1)});
  await finish(p);await p.waitForSelector("#blessing[open]");await p.evaluate(()=>window.wahjBack());await p.waitForFunction(()=>!inspectRun().reading);assert.equal(await p.evaluate(()=>Object.values(inspectRun().blessed).reduce((a,b)=>a+b)),2);await p.context().close();
  // Automated play never waits for a hand.
  const auto=await open(w,h,lang);await home.tap(auto,"#start");await auto.waitForSelector("body.playing");await finish(auto);await auto.waitForFunction(()=>inspectRun().wave===2&&!inspectRun().reading&&Object.keys(inspectRun().blessed).length===1);await auto.context().close();
 };
 const pausing=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag="pause-"+w+"-"+lang;await home.tap(p,"#start");await p.waitForSelector("body.playing");await p.waitForTimeout(300);
  await p.keyboard.down("KeyD");await p.waitForTimeout(150);await p.tap("#btn-pause");await p.waitForSelector("#pause.on");await p.waitForTimeout(120);
  const still=()=>p.evaluate(()=>{const g=inspectRun();return [g.simClock,g.fightTime,g.active().pos.x,g.ultCharge[0]]}),was=await still();await p.waitForTimeout(500);assert.deepEqual(await still(),was);
  const names=await p.evaluate(()=>[...document.querySelectorAll(".pause-main button")].map(e=>e.querySelector("span").textContent));assert.deepEqual(names,ar?["العودة للعب","الصوت","الأصوات","من جديد","الرئيسية"]:["Back to Game","Sound","Voices","Restart","Home"]);
  // All five are on the screen without scrolling, and thumb-sized.
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll(".pause-main button")].filter(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return r.height<48||r.width<100||r.bottom>innerHeight||r.top<0||!e.contains(at)||e.scrollWidth>e.clientWidth+1}).map(e=>e.id)),[]);await shot(p,tag);
  const state=id=>p.getAttribute(id,"aria-pressed");
  assert.equal(await state("#pause-sound"),"true");await p.tap("#pause-sound");assert.equal(await state("#pause-sound"),"false");assert.equal(await p.evaluate(()=>localStorage["wahaj-mute"]),"1");assert.equal(await p.textContent("#mute"),"🔇");await p.tap("#pause-sound");assert.equal(await p.evaluate(()=>localStorage["wahaj-mute"]),"0");
  await p.tap("#pause-voice");assert.equal(await state("#pause-voice"),"false");assert.equal(await p.evaluate(()=>JSON.parse(localStorage["wahaj-ii-options"]).voices),false);assert.equal(await p.isChecked("#voices"),false);await shot(p,tag+"-off");await p.tap("#pause-voice");assert.equal(await p.isChecked("#voices"),true);
  // The key held when the card opened is forgotten, so the hero does not run on.
  await p.evaluate(()=>{inspectRun().active().iFrame=30});await p.tap("#resume");await p.waitForFunction(t=>inspectRun().simClock>t,was[0]);await p.waitForTimeout(350);const x=await p.evaluate(()=>inspectRun().active().pos.x);await p.waitForTimeout(250);assert.ok(Math.abs(await p.evaluate(()=>inspectRun().active().pos.x)-x)<.6,"no leaked input");await p.keyboard.up("KeyD");
  await p.tap("#btn-pause");await p.waitForSelector("#pause.on");await p.tap("#restart");await p.waitForFunction(t=>!inspectRun().paused&&inspectRun().fightTime<t,was[1]+.3);assert.equal(await p.evaluate(()=>inspectRun().wave),1);
  await p.tap("#btn-pause");await p.waitForSelector("#pause.on");await p.tap("#retitle");await p.waitForSelector("#title.on");assert.equal(await p.evaluate(()=>document.body.classList.contains("playing")),false);assert.ok(!await p.isVisible("#pause"));await p.context().close();
 };
 // The pause silences what the fight had scheduled, and the menu still answers.
 const sound=async()=>{
  const p=await open(844,390,"en",{listen:true,save:{"wahaj-ii-options":{music:false}}});await home.tap(p,"#start");await p.waitForSelector("body.playing");await p.waitForFunction(()=>window.loudest);
  // The loudest sample that reaches the speakers within some time.
  const peak=(ms,make)=>p.evaluate(async([ms,make])=>{const g=inspectRun();if(make==="boss")for(let i=0;i<4;i++)setTimeout(()=>{g.cue=null;g.bossCue({originBoss:0},"rage")},i*60);if(make==="menu")g.tone(.3,600,600,"sine",.2);return loudest(ms)},[ms,make]);
  assert.ok(await p.evaluate(()=>inspectRun().viewHalf)>0);
  const loud=await peak(300,"boss");assert.ok(loud>.002,"heard: "+loud);
  await p.evaluate(()=>{const g=inspectRun();g.cue=null;g.bossCue({originBoss:0},"rage");g.cue=null;g.bossCue({originBoss:0},"area");g.paused=true});
  // The silence begins with the first frame that sees the pause. On a slow machine that frame may be late, so wait for the card.
  await p.waitForSelector("#pause.on");await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));await p.waitForTimeout(300);
  const held=await peak(400,"boss");assert.ok(held<loud*.02,"quiet while paused: "+held);
  const click=await peak(300,"menu");assert.ok(click>.002,"the menu answers: "+click);
  await p.waitForTimeout(400);await p.evaluate(()=>{inspectRun().active().iFrame=30;inspectRun().paused=false});await p.waitForTimeout(100);assert.ok(await peak(300,"boss")>.002,"and the fight comes back");
  await p.evaluate(()=>{inspectRun().paused=false;document.getElementById("mute").click()});await p.waitForTimeout(250);assert.ok(await peak(300,"boss")<loud*.02,"muted is muted");await p.context().close();
 };
 // A remapped keyboard is what the lessons teach, and a gift worn is announced in one language.
 const keys=async()=>{
  const p=await open(844,390,"en",{save:{"wahaj-ii-options":{attackKey:"KeyX"}}});
  await home.tap(p,"#open-gifts");await p.locator("#suits button").first().scrollIntoViewIfNeeded();await p.locator("#suits button").first().tap();const worn=await p.textContent("#gift-status");assert.match(worn,/Equipped/);assert.doesNotMatch(worn,/[\u0600-\u06ff]/);await p.tap("#gifts .accept");
  await home.tap(p,"#start");await p.waitForSelector("body.playing");
  await p.evaluate(()=>{inspectRun().active().iFrame=60;inspectRun().coach.start()});assert.equal(await p.textContent("#coach kbd"),"WASD");
  await p.keyboard.down("KeyD");await p.waitForFunction(()=>inspectRun().coach.lesson==="attack");await p.keyboard.up("KeyD");assert.equal(await p.textContent("#coach kbd"),"X");
  await p.tap("#btn-pause");await p.tap("#retitle");await p.waitForSelector("#title.on");assert.deepEqual(await p.evaluate(()=>[inspectRun().coaching,inspectRun().coach.active]),[false,false]);assert.ok(!await p.isVisible("#coach"));await p.context().close();
 };
 // Every window and a good part of a run, read letter by letter.
 const languages=lang=>async()=>{
  const p=await open(844,390,lang,{query:"debug=1&seed=5&bless=1"}),script=lang==="en"?"arabic":"latin",found=new Set(),read=async where=>{for(const x of await foreign(p,script))if(!texts.has(x)){texts.add(x);found.add(where+" | "+x)}},texts=new Set();
  await read("home");
  for(const [id,close] of [["#open-options","#options .accept"],["#open-tree","#tree .accept"],["#open-gifts","#gifts .accept"],["#open-league",null],["#highscores",null],["#open-market","#market-close"],["#open-gear","#kit-close"],["#open-chests","#chest-close"],["#dawn",".tale-close"],["#trials",null],["#tower",null],["#power-mode",null],["#story",null],["#helpbtn","#helpClose"],["#open-book","#guardian-book .sheet-close"],["#feedback-home","#report header button"]]){
   await home.tap(p,id);await p.waitForTimeout(180);await read(id);
   if(close&&await p.isVisible(close))await p.tap(close);
   for(let i=0;i<4&&await p.evaluate(()=>!!document.querySelector("dialog[open]")||!document.getElementById("title").classList.contains("on"));i++){await p.evaluate(()=>{if(!document.querySelector("dialog[open]")&&document.body.classList.contains("playing"))document.getElementById("retitle").click();else window.wahjBack()});await p.waitForTimeout(60)}
  }
  await p.tap("#open-book");await p.tap('#book-tabs [data-page="heroes"]');await read("heroes");await p.tap("#guardian-book .sheet-close");
  await p.tap("#open-room");await p.waitForSelector("#bot-picker[open]");await read("team");await home.lead(p);await read("allies");await p.tap("#pick-friends");await p.waitForTimeout(150);await read("room");for(let i=0;i<3;i++)await p.evaluate(()=>document.querySelector("dialog[open]")&&window.wahjBack());
  await home.tap(p,"#start");await p.waitForSelector("body.playing");await p.evaluate(()=>inspectRun().coach.start());await p.waitForTimeout(150);await read("lesson");
  for(let wave=1;wave<=7;wave++){
   await p.evaluate(()=>{const g=inspectRun();g.active().hp=g.active().maxHp;g.active().iFrame=30;if(g.phase==="hunt")g.beginBoss()});await p.waitForTimeout(150);await read("boss "+wave);
   await p.evaluate(()=>{const g=inspectRun(),b=g.enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");if(b){b.shields=0;b.hp=b.maxHp*.12}});await p.waitForTimeout(220);await read("rage "+wave);
   await p.evaluate(()=>{const g=inspectRun(),b=g.enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");if(b){b.shields=0;b.chained=false;g.kill(b,g.active())}});await p.waitForTimeout(180);await read("won "+wave);
   await p.evaluate(()=>{const g=inspectRun();g.phase="celebrate";g.celebrateT=.01});await p.waitForFunction(w=>inspectRun().wave>w,wave);await p.waitForTimeout(120);await read("round "+wave);
   await p.evaluate(()=>{const g=inspectRun();if(g.offerId)g.chooseUlt(-1)});if(await p.locator("#blessing[open]").count()){await p.waitForTimeout(480);await p.tap("#blessing-cards button")}
  }
  await p.evaluate(()=>{inspectRun().equipLegend("fire",2)});await p.waitForTimeout(100);await read("weapon");await p.tap("#btn-pause");await p.waitForTimeout(120);await read("pause");await p.tap("#resume");
  await p.evaluate(()=>{const g=inspectRun();g.soulUsed=true;g.allies.forEach(a=>a.alive=false);g.defeatHero()});await p.waitForSelector("#end.on");await read("end");
  await p.evaluate(()=>document.getElementById("retitle").click());await home.tap(p,"#train");await p.waitForTimeout(200);await read("practice");
  if(lang==="ar")for(const x of [...found])if(allowed.test(x))found.delete(x);
  assert.deepEqual([...found],[],lang);await p.context().close();
 };
 // Latin letters that belong on the Arabic page: key names, units and short codes.
 const allowed=/\| pin: [0-9A-F]{10}$|fps|camera-debug|build-badge|\bKey\b|"kbd"/i;

 const jobs=[lessons(844,390,"en"),lessons(390,844,"ar"),skipping,veteran,book(844,390,"en"),book(390,844,"ar"),book(1024,768,"ar"),gifts(844,390,"ar"),gifts(390,844,"en"),pausing(844,390,"en"),pausing(390,844,"ar"),languages("en"),languages("ar"),sound,keys];
 const [part,of]=(process.argv[2]||"1/1").split("/").map(Number);
 for(let i=part-1;i<jobs.length;i+=of){const t=Date.now();await jobs[i]();console.log("job",i+1,((Date.now()-t)/1000).toFixed(1)+"s")}
 assert.deepEqual(errors,[]);await browser.close();server.close();console.log("Batch 4 browser part "+part+"/"+of+" passed");
})().catch(e=>{console.error(e);process.exit(1)});
