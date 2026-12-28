const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 for(const safe of [1,0]){
  const p=await b.newPage({viewport:{width:1024,height:600},serviceWorkers:'block'});
  p.setDefaultTimeout(12000);
  const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
  await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&safe='+safe);
  await p.waitForFunction(()=>window.__WAHAJ?.ready);
  await home.unlock(p,'mirror');await p.waitForFunction(()=>window.__WAHAJ?.ready);
  await home.tap(p,'#train',"click");
  for(let i=0;i<3;i++){
   await p.click('#practice-picks [data-job=mirror]');
   await p.keyboard.press('e');
   await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);
   const start=await p.evaluate(()=>__WAHAJ.practiceDamage);
   await p.keyboard.down('j');
   await p.waitForFunction(n=>__WAHAJ.practiceDamage>n,start);
   await p.waitForTimeout(1800);await p.keyboard.up('j');
   console.log({safe,i,start,end:await p.evaluate(()=>__WAHAJ.practiceDamage)});
   await p.click('#practice-picks [data-job=mage]');
   await p.waitForFunction(()=>__WAHAJ.inspecting&&__WAHAJ.practiceDamage===0);
   await p.keyboard.press('j');
   await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
