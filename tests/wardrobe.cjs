const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/assets/game.js*',async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace('window.__WAHAJ = {','window.inspectHero=()=>s.active();window.__WAHAJ = {')});
 });
 const base=process.argv.includes('--baseline');
 await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&seed=2026');
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 await ready();
 if(!base){
 await home.tap(p,'#open-market');
 await p.screenshot({path:'evidence/wardrobe.png'});
 await p.tap('#claim-gems');await p.tap('[data-id="-4"] .gem');await p.screenshot({path:'evidence/wardrobe-equipped.png'});
 await p.tap('#market-close');
 await p.reload();await ready();
 }
 await home.tap(p,'#train');await p.waitForFunction(()=>__WAHAJ.training);
 await p.waitForTimeout(500);
 const sample=await p.evaluate(async()=>{
 const h=inspectHero(),frames=[];
 for(let i=0;i<70;i++){
 await new Promise(requestAnimationFrame);
 frames.push([h.pos.x,h.pos.z,...h.rig.getObjectByName('head').matrixWorld.elements.slice(12,15)]);
 }
 return [h.job,h.suit,h.anim,frames[0].map((_,j)=>Math.max(...frames.map(f=>f[j]))-Math.min(...frames.map(f=>f[j])))];
 });
 console.log(sample);
 await p.screenshot({path:'evidence/idle-'+(base?'before':'after')+'.png'});
 if(!base){assert.equal(sample[1],-4);assert.ok(sample[3].every((n,j)=>n<(j===3?.03:.0001)));}
 await p.tap('#btn-light');await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);
 assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
