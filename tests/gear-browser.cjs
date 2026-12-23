const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11','--enable-precise-memory-info']});
 const dir='android/build/gear-check';fs.mkdirSync(dir,{recursive:true});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,430))});
 p.setDefaultTimeout(16000);
 await p.route('**/assets/game.js*',async r=>{
  const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('view.render(X, t),','(view.render(X, t),window.drawTimes?.push(performance.now())),').replace('window.__WAHAJ = {','window.gameTest=s;window.__WAHAJ = {')});
 });
 const snap=id=>p.screenshot({path:dir+'/'+id+'.png'});
 const enter=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&seed=2026&lightapp=1');await p.waitForFunction(()=>window.__WAHAJ?.ready)};

 await enter();await snap('home');
 await p.evaluate(()=>{
   const g=gameTest,job=g.discipline;
   for(let i=0;i<4;i++)g.account.gear(job,{type:"pickup",item:{rank:i+1,set:0,level:0,slot:i,locked:false,subs:[4,5,6].slice(0,i+1)},tier:3,boss:true});
 });
 await p.tap('#open-gear');await p.tap('#kit-actions button');await p.waitForTimeout(800);await snap("kit");
 await p.tap('#kit-turn');await p.waitForTimeout(420);await snap("side");
 await p.tap('#kit-items .equipment');await p.tap('#kit-info button:nth-of-type(2)');await snap("compare");
 await p.tap('#kit-close');
 await p.tap('#open-chests');await p.tap('#tab-classic');await p.tap('[data-payment=key]:enabled');
 await p.waitForSelector('.treasure span');await snap('chests');
 assert.equal(await p.evaluate(()=>gameTest.account.state.gear.keys[2]),3);
 await p.tap('#chest-equip');await p.waitForSelector('#armory[open]');await p.tap('#kit-close');
 await p.tap('#power-mode');await snap("farm");await p.tap('#route-quick');
 await p.tap('#chron-actions button');if(await p.isVisible('#welcome-go'))await p.tap('#welcome-go');
 await p.waitForSelector('#btn-light');await p.waitForTimeout(2200);
 assert.equal(await p.evaluate(()=>gameTest.active().gearMeshes.length),7);
 await snap("battle");
 assert.equal(await p.evaluate(()=>gameTest.trial.tier),0);
 await p.evaluate(()=>{gameTest.active().iFrame=30}); // isolate rendering from defeat transitions
 await p.tap("#btn-light");
 console.log(await p.evaluate(async()=>{
   window.drawTimes=[];const start=performance.now();
   while(drawTimes.length<601 && performance.now()-start<20000)await new Promise(requestAnimationFrame);const times=drawTimes.slice(1).map((t,i)=>t-drawTimes[i]);
   return {frames:times.length,fps:times.length*1000/times.reduce((s,v)=>s+v,0),p95:times.sort((a,b)=>a-b)[Math.floor(times.length*.95)],tier:gameTest.trial.tier};
 }));
 assert.deepEqual(errors,[]);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
