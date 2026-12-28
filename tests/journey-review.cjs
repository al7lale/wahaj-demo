const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390},serviceWorkers:'block'});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(30000);
 await p.addInitScript(()=>{
  const Real=Date;
  window.Date=class extends Real { constructor(...args){super(...(args.length?args:[+new Real()+86400000*Number(sessionStorage.shift||0)]))} };
  if(!sessionStorage.first){
   localStorage['wahaj-ii-options']=JSON.stringify({job:"nada"});
   localStorage['wahaj-expedition-v1']=JSON.stringify({version:1,coins:0,gems:40,peak:5,chapter:3,cleared:2,unlocks:{nada:true,sana:true},owned:{"-4":true},wear:{nada:-4},daily:{}});
   sessionStorage.first=1;
  }
 });
 const snap=id=>p.screenshot({path:'evidence/review/'+id+'.png'});
 const state=()=>p.evaluate(()=>JSON.parse(localStorage["wahaj-expedition-v1"]));
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&lightapp=1");
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 await ready();
 assert.equal(await p.locator("#classes button").count(),18);
 assert.equal(await p.locator("#practice-picks button").count(),18);
 assert.equal(await p.locator("#classes button[aria-pressed=true]").getAttribute("data-key"),"warrior");
 for(const job of ["sana","sakhr","nada"])assert.equal(await p.locator('[data-key="'+job+'"],[data-job="'+job+'"],#practice-class option[value="'+job+'"]').count(),0);
 await p.evaluate(()=>document.querySelector("#classes").scrollTo(0,160));await snap("cast");
 for(let day=1;day<=7;day++){
  await p.evaluate(n=>{sessionStorage.shift=n-1;document.dispatchEvent(new Event("visibilitychange"))},day);
  assert.match(await p.textContent("#open-gifts"),new RegExp("هدية اليوم.*اليوم "+day+"$"));
  await home.tap(p,"#open-gifts");await p.tap("#claim");
  assert.ok(await p.isDisabled("#claim"));await p.tap("#gifts .accept");
 }
 let s=await state();assert.equal(s.coins,325);assert.equal(s.gems,90);assert.equal(s.wear.nada,-4);assert.ok(s.unlocks.tide&&s.unlocks.archer);
 await home.tap(p,'[data-key=ninja]');await home.tap(p,'#open-market');await p.tap('[data-id="-3"] .try-on');await snap("look");
 await p.tap('[data-wear="-3"]');await p.tap('#market-close');
 await p.reload();await ready();s=await state();
 assert.equal(s.coins,145);assert.equal(s.wear.ninja,-3);assert.equal(s.chapter,3);
 await home.tap(p,'#open-gifts');assert.ok(await p.isDisabled("#claim"));await p.tap("#gifts .accept");
 await home.tap(p,'[data-key=mage]');await home.tap(p,'#train');await p.tap('#drill');await p.tap('#btn-light');
 await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);await snap("freeze");
 await p.waitForFunction(()=>{const m=document.getElementById("practice-score").textContent.match(/♥ (\d+)\/(\d+)/);return m&&+m[1]<+m[2]});
 await snap("spar");await p.tap('#drill');await p.tap('#leave-practice');await p.waitForSelector('#title.on');
 assert.deepEqual(await state(),s);assert.deepEqual(errors,[]);console.log('PASS seven days, duplicate block, legacy profile, purchase, reload, live sparring and isolated rewards');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
