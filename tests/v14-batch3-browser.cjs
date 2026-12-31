// The cinematic home, both hero pickers, suggestions, speech bubbles and recorded voices in a real page.
// "node tests/v14-batch3-browser.cjs 1/3" runs one third, so the parts can run side by side.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const shot=(p,name)=>process.env.BATCH_DIR?p.screenshot({path:process.env.BATCH_DIR+"/"+name+".png"}):null;
 const open=async(w,h,lang)=>{
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.copied=text}}});
   // Every recording that starts, by its place in memory.
   window.spoken=0;window.lines=[];const {start,stop}=AudioBufferSourceNode.prototype;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&window.clips?.has(this.buffer)){window.spoken++;const at=Math.max(a[0]||0,this.context.currentTime);window.lines.push(this.line={at,end:at+this.buffer.duration/this.playbackRate.value})}return start.apply(this,a)};
   // A line that makes way is over when its fade is. One that ends by itself is known to a hundredth of a second only.
   AudioBufferSourceNode.prototype.stop=function(...a){if(this.line){const end=Math.max(a[0]||0,this.context.currentTime);if(end<this.line.end)Object.assign(this.line,{end,cut:true})};return stop.apply(this,a)};
   window.clips=new Set();const decode=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=async function(...a){const b=await decode.apply(this,a);window.clips.add(b);return b};
  });
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled");return p;
 };
 const noTry=p=>p.evaluate(()=>[...document.querySelectorAll("button,a")].filter(e=>/lock-practice|lock-try/.test(e.id)||/^(try|جرّب)/i.test(e.textContent.trim())&&!e.closest("#market")).map(e=>e.id+" "+e.textContent));
 const fits=(p,box)=>p.evaluate(box=>{const r=document.querySelector(box).getBoundingClientRect();if(!r.width||!r.height||r.top<0||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5)return "offscreen "+JSON.stringify(r);return [...document.querySelectorAll(box+" button")].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent).join()||"ok"},box);

 const menus=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag=w+"-"+lang;await p.waitForFunction(()=>window.inspectRun);
  const v=await p.evaluate(home.look);assert.ok(v.clear>.55,tag+" clear art "+v.clear);assert.deepEqual([v.touching,v.outside,v.hidden,v.small],[[],[],[],[]],tag);
  const picture=await home.art(p);home.assertArt(picture,tag);console.log(tag,"clear art",(v.clear*100).toFixed(1)+"% between the controls,",(picture.clear*100).toFixed(1)+"% of the eclipse seen");
  await p.evaluate(()=>{const e=document.createElement("div");e.id="probe";e.style.cssText="position:fixed;left:-50px;top:0;width:90px;height:20px";document.body.append(e)});assert.match(await fits(p,"#probe"),/^offscreen/,"the check itself notices a dialog that leaves the screen");await p.evaluate(()=>document.getElementById("probe").remove());
  const badge=await p.locator(".home .build-badge").boundingBox();assert.ok(badge.y<h*.25);assert.match(await p.textContent(".home .build-badge"),/^v\d+\.\d+\.\d+(-[a-z]+)?$/);
  assert.deepEqual([await p.textContent("#start"),await p.textContent("#open-room")],ar?["لعب فردي","لعب جماعي"]:["Solo Play","Team Play"]);
  assert.equal(await p.locator("#classes:visible").count(),0,"no heroes on the home screen");await shot(p,"home-"+tag);

  // Solo: the picker opens, a closed hero shows its goal and can never be the one who starts.
  await p.tap("#start");await p.waitForSelector("#hero-picker[open]");assert.equal(await p.textContent("#hero-heading"),ar?"اختر بطلك":"Choose Your Hero");assert.equal(await p.textContent("#hero-go"),ar?"ابدأ القتال":"Start Battle");
  assert.deepEqual([await p.isDisabled("#hero-go"),await p.locator('#classes [aria-pressed="true"]').count(),await p.textContent("#hero-hint")],[true,0,ar?"اختر بطلك أولاً":"Pick your hero first"]);
  assert.equal(await fits(p,"#hero-picker"),"ok",tag);assert.equal(await p.locator("#classes .locked .lock-goal").count(),await p.locator("#classes .locked").count());await shot(p,"solo-"+tag);
  await p.tap('#classes [data-key="archer"]');await p.waitForSelector("#unlock-card[open]");assert.deepEqual(await noTry(p),[]);await p.tap("#lock-close");
  assert.equal(await p.evaluate(()=>inspectRun().discipline),"warrior");assert.equal(await p.getAttribute('[data-key="archer"]',"aria-pressed"),"false");assert.equal(await p.isDisabled("#hero-go"),true,"a closed hero is no choice");
  await p.tap('#classes [data-key="mage"]');assert.equal(await p.isDisabled("#hero-go"),false);assert.equal(await p.isVisible("#hero-hint"),false);await p.tap("#hero-back");assert.equal(await p.locator("#hero-picker[open]").count(),0);

  // Team: one red hero of your own, then green allies. A closed hero may join only as a bot.
  await p.tap("#open-room");await p.waitForSelector("#bot-picker[open]");assert.equal(await p.locator("#pick-grid .lead").count(),0);assert.equal(await p.textContent("#pick-hint"),ar?"اختر بطلك أولاً":"Pick your hero first");
  await p.tap('#pick-grid [data-hero="tide"]');await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-close");assert.equal(await p.evaluate(()=>inspectRun().discipline),"warrior","looking at a hero keeps nothing");await shot(p,"lead-"+tag);
  await p.tap('#pick-grid [data-hero="ninja"]');assert.equal(await p.getAttribute("#bot-picker","data-step"),"ally");assert.equal(await p.isDisabled("#pick-go"),true);
  for(const job of ["heavy","archer"])await p.tap('#pick-grid [data-hero="'+job+'"]');
  const look=await p.evaluate(()=>{const hue=e=>{const [r,g,b]=getComputedStyle(e).borderTopColor.match(/\d+/g).map(Number);return r>g+60&&r>b+60?"red":g>r+60&&g>b+60?"green":"other"},one=s=>document.querySelector(s);
   return {lead:hue(one("#pick-grid .lead")),leadSlot:hue(one("#pick-slots .slot.lead")),allies:[...document.querySelectorAll("#pick-grid .ally")].map(hue),words:[one("#pick-grid .lead .role").textContent,one("#pick-grid .ally .role").textContent],shut:one('#pick-grid [data-hero="archer"]').textContent,note:one("#pick-warning").textContent,go:one("#pick-go").textContent,back:one("#pick-back").textContent}});
  assert.deepEqual([look.lead,look.leadSlot,look.allies],["red","red",["green","green"]]);assert.deepEqual(look.words,ar?["بطلك","حليف"]:["YOUR HERO","ALLY"]);
  assert.match(look.shut,ar?/🔒 للبوت فقط/:/🔒 AI only/);assert.match(look.note,ar?/للبوت فقط — غير قابل للتحكم حتى تفتحه/:/AI bot only — not controllable until unlocked/);
  assert.deepEqual([look.go,look.back],ar?["ابدأ القتال","رجوع"]:["Start Battle","Back"]);assert.equal(await fits(p,"#bot-picker"),"ok",tag);assert.deepEqual(await noTry(p),[]);await shot(p,"team-"+tag);
  await p.tap("#pick-back");assert.equal(await p.getAttribute("#bot-picker","data-step"),"lead");await p.tap("#pick-back");

  // Suggestions & Complaints: the player picks what it is about. No address is shown, selectable or offered to copy.
  // The last error names a player, a folder and half an emoji. The window opens all the same, and none of them leaves.
  await p.evaluate(()=>window.dispatchEvent(new ErrorEvent("error",{message:"Probe sami@example.org in C:\\Users\\Sami Ali\\save.txt, \ud83d end"})));
  await p.tap("#feedback-home");await p.waitForSelector("#mail-us:visible");
  // What a mail button really opens: a subject for its kind, and a body with the game details.
  const letter=async(id,subject,...parts)=>{
   const [href,shown]=await p.evaluate(id=>[document.querySelector(id).href,document.querySelector(".build-badge").textContent],id),at=href.indexOf("?"),q=new URLSearchParams(href.slice(at+1)),body=q.get("body")||"";
   assert.ok(href.startsWith("mailto:")&&at>7,id);assert.equal(q.get("subject"),ar?"[وهج] "+subject[0]:"[Wahj] "+subject[1]);
   for(const part of [(ar?"الإصدار: ":"Version: ")+shown.replace(/^v/,""),ar?"اللغة: العربية":"Language: English",...parts])assert.ok(part&&body.includes(part),id+" "+part+" in "+body);
   assert.ok(!/\S@\S+\.\S/.test(body),"no address in the letter itself")};
  await letter("#mail-us",["اقتراح","Suggestion"]);
  const picked=()=>p.evaluate(()=>[...document.querySelectorAll("#mail-kind label")].map(l=>[l.textContent.trim(),l.querySelector("input").checked]));
  assert.deepEqual((await picked()).map(([t,on])=>[t.replace(/^\P{L}+/u,""),on]),ar?[["اقتراح",true],["شكوى",false]]:[["Suggestion",true],["Complaint",false]]);
  await p.locator("#mail-kind label").nth(1).tap();assert.deepEqual((await picked()).map(x=>x[1]),[false,true]);
  assert.ok(!/\S@\S+\.\S/.test(await p.innerText("#report")));assert.equal(await p.locator("#copy-mail,#mail-address").count(),0);await letter("#mail-us",["شكوى","Complaint"]);
  assert.equal(await fits(p,"#report"),"ok",tag);await shot(p,"mail-"+tag);
  // The problem report can be mailed as soon as something is written.
  await p.tap("#report-more summary");assert.equal(await p.isVisible("#mail-report"),false);await p.fill("#note","my words");assert.equal(await p.isVisible("#mail-report"),true);
  await letter("#mail-report",["مشكلة","Problem"],"my words",await p.inputValue("#topic"),await p.textContent("#diagnostics"));
  const told=await p.textContent("#diagnostics"),sent=decodeURIComponent(await p.getAttribute("#mail-report","href")).split("?").slice(1).join("?");for(const text of [told,sent]){assert.ok(text.includes("Probe [email] in [path], end"),text);assert.doesNotMatch(text,/sami|Users/i)}
  await p.tap("#copy-report");await p.waitForFunction(()=>window.copied);const copied=await p.evaluate(()=>window.copied);assert.ok(copied.includes("Probe [email] in [path], end"),copied);assert.doesNotMatch(copied,/sami|Users/i);
  await p.tap("#report header button");await home.tap(p,"#train");await p.waitForFunction(()=>inspectRun().training);
  assert.equal(await p.locator("#practice-picks [data-job]:visible").count(),7,"only heroes that are open");assert.deepEqual(await noTry(p),[]);await p.context().close();
 };

 // Buying a closed hero from inside the team window, who is already on the team as an ally.
 const buying=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag="buy-"+w+"-"+lang;await p.waitForFunction(()=>window.inspectRun);
  await p.evaluate(()=>{const k="wahaj-expedition-v1",s=inspectRun().account.refresh();localStorage[k]=JSON.stringify({...s,coins:500})});await p.reload();await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun);
  await p.tap("#open-room");await home.lead(p);for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  // Only closed allies: the missing backup and the reason are both on the screen.
  for(const job of ["archer","tide"])await p.tap('#pick-grid [data-hero="'+job+'"]');
  const note=await p.locator("#pick-warning").innerText();assert.match(note,ar?/ما عندك بديل/:/No backup you can control/);assert.ok(note.includes(ar?"للبوت فقط — غير قابل للتحكم حتى تفتحه":"AI bot only — not controllable until unlocked"),note);
  assert.equal(await p.locator("#pick-warning span:visible").count(),2);assert.equal(await fits(p,"#bot-picker"),"ok",tag);await shot(p,"alone-"+tag);
  await p.tap("#pick-slots .lead");await p.tap('#pick-grid [data-hero="archer"]');await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-buy");await p.waitForFunction(()=>!document.getElementById("unlock-card").open);
  const team=()=>p.evaluate(()=>({red:[...document.querySelectorAll("#pick-grid .lead")].map(e=>e.dataset.hero),slot:document.querySelector("#pick-slots .slot.lead").dataset.hero,green:[...document.querySelectorAll("#pick-grid .ally")].map(e=>e.dataset.hero),slots:document.querySelectorAll("#pick-slots .slot.ally:not(.empty)").length,shut:document.querySelector('#pick-grid [data-hero="archer"]').matches(".shut,.bot-only"),count:document.getElementById("pick-count").textContent}));
  assert.deepEqual(await team(),{red:["archer"],slot:"archer",green:["tide"],slots:1,shut:false,count:"1/3"},tag);await shot(p,tag);
  await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>inspectRun().party);
  assert.deepEqual(await p.evaluate(()=>inspectRun().party.players.map(x=>x.hero.job)),["archer","tide"]);await p.context().close();
 };
 // A save that names a closed hero offers nothing to continue, and neither does the code behind the button.
 const closedSave=()=>async()=>{
  const p=await open(844,390,"en");await p.waitForFunction(()=>window.inspectRun);
  const put=job=>p.evaluate(job=>{localStorage["wahaj-journey-v1"]=JSON.stringify({wave:4,job,realm:"gold",type:"mixed",mod:"none",boss:0,arts:["bolt"],charges:[0],drops:0,defeated:9,recruited:1,team:[]})},job);
  await put("archer");await p.reload();await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun);
  assert.equal(await p.isVisible("#continue"),false);await p.evaluate(()=>document.getElementById("continue").click());
  assert.deepEqual(await p.evaluate(()=>{const g=inspectRun();return [g.resumeRun(),g.mode,g.discipline]}),[false,"title","warrior"]);
  assert.deepEqual(await p.evaluate(()=>{const g=inspectRun();g.startPractice("archer");return [g.mode,g.discipline]}),["title","warrior"]);
  // The same save opens for a hero the player has.
  await put("mage");await p.reload();await p.waitForSelector("#continue:visible");await p.tap("#continue");await p.waitForFunction(()=>window.inspectRun?.().mode==="playing");
  assert.deepEqual(await p.evaluate(()=>[inspectRun().active().job,inspectRun().wave]),["mage",4]);await p.context().close();
 };

 // Two people online, and the other one beat the boss: the local hero is the only one who cheers.
 const pair=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag="pair-"+w+"-"+lang;await p.tap("#open-room");await home.lead(p);for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  await p.tap('#pick-grid [data-hero="mage"]');await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>window.inspectRun?.().party);
  const line=()=>p.evaluate(()=>{
   const g=inspectRun();g.fillMobs=()=>{};for(const x of g.party.players){x.hero.hp=x.hero.maxHp=99999;x.controller.tryUlt=()=>{}}
   g.party.bots=false;g.nextHype=1e9;g.hypes=[];g.cheerFor(1);const [h]=g.hypes;return {n:g.hypes.length,mine:h.unit===g.party.players[g.party.slot].hero,text:h.text[document.documentElement.lang==="en"?1:0]};
  });
  // Muted: the words are all the player gets.
  await p.evaluate(()=>{const e=document.getElementById("voices");e.checked=false;e.dispatchEvent(new Event("change",{bubbles:true}));window.spoken=0});
  // A teammate may have announced an ultimate before. Only the player's own bubble counts, measured in the frame it appears.
  await p.evaluate(()=>{window.measured=(async()=>{const find=()=>document.querySelector("#coop-hud>header .team-say:not([hidden])"),end=performance.now()+20000;while(!find()&&performance.now()<end)await new Promise(requestAnimationFrame);const e=find();for(const a of e.getAnimations()){a.pause();a.currentTime=700}const r=e.getBoundingClientRect(),q=document.getElementById("coop-hud").getBoundingClientRect(),hit=[...document.querySelectorAll(".team-member,#heroplate,#boss.on,#actions .act,.ult-btn,#btn-pause,#hud-more,#stick")].filter(o=>o.offsetWidth).filter(o=>{const b=o.getBoundingClientRect();return b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top}).map(o=>o.id||o.className);return {text:e.textContent,on:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,gap:r.left-q.right,hit,shown:getComputedStyle(e).opacity}})()});
  const said=await line();assert.deepEqual([said.n,said.mine],[1,true]);
  const seen=await p.evaluate(()=>measured);
  assert.ok(seen.text.includes(said.text)&&seen.text.startsWith(lang==="ar"?"أنت":"You"),seen.text);assert.deepEqual([seen.on,seen.hit,seen.shown],[true,[],"1"],tag+JSON.stringify(seen));assert.ok(seen.gap>0&&seen.gap<20,tag+seen.gap);await shot(p,tag);
  assert.equal(await p.evaluate(()=>window.spoken),0,"muted");await p.context().close();
 };

 const talk=(w,h,lang,left)=>async()=>{
  const p=await open(w,h,lang),tag=w+"-"+lang+(left?"-left":"");
  if(left)await p.evaluate(()=>document.body.classList.add("southpaw"));
  await p.tap("#open-room");await home.lead(p);for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  for(const job of ["mage","ninja","archer"])await p.tap('#pick-grid [data-hero="'+job+'"]');await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");
  await p.waitForSelector("body.coop.playing");await p.waitForFunction(()=>window.inspectRun?.().party);
  if(left)await p.evaluate(()=>document.body.classList.add("southpaw"));
  await p.waitForFunction(()=>window.clips.size>=12,null,{timeout:20000});
  // Only the lines asked for here may be spoken, and a boss bar is on the screen.
  await p.evaluate(()=>{const g=inspectRun();for(const x of g.party.players){x.hero.hp=x.hero.maxHp=99999}g.fillMobs=()=>{};g.nextHype=g.nextBoast=1e9;g.wave=5;g.beginBoss();
   // In a fight they take turns. All three at once is the hardest case for the layout.
   window.say=()=>g.party.players.slice(1).forEach((x,i)=>g.speak({unit:x.hero,text:[["كفو عليك!","CHAMPION!"],["أشعلها!","LET'S GO!"],["زعيم!","AWESOME!"]][i],mood:i?"call":"cheer",take:0}))});
  await p.waitForTimeout(500);const seen=()=>p.waitForFunction(()=>document.querySelectorAll(".team-say:not([hidden])").length===3);
  // Three ask in one moment: all the words are shown, and the voices take turns or are left out.
  const before=await p.evaluate(()=>(window.lines=[],window.spoken));await p.evaluate(()=>say());await seen();
  const r=await p.evaluate(()=>{
   for(const e of document.querySelectorAll(".team-say"))for(const a of e.getAnimations()){a.pause();a.currentTime=700}
   const box=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return {id:e.id||e.className,left,top,right,bottom}},hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const rows=[...document.querySelectorAll(".team-member")].map(e=>[box(e),box(e.querySelector(".team-say"))]),says=rows.map(x=>x[1]);
   const others=[...document.querySelectorAll(".team-member,#heroplate,#boss.on,#leftmeta,#topbar,#actions .act,.ult-btn,#btn-pause,#hud-more,#stick,#takeover button,#ult-chip,#ult-cutin")].filter(e=>e.offsetWidth&&e.getClientRects().length).map(box);
   const panel=box(document.getElementById("coop-hud")),flip=document.body.classList.contains("southpaw"),controls=[...document.querySelectorAll("#actions .act,.ult-btn")].filter(e=>e.offsetWidth).map(box);
   return {hits:says.flatMap((s,i)=>[...others,...says.slice(i+1)].filter(o=>hit(s,o)).map(o=>s.id+" over "+o.id)),out:says.filter(s=>s.left<0||s.right>innerWidth||s.top<0||s.bottom>innerHeight).length,
    side:flip?innerWidth-panel.right<20&&panel.left>innerWidth/3:panel.left<20&&panel.right<innerWidth*2/3,covered:controls.filter(c=>hit(c,panel)).map(c=>c.id),
    // On the arena side of its own row, level with that teammate's health bar.
    beside:rows.every(([a,s])=>{const gap=flip?a.left-s.right:s.left-a.right;return Math.abs((a.top+a.bottom)-(s.top+s.bottom))<3&&gap>0&&gap<20}),touch:getComputedStyle(document.querySelector(".team-say")).pointerEvents!=="none"&&!document.querySelector(".team-say").closest("#coop-hud")};
  });
  assert.deepEqual([r.hits,r.out,r.beside,r.side,r.covered],[[],0,true,true,[]],tag+" "+JSON.stringify(r));assert.equal(await p.locator(".dmg.hype").count(),0);await shot(p,"bubbles-"+tag);
  await p.waitForFunction(n=>window.spoken>n,before);await p.waitForFunction(()=>!document.querySelector(".team-say:not([hidden])"));
  // Teammate ultimates stay on. Every meeting of a callout and an ultimate notice, in both orders and for every row.
  await p.waitForFunction(()=>!document.querySelector(".team-say:not([hidden])"));
  for(const order of ["chip first","words first"])for(const slot of [1,2,3]){
   await p.waitForFunction(()=>document.getElementById("ult-chip").hidden&&document.getElementById("ult-cutin").hidden&&!document.querySelector(".team-say:not([hidden])"));
   const met=await p.evaluate(async([order,slot])=>{
    const g=inspectRun(),chip=document.getElementById("ult-chip"),c=g.party.players[slot].controller;
    const ult=()=>{chip.hidden||chip.getAnimations().forEach(a=>a.finish());c.stormT=0;c.ultCharge[0]=100;c.tryUlt(0)},talk=()=>say();
    if(order==="chip first"){ult();talk()}else{talk();ult()}
    const hold=()=>{for(const e of [chip,...document.querySelectorAll(".team-say")])for(const a of e.getAnimations()){a.pause();a.currentTime=a.effect.getTiming().duration*.4}};hold();
    const box=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return {id:e.id||e.className,left,top,right,bottom}},hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const says=[...document.querySelectorAll(".team-say:not([hidden])")].map(box),mark=box(chip),others=[...document.querySelectorAll("#boss.on,#heroplate,#actions .act,.ult-btn,#btn-pause,#hud-more,#coop-hud")].filter(e=>e.offsetWidth).map(box);
    return {says:says.length,chip:!chip.hidden,mark,hits:[...says,...others].filter(o=>hit(o,mark)).map(o=>o.id),inside:mark.left>=0&&mark.right<=innerWidth&&mark.top>=0&&mark.bottom<=innerHeight};
   },[order,slot]);
   assert.deepEqual([met.says,met.chip,met.hits,met.inside],[3,true,[],true],[tag,order,slot,JSON.stringify(met)].join(" "));
   if(slot===2)await shot(p,"notices-"+tag+(order==="chip first"?"-chip":"-words"));
   await p.evaluate(()=>{for(const e of [document.getElementById("ult-chip"),...document.querySelectorAll(".team-say")])for(const a of e.getAnimations())a.play()});
  }
  // The player's own strip: words it would cover wait for it, and then they are shown.
  await p.waitForFunction(()=>document.getElementById("ult-chip").hidden&&!document.querySelector(".team-say:not([hidden])"));
  const under=await p.evaluate(async()=>{
   const g=inspectRun(),strip=document.getElementById("ult-cutin");g.stormT=0;g.ultCharge[0]=100;say();g.tryUlt(0);
   const s=strip.getBoundingClientRect(),during={strip:!strip.hidden,hits:[...document.querySelectorAll(".team-say:not([hidden])")].filter(e=>{const r=e.getBoundingClientRect();return r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top}).length};
   // End the strip here and count in the same moment, so a busy machine cannot miss it.
   for(const a of strip.getAnimations({subtree:true}))a.finish();while(!strip.hidden)await new Promise(requestAnimationFrame);
   return {...during,after:document.querySelectorAll(".team-say:not([hidden])").length};
  });
  assert.deepEqual(under,{strip:true,hits:0,after:3},tag);
  await p.waitForFunction(()=>!document.querySelector(".team-say:not([hidden])"));await p.waitForTimeout(900);
  // Ultimate shouts of the bots are not counted below.
  await p.evaluate(()=>{for(const x of inspectRun().party.players)x.controller.tryUlt=()=>{}});
  // The switch in Settings: speech stops, the words stay.
  await p.evaluate(()=>{const e=document.getElementById("voices");e.checked=false;e.dispatchEvent(new Event("change",{bubbles:true}))});
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage["wahaj-ii-options"]).voices),false);
  const quiet=await p.evaluate(()=>window.spoken);await p.evaluate(()=>say());await seen();await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>window.spoken),quiet,"no speech");
  await p.evaluate(()=>{const e=document.getElementById("voices");e.checked=true;e.dispatchEvent(new Event("change",{bubbles:true}))});await p.waitForFunction(()=>!document.querySelector(".team-say:not([hidden])"));
  await p.evaluate(()=>say());await p.waitForFunction(n=>window.spoken>n,quiet);assert.deepEqual(await p.evaluate(()=>window.lines.sort((a,b)=>a.at-b.at).flatMap((x,i,all)=>i&&x.at<all[i-1].end-(all[i-1].cut?.001:.01)?[[all[i-1],x]]:[])),[],"one voice at a time");await p.context().close();
 };
 const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number);
 try{
  const jobs=[menus(844,390,"ar"),menus(390,844,"en"),menus(1180,820,"ar"),menus(390,844,"ar"),menus(844,390,"en"),menus(820,1180,"en"),buying(844,390,"ar"),buying(390,844,"en"),closedSave(),pair(844,390,"ar"),pair(390,844,"en"),talk(844,390,"ar"),talk(390,844,"en"),talk(1180,820,"en"),talk(390,844,"ar",true),talk(844,390,"en",true)].filter((_,i)=>i%parts===part-1),failed=[];
  await Promise.all([0,1,2].map(async()=>{for(let job;job=jobs.shift();)await job().catch(e=>failed.push(e.stack))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Home, pickers, suggestions, bubbles and voices PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
