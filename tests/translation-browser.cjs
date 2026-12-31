// Every window of the menu and the fight in both languages, at four phone sizes, at normal size and with the phone's own text at 130%.
// No text of the other language, no word that leaves its button or is cut off, no window or button outside the screen.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
const dir=process.env.WORDS_DIR,only=process.env.WORDS_LANG,part=process.env.WORDS_PART;
const sizes=[[667,375],[844,390],[915,412],[390,844]];
// Runs in the page. Reads the top window, or the page when no window is open.
function scan({ar}){
 const res=[];const seen=new Set();const add=(k,t,e,x)=>{let n=e,id="";while(n&&n!==document.body){if(n.id){id="#"+n.id;break}n=n.parentElement}const s=k+"|"+id+" "+(e.className?.baseVal??e.className??"")+"|"+t.trim().slice(0,70)+(x?"|"+x:"");if(!seen.has(s)){seen.add(s);res.push(s)}};
 const A=/[؀-ۿ]/;const open=[...document.querySelectorAll("dialog[open]")];const top=open.at(-1);
 const root=top||document.body;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walk.nextNode()){const n=walk.currentNode,e=n.parentElement;if(!n.data.trim()||!e||/^(SCRIPT|STYLE|OPTION)$/.test(e.tagName))continue;
  if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
  if(!top&&document.getElementById("title").classList.contains("on")&&!e.closest("#title,#gift-toast"))continue;
  const range=document.createRange();range.selectNodeContents(n);const rs=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!rs.length)continue;
  const r={left:Math.min(...rs.map(r=>r.left)),right:Math.max(...rs.map(r=>r.right)),top:Math.min(...rs.map(r=>r.top)),bottom:Math.max(...rs.map(r=>r.bottom))};
  const t=n.data;
  if(!ar&&A.test(t)&&!e.closest("[lang=ar]"))add("ARABIC-IN-EN",t,e);
  if(ar&&/[A-Za-z]{2,}/.test(t)&&!e.closest("[lang=en]")&&!/^#?WHJ|^Wahj$|WHJ-|^v\d+\.\d+\.\d+-playtest$/.test(t.trim()))add("LATIN-IN-AR",t,e);
  // A word cut in two by the end of its line.
  for(const w of t.matchAll(/[\p{L}\p{M}]{3,}/gu)){range.setStart(n,w.index);range.setEnd(n,w.index+w[0].length);const q=[...range.getClientRects()].filter(r=>r.width>1);if(q.length>1&&Math.max(...q.map(r=>r.top))-Math.min(...q.map(r=>r.top))>q[0].height*.6)add("CLIP-WORD",t,e,w[0])}
  if(/undefined|NaN|null|\[object/.test(t))add("BROKEN",t,e);
  let p=e,done=false,scrolled=false;
  // vertical slack since a Cairo line box is taller than the ink
  let sy=false;const vy=(r.bottom-r.top)/Math.max(1,rs.length>1?rs.length:1)*.22;
  while(p&&!done){const c=getComputedStyle(p),b=p.getBoundingClientRect();
   if(p.tagName==="BUTTON"||p.classList.contains("chip")||p.matches("#fit-stats div,#balance span")){if(c.display!=="inline"&&!scrolled&&(r.left<b.left-1.5||r.right>b.right+1.5))add("SPILL-X",t,e,Math.round(Math.max(b.left-r.left,r.right-b.right)));if(!sy&&(r.top+vy<b.top-1||r.bottom-vy>b.bottom+1))add("SPILL-Y",t,e,Math.round(Math.max(b.top-r.top,r.bottom-b.bottom)))}
   if(c.overflowX!=="visible"){const hx=r.left<b.left-1.5||r.right>b.right+1.5;
    if(/hidden|clip/.test(c.overflowX)&&hx&&!scrolled){add(c.textOverflow==="ellipsis"?"ELLIPSIS":"CLIP-X",t,e,Math.round(Math.max(b.left-r.left,r.right-b.right)));done=true}
    else if(/auto|scroll/.test(c.overflowX)){if(hx&&p.scrollWidth>p.clientWidth+2&&!/nav|tabs/i.test(p.tagName+p.id))add("HSCROLL",t,e,p.id||p.className);scrolled=true}
    if(/auto|scroll/.test(c.overflowY))sy=true;
    if(/hidden|clip/.test(c.overflowY)&&!sy&&(r.top+vy<b.top-1||r.bottom-vy>b.bottom+1)){add("CLIP-Y",t,e,Math.round(Math.max(b.top-r.top,r.bottom-b.bottom)));done=true}}

   p=p.parentElement}
  if(!done&&!e.closest("#fxlayer")&&(!scrolled&&(r.left<-1||r.right>innerWidth+1)||!sy&&(r.top+vy<-1||r.bottom-vy>innerHeight+1)))add("OFFSCREEN",t,e,[r.left,r.top,r.right,r.bottom].map(Math.round).join(","));
 }
 for(const e of root.querySelectorAll("[aria-label],[title],[placeholder],option,[aria-valuetext]")){for(const t of [e.getAttribute("aria-label"),e.getAttribute("title"),e.getAttribute("placeholder"),e.tagName==="OPTION"?e.textContent:""]){if(!t||t==="اللغة · Language")continue;if(!ar&&A.test(t)&&!e.closest("[lang=ar]"))add("ARABIC-IN-EN(attr)",t,e);if(ar&&/[A-Za-z]{3,}/.test(t)&&!e.closest("[lang=en]"))add("LATIN-IN-AR(attr)",t,e)}}
 // vertical reach of buttons in the open dialog
 if(top){const d=top.getBoundingClientRect();if(d.left<-1||d.right>innerWidth+1||d.top<-1||d.bottom>innerHeight+1)add("DIALOG-OUT",top.id,top,[d.left,d.top,d.right,d.bottom].map(Math.round).join(","));
  for(const b of top.querySelectorAll("button,select,input")){if(!b.checkVisibility())continue;const r=b.getBoundingClientRect();if(!r.width)continue;let p=b.parentElement,sc=false;while(p){if(/auto|scroll/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight)sc=true;p=p.parentElement}if(!sc&&(r.bottom>innerHeight+2||r.top<-2||r.left<-2||r.right>innerWidth+2))add("BUTTON-OUT",b.textContent||b.id,b)}}
 return res;
}
// Android applies the text size of the phone to every font size, also those in pixels. This does the same to the loaded styles.
const text=z=>{if(z<=1)return;const fix=rules=>{for(const r of rules){try{if(r.cssRules)fix(r.cssRules)}catch{}const s=r.style;if(!s)continue;const f=s.getPropertyValue("font-size"),pr=s.getPropertyPriority("font-size");if(f&&/px|vw|vh|vmin|rem|cq/.test(f)&&!/calc\(.*\* ?1\.3\)$/.test(f))s.setProperty("font-size","calc(("+f+") * "+z+")",pr)}};
 for(const s of document.styleSheets)try{fix(s.cssRules)}catch{}
 const st=document.createElement("style");st.textContent=":where(button,select,input,small,textarea){font-size:"+13.33*z+"px}:where(html){font-size:"+16*z+"px}";document.head.prepend(st)};
// Kinds that are always a fault. A name typed or drawn for the player may end in an ellipsis; numbers over fighters may leave the arena.
const fault=f=>/^(ARABIC|LATIN|BROKEN|SPILL|CLIP|DIALOG|BUTTON|OFFSCREEN)/.test(f)&&!/#fxlayer|#ult-slots|#view-language|#diagnostics|(guest-name|#heroName) ?\|/.test(f)&&!/Google|Android|UTC|EN$/.test(f);
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]}),errors=[],faults=[];let looks=0;
 const visit=async(lang,zoom)=>{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await context.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=7&lang="+lang);await p.waitForSelector("#start:enabled");
  await p.evaluate(()=>{localStorage["wahaj-expedition-v1"]=JSON.stringify({version:1,coins:3160,gems:900,unlocks:{archer:true},daily:{},chapter:3,cleared:2,memories:1,peak:12})});
  await p.reload();await p.waitForSelector("#start:enabled");await p.evaluate(text,zoom);
  const look=async name=>{for(const [width,height] of sizes){await p.setViewportSize({width,height});await p.waitForTimeout(70);looks++;
   for(const f of await p.evaluate(scan,{ar:lang==="ar"}))if(fault(f))faults.push([lang,zoom,name,width+"x"+height,f].join(" "));
   // The two kinds of letter stay inside their buttons.
   const spilt=await p.evaluate(()=>[...document.querySelectorAll("#report[open] #mail-kind label")].filter(l=>{const r=document.createRange(),b=l.getBoundingClientRect();r.selectNodeContents(l.lastChild);const t=r.getBoundingClientRect();return t.left<b.left+4||t.right>b.right-4||t.bottom>b.bottom}).map(l=>l.textContent));
   if(spilt.length)faults.push([lang,zoom,name,width,"SPILL",spilt].join(" "));
   if(dir)await p.screenshot({path:dir+"/"+[lang,zoom,name,width].join("-")+".png"})}};
  const shut=()=>p.evaluate(()=>{for(const d of [...document.querySelectorAll("dialog[open]")].reverse())d.close()});
  const tap=async(name,...targets)=>{for(const t of targets)await p.evaluate(t=>document.querySelector(t).click(),t);await p.waitForTimeout(120);await look(name)};
  await look("home");
  for(const [name,...targets] of [["modes","#open-modes"],["board","#open-board"],["bosses","#open-book"],["heroes","#open-book","#book-tabs button:last-child"],["picker","#start"],["locked",'[data-key="tayf"]'],
   ["shop","#open-market"],["relics","#open-market","#market-tabs button:nth-child(2)"],["strikes","#open-market","#market-tabs button:nth-child(4)","#fashion-tabs button:last-child"],["quests","#open-market","#closet"],
   ["gifts","#open-gifts"],["tree","#open-tree"],["gear","#open-gear"],["chests","#open-chests"],["power","#power-mode"],["scores","#highscores"],["league","#open-league"],["options","#open-options"],["trials","#trials"],["story","#dawn"],["feedback","#feedback-home"],["problem","#feedback-home","#report-more summary"],["team","#open-room"]]){
   await tap(name,...targets);await shut()}
  await context.close();
 };
 // A fight: the plates, a boss, and the name on the plate while a boss lends its spirit.
 const fight=async lang=>{
  const context=await browser.newContext({viewport:{width:667,height:375},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await context.newPage();p.setDefaultTimeout(30000);
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.route("**/assets/game.js*",async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace("window.__WAHAJ = {","window.inspectRun=()=>s;window.__WAHAJ = {")})});
  await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=7&lang="+lang);await p.waitForSelector("#start:enabled");
  await p.evaluate(()=>{document.querySelector("#start").click();document.querySelector('#classes [data-key="ninja"]').click();document.querySelector("#hero-go").click()});
  await p.waitForFunction(()=>document.body.classList.contains("playing"));await p.evaluate(()=>{for(const d of document.querySelectorAll("dialog[open]"))d.close();inspectRun().active().iFrame=1e4});
  const see=async name=>{for(const [width,height] of sizes){await p.setViewportSize({width,height});await p.waitForTimeout(90);looks++;
   for(const f of await p.evaluate(scan,{ar:lang==="ar"}))if(fault(f))faults.push([lang,"fight",name,width+"x"+height,f].join(" "));if(dir)await p.screenshot({path:dir+"/"+[lang,name,width].join("-")+".png"})}};
  assert.match(await p.textContent("#wave"),lang==="ar"?/^الجولة 1$/:/^Round 1$/);assert.match(await p.textContent("#quota"),lang==="ar"?/^الوحوش: 0\/\d+$/:/^Enemies: 0\/\d+$/);
  await see("round");await p.evaluate(()=>inspectRun().beginBoss());await p.waitForTimeout(200);await see("boss");
  await p.evaluate(()=>{const g=inspectRun();g.debugOpenSoul()});await see("spirits");
  const name=await p.evaluate(()=>{const g=inspectRun();g.choosePossession?.();const u=g.allies.find(a=>a.alive);g.possessed=u;u.driven=true;g.soulT=0;return u.name});
  await p.waitForFunction(ar=>/[\u0600-\u06ff]/.test(document.querySelector("#heroName").textContent)===ar,lang==="ar").catch(()=>assert.fail("the plate shows "+name+" in "+lang));
  await context.close();
 };
 try{
  const langs=["ar","en"].filter(l=>!only||l===only);
  // WORDS_LANG and WORDS_PART (1, 1.3 or fight) run one share alone, so shares can run side by side.
  await Promise.all([1,1.3].filter(z=>!part||part===String(z)).flatMap(z=>langs.map(l=>visit(l,z))));
  if(!part||part==="fight")for(const l of langs)await fight(l);
  assert.deepEqual(faults,[]);assert.deepEqual(errors,[]);assert.ok(looks>0,"nothing was read");console.log([only||"Both languages",part||"100% and 130% text and a fight",looks+" screens read PASS"].join(", "));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
