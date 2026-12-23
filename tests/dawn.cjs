const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(18000);
 await p.route('**/assets/game.js*',async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace('window.__WAHAJ = {','window.inspectRun=()=>s;window.__WAHAJ = {')});
 });
 await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&seed=2026');
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 const snap=id=>p.screenshot({path:'evidence/dawn16/'+id+'.png'});
 const choose=i=>p.locator('#chron-actions button').nth(i).tap();
 await ready();await p.tap('#dawn');await choose(0);
 for(let w=1;w<=4;w++){
   await p.waitForFunction(w=>inspectRun().wave===w&&inspectRun().reading,w);
   await snap('intro'+w);await choose(0);
   console.log(w,await p.evaluate(()=>{
     const g=inspectRun(),h=g.pilot();h.iFrame=100;
     h.pos.copy(g.shard.v);return [g.realm,g.challenge?.kind,g.layout.shape]
   }));
   await p.waitForFunction(()=>inspectRun().shard.found);
   await snap('field'+w);
   await p.evaluate(async()=>{
     const g=inspectRun(),h=g.pilot();
     for(let i=0;i<160&&g.phase==='hunt';i++){
       const c=g.challenge;
       if(c?.kind==='escort'){const [a,b]=c.targets;a.pos.copy(b.pos);h.pos.copy(a.pos)}
       if(c?.kind==='portals'){const t=c.targets.find(t=>t.progress<1);if(t){h.pos.copy(t.pos);t.progress=.999}}
       if(c?.kind==='seals'){const t=c.targets.find(t=>t.progress<1);if(t)h.pos.copy(t.pos)}
       if(c?.kind==='crystal')c.elapsed=13.999;
       if(!c)g.debugSlay();
       await new Promise(requestAnimationFrame);
     }
     if(g.phase!==([1,3].includes(g.wave)?"celebrate":"boss"))throw Error(g.phase);
   });
   if(w===2){await snap('peace');await choose(0)}
   else if(w===4)await p.evaluate(async()=>{
    const g=inspectRun();
    for(let n=0;n<90&&g.phase==='boss';n++){g.debugSlay();await new Promise(requestAnimationFrame)}
   });
   if(w===4){await snap('choice');await choose(0)}
   await p.waitForSelector('#chronicle.cinematic svg');await snap('scene'+w);
   await choose(0);await choose(0);
   if(w===1){await p.reload();await ready();await p.tap('#dawn');await choose(1)}
 }
 await p.waitForSelector('#end.on');await snap('win');
 const state=await p.evaluate(()=>inspectRun().account.refresh());
 assert.equal(state.memories,15);assert.ok(state.owned[-5]);assert.equal(state.ending,'share');
 await p.tap('#home');await snap('unlock');
 for(const key of ['sana','sakhr','tayf','wameed']){
 await p.tap('[data-key="'+key+'"]');await p.tap('#train');
 await p.waitForFunction(()=>inspectRun().training);
 await p.tap('#btn-skill');await p.waitForTimeout(210);await snap(key);
 await p.tap('#leave-practice');await p.waitForSelector('#title.on');
 }
 await p.tap('#start');await p.waitForFunction(()=>inspectRun().mode==='playing');
 await p.keyboard.down("KeyD");await p.waitForFunction(()=>inspectRun().recording.frames.length>=43);
 await p.keyboard.up("KeyD");await p.tap('#btn-pause');await p.tap('#retitle');
 await p.tap('#trace');await choose(0);
 await p.waitForFunction(()=>inspectRun().echo?.elapsed>2.35);await snap('echo');
 await p.evaluate(()=>inspectRun().debugSlay());await p.waitForSelector('#end.on');
 assert.deepEqual(errors,[]);console.log('Dawn PASS');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
