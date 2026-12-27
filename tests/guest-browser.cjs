// First launch in a real page: quick guide, straight into play, guest name, leaderboard and its place on every screen.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
const dir=process.env.GUEST_DIR,shot=(p,id)=>dir?p.screenshot({path:dir+"/"+id+".png"}):null;
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/";
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]}),errors=[];
 const open=async(width,height,person)=>{
  const c=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
  // A person's browser. Automated ones skip the guide on purpose.
  if(person)await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,"webdriver",{get:()=>false}));
  p.setDefaultTimeout(40000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});return p;
 };
 const ready=p=>p.waitForSelector("#start:enabled",{state:"attached"});
 const stored=p=>p.evaluate(()=>["wahaj-guest-v1","wahaj-guest-v1-backup"].map(k=>JSON.parse(localStorage.getItem(k))));
 const firstVisit=async(lang,w,h)=>{
  const p=await open(w,h,true),ar=lang==="ar",tag=lang+w;
  await p.goto(url);await p.tap('[data-language="'+lang+'"]');await p.waitForSelector("#quick-guide[open]");
  const words=[];
  for(let i=0;i<3;i++){
   words.push(await p.textContent("#guide-word"));await p.waitForTimeout(150);await shot(p,tag+"-guide"+(i+1));
   const out=await p.evaluate(()=>[...document.querySelectorAll("#quick-guide,#quick-guide button,#guide-stage svg:not(svg svg),#guide-word,#guide-stage figcaption")].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect(),b=document.querySelector("#quick-guide").getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||r.top<0||r.bottom>innerHeight}).map(e=>e.id||e.tagName));
   assert.deepEqual(out,[],tag+" step "+(i+1));if(i<2)await p.tap("#guide-next");
  }
  assert.deepEqual(words,ar?["تحرّك","اضرب","حرّر الحارس"]:["Move","Attack","Free the guardian"]);
  await p.tap("#guide-next");await p.waitForSelector("body.playing #btn-light");
  assert.ok(!await p.isVisible("#view-welcome"),"nothing stands between the guide and the fight");
  const [main,spare]=await stored(p);assert.deepEqual(main,spare);assert.equal(main.guide,true);assert.match(main.ref,/^#WHJ-[A-Z0-9]{4}$/);
  assert.equal(await p.textContent("#heroName"),main.name);
  await p.reload();await ready(p);await p.waitForTimeout(400);assert.ok(!await p.isVisible("#quick-guide"),"never twice");
  // Rename with the pencil; the reference stays and the hero takes the name.
  assert.equal(await p.textContent("#home-board .guest-ref"),main.ref);
  await p.tap("#guest-edit");await p.fill("#guest-field",ar?"ليان":"Layan");await shot(p,tag+"-rename");await p.tap("#guest-save");
  const name=ar?"ليان":"Layan";assert.equal(await p.inputValue("#hero-name"),name);assert.deepEqual(await p.locator("#home-board .mine bdi").allTextContents(),[name,name]);
  await p.evaluate(()=>localStorage.setItem("wahaj-guest-v1","{"));await p.reload();await ready(p);
  assert.equal(await p.textContent("#home-board .guest-name"),name);assert.equal((await stored(p))[0].ref,main.ref);
  // The name field in Settings is the same name.
  await p.tap("#open-options");await p.fill("#hero-name","Noor 5");await p.tap("#options .accept");
  assert.equal(await p.textContent("#home-board .guest-name"),"Noor 5");
  // My Scores saves the same name, and the home leaderboard shows it at once.
  const everywhere=()=>p.evaluate(()=>[document.querySelector("#home-board .guest-name").textContent,...[...document.querySelectorAll("#home-board .mine bdi")].map(e=>e.textContent),document.querySelector("#hero-name").value,JSON.parse(localStorage["wahaj-guest-v1"]).name,JSON.parse(localStorage["wahaj-profile"]).name]);
  const scores=async text=>{await p.evaluate(()=>document.querySelector("#open-league").click());await p.fill("#nickname",text);await p.evaluate(()=>document.querySelector("#close-league").click())};
  await scores("Star <7>");assert.deepEqual(await everywhere(),Array(6).fill("Star 7"));
  await scores("  ");assert.deepEqual(await everywhere(),Array(6).fill("Star 7"));
  await p.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="wahaj-guest-v1")throw new DOMException("full","QuotaExceededError");return set.call(this,k,v)}});
  await scores("Moon");assert.deepEqual(await everywhere(),Array(6).fill("Star 7"));
  await p.context().close();
 };
 // Storage the browser refuses to hand over, or a WebView that has none.
 const blocked=async how=>{
  const p=await open(1280,800);
  await p.addInitScript(how=>Object.defineProperty(window,"localStorage",{get(){if(how==="null")return null;throw new DOMException("denied","SecurityError")}}),how);
  await p.goto(url+"?debug=1&lang=en");await ready(p);
  assert.match(await p.textContent("#home-board .guest-ref"),/^#WHJ-[A-Z0-9]{4}$/,how);
  await p.tap("#guest-edit");await p.fill("#guest-field","Layan");await p.tap("#guest-save");
  assert.equal(await p.textContent("#home-board .guest-name"),"Layan",how);assert.equal(await p.inputValue("#hero-name"),"Layan",how);
  await p.context().close();
 };
 const place=async(lang,w,h,cut)=>{
  const p=await open(w,h);
  if(cut)await (await p.context().newCDPSession(p)).send("Emulation.setSafeAreaInsetsOverride",{insets:cut});
  await p.goto(url+"?debug=1&lang="+lang);await ready(p);
  await p.evaluate(()=>{for(const k of ["wahaj-guest-v1","wahaj-guest-v1-backup"]){const g=JSON.parse(localStorage[k]);Object.assign(g,{name:"Mighty Falcon 42",solo:{round:9,kills:1},team:{round:5,kills:1}});localStorage[k]=JSON.stringify(g)}});
  await p.reload();await ready(p);
  // Short screens: also with a saved run, which adds a button.
  if(h<360)await p.evaluate(run=>{document.getElementById("continue").hidden=!run},w!==640);
  await p.waitForTimeout(200);await shot(p,lang+w+"x"+h+(cut?"-cut"+Object.values(cut).join("-"):""));
  const r=await p.evaluate(()=>{
   const box=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return {left,top,right,bottom,id:e.id||e.className}},all=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&!e.hidden).map(box);
   const panel=document.getElementById("home-board"),b=box(panel),hit=o=>o.left<b.right-1&&o.right>b.left+1&&o.top<b.bottom-1&&o.bottom>b.top+1;
   const inside=[...panel.querySelectorAll("header>*,h3,li,li>*")].filter(e=>e.offsetParent).map(box);
   // Where the menu scrolls, only the part of a button inside it is on the screen.
   const menu=document.querySelector("#title .extras"),edge=getComputedStyle(menu).overflowY==="auto"&&innerWidth>innerHeight?menu.getBoundingClientRect().bottom:Infinity;
   return {b,edge,touching:all(".menu-tile,#classes,#details,.play-options button,.lobby nav button,.lobby>header").map(o=>o.id&&document.getElementById(o.id)?.closest(".extras")?{...o,bottom:Math.min(o.bottom,edge)}:o).filter(hit).map(o=>o.id),
    spill:inside.filter(o=>o.left<b.left||o.right>b.right||o.top<b.top||o.bottom>b.bottom).map(o=>o.id),
    columns:all(".home-lane"),mine:panel.querySelectorAll(".mine").length,rows:all(".home-lane li").length,tiles:all(".menu-tile").map(o=>o.bottom-o.top)};
  });
  const at=lang+" "+w+"x"+h+(cut?" "+JSON.stringify(cut):"");
  if(cut){
   const seen=await p.evaluate(()=>{const e=document.createElement("i");e.style.cssText="position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)";document.body.append(e);const s=getComputedStyle(e);return [s.paddingTop,s.paddingRight,s.paddingLeft].map(parseFloat)});
   assert.deepEqual(seen,[cut.top,cut.right,cut.left],"the cutout is really simulated");
   assert.ok(r.b.left>=cut.left&&r.b.right<=w-cut.right&&r.b.top>=cut.top,at+" clear of the cutout");
  }
  assert.deepEqual(r.touching,[],at);assert.deepEqual(r.spill,[],at);assert.equal(r.mine,2);assert.ok(r.rows>=4,at);
  assert.ok(r.b.left>=0&&r.b.right<=w,at);if(h>=600||w>h)assert.ok(r.b.bottom<=h,at+" "+r.b.bottom);
  const [one,two]=r.columns;assert.ok(Math.abs(one.top-two.top)<1&&(one.right<=two.left||two.right<=one.left),at+" side by side");
  assert.ok(r.tiles.every(t=>t>=44),at);
  if(h<360){
   assert.ok(r.edge<=r.b.top,at+" menu ends above the leaderboard");
   const over=await p.evaluate(()=>{
    const menu=document.querySelector("#title .extras"),tiles=[...menu.querySelectorAll(".menu-tile")].filter(e=>e.offsetParent),bad=[];
    const top=(e,r=e.getBoundingClientRect())=>e.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
    const boxes=tiles.map(e=>[e.id,e.getBoundingClientRect()]);
    boxes.forEach(([a,x],i)=>boxes.slice(i+1).forEach(([b,y])=>{if(x.left<y.right-1&&x.right>y.left+1&&x.top<y.bottom-1&&x.bottom>y.top+1)bad.push(a+" over "+b)}));
    for(const id of ["dawn","next-hero","continue"]){const e=document.getElementById(id);if(e.offsetParent&&!top(e))bad.push(id+" not in sight at first")}
    for(const y of [0,1e4]){menu.scrollTop=y;if(!top(document.getElementById("guest-edit")))bad.push("pencil covered")}
    for(const e of tiles){e.scrollIntoView({block:"nearest"});if(!top(e))bad.push(e.id+" out of reach")}
    menu.scrollTop=0;return bad;
   });
   assert.deepEqual(over,[],at);
  }
  // The warrior's face and chest end at 58% of the height, where the picture starts to fade.
  if(w>h&&h>610)assert.ok(r.b.top>=.58*h,at);
  await p.context().close();
 };
 try{
  await Promise.all([firstVisit("ar",844,390),firstVisit("en",390,844),firstVisit("ar",1280,800)]);
  const screens=[[1280,800],[1440,900],[960,540],[390,844],[1280,720],[844,390],[1024,768],[1180,820],[1920,1080],[360,640],[768,1024],[667,375],[568,320],[640,340],[740,359]].flatMap(([w,h])=>["ar","en"].map(l=>[l,w,h]));
  while(screens.length)await Promise.all(screens.splice(0,4).map(s=>place(...s)));
  const cuts=[[1280,800],[960,540],[1180,820],[844,390]].flatMap(([w,h])=>[{top:0,left:48,right:0},{top:40,left:48,right:48}].flatMap(c=>["ar","en"].map(l=>[l,w,h,c])));
  while(cuts.length)await Promise.all(cuts.splice(0,4).map(s=>place(...s)));
  await Promise.all(["throws","null"].map(blocked));
  assert.deepEqual(errors,[]);console.log("Guest, quick guide and home leaderboard PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
