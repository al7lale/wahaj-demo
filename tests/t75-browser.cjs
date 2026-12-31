// Both hero pickers open empty every time, and the new voices play their own recordings in a real page.
// Set SHOT_DIR to keep the pictures. "node tests/t75-browser.cjs 1/2" runs one half, so the parts can run side by side.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 const {linesOf}=await import("../assets/hype.js");
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const shot=(p,name)=>process.env.SHOT_DIR?p.screenshot({path:process.env.SHOT_DIR+"/"+name+".png"}):null;
 const open=async(w,h,lang,reducedMotion="no-preference")=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  // Which recordings are read, and which of them really start.
  await p.addInitScript(()=>{
   window.played=[];const names=new WeakMap(),buffers=new WeakMap(),read=window.fetch,decode=BaseAudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start;
   window.fetch=async(...a)=>{if(window.noBoss&&/vc-boss/.test(a[0]))throw Error("no file");const r=await read(...a),name=String(a[0]).match(/vc-[^/]+(?=\.mp3)/)?.[0];while(window.slow&&[].concat(slow).some(x=>name?.includes(x)))await new Promise(ok=>setTimeout(ok,20));if(name){const bytes=r.arrayBuffer.bind(r);r.arrayBuffer=async()=>{const b=await bytes();names.set(b,name);return b}}return r};
   BaseAudioContext.prototype.decodeAudioData=async function(b,...a){const name=names.get(b),out=await decode.call(this,b,...a);if(name)buffers.set(out,name);return out};
   // `end` moves forward when a voice is cut. Drawn sources are kept apart, with the time they were told to stop.
   const entries=new WeakMap();window.drawn=[];
   // Where every sound goes. A voice is heard only while an open way leads from it to the speakers, looked at in each frame and whenever something is unplugged.
   // The first picture of a cold fight can hold the page for a second or two; `stall` is the longest time without a frame.
   const ways=new WeakMap(),join=AudioNode.prototype.connect,part=AudioNode.prototype.disconnect;
   AudioNode.prototype.connect=function(to,...a){if(to instanceof AudioNode)(ways.get(this)??ways.set(this,new Set()).get(this)).add(to);return join.call(this,to,...a)};
   AudioNode.prototype.disconnect=function(...a){if(!a.length)ways.delete(this);else ways.get(this)?.delete(a[0]);const out=part.apply(this,a);check();return out};
   const live=(n,seen=new Set())=>{if(seen.has(n))return false;seen.add(n);if(n===n.context.destination)return true;if(n instanceof GainNode&&n.gain.value<.001)return false;return [...ways.get(n)??[]].some(x=>live(x,seen))};
   window.track=[];window.stall=0;let seen=performance.now();const check=()=>{for(const {x,node} of track){const now=node.context.currentTime;if(now<x.at||now>x.end-.02)continue;x.seen=(x.seen||0)+1;x.until=now;if(!live(node))x.lost=(x.lost||0)+1}},look=()=>{const now=performance.now();stall=Math.max(stall,(now-seen)/1000);seen=now;check();requestAnimationFrame(look)};requestAnimationFrame(look);
   AudioBufferSourceNode.prototype.start=function(at=0,...a){const name=buffers.get(this.buffer),from=Math.max(at,this.context.currentTime),x=name?{name,at:from,end:from+this.buffer.duration/this.playbackRate.value}:{kind:"noise",at:from,end:1e9};entries.set(this,x);(name?window.played:window.drawn).push(x);if(name)track.push({x,node:this});return start.call(this,at,...a)};
   const tone=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(at=0){const x={kind:"tone",at:Math.max(at,this.context.currentTime),end:1e9};entries.set(this,x);window.drawn.push(x);return tone.call(this,at)};
   const halt=AudioScheduledSourceNode.prototype.stop;AudioScheduledSourceNode.prototype.stop=function(at=0){const x=entries.get(this),now=this.context.currentTime;if(x){if(x.name&&x.end>Math.max(at,now)){x.cut=true}x.end=Math.min(x.end,Math.max(at,now))}return halt.call(this,at)};
  });
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  // One page alone can stand in for a joined screen: it draws what it is sent and simulates nothing.
  await p.route("**/assets/rooms.js*",async r=>{const s=await r.fetch(),t=(await s.text()).replace(/\r\n/g,"\n"),parts=t.split(/(?<=if \(|send\()session\.host(?=\) \{\n      game\.update| \? game\.party\.snapshot)/);assert.equal(parts.length,3);await r.fulfill({response:s,body:parts.join("(session.host&&!window.asGuest)")})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await ready(p);return p;
 };
 const ready=async p=>{await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun)};
 const go=async(p,button,playing)=>{await p.tap(button);if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(playing)};
 // The tower asks who climbs it.
 const climb=async(p,job="warrior")=>{await p.tap("#tower");await p.tap('#classes [data-key="'+job+'"]');await go(p,"#hero-go",()=>inspectRun().tower&&inspectRun().mode==="playing")};
 const leave=async p=>{await p.tap("#btn-pause");await p.tap("#retitle");await p.waitForSelector("#title.on")};
 const leaks=(p,box,lang)=>p.evaluate(([box,lang])=>{const e=document.querySelector(box),text=[e.innerText,...[e,...e.querySelectorAll("[aria-label]")].map(x=>x.getAttribute("aria-label")||"")].join(" ");return text.match(lang==="ar"?/[A-Za-z]{2,}/g:/[\u0600-\u06ff]+/g)||[]},[box,lang]);
 // The hint is whole, inside its window, over nothing else, and moves only where motion is welcome.
 const hint=(p,id)=>p.evaluate(id=>{
  const e=document.getElementById(id),r=e.getBoundingClientRect(),box=e.closest("dialog").getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
  return {text:e.textContent,on:r.width>0&&r.left>=box.left&&r.right<=box.right&&r.top>=box.top&&r.bottom<=box.bottom&&e.contains(hit),cut:e.scrollWidth>e.clientWidth+1,moves:e.getAnimations().length>0,dir:getComputedStyle(e).direction};
 },id);
 const solo=p=>p.evaluate(()=>({pressed:[...document.querySelectorAll('#classes [aria-pressed="true"]')].map(e=>e.dataset.key),go:!document.getElementById("hero-go").disabled,hint:!document.getElementById("hero-hint").hidden,about:!!document.getElementById("hero-title").offsetParent}));
 const team=p=>p.evaluate(()=>({step:document.getElementById("bot-picker").dataset.step,red:[...document.querySelectorAll("#pick-grid .lead")].map(e=>e.dataset.hero),green:[...document.querySelectorAll("#pick-grid .ally")].map(e=>e.dataset.hero),empty:document.querySelectorAll("#pick-slots .slot.empty").length,go:!document.getElementById("pick-go").disabled,hint:document.getElementById("pick-hint").hidden?"":document.getElementById("pick-hint").textContent}));
 // No voice starts before the one before it has ended. A cut voice fades for .05 s.
 const apart=(played,tag)=>{const all=[...played].sort((a,b)=>a.at-b.at);for(let i=1;i<all.length;i++)assert.ok(all[i].at>=all[i-1].end-(all[i-1].cut?.001:.005),tag+" overlap "+JSON.stringify(all.slice(i-1,i+1)))};
 const none={pressed:[],go:false,hint:true,about:false};
 const words=lang=>lang==="ar"?["اختر بطلك أولاً","والآن اختر حليفاً واحداً على الأقل"]:["Pick your hero first","Now pick at least one ally"];
 const blank=lang=>({step:"lead",red:[],green:[],empty:4,go:false,hint:words(lang)[0]});

 const pickers=(w,h,lang,motion)=>async()=>{
  const p=await open(w,h,lang,motion),tag=w+"-"+lang,still=motion==="reduce",rtl=lang==="ar"?"rtl":"ltr";
  // A returning player: a favourite hero and saved teams from older versions, for every hero.
  await p.evaluate(()=>{const o=JSON.parse(localStorage["wahaj-ii-options"]||"{}");localStorage["wahaj-ii-options"]=JSON.stringify({...o,job:"mage"});for(const k of ["wahaj-bots-v1:","wahaj-power-bots-v1:"])for(const j of ["warrior","mage","ninja"])localStorage[k+j]='["heavy","samurai"]'});
  await p.reload();await ready(p);assert.equal(await p.evaluate(()=>inspectRun().discipline),"mage","the home screen keeps the hero");
  await p.tap("#start");assert.deepEqual(await solo(p),none,tag);
  assert.deepEqual(await hint(p,"hero-hint"),{text:words(lang)[0],on:true,cut:false,moves:!still,dir:rtl},tag);assert.deepEqual(await leaks(p,"#hero-picker",lang),[],tag);if(!still)await shot(p,"solo-empty-"+tag);
  // Neither the button nor the code behind it starts a fight without a choice, and a closed hero is none.
  await p.evaluate(()=>{const go=document.getElementById("hero-go");go.disabled=false;go.click();go.disabled=true});assert.equal(await p.evaluate(()=>inspectRun().mode),"title");
  await p.tap('#classes [data-key="archer"]');await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-close");assert.deepEqual(await solo(p),none,tag);
  // Go on a hero who is opened in this same mode closes the window and opens it again at once.
  await p.tap('#classes [data-key="dragon"]');await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-go");await p.waitForSelector("#hero-picker[open]");await p.waitForTimeout(150);assert.deepEqual(await solo(p),none,tag+" sent back");
  await p.tap('#classes [data-key="ninja"]');assert.deepEqual(await solo(p),{pressed:["ninja"],go:true,hint:false,about:true});if(!still)await shot(p,"solo-picked-"+tag);
  // Left without a fight, then after a fight, then after a reload: empty each time.
  await p.tap("#hero-back");await p.tap("#start");assert.deepEqual(await solo(p),none,tag+" again");
  await p.tap('#classes [data-key="ninja"]');await go(p,"#hero-go",()=>inspectRun().mode==="playing");assert.equal(await p.evaluate(()=>inspectRun().active().job),"ninja");
  await leave(p);await p.tap("#start");assert.deepEqual(await solo(p),none,tag+" after a run");await p.tap("#hero-back");
  await p.reload();await ready(p);await p.tap("#start");assert.deepEqual(await solo(p),none,tag+" after a reload");await p.tap("#hero-back");

  await p.tap("#open-room");assert.deepEqual(await team(p),blank(lang),tag);
  assert.deepEqual(await hint(p,"pick-hint"),{text:words(lang)[0],on:true,cut:false,moves:!still,dir:rtl},tag);assert.deepEqual(await leaks(p,"#bot-picker",lang),[],tag);if(!still)await shot(p,"team-empty-"+tag);
  // A room would send the hero of an earlier visit, so Friends waits for a choice too, also behind the button.
  const friends=()=>p.evaluate(()=>{const b=document.getElementById("pick-friends");return {shut:b.disabled,room:document.getElementById("room").open}});
  assert.deepEqual(await friends(),{shut:true,room:false},tag);await p.evaluate(()=>{const b=document.getElementById("pick-friends");b.disabled=false;b.click();b.disabled=true});assert.deepEqual(await friends(),{shut:true,room:false},tag);
  await p.tap('#pick-grid [data-hero="mage"]');assert.equal((await friends()).shut,false);await p.tap("#pick-clear");assert.equal((await friends()).shut,true,"cleared");assert.deepEqual(await team(p),blank(lang));
  await p.tap('#pick-grid [data-hero="ninja"]');await p.tap("#pick-friends");await p.waitForSelector("#room[open]");assert.equal(await p.evaluate(()=>inspectRun().discipline),"ninja");
  await p.tap("#leave-room");await p.tap("#open-room");assert.deepEqual(await team(p),blank(lang),tag+" after the room");assert.equal((await friends()).shut,true);
  await p.tap('#pick-grid [data-hero="mage"]');assert.deepEqual(await team(p),{step:"ally",red:["mage"],green:[],empty:3,go:false,hint:words(lang)[1]},tag);assert.equal((await hint(p,"pick-hint")).on,true);if(!still)await shot(p,"team-allies-"+tag);
  await p.tap('#pick-grid [data-hero="ninja"]');assert.deepEqual(await team(p),{step:"ally",red:["mage"],green:["ninja"],empty:2,go:true,hint:""});
  // Back returns to the hero and keeps everybody. One more leaves, and the next visit starts empty.
  await p.tap("#pick-back");assert.deepEqual(await team(p),{step:"lead",red:["mage"],green:["ninja"],empty:2,go:true,hint:""});
  await p.tap("#pick-back");await p.tap("#open-room");assert.deepEqual(await team(p),blank(lang),tag+" again");
  for(const j of ["mage","ninja"])await p.tap('#pick-grid [data-hero="'+j+'"]');await go(p,"#pick-go",()=>inspectRun().party);
  await leave(p);await p.tap("#open-room");assert.deepEqual(await team(p),blank(lang),tag+" after a run");await p.tap("#pick-back");
  await p.reload();await ready(p);await p.tap("#open-room");assert.deepEqual(await team(p),blank(lang),tag+" after a reload");await p.tap("#pick-back");
  // The team of the power rounds uses the same window.
  await p.evaluate(()=>inspectRun().pickBots("power1"));assert.deepEqual(await team(p),blank(lang),tag+" power");
  await p.context().close();
 };

 const voices=lang=>async()=>{
  const p=await open(844,390,lang);await p.tap("#open-room");for(const j of ["warrior","mage","ninja","heavy"])await p.tap('#pick-grid [data-hero="'+j+'"]');await go(p,"#pick-go",()=>inspectRun().party);
  await p.evaluate(()=>{
   const g=inspectRun();g.fillMobs=()=>{};g.killGoal=1e9;for(const e of g.enemies){e.alive=false;e.remove=true}
   for(const x of g.party.players){x.hero.hp=x.hero.maxHp=99999;const c=x.controller;x.fire=c.tryUlt.bind(c);if(c!==g)c.tryUlt=()=>{}}
   window.fire=i=>{const c=g.party.players[i].controller;c.stormT=0;c.ultCharge[0]=100;g.party.players[i].fire(0)};
   window.boss=[];const real=g.onBossLine;g.onBossLine=x=>{boss.push(x);real(x)};window.said=[];const say=g.onHype;g.onHype=x=>{said.push({text:x.text,job:x.unit.job});say(x)};
  });
  await p.waitForFunction(()=>inspectRun().simClock>1);await p.waitForTimeout(1500);
  // Three teammates at once: one is heard, with the name of the ultimate and then a line of their own, and the bubble says the same.
  await p.evaluate(()=>{played.length=0;for(const i of [1,2,3])fire(i)});await p.waitForFunction(()=>said.length===1);await p.waitForSelector(".team-say:not([hidden])");
  let r=await p.evaluate(()=>({played:[...played],said:[...said]}));
  assert.equal(r.played.length,2,JSON.stringify(r));assert.equal(r.played[0].name,"vc-mage-ult-"+lang);assert.match(r.played[1].name,new RegExp("^vc-mage-hype-"+lang+"(-2)?$"));apart(r.played,"ultimate and hype");
  const take=Number(r.played[1].name.match(/-(\d)$/)?.[1]??1)-1;assert.equal(r.said[0].text,linesOf("mage","hype")[take][lang==="ar"?0:1]);await shot(p,"ally-hype-"+lang);
  // The three moments of the boss, each from its own recording in this language.
  await p.evaluate(()=>{const g=inspectRun();g.nextBoast=g.nextHype=1e9;g.floor=0;played.length=0;g.beginBoss();window.foe=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);foe.hp=foe.maxHp=1e6});
  await p.waitForFunction(()=>inspectRun().simClock>inspectRun().floor);await p.evaluate(()=>{foe.hp=foe.maxHp*.2});await p.waitForFunction(()=>boss.length===2);await p.waitForFunction(()=>inspectRun().simClock>inspectRun().floor);
  await p.evaluate(()=>{const g=inspectRun();g.kill(foe,g.active())});await p.waitForFunction(()=>said.length===4,null,{timeout:20000});
  r=await p.evaluate(()=>({played:[...played],boss:[...boss],said:said.slice(1)}));assert.deepEqual(r.boss.map(x=>x.moment),["enter","low","fall"]);
  assert.match(r.boss[0].job,/^g[0-7]$/);assert.equal(r.boss[2].job,r.boss[0].job);
  const spoken=r.played.filter(x=>/^vc-(boss|g[0-7])-/.test(x.name));assert.deepEqual(spoken.map(x=>x.name),r.boss.map(x=>"vc-"+x.job+"-"+x.moment+"-"+lang+(x.take?"-"+(x.take+1):"")));
  const cheers=r.played.filter(x=>x.name.includes("-cheer-"));assert.equal(cheers.length,3);assert.ok(cheers.every(x=>x.at>=spoken[2].end),"the team waits for the scream "+JSON.stringify(r.played));
  apart(r.played,"boss and cheers");assert.ok(r.played.every(x=>!x.cut),"nobody was cut");
  assert.ok(r.played.every(x=>x.name.includes("-"+lang)),"one language only");
  // The player's ultimate, then two callouts, then a pause in the middle of three cheers.
  await p.waitForFunction(()=>inspectRun().simClock>inspectRun().floor);await p.evaluate(()=>{const g=inspectRun();played.length=said.length=0;g.offerId=null;g.celebrateT=1e9;g.nextHype=0;g.hypeRandom=()=>.1;fire(0)});
  await p.waitForFunction(()=>said.length===2);r=await p.evaluate(()=>[...played]);assert.deepEqual(r.map(x=>x.name.split("-")[2]),["ult","call","call"]);apart(r,"callouts");
  await p.waitForFunction(()=>inspectRun().simClock>inspectRun().floor);await p.evaluate(()=>{played.length=said.length=0;inspectRun().cheerFor(0)});await p.waitForFunction(()=>played.length===1);
  await p.tap("#btn-pause");await p.waitForSelector("#pause.on");await p.waitForTimeout(1800);r=await p.evaluate(()=>[...played]);assert.equal(r.length,1,"no voice while paused");assert.ok(r[0].cut);
  await p.tap("#resume");await p.waitForFunction(()=>said.length===3);r=await p.evaluate(()=>[...played]);assert.equal(r.length,3);apart(r,"cheers after a pause");assert.ok(r.every(x=>x.name.includes("-"+lang)),"one language only");
  // Switched off: the words stay, the voices do not.
  await p.evaluate(()=>{const e=document.getElementById("voices");e.checked=false;e.dispatchEvent(new Event("change",{bubbles:true}));const g=inspectRun();played.length=0;said.length=0;g.hypes=[];g.nextBoast=g.floor=g.held=0;fire(2);g.bossSays("enter");g.nextBoast=g.floor=0;fire(2)});
  await p.waitForFunction(()=>said.length===1);assert.equal(await p.evaluate(()=>played.length),0,"muted");await p.context().close();
 };
 // Waits for the whole recording, then: nobody cut it, and its way to the speakers was open from the first frame to the last.
 const finished=async(p,name,tag)=>{
  await p.waitForFunction(name=>played.some(x=>x.name.startsWith(name)),name,{timeout:9000}).catch(()=>assert.fail(tag+": "+name+" was not heard"));
  await p.waitForFunction(name=>{const t=track.find(t=>t.x===played.find(x=>x.name.startsWith(name)));return t.node.context.currentTime>t.x.end+.05},name,{timeout:12000});
  const x=await p.evaluate(name=>{const x=played.find(x=>x.name.startsWith(name));return {...x,stall,long:track.find(t=>t.x===x).node.buffer.duration}},name),say=tag+" "+JSON.stringify(x);
  assert.ok(!x.cut&&!x.lost&&x.seen>0,say);assert.ok(x.end-x.at>=x.long-.01,say);assert.ok(x.end-x.until<.4+x.stall,"watched to the end: "+say);return x;
 };
 // A tower and a rush open with their boss. The laugh is heard to its end, with cold files and with warm ones.
 const openings=lang=>async()=>{
  const p=await open(844,390,lang),laughs=()=>p.evaluate(()=>played.filter(x=>x.name.includes("-enter-")));
  const whole=async tag=>{const x=await finished(p,tag.startsWith("rush")?"vc-m0-enter":"vc-boss-enter",tag);assert.equal((await laughs()).length,1,tag);assert.ok(x.name.includes("-"+lang),tag)};
  // The same fight again out of the pause, where the way out was closed.
  const again=async tag=>{await p.tap("#btn-pause");await p.waitForSelector("#pause.on");await p.waitForTimeout(250);await p.evaluate(()=>{played.length=0;window.stall=0});await p.tap("#restart");await p.waitForFunction(()=>inspectRun().mode==="playing"&&!inspectRun().paused);await whole(tag+" restarted")};
  for(const visit of ["cold","warm"]){
   await p.evaluate(()=>{played.length=0});await p.tap("#open-modes");await climb(p);await whole("tower "+visit);await again("tower "+visit);await leave(p);
   await p.evaluate(()=>{played.length=0});if(!await p.isVisible("#trials"))await p.tap("#open-modes");await p.tap("#trials");const race=p.locator("button:visible",{hasText:lang==="ar"?"سباق الزعماء":"Boss race"}).first();await race.tap();await p.tap('#classes [data-key="warrior"]');await p.tap("#hero-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>inspectRun().trial?.id==="rush");await whole("rush "+visit);await again("rush "+visit);
   await leave(p);if(await p.evaluate(()=>document.getElementById("modes-sheet").open))await p.tap("#modes-sheet .sheet-close");
  }
  await p.context().close();
 };
 // The last scream of a boss: after an ultimate that was read late, under a new ultimate, and when it ends the whole run.
 const screams=lang=>async()=>{
  const p=await open(844,390,lang),ult="vc-ninja-ult-",fall="vc-boss-fall-";
  await p.evaluate(()=>{window.slow="vc-ninja-ult"});  await p.tap("#open-modes");await climb(p,"ninja");
  await p.evaluate(()=>{window.strike=()=>{const g=inspectRun();g.stormT=0;g.ultCharge[0]=100;g.tryUlt(0)};window.fell=()=>{const g=inspectRun();g.kill(g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe"),g.active())}});
  const names=()=>p.evaluate(()=>played.map(x=>x.name)),sounding=()=>p.evaluate(()=>[...played]),quiet=()=>p.waitForFunction(()=>{const g=inspectRun();return g.simClock>g.floor&&!g.lines.length});
  await quiet();
  // The ultimate is read half a second late. The scream waits for its real end.
  await p.evaluate(()=>{const g=inspectRun();g.active().hp=g.active().maxHp=99999;played.length=0;strike();fell();g.celebrateT=1e9});await p.waitForTimeout(480);assert.deepEqual(await names(),[]);await p.evaluate(()=>{window.slow=""});
  await finished(p,fall,"late ultimate");let all=await sounding();assert.deepEqual(all.map(x=>x.name.slice(0,12)),[ult.slice(0,12),fall.slice(0,12)]);apart(all,"late ultimate");assert.ok(all.every(x=>!x.cut));
  // An ultimate in the middle of a scream: the scream goes on, the name of the power follows.
  await quiet();await p.evaluate(()=>{played.length=0;inspectRun().bossSays("fall")});await p.waitForFunction(()=>played.length===1);await p.waitForTimeout(200);await p.evaluate(()=>strike());
  await finished(p,ult,"ultimate after the scream");all=await sounding();assert.deepEqual(all.map(x=>x.name.slice(0,12)),[fall.slice(0,12),ult.slice(0,12)]);apart(all,"ultimate in a scream");assert.ok(all.every(x=>!x.cut&&!x.lost));
  // The last boss of a rush. The results open on time, whoever speaks is cut then, and nobody speaks behind them.
  const rushFall="vc-m0-fall-";
  const last=async()=>{await p.evaluate(()=>{const g=inspectRun();g.startRun(false,false,false,0,"rush")});await quiet();await p.evaluate(()=>{const g=inspectRun();g.wave=4;g.active().hp=g.active().maxHp=99999;played.length=0;window.stall=0;window.shown=0;const t=track[0].node.context,look=()=>{if(document.querySelector("#end.on"))shown=t.currentTime;else if(g.mode!=="title")requestAnimationFrame(look)};look()})};
  await last();await p.evaluate(()=>{strike();fell()});assert.equal(await p.evaluate(()=>inspectRun().mode),"victory");
  await p.waitForSelector("#end.on");await p.waitForTimeout(2600);const shown=await p.evaluate(()=>window.shown);all=await sounding();assert.ok(all.length&&all.every(x=>x.end<=shown+.001),"silent results "+JSON.stringify([shown,all]));assert.ok(!all.some(x=>x.name.startsWith(rushFall)),"the scream that still waited is given up");apart(all,"final");await shot(p,"rush-won-"+lang);
  // Without an ultimate the scream begins at once, and the results cut it.
  await last();await p.evaluate(()=>fell());await p.waitForSelector("#end.on");await p.waitForTimeout(1500);{const cut=await p.evaluate(()=>window.shown),heard=await sounding();assert.equal(heard.length,1);assert.ok(heard[0].name.startsWith(rushFall)&&heard[0].cut&&heard[0].end<=cut+.001,JSON.stringify([cut,heard]))}
  // Switched off, the last ultimate and the scream make no sound and the results come. Switched on again they stay, and no scream follows.
  await last();const muted=await p.evaluate(async()=>{
   const frame=()=>new Promise(requestAnimationFrame),end=document.getElementById("end"),flip=()=>document.getElementById("voices").click();
   flip();strike();fell();for(const until=performance.now()+9000;!end.classList.contains("on")&&performance.now()<until;)await frame();
   const came=end.classList.contains("on");flip();let gone=0;for(const until=performance.now()+3000;performance.now()<until;){await frame();if(!end.classList.contains("on"))gone++}
   return {came,gone,on:document.getElementById("voices").checked};
  });
  assert.deepEqual(muted,{came:true,gone:0,on:true});assert.ok(!(await names()).some(n=>n.startsWith(rushFall)),"no scream behind the results");
  // The next boss of a tower arrives during the scream of the last one, and then comes an ultimate: scream, power, laugh.
  await p.evaluate(()=>{const g=inspectRun();played.length=0;g.freshTower=true;g.startRun(false,false,true)});await finished(p,"vc-boss-enter-","tower laugh");await quiet();
  await p.evaluate(()=>{const g=inspectRun();g.active().hp=g.active().maxHp=99999;played.length=0;fell()});await p.waitForFunction(()=>inspectRun().lines.some(x=>x.moment==="enter"));await p.evaluate(()=>strike());
  await finished(p,"vc-boss-enter-","laugh after the ultimate");all=await sounding();assert.deepEqual(all.map(x=>x.name.slice(0,12)),["vc-boss-fall","vc-ninja-ult","vc-boss-ente"]);apart(all,"tower");assert.ok(all.every(x=>!x.cut&&!x.lost));
  // Left while it still waits: never heard. Left in the middle of it: silent at once.
  await last();await p.evaluate(()=>{strike();fell();document.getElementById("retitle").click()});await p.waitForTimeout(2600);assert.ok(!(await names()).some(n=>n.startsWith(rushFall)),"left before the scream");
  await last();await p.evaluate(()=>fell());await p.waitForFunction(()=>played.some(x=>x.name.startsWith("vc-m0-fall")));await p.evaluate(()=>document.getElementById("retitle").click());assert.ok((await sounding()).at(-1).cut,"left in the scream");
  await p.context().close();
  // The scream of the final boss is still loading when the run is won.
  const q=await open(844,390,lang);await q.evaluate(()=>{window.slow="vc-m0-fall"});await q.tap("#open-modes");await climb(q);await finished(q,"vc-boss-enter","cold");
  await q.evaluate(()=>{const g=inspectRun();g.startRun(false,false,false,0,"rush");g.wave=4});await q.waitForFunction(()=>inspectRun().simClock>inspectRun().floor);
  await q.evaluate(()=>{const g=inspectRun();played.length=0;g.kill(g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe"),g.active())});await q.waitForTimeout(400);await q.evaluate(()=>{window.slow=""});
  // Still loading when the results open: it is given up, not said behind them.
  await q.waitForSelector("#end.on");await q.waitForTimeout(2600);assert.ok(!(await q.evaluate(()=>played.some(x=>x.name.startsWith("vc-m0-fall")&&!x.cut))),"no late scream behind the results");await q.context().close();
 };
 // An ultimate while a recording is still loading: the laugh and the low-health line follow it, and a teammate's line is not used up.
 const loading=lang=>async()=>{
  const p=await open(844,390,lang);await p.evaluate(()=>{window.slow="vc-boss-enter"});await p.tap("#open-modes");await climb(p);
  const order=()=>p.evaluate(()=>[...played].sort((a,b)=>a.at-b.at).map(x=>x.name.split("-").slice(1,3).join(" ")));
  await p.waitForFunction(()=>{
   const g=inspectRun();if(g.bossLoading()?.moment!=="enter")return false;
   const b=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);b.hp=b.maxHp=1e7;g.active().hp=g.active().maxHp=99999;played.length=0;g.stormT=0;g.ultCharge[0]=100;g.tryUlt(0);window.slow="";return true;
  });
  await finished(p,"vc-boss-enter-"+lang,"laugh read late");assert.deepEqual(await order(),["warrior ult","boss enter"]);apart(await p.evaluate(()=>[...played]),"laugh read late");await p.context().close();

  const q=await open(844,390,lang);await q.evaluate(()=>{window.slow=["vc-boss-low","vc-warrior-hype"]});await q.tap("#open-room");for(const j of ["mage","warrior"])await q.tap('#pick-grid [data-hero="'+j+'"]');await go(q,"#pick-go",()=>inspectRun().party);
  await q.evaluate(()=>{const g=inspectRun();g.fillMobs=()=>{};g.killGoal=1e9;for(const e of g.enemies){e.alive=false;e.remove=true}for(const x of g.party.players){x.hero.hp=x.hero.maxHp=99999;const c=x.controller;x.fire=c.tryUlt.bind(c);if(c!==g)c.tryUlt=()=>{}}window.fire=i=>{const c=g.party.players[i].controller;g.offerId=null;c.stormT=0;c.ultCharge[0]=100;g.party.players[i].fire(0)};g.nextBoast=g.nextHype=1e9;g.beginBoss();window.foe=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);foe.hp=foe.maxHp=1e7});
  await finished(q,"vc-"+await q.evaluate(()=>inspectRun().bossJob)+"-enter-"+lang,"before the low line");await q.evaluate(()=>{foe.hp=1e6});await q.waitForFunction(()=>inspectRun().bossLoading()?.moment==="low"&&(played.length=0,fire(0),window.slow="vc-warrior-hype",true));
  await finished(q,"vc-boss-low-"+lang,"low line read late");assert.deepEqual(await q.evaluate(()=>played.map(x=>x.name.split("-").slice(1,3).join(" "))),["mage ult","boss low"]);
  // A teammate's line is cut off while it loads. Nobody heard it, so it is the next one again.
  const calm=()=>q.waitForFunction(()=>{const g=inspectRun();return g.simClock>g.floor&&!g.lines.length&&!g.boast&&!g.faint});
  await calm();await q.evaluate(()=>{window.said=[];const g=inspectRun(),real=g.onHype;g.onHype=x=>{said.push(x.text);real(x)};g.nextBoast=0;played.length=0;fire(1)});
  await q.waitForFunction(()=>said.length===1&&(fire(0),window.slow="",true));await calm();assert.ok(!(await q.evaluate(()=>played.some(x=>x.name.includes("-hype-")))),"never heard");
  await q.evaluate(()=>{inspectRun().nextBoast=0;played.length=0;fire(1)});await finished(q,"vc-warrior-hype-"+lang,"hype again");const said=await q.evaluate(()=>window.said);assert.equal(said.length,2);assert.equal(said[1],said[0]);
  await q.context().close();
 };
 // A joined screen: the frame with which the host goes on after a pause already brings a boss, or ends one.
 const guests=lang=>async()=>{
  const p=await open(844,390,lang);await p.tap("#open-room");for(const j of ["warrior","mage"])await p.tap('#pick-grid [data-hero="'+j+'"]');await go(p,"#pick-go",()=>inspectRun().party);await p.waitForFunction(()=>inspectRun().simClock>1);
  await p.evaluate(async()=>{
   const [{Party},{partyAPI}]=await Promise.all([import("./assets/party.js"),import("./assets/game.js")]),g=inspectRun(),frame=JSON.stringify({...g.party.snapshot(),phase:"hunt",units:[],shots:[],loot:[],warnings:[],events:[]});
   window.asGuest=true;g.party.close();const mate=new Party(g,partyAPI(g),["warrior","mage"],1);window.send=over=>mate.receive({...JSON.parse(frame),...over});send({});
  });
  await p.waitForTimeout(1200);
  for(const [before,after,name] of [["hunt","boss","vc-boss-enter-"],["boss","celebrate","vc-boss-fall-"]]){
   await p.evaluate(phase=>send({phase,paused:true}),before);await p.waitForTimeout(300);await p.evaluate(phase=>{played.length=0;window.stall=0;send({phase})},after);await finished(p,name+lang,"guest after a pause");
  }
  await p.context().close();
 };
 // Without the files the boss is drawn. Every part of that roar, the breath as well, ends with the voices.
 const roar=async()=>{
  const p=await open(844,390,"en");await p.evaluate(()=>{window.noBoss=true});await p.tap("#start");await p.tap('#classes [data-key="ninja"]');await go(p,"#hero-go",()=>inspectRun().mode==="playing");
  await p.waitForFunction(()=>{const g=inspectRun();g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}return g.simClock>1.5});
  for(const way of ["switch","leave"]){
   const r=await p.evaluate(async way=>{
    const g=inspectRun();for(let i=0;i<40;i++){window.drawn.length=0;g.hushVoices();g.lines=[];g.held=0;g.bossSays("fall");if(drawn.filter(x=>x.kind==="noise").length>=2)break;await new Promise(ok=>setTimeout(ok,100))}
    // One turn of the page: nothing else can have drawn a sound in between.
    const parts=[...drawn],later=parts.filter(x=>x.kind==="noise").length;document.getElementById(way==="switch"?"voices":"retitle").click();const ends=parts.map(x=>x.end-x.at);
    return {later,tones:parts.filter(x=>x.kind==="tone").length,left:parts.filter((x,i)=>ends[i]>.02).length};
   },way);
   assert.deepEqual(r,{later:2,tones:12,left:0},way);if(way==="switch")await p.evaluate(()=>document.getElementById("voices").click());
  }
  await p.context().close();
 };
 try{
  const jobs=[pickers(844,390,"ar"),pickers(844,390,"en"),pickers(568,320,"en"),pickers(568,320,"ar"),pickers(390,844,"ar"),pickers(390,844,"en"),pickers(844,390,"ar","reduce"),pickers(1180,820,"en"),voices("ar"),voices("en"),openings("ar"),openings("en"),screams("ar"),screams("en"),guests("ar"),guests("en"),roar,loading("ar"),loading("en")];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];assert.ok(todo.length);
  await Promise.all([0,1].map(async()=>{for(let job;job=todo.shift();)await job().catch(e=>failed.push(e.stack.slice(0,1800)))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Empty pickers, teammates' ultimates and boss voices PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
