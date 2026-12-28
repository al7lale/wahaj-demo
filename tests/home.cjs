// The way a player reaches each control from the home screen, with real taps. Shared by the browser tests.
const modes=["dawn","next-hero","power-mode","tower","trials","story","train","open-gifts","open-gear","open-chests","open-tree"];
const board=["guest-edit","highscores","open-league"];
const isOpen=(p,id)=>p.evaluate(id=>!!document.getElementById(id)?.open,id);
// Leaves the home screen with nothing open above it, except the window that is needed next.
async function clear(p,keep,how){
 if(keep!=="hero-picker"&&await isOpen(p,"hero-picker"))await p[how]("#hero-back");
 for(const id of ["modes-sheet","board-sheet","guardian-book"])if(id!==keep&&await isOpen(p,id))await p[how]("#"+id+" .sheet-close");
}
// how: "tap" on touch screens, "click" where the page has no touch.
async function tap(p,target,how="tap"){
 const id=target.replace(/^#/,""),sheet=modes.includes(id)?"modes":board.includes(id)?"board":"";
 if(sheet){
  await clear(p,sheet+"-sheet",how);
  if(!await isOpen(p,sheet+"-sheet"))await p[how]("#open-"+sheet);
  return p[how](target);
 }
 await clear(p,"",how);
 if(target.startsWith("[data-key")){
  // Choose a hero in the picker, then step back to the home screen. A closed hero shows its goal instead.
  await p[how]("#start");await p[how](target);
  if(!await isOpen(p,"unlock-card"))await p[how]("#hero-back");
  return;
 }
 await p[how](target);
 if(id==="start")await p[how]("#hero-go");
}
// Friends' rooms are one step further than the team picker.
async function friends(p,how="tap"){await clear(p,"",how);await p[how]("#open-room");await p[how]("#pick-friends")}
// Opens heroes in the saved journey, then loads the page again.
async function unlock(p,...jobs){
 await p.evaluate(jobs=>{const k="wahaj-expedition-v1",s={version:1,coins:0,gems:0,daily:{},chapter:1,floor:1,cleared:0,memories:0,peak:0,...JSON.parse(localStorage[k]||"{}")};s.unlocks={...s.unlocks};for(const j of jobs)s.unlocks[j]=true;localStorage[k]=JSON.stringify(s);if(jobs.includes("gunner"))localStorage["wahaj-forge-v1"]="won"},jobs);
 await p.reload();await p.waitForSelector("#start:enabled");
}
// Runs in the page: how the home controls sit, and how much of the picture they leave clear.
function look(){
 const list=[...document.querySelectorAll(".home>header>*,.home button")].filter(e=>e.offsetParent&&!e.hidden);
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
// Fails unless the eclipse picture itself fills more than 55% of the screen, unobstructed.
function assertArt(a,tag){
 const assert=require("node:assert/strict"),say=tag+" "+JSON.stringify(a);
 assert.match(a.url,/\/eclipse\.webp$/,say);assert.deepEqual(a.size,[1536,1024],say);
 assert.ok(a.shown&&a.opacity===1&&a.mask==="none"&&a.fit==="cover",say);
 assert.ok(a.clear>.55,say);
 assert.ok(a.tones>60&&a.spread>15&&a.bright>.01,"a flat colour is not the eclipse: "+say);
}
module.exports={unlock,tap,clear,friends,look,art,assertArt};
