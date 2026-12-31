// The way a player reaches each control from the home screen, with real taps. Shared by the browser tests.
const modes=["dawn","next-hero","power-mode","tower","trials","story","train","open-gifts","open-gear","open-chests","open-tree"];
const board=["guest-edit","highscores","open-league"];
const isOpen=(p,id)=>p.evaluate(id=>!!document.getElementById(id)?.open,id);
// Leaves the home screen with nothing open above it, except the window that is needed next.
async function clear(p,keep,how){
 if(keep!=="hero-picker"&&await isOpen(p,"hero-picker"))await p[how]("#hero-back");
 for(const id of ["modes-sheet","board-sheet","guardian-book"])if(id!==keep&&await isOpen(p,id))await p[how]("#"+id+" .sheet-close");
}
// The hero a test asked for, or else the one the home screen uses. Choosing in a picker keeps nothing by itself.
const wanted=new WeakMap();
const current=async p=>wanted.get(p)??p.evaluate(()=>{let job;try{job=JSON.parse(localStorage["wahaj-ii-options"]).job}catch{}const card=document.querySelector('#classes [data-key="'+job+'"]');return card&&!card.classList.contains("locked")?job:"warrior"});
// The open team window starts empty: make that same hero the red one, which leads on to the allies.
async function lead(p,how="tap"){await p[how]('#pick-grid [data-hero="'+await current(p)+'"]')}
// Every mode asks for a hero before its arena: choose that same one and confirm.
async function hero(p,how="tap"){await p.waitForSelector("#hero-picker[open]");await p[how]('#classes [data-key="'+await current(p)+'"]');await p[how]("#hero-go")}
// The small hero button of a window: the hero the test asked for takes that place, on loan.
async function other(p,button,how){if(await p.getAttribute(button,"data-hero")!==wanted.get(p)){await p[how](button);await hero(p,how)}}
// how: "tap" on touch screens, "click" where the page has no touch.
async function tap(p,target,how="tap"){
 const id=target.replace(/^#/,""),sheet=modes.includes(id)?"modes":board.includes(id)?"board":"";
 if(sheet){
  await clear(p,sheet+"-sheet",how);
  if(!await isOpen(p,sheet+"-sheet"))await p[how]("#open-"+sheet);
  await p[how](target);
  // The tree and practice show the hero of the last fight, and have a way of their own to another one.
  if(id==="open-tree"&&wanted.has(p))await other(p,"#tree-hero",how);
  if(id==="train"&&wanted.has(p)){await p.waitForSelector("body.playing",{state:"attached"});await p.evaluate(job=>{const b=document.getElementById("practice-class");if(b.value!==job){b.value=job;b.dispatchEvent(new Event("change"))}},wanted.get(p))}
  // Power & Challenge opens with the hero of the last fight. The hero the test asked for is one tap away.
  if(id==="power-mode"){await p.waitForSelector("#power-hub[open]");if(wanted.has(p))await p[how]('.hub-card[data-hero="'+wanted.get(p)+'"]')}
  if(["tower","story"].includes(id)&&await isOpen(p,"hero-picker"))await hero(p,how);
  return;
 }
 await clear(p,"",how);
 if(target.startsWith("[data-key")){
  // The hero the next picker will be given. A closed hero shows its goal instead.
  await p[how]("#start");await p[how](target);
  if(await isOpen(p,"unlock-card"))return;
  wanted.set(p,target.match(/data-key="?(\w+)/)[1]);await p[how]("#hero-back");
  return;
 }
 await p[how](target);
 // The picker opens empty, so the hero of the home screen is chosen again.
 if(id==="start")await hero(p,how);
 if(id==="open-market"&&wanted.has(p))await other(p,"#fit-hero",how);
}
// Friends' rooms are one step further than the team picker, and only for a player who has chosen a hero.
async function friends(p,how="tap"){await clear(p,"",how);await p[how]("#open-room");await lead(p,how);await p[how]("#pick-friends")}
// Opens heroes in the saved journey, then loads the page again.
async function unlock(p,...jobs){
 await p.evaluate(jobs=>{const k="wahaj-expedition-v1",s={version:1,coins:0,gems:0,daily:{},chapter:1,floor:1,cleared:0,memories:0,peak:0,...JSON.parse(localStorage[k]||"{}")};s.unlocks={...s.unlocks};for(const j of jobs)s.unlocks[j]=true;localStorage[k]=JSON.stringify(s);if(jobs.includes("gunner"))localStorage["wahaj-forge-v1"]="won"},jobs);
 await p.reload();await p.waitForSelector("#start:enabled");
}
// The window of a closed hero, from its price to the welcome. The question rests for a moment, so a double tap cannot answer it.
async function pay(p,button="#lock-open",then="#lock-play",how="tap"){
 await p.waitForSelector("#unlock-card[open]");await p[how](button);await p.waitForSelector("#lock-yes:enabled");await p[how]("#lock-yes");
 await p.waitForSelector(then+":enabled");await p[how](then);await p.waitForFunction(()=>!document.getElementById("unlock-card").open);
}
// Runs in the page: how the home controls sit, and how much of the picture they leave clear.
function look(){
 // offsetParent is null for a fixed element, so what is drawn decides: its box and its computed style.
 const shown=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.display!=="none"&&c.visibility==="visible"&&Number(c.opacity)>0};
 const list=[...document.querySelectorAll(".home>header>*,.home button")].filter(shown);
 const boxes=list.map(e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return {id:e.id||e.className||e.tagName,left,top,right,bottom}});
 const touching=[];boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>{if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)touching.push(a.id+" over "+b.id)}));
 const outside=boxes.filter(b=>b.left<0||b.top<0||b.right>innerWidth+.5||b.bottom>innerHeight+.5).map(b=>b.id);
 const buttons=list.filter(e=>e.tagName==="BUTTON");
 const hidden=buttons.filter(e=>{const r=e.getBoundingClientRect();return !e.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2))}).map(e=>e.id);
 const small=buttons.filter(e=>{const r=e.getBoundingClientRect();return r.height<44||r.width<44}).map(e=>e.id);
 // Every part of the title screen that is painted over the picture counts, on a fine grid.
 let free=0;const n=60;
 for(let x=0;x<n;x++)for(let y=0;y<n;y++){const px=(x+.5)*innerWidth/n,py=(y+.5)*innerHeight/n;if(!boxes.some(b=>px>=b.left&&px<=b.right&&py>=b.top&&py<=b.bottom))free++}
 return {boxes,touching,outside,hidden,small,clear:free/n/n};
}
// What the player really sees of the eclipse picture, measured on rendered pixels.
// The picture layer is painted white and then black. Where the screen follows it, nothing opaque lies on top.
async function art(p){
 const layer=await p.evaluate(async()=>{
  const css=getComputedStyle(document.getElementById("title"),"::before"),url=css.backgroundImage.match(/url\("([^"]+)"\)/)?.[1]??"";
  let size=[0,0];try{const pic=await createImageBitmap(await(await fetch(url)).blob());size=[pic.width,pic.height]}catch{}
  return {url,size,opacity:Number(css.opacity),shown:css.display!=="none"&&css.visibility==="visible",mask:css.maskImage||"none",fit:css.backgroundSize};
 });
 const still=await p.addStyleTag({content:"#title::before,#title::after{animation:none!important}"});
 const grab=async css=>{const tag=css&&await p.addStyleTag({content:css}),shot=(await p.screenshot({scale:"css"})).toString("base64");await tag?.evaluate(e=>e.remove());return shot};
 const shots=[await grab(),await grab("#title::before{background:#fff!important}"),await grab("#title::before{background:#000!important}")];
 await still.evaluate(e=>e.remove());
 const seen=await p.evaluate(async shots=>{
  const read=async s=>{const pic=await createImageBitmap(await(await fetch("data:image/png;base64,"+s)).blob()),c=new OffscreenCanvas(pic.width,pic.height),g=c.getContext("2d");g.drawImage(pic,0,0);return {w:pic.width,h:pic.height,d:g.getImageData(0,0,pic.width,pic.height).data}};
  const [real,white,black]=await Promise.all(shots.map(read)),n=80,tones=new Set(),light=[];let clear=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(Math.floor((y+.5)*real.h/n)*real.w+Math.floor((x+.5)*real.w/n)),sum=d=>d[i]+d[i+1]+d[i+2];
   // Share of the picture's light that reaches the screen at this point.
   if((sum(white.d)-sum(black.d))/765<.6)continue;
   clear++;light.push(sum(real.d)/3);tones.add([0,1,2].map(k=>real.d[i+k]>>3).join());
  }
  const mean=light.reduce((a,b)=>a+b,0)/light.length;
  return {clear:clear/n/n,tones:tones.size,spread:Math.sqrt(light.reduce((a,b)=>a+(b-mean)**2,0)/light.length),bright:light.filter(v=>v>110).length/n/n};
 },shots);
 return {...layer,...seen};
}
// Fails unless the eclipse picture itself fills more than half of the screen, unobstructed.
function assertArt(a,tag){
 const assert=require("node:assert/strict"),say=tag+" "+JSON.stringify(a);
 assert.match(a.url,/\/eclipse\.webp$/,say);assert.deepEqual(a.size,[1536,1024],say);
 assert.ok(a.shown&&a.opacity===1&&a.mask==="none"&&a.fit==="cover",say);
 assert.ok(a.clear>.5,say);
 assert.ok(a.tones>60&&a.spread>15&&a.bright>.01,"a flat colour is not the eclipse: "+say);
}
// Fails when a home control touches another one, leaves the screen, is covered or is too small, or the art has too little room.
function assertLook(v,tag){
 const assert=require("node:assert/strict");
 assert.ok(v.boxes.some(b=>b.id==="home-rank"),tag+": the leaderboard panel is measured");
 assert.deepEqual([v.touching,v.outside,v.hidden,v.small],[[],[],[],[]],tag);assert.ok(v.clear>.5,tag+" clear "+v.clear);
}
module.exports={pay,hero,lead,unlock,tap,clear,friends,look,art,assertArt,assertLook};

// node tests/home.cjs: the home screen alone, in both languages, at the usual sizes and around every breakpoint.
if(require.main===module)(async()=>{
 const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]}),errors=[];
 try{
  const sizes=[[667,500],[667,375],[844,390],[915,412],[568,320],[1180,820],[820,1180],[390,844],[360,640]];
  for(const w of [600,619,621,640,659,661,700,701,730,759,761,800,1024])for(const h of [340,360,469,471,500,590])if(w>h)sizes.push([w,h]);
  await Promise.all(["ar","en"].map(async lang=>{
   const p=await(await browser.newContext({viewport:{width:667,height:500},isMobile:true,hasTouch:true,serviceWorkers:"block"})).newPage();
   p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
   await p.goto("http://127.0.0.1:"+server.address().port+"/?seed=5&lang="+lang);await p.waitForSelector("#start:enabled");
   for(const saved of [false,true]){
    await p.evaluate(on=>{document.getElementById("continue").hidden=!on},saved);
    for(const [width,height] of sizes){await p.setViewportSize({width,height});assertLook(await p.evaluate(look),"home "+width+"x"+height+" "+lang+(saved?" saved":""))}
   }
   await p.setViewportSize({width:667,height:500});assertArt(await art(p),"home 667x500 "+lang);
   // The check itself notices a fixed panel that lies over the bar.
   await p.addStyleTag({content:"#title .play-options #home-rank{bottom:10px!important;left:40px!important}"});
   assert.ok((await p.evaluate(look)).touching.some(t=>t.includes("home-rank")),"an overlap of the fixed panel is seen");
  }));
  assert.deepEqual(errors,[]);console.log("home screen: "+sizes.length+" sizes, both languages PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
