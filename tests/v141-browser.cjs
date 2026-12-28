// v1.4.1 in a real page: the red hero can be taken back, whole hero cards on phones, and the leaderboard on the home screen.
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
  await p.route("**/assets/game.js*",async r=>{const s=await r.fetch(),t=await s.text(),out=t.replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {");assert.notEqual(out,t);await r.fulfill({response:s,body:out})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled");await p.waitForFunction(()=>window.inspectRun);return p;
 };
 // Words of the other language inside one part of the page. Hidden text does not count.
 const leaks=(p,box,lang)=>p.evaluate(([box,lang])=>{const e=document.querySelector(box),text=[e.innerText,...[e,...e.querySelectorAll("[aria-label]")].map(x=>x.getAttribute("aria-label")||"")].join(" ");return text.match(lang==="ar"?/[A-Za-z]{2,}/g:/[\u0600-\u06ff]+/g)||[]},[box,lang]);
 // Every card of a hero grid: whole and uncovered, at once or after scrolling to it, with its name inside.
 const cards=(p,grid)=>p.evaluate(grid=>{
  const box=document.querySelector(grid),foot=box.closest("dialog").querySelector("footer").getBoundingClientRect(),bad=[];let atOnce=0;
  const whole=card=>{
   const g=box.getBoundingClientRect(),r=card.getBoundingClientRect(),range=document.createRange();range.selectNodeContents([...card.childNodes].find(n=>n.nodeType===3));
   const n=range.getBoundingClientRect(),hit=document.elementFromPoint((n.left+n.right)/2,n.bottom-2);
   return r.top>=g.top-.5&&r.bottom<=g.bottom+.5&&r.bottom<=foot.top&&n.bottom<=r.bottom&&n.left>=r.left-.5&&n.right<=r.right+.5&&card.contains(hit);
  };
  box.scrollTop=0;for(const card of box.children)if(whole(card))atOnce++;
  for(const card of box.children){card.scrollIntoView({block:"nearest"});if(!whole(card))bad.push(card.textContent)}
  // A badge stays on its own card, clear of the number beside it, and no word of a name is broken in two.
  for(const card of box.children){
   const r=card.getBoundingClientRect(),name=[...card.childNodes].find(n=>n.nodeType===3),order=card.dataset.order,num=getComputedStyle(card,"::after");
   for(const s of card.querySelectorAll("small")){
    const b=s.getBoundingClientRect();if(b.left<r.left-1||b.right>r.right+1)bad.push(card.dataset.hero+card.dataset.key+": badge "+s.textContent+" leaves the card");
    if(order&&s.className==="role"){const rtl=num.direction==="rtl",edge=3+3+19;if(rtl?b.left<r.left+edge-2:b.right>r.right-edge+2)bad.push(card.dataset.hero+": the number covers "+s.textContent)}
   }
   for(const m of name.data.matchAll(/\S+/g)){const g=document.createRange();g.setStart(name,m.index);g.setEnd(name,m.index+m[0].length);if(new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size>1)bad.push("broken word "+m[0])}
  }
  box.scrollTop=0;return {n:box.children.length,atOnce,bad};
 },grid);
 const team=p=>p.evaluate(()=>{const all=s=>[...document.querySelectorAll(s)].map(e=>e.dataset.hero);return {step:document.getElementById("bot-picker").dataset.step,red:all("#pick-grid .lead"),pill:document.querySelector("#pick-slots .slot.lead").dataset.hero??null,green:[...document.querySelectorAll("#pick-grid .ally")].sort((a,b)=>a.dataset.order-b.dataset.order).map(e=>e.dataset.hero),count:document.getElementById("pick-count").textContent,go:!document.getElementById("pick-go").disabled,next:!document.getElementById("pick-next").disabled}});
 const card=job=>'#pick-grid [data-hero="'+job+'"]';

 const red=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag="team-"+w+"-"+lang;
  await p.tap("#open-room");
  // On the first step the red card takes the hero back as well, and a second tap chooses it again.
  const allies=(await team(p)).green;await p.tap(card("warrior"));let now=await team(p);assert.deepEqual([now.step,now.red,now.pill,now.green,now.go,now.next],["lead",[],null,allies,false,false],tag+" red card on step 1");
  await p.tap(card("warrior"));now=await team(p);assert.deepEqual([now.step,now.red,now.pill,now.green],["ally",["warrior"],"warrior",allies],tag+" chosen again");for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();
  for(const job of ["mage","archer","ninja"])await p.tap(card(job));
  const full={step:"ally",red:["warrior"],pill:"warrior",green:["mage","archer","ninja"],count:"3/3",go:true,next:true};
  const none={step:"lead",red:[],pill:null,green:["mage","archer","ninja"],count:"3/3",go:false,next:false};
  assert.deepEqual(await team(p),full,tag);await shot(p,tag+"-full");
  assert.match(await p.getAttribute("#pick-slots .slot.lead","aria-label"),ar?/تغيير البطل/:/Change hero/);
  if(w>h&&w>=844)assert.deepEqual(await cards(p,"#pick-grid"),{n:18,atOnce:18,bad:[]},tag);else assert.deepEqual((await cards(p,"#pick-grid")).bad,[],tag);
  assert.deepEqual(await leaks(p,"#bot-picker",lang),[],tag);
  // Three ways to take the red hero back, each with a full team.
  for(const way of ["#pick-slots .slot.lead .drop","#pick-slots .slot.lead .hero-face",card("warrior")]){
   await p.tap(way);assert.deepEqual(await team(p),none,tag+" "+way);
   assert.equal(await p.textContent("#pick-title"),ar?"اختر بطلك":"Pick your hero");
   if(way.includes("drop")){
    await shot(p,tag+"-cleared");assert.deepEqual((await cards(p,"#pick-grid")).bad,[],tag);assert.deepEqual(await leaks(p,"#bot-picker",lang),[],tag);
    // Neither an empty slot nor the code behind the button gets past the missing hero, and a closed hero stays an ally only.
    await p.tap("#pick-slots .slot.lead");await p.evaluate(()=>{const go=document.getElementById("pick-go");go.disabled=false;go.click();go.disabled=true});
    assert.equal(await p.evaluate(()=>!!inspectRun().party),false);assert.deepEqual(await team(p),none);
    await p.tap(card("tide"));await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-close");await p.tap(card("archer"));await p.waitForSelector("#unlock-card[open]");await p.tap("#lock-close");assert.deepEqual(await team(p),none);
   }
   await p.tap(card("warrior"));assert.deepEqual(await team(p),full,tag+" back");
  }
  // The red pill also works on the first step.
  await p.tap("#pick-back");await p.tap("#open-room");await p.tap("#pick-slots .slot.lead");assert.equal((await team(p)).red.length,0);await p.tap(card("warrior"));
  for(const on of await p.$$('#pick-grid [aria-pressed="true"]'))await on.tap();for(const job of ["mage","archer","ninja"])await p.tap(card(job));
  // A new hero from outside the team keeps all three. One of the allies leaves the green row.
  await p.tap("#pick-slots .slot.lead .drop");await p.tap(card("heavy"));assert.deepEqual(await team(p),{...full,red:["heavy"],pill:"heavy"});
  await p.tap("#pick-slots .slot.lead .drop");await p.tap(card("mage"));assert.deepEqual(await team(p),{...full,red:["mage"],pill:"mage",green:["archer","ninja"],count:"2/3"});
  // Allies can be removed while nobody is red. The last one gone does not bring an old team back.
  await p.tap("#pick-slots .slot.lead .drop");for(let i=0;i<2;i++)await p.tap("#pick-slots .slot.ally:not(.empty)");
  assert.deepEqual(await team(p),{...none,green:[],count:"0/3"});await p.tap(card("samurai"));assert.deepEqual(await team(p),{...full,red:["samurai"],pill:"samurai",green:[],count:"0/3",go:false});
  for(const job of ["tide","warrior"])await p.tap(card(job));
  await p.tap("#pick-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>inspectRun().party);
  assert.deepEqual(await p.evaluate(()=>inspectRun().party.players.map(x=>x.hero.job)),["samurai","tide","warrior"]);await p.context().close();
 };
 // A keyboard player keeps a place in the window when a pill is cleared.
 const keys=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag="keys-"+w+"-"+lang;
  const at=()=>p.evaluate(()=>{const e=document.activeElement;return {pill:[...document.querySelectorAll("#pick-slots .slot")].indexOf(e),on:e.isConnected&&e!==document.body,ring:e.matches(":focus-visible"),empty:e.classList.contains("empty")}});
  const press=async s=>{await p.focus(s);await p.keyboard.press("Enter")};
  await p.focus("#open-room");await p.keyboard.press("Enter");await p.waitForSelector("#bot-picker[open]");await press("#pick-next");
  for(const on of await p.$$('#pick-grid [aria-pressed="true"]')){await on.focus();await p.keyboard.press("Enter")}
  for(const job of ["mage","ninja"])await press(card(job));
  await press("#pick-slots .slot.lead");assert.equal((await team(p)).pill,null);assert.deepEqual(await at(),{pill:0,on:true,ring:true,empty:true},tag+" hero");
  await p.keyboard.press("Tab");assert.equal((await at()).pill,1,tag+" Tab goes on from there");
  await p.keyboard.press("Enter");assert.deepEqual((await team(p)).green,["ninja"]);assert.deepEqual(await at(),{pill:1,on:true,ring:true,empty:false},tag+" first ally");
  await p.keyboard.press("Enter");assert.deepEqual((await team(p)).green,[]);assert.deepEqual(await at(),{pill:1,on:true,ring:true,empty:true},tag+" last ally");
  // A card that takes the hero back stays where it is, and so does the focus.
  await press(card("warrior"));await press(card("warrior"));assert.equal((await team(p)).pill,null);assert.equal(await p.evaluate(()=>document.activeElement.dataset.hero),"warrior");
  await p.context().close();
 };
 // The guest name the game drew is shown in the language of the page. A typed name is not touched.
 const alias=(from,to)=>async()=>{
  const p=await open(844,390,from),mine=()=>p.textContent("#home-rank .rank-row.mine bdi"),board=()=>p.textContent("#home-board .guest-name");
  await p.evaluate(()=>{for(const k of ["wahaj-guest-v1","wahaj-guest-v1-backup"]){const g=JSON.parse(localStorage[k]);g.solo={round:9,kills:1};localStorage[k]=JSON.stringify(g)}});
  const go=async lang=>{await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled")};
  await go(from);const first=await mine();await go(to);const second=await mine();
  assert.match(first,from==="ar"?/^[\u0600-\u06ff ]+\d\d$/:/^[A-Za-z ]+\d\d$/);assert.match(second,to==="ar"?/^[\u0600-\u06ff ]+\d\d$/:/^[A-Za-z ]+\d\d$/);assert.equal(first.slice(-2),second.slice(-2));
  assert.equal(await board(),second);assert.deepEqual(await leaks(p,"#home-rank",to),[]);await go(from);assert.equal(await mine(),first);
  const own=from==="ar"?"صقر شجاع 77":"Brave Falcon 77";
  await home.tap(p,"#guest-edit");await p.fill("#guest-field",own);await p.tap("#guest-save");
  for(const lang of [to,from]){await go(lang);assert.equal(await mine(),own);assert.equal(await board(),own)}
  await p.context().close();
 };
 const solo=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag="solo-"+w+"-"+lang;await p.tap("#start");
  const seen=await cards(p,"#classes");assert.deepEqual(seen.bad,[],tag);if(w>h&&w>=844)assert.equal(seen.atOnce,18,tag);
  for(const job of ["mage","warrior","heavy","ninja","samurai"]){
   await p.tap('#classes [data-key="'+job+'"]');
   assert.deepEqual(await p.evaluate(()=>[inspectRun().discipline,...[...document.querySelectorAll('#classes [aria-pressed="true"]')].map(e=>e.dataset.key)]),[job,job]);
  }
  const edge=await p.evaluate(()=>["samurai","mage"].map(k=>getComputedStyle(document.querySelector('#classes [data-key="'+k+'"]')).borderTopColor));assert.notEqual(edge[0],edge[1]);
  await shot(p,tag);await p.tap("#hero-go");if(await p.isVisible("#welcome-go"))await p.tap("#welcome-go");await p.waitForFunction(()=>inspectRun().mode==="playing");
  assert.equal(await p.evaluate(()=>inspectRun().active().job),"samurai");await p.context().close();
 };
 const rank=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),ar=lang==="ar",tag="rank-"+w+"x"+h+"-"+lang,box="#home-rank";
  // A new player, then one with a record, also with a saved run on the screen.
  assert.ok((await p.innerText(box)).includes(ar?"ابدأ اللعب!":"Play to climb!"));assert.deepEqual(await leaks(p,box,lang),[]);
  await p.evaluate(()=>{for(const k of ["wahaj-guest-v1","wahaj-guest-v1-backup"]){const g=JSON.parse(localStorage[k]);Object.assign(g,{solo:{round:9,kills:1},team:{round:5,kills:1}});localStorage[k]=JSON.stringify(g)}});
  await p.reload();await p.waitForSelector("#start:enabled");
  for(const run of [false,true]){
   await p.evaluate(run=>{document.getElementById("continue").hidden=!run},run);
   const v=await p.evaluate(home.look);home.assertLook(v,tag+run);
   const picture=await home.art(p);home.assertArt(picture,tag);await shot(p,tag+(run?"-saved":""));
   if(!run)console.log(tag,"controls leave",(v.clear*100).toFixed(1)+"%, eclipse seen",(picture.clear*100).toFixed(1)+"%");
  }
  const seen=await p.evaluate(()=>{const e=document.getElementById("home-rank"),b=e.getBoundingClientRect(),t=s=>e.querySelector(s).textContent;return {title:t(".rank-head b"),lane:t(".rank-head small"),rank:t(".rank-mine strong"),best:t(".rank-mine b"),tier:t(".rank-mine small"),rows:[...e.querySelectorAll(".rank-row")].map(r=>r.querySelector(".rank").textContent+" "+r.querySelector("strong").textContent),mine:e.querySelectorAll(".rank-row.mine").length,out:[...e.querySelectorAll("*")].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.left<b.left||r.right>b.right+.5||r.top<b.top||r.bottom>b.bottom)}).map(x=>x.className||x.tagName)}});
  assert.deepEqual(seen,{title:ar?"لوحة الصدارة":"Leaderboard",lane:ar?"فردي":"Solo",rank:"#2",best:ar?"الجولة 9":"Round 9",tier:ar?"فضي":"Silver",rows:["1 15","2 9","3 8"],mine:1,out:[]},tag);
  assert.deepEqual(await leaks(p,box,lang),[],tag);
  await p.tap(box);await p.waitForSelector("#board-sheet[open]");assert.equal(await p.locator("#home-board li.mine:visible").count(),2);await p.context().close();
 };
 try{
  const jobs=[red(844,390,"ar"),red(915,412,"en"),red(390,844,"ar"),red(844,390,"en"),red(667,375,"ar"),red(568,320,"ar"),red(568,320,"en"),solo(568,320,"ar"),solo(568,320,"en"),keys(844,390,"ar"),keys(568,320,"en"),alias("ar","en"),alias("en","ar"),solo(844,390,"ar"),solo(915,412,"en"),solo(390,844,"en"),...[[844,390],[915,412],[390,844],[1180,820],[820,1180],[568,320],[667,500],[360,640]].flatMap(([w,h])=>["ar","en"].map(l=>rank(w,h,l)))],failed=[];
  await Promise.all([0,1,2,3].map(async()=>{for(let job;job=jobs.shift();)await job().catch(e=>failed.push(e.stack))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("v1.4.1 pickers and home leaderboard PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
