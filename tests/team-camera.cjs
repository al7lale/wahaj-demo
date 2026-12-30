// Bots, camera and the team plate. "node tests/team-camera.cjs" serves the working tree itself;
// "node tests/team-camera.cjs <index.html>" opens the offline Android page instead. Set SHOT_DIR to keep the pictures.
const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const file=process.argv[2],server=file?null:require("../lan.cjs")();
 if(server)await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(11000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,122))});
 const snap=id=>process.env.SHOT_DIR?p.screenshot({path:process.env.SHOT_DIR+'/team-'+id+'.png'}):null;
 await p.goto(file?require('url').pathToFileURL(file).href:'http://127.0.0.1:'+server.address().port+'/');
 assert.ok(await p.isChecked('#language-hide'));await p.tap('[data-language="ar"]');
 const ready=()=>p.waitForSelector('#title.on #start:not([disabled])');
 await ready();await snap('menu');
 const heroes=await p.locator('#classes [data-key]').count();assert.ok(heroes>=18);
 // The offline page has no rooms and hides the way there. In the browser the room closes the picker, and "Choose bots" opens it again, empty.
 if(file){await home.tap(p,'#open-room');assert.equal(await p.isVisible('#pick-friends'),false)}
 else{
   await home.friends(p);await snap('room');assert.equal(await p.isVisible('#bot-picker'),false);assert(await p.isVisible('#join-form'));
   await p.tap('#bots');
 }
 await p.waitForSelector('#bot-picker[open]');assert.equal(await p.locator('#pick-slots .slot.empty').count(),4);assert(await p.isDisabled('#pick-go'));
 await home.lead(p);
 assert.equal(await p.locator('#pick-grid button').count(),heroes);
 assert(await p.isDisabled('#pick-go'));
 // A full team: only the red hero and the three allies can still be tapped.
 await p.tap('#pick-random');assert.equal(await p.locator('#pick-grid :enabled').count(),4);assert(await p.isEnabled('#pick-go'));
 while(await p.locator('#pick-slots .ally:not(.empty)').count()) await p.locator('#pick-slots .ally:not(.empty)').first().tap();
 assert.equal(await p.locator('#pick-slots .slot.lead:not(.empty)').count(),1);
 assert(await p.isDisabled('#pick-go'));
 const names=[];
 for(const id of ['mage','archer','falcon']){
   const card=p.locator('#pick-grid [data-hero="'+id+'"]');
   names.push(await card.evaluate(n=>n.childNodes[1].textContent));await card.tap();assert(await p.isEnabled("#pick-go"));
 }
 const cards=await p.locator('#pick-grid button').evaluateAll(nodes=>nodes.map(n=>{
   const {left,right,top,bottom}=n.getBoundingClientRect();return {left,right,top,bottom,overflow:n.scrollHeight-n.clientHeight}
 }));
 for(const [i,card] of cards.entries()){
   assert.ok(card.overflow<=1,"clipped companion "+i);
   for(const other of cards.slice(0,i))assert.ok(card.left>=other.right-.5||card.right<=other.left+.5||card.top>=other.bottom-.5||card.bottom<=other.top+.5,"companion cards overlap");
 }
 await snap('picker');await p.tap('#pick-go');await snap('guide');
 await p.tap('#welcome-back');assert(await p.isVisible('#pick-go'));
 await p.tap('#pick-go');await p.tap('#welcome-adjust');
 await p.selectOption('#view-mode','third');await p.tap('#view-close');await p.tap('#welcome-go');
 await p.waitForSelector('body.coop #switch-camera[data-mode="third"]');
 await p.waitForTimeout(2900);await snap('bots');
 assert.equal(await p.locator('#coop-hud .team-member').count(),3);
 for(const [width,height] of [[640,360],[390,844],[1024,768],[844,390]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(450);
   await snap('vitals-'+width);
   const problems=await p.evaluate(()=>{
     const hud=document.getElementById('coop-hud');
     const b=hud.getBoundingClientRect();
     const issues=[];
     if(b.top<0||b.left<0||b.right>innerWidth||b.bottom>innerHeight)issues.push('offscreen');
     if(getComputedStyle(hud).pointerEvents!=='none')issues.push('intercepts input');
     for(const el of document.querySelectorAll('#heroplate,#wave,#boss.on,#btn-light,#btn-skill,#btn-dodge')){
       const r=el.getBoundingClientRect();
       if(r.width && r.height && r.left<b.right && r.right>b.left && r.bottom>b.top && r.top<b.bottom)
         issues.push(el.id);
     }
     return issues;
   });
   assert.deepEqual(problems,[],'team panel overlaps at '+width+': '+problems);
 }
 await p.tap('#btn-pause');await p.waitForSelector('#pause-board span');
 for(const name of names) assert((await p.textContent('#pause-board')).includes(name),name);
 await p.reload();await ready();await home.tap(p,'#open-room');await home.lead(p);
 for(const n of [2,1]){
   // The window starts empty after a reload, whoever played before.
   assert.equal(await p.locator('#pick-slots .ally:not(.empty)').count(),0);
   for(const id of ['mage','archer','falcon'].slice(0,n))await p.tap('#pick-grid [data-hero="'+id+'"]');
   await p.tap('#pick-random');
   assert.equal(await p.locator('#pick-slots .ally:not(.empty)').count(),n);
   const selected=await p.locator('#pick-grid [aria-pressed=true]').evaluateAll(cards=>cards.map(card=>card.childNodes[1].textContent));
   await snap('picker'+n);
   await p.tap('#pick-go');await p.tap('#welcome-go');
   await p.waitForSelector('body.coop #btn-light');await p.waitForTimeout(1900);
   await p.waitForSelector('#coop-hud[data-remaining="5"] .team-member');
   assert.equal(await p.locator('#coop-hud .team-member').count(),n);
   await snap('vitals'+n);
   await p.tap('#btn-pause');await p.waitForSelector('#pause-board span');
   assert.equal(await p.locator('#pause-board span').count(),3*(n+2));
   for(const name of selected) assert((await p.textContent('#pause-board')).includes(name),name);
   await p.reload();await ready();await home.tap(p,'#open-room');await home.lead(p);
   console.log('PASS bot count', n);
 }
 await p.reload();await ready();await home.tap(p,'#start');await p.tap('#welcome-hide');await p.tap('#welcome-go');
 await p.waitForSelector('#btn-light');await p.reload();await ready();await home.tap(p,'#start');
 await p.waitForSelector('#btn-light');assert(!await p.isVisible('#view-welcome'));assert(!await p.isVisible('#coop-hud'));assert.deepEqual(errors,[]);
 console.log('PASS bots, camera, solo, persisted opt-out');
 }finally{await b.close();server?.close()}
})().catch(e=>{console.error(e.message.slice(0,280));process.exitCode=1})
