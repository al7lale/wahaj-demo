const home=require("./home.cjs");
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
 const snap=id=>p.screenshot({path:(process.env.DAWN_DIR||'evidence/trail')+'/'+id+'.png'});
 const choose=i=>p.locator('#chron-actions button').nth(i).tap();
 const chapter=async n=>{await home.tap(p,'#dawn');await p.waitForSelector('#tales[open]');await snap('menu'+n);await p.tap('[data-chapter="'+n+'"]');await home.hero(p)};
 await ready();assert.equal(await p.locator('#dawn').textContent(),'طور القصّة');await chapter(1);
 for(let w=1;w<=4;w++){
   await p.waitForFunction(w=>inspectRun().wave===w&&inspectRun().reading,w);
   await snap('intro'+w);await choose(0);
   console.log(w,await p.evaluate(()=>{
     const g=inspectRun(),h=g.pilot();h.iFrame=100;
     return [g.realm,g.shard.label,g.layout.shape]
   }));
   await p.waitForTimeout(300);await snap('field'+w);
   assert.ok(await p.isVisible('#quest b')&&await p.isVisible('#quest-pin span'));
   await p.evaluate(async()=>{
     const g=inspectRun(),h=g.pilot(),s=g.shard;
     // Tasks take real time: stay with the arrow until each one is done.
     const end=performance.now()+40000;
     while(s.road&&s.index<s.steps.length){
       if(performance.now()>end)throw Error("stuck at "+s.index);
       if(s.index===2&&!s.found){h.pos.copy(s.v);await new Promise(requestAnimationFrame)}
       h.iFrame=100;h.pos.copy(s.steps[s.index].p);await new Promise(requestAnimationFrame);
     }
     if(!s.found)throw Error("missed memory");
     // The tower light has its short moment before the scene changes.
     s.outro=.01;for(let n=0;n<4&&s.road;n++)await new Promise(requestAnimationFrame);
     if(s.road)throw Error("finale stuck");
     if(g.wave===3){g.challenge.elapsed=13.999;await new Promise(requestAnimationFrame)}
     if(g.wave%2===0 && g.phase!=="boss")throw Error(g.phase);
   });
   if(w%2){
     await p.waitForSelector('#chronicle[open]');
     await snap('guardian'+w);await choose(1);
     await p.waitForFunction(()=>inspectRun().phase==='celebrate');
   }
   if(w===2){await snap('peace');await choose(0)}
   else if(w===4)await p.evaluate(async()=>{
    const g=inspectRun();
    for(let n=0;n<90&&g.phase==='boss';n++){g.debugSlay();await new Promise(requestAnimationFrame)}
   });
   if(w===4){await snap('choice');await choose(0)}
   await p.waitForSelector('#chronicle.cinematic svg');await snap('scene'+w);
   await choose(0);await choose(0);
   if(w===1){await p.reload();await ready();await chapter(2)}
 }
 await p.waitForSelector('#end.on');await snap('win');
 const state=await p.evaluate(()=>inspectRun().account.refresh());
 assert.equal(state.memories,15);assert.ok(state.owned[-5]);assert.equal(state.ending,'share');
 await p.tap('#home');await snap('unlock');
 // Story pays stars. Spend them via the confirmation card before choosing the hero for practice.
 assert.ok(state.wallet.stars.earned>=24);
 for(const key of ['tayf','wameed']){
 await p.tap('#start');await p.tap('[data-key="'+key+'"]');await home.pay(p);
 assert.equal(await p.getAttribute('[data-key="'+key+'"]','aria-pressed'),'true');await p.tap('#hero-back');
 await home.tap(p,'[data-key="'+key+'"]');await home.tap(p,'#train');
 await p.waitForFunction(()=>inspectRun().training);
 await p.tap('#btn-skill');await p.waitForTimeout(210);await snap(key);
 await p.tap('#leave-practice');await p.waitForSelector('#title.on');
 }
 // An unpurchased hero stays locked. The old mirror trace button is gone.
 assert.equal(await p.locator('#trace').count(),0);
 assert.equal(await p.locator('[data-key="mirror"].locked').count(),1);
 assert.equal(await p.evaluate(()=>inspectRun().account.refresh().wallet.stars.spent),21);
 assert.deepEqual(errors,[]);console.log('Dawn PASS');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
