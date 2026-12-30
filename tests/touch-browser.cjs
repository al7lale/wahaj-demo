// Fingers and small screens: nothing a player taps is smaller than 44 pixels, the pause and the scores window keep
// every button in sight, no hero loses a helmet in the shop, and a tablet shows the whole player name.
// "node tests/touch-browser.cjs 1/2" runs one half. Set SHOT_DIR to keep the pictures.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")(),home=require("./home.cjs");
// Runs in the page: what can be tapped in the window on top, with the room around it that also answers.
const small=()=>{
 const top=[...document.querySelectorAll("dialog[open]")].pop()||document.querySelector("#pause.on")||document.body,out=new Set();
 for(const e of top.querySelectorAll("button,select,summary,a[href],input:not([type=hidden])")){
  const l=e.matches("[type=checkbox],[type=radio]")?e.closest("label")||e:e,r0=l.getBoundingClientRect(),css=getComputedStyle(l);
  if(!r0.width||css.visibility!=="visible"||css.pointerEvents==="none"||r0.height>=44&&r0.width>=44)continue;
  l.scrollIntoView({block:"center",inline:"center"});
  const r=l.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,on=(dx,dy)=>{const hit=document.elementFromPoint(x+dx,y+dy);return !!hit&&l.contains(hit)};
  if(!(r.height>=43.5||on(0,-21)&&on(0,21))||!(r.width>=43.5||on(-21,0)&&on(21,0)))out.add((e.id||e.className||e.textContent.trim())+" "+Math.round(r0.width)+"x"+Math.round(r0.height));
 }
 return [...out];
};
// Buttons that are not whole on the screen, or lie under something, without any scrolling.
const lost=box=>[...document.querySelector(box).querySelectorAll("button,select,input:not([type=range])")].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return r.top<0||r.left<0||r.bottom>innerHeight||r.right>innerWidth||!e.contains(hit)}).map(e=>e.id||e.textContent);
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const url="http://127.0.0.1:"+server.address().port+"/",errors=[],browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const shot=(p,name)=>process.env.SHOT_DIR?p.screenshot({path:process.env.SHOT_DIR+"/"+name+".png"}):null;
 const open=async(w,h,lang)=>{
  const p=await(await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:"block"})).newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")})});
  await p.goto(url+"?debug=1&seed=5&lang="+lang);await p.waitForSelector("#start:enabled",{state:"attached"});await p.waitForFunction(()=>window.inspectRun);return p;
 };
 const press=(p,...all)=>p.evaluate(all=>{for(const s of all)document.querySelector(s).click()},all),shut=p=>p.evaluate(()=>{for(const d of [...document.querySelectorAll("dialog[open]")].reverse())d.close()});
 const fingers=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"x"+h+"-"+lang,bad=[],look=async name=>{await p.waitForTimeout(90);const list=await p.evaluate(small);if(list.length)bad.push(name+": "+list.join(", "));await shot(p,"touch-"+name+"-"+tag)};
  const hero='#classes [data-key="ninja"]';await look("home");
  for(const [name,...way] of [["modes","#open-modes"],["board","#open-board"],["book","#open-book"],["solo","#start",hero],["locked",'[data-key="tayf"]'],["team","#open-room",'#pick-grid [data-hero="mage"]'],["style","#open-market"],["relics","#open-market","#market-tabs button:nth-child(2)"],["potions","#open-market","#market-tabs button:nth-child(3)"],
   ["quests","#open-market","#closet"],["gifts","#open-gifts"],["tree","#open-tree"],["gear","#open-gear"],["chests","#open-chests"],["power","#power-mode",hero,"#hero-go"],["scores","#highscores"],["league","#open-league"],["options","#open-options"],["account","#open-options","#account-settings"],["trials","#trials"],["story","#dawn"],["feedback","#feedback-home"],["name","#guest-edit"]]){
   await press(p,...way);if(name==="options")await p.evaluate(()=>{for(const d of document.querySelectorAll("#options details"))d.open=true});await look(name);await shut(p);
  }
  // The scores window as the public site shows it, with every control and a list.
  await press(p,"#open-league");await p.evaluate(()=>{for(const e of document.querySelectorAll("#league [hidden]"))e.hidden=false;document.getElementById("rank-list").innerHTML=Array.from({length:8},(_,i)=>"<li>"+(i+1)+" · Brave Tiger 7"+i+" · 12</li>").join("")});
  assert.deepEqual(await p.evaluate(lost,"#league"),[],tag+" scores");await look("public scores");await shut(p);
  await press(p,"#train");await p.waitForSelector("body.playing",{state:"attached"});await look("practice");await press(p,"#leave-practice");
  await press(p,"#start",hero,"#hero-go");await p.waitForSelector("body.playing",{state:"attached"});await p.waitForTimeout(300);await press(p,"#hud-more");await look("fight");await press(p,"#hud-more","#btn-pause");await p.waitForSelector("#pause.on");await p.waitForTimeout(250);
  assert.deepEqual(await p.evaluate(lost,"#pause .card"),[],tag+" pause");
  await p.evaluate(()=>{document.getElementById("route-pause").hidden=false});assert.deepEqual(await p.evaluate(lost,"#pause .card"),[],tag+" pause of a power route");await look("pause");await press(p,".open-camera");await look("camera");
  assert.deepEqual(bad,[],tag);await p.context().close();
 };
 // The picture is a square that the camera fits around the whole hero, so the square itself must be whole.
 const stage=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang),tag=w+"x"+h;await press(p,"#open-market");
  for(const name of ["style","relics"]){
   if(name==="relics")await press(p,"#market-tabs button:nth-child(2)");await p.waitForTimeout(250);
   const cut=await p.evaluate(()=>{const c=document.getElementById("fitting").getBoundingClientRect(),s=document.getElementById("fit-stage").getBoundingClientRect(),fit=getComputedStyle(document.getElementById("fitting")).objectFit;return {in:c.top>=s.top-1&&c.bottom<=s.bottom+1&&c.left>=s.left-1&&c.right<=s.right+1,fit,big:Math.min(c.width,c.height)>=Math.min(s.width,s.height)-3}});
   assert.deepEqual(cut,{in:true,fit:"contain",big:true},tag+" "+name);await shot(p,"stage-"+name+"-"+tag);
  }
  // No hero reaches the upper edge of the picture. The scenery behind is the same for everybody, so the median of all heroes is the empty edge.
  const heads=await p.evaluate(()=>{
   const g=inspectRun(),c=document.createElement("canvas"),rows={};c.width=c.height=240;
   const draw=(job,down=0)=>{g.previewOutfit(c,job,g.account.equipped(job,g.progress));return c.getContext("2d",{willReadFrequently:true}).getImageData(0,down,240,2).data};
   const jobs=[...document.querySelectorAll("#classes button")].map(e=>e.dataset.key),touch=down=>{
    for(const job of jobs)rows[job]=draw(job,down);
    const mid=Array.from(rows[jobs[0]],(_,i)=>jobs.map(job=>rows[job][i]).sort((a,b)=>a-b)[jobs.length>>1]);
    return jobs.filter(job=>{let n=0;for(let i=0;i<mid.length;i+=4)if(Math.abs(rows[job][i]-mid[i])+Math.abs(rows[job][i+1]-mid[i+1])+Math.abs(rows[job][i+2]-mid[i+2])>60)n++;return n>3});
   };
   return {heroes:jobs.length,top:touch(0),middle:touch(110).length};
  });
  // The middle of the picture proves that the check sees heroes at all.
  assert.equal(heads.heroes,18);assert.ok(heads.middle>12,tag+" sees "+heads.middle);
  assert.deepEqual(heads.top,[],tag);await p.context().close();
 };
 const plate=(w,h,lang)=>async()=>{
  const p=await open(w,h,lang);await press(p,"#start",'#classes [data-key="ninja"]',"#hero-go");await p.waitForSelector("body.playing",{state:"attached"});await p.waitForTimeout(300);
  for(const name of ["Mighty Panda 98","Shining Falcon 88"]){const r=await p.evaluate(name=>{const e=document.getElementById("heroName");e.textContent=name;document.getElementById("hp-text").textContent="950 / 950";return [e.scrollWidth<=e.clientWidth,document.getElementById("hud-more").offsetTop<30]},name);assert.deepEqual(r,[true,true],name+" "+w)}
  await shot(p,"plate-"+w);await p.context().close();
 };
 try{
  const jobs=[fingers(844,390,"ar"),fingers(390,844,"en"),fingers(844,390,"en"),fingers(390,844,"ar"),stage(1180,820,"en"),stage(820,1180,"ar"),stage(844,390,"en"),stage(390,844,"ar"),plate(1180,820,"en"),plate(820,1180,"en")];
  const [part,parts]=(process.argv[2]||"1/1").split("/").map(Number),todo=jobs.filter((_,i)=>i%parts===part-1),failed=[];
  await Promise.all([0,1].map(async()=>{for(let job;job=todo.shift();)await job().catch(e=>failed.push(e.stack.slice(0,1500)))}));
  assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log("Touch sizes, reachable buttons, whole heroes and names PASS");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
