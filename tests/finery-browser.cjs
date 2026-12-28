const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 const snap=key=>p.screenshot({path:'android/build/finery-'+key+'.png'});
 const ready=()=>p.waitForFunction(()=>window.__WAHAJ?.ready);
 await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&lightapp=1');
 await ready();
 await home.tap(p,'#open-gifts');await p.tap('#claim');await p.tap('#gifts .accept');
 await p.evaluate(()=>{const k='wahaj-expedition-v1',s=JSON.parse(localStorage[k]);s.coins=1000;localStorage[k]=JSON.stringify(s)});
 await home.tap(p,'[data-key="ninja"]');await home.tap(p,'#open-market');
 const frame=()=>p.evaluate(()=>document.querySelector('#fitting').toDataURL());
 for(const [slot,id] of Object.entries({hat:'sail',lens:'aviator',mitt:'wing',blade:'sun',flash:'nova'})){
  await p.tap('#fashion-tabs [data-slot="'+slot+'"]');
  const a=await frame();
  await p.tap('[data-style="'+id+'"] .try-on');assert.notEqual(a,await frame(),slot);
  await p.tap('[data-style-buy="'+id+'"]');await snap(slot);
 }
 await p.tap('#market-close');await p.reload();await ready();
 const s=await p.evaluate(()=>JSON.parse(localStorage['wahaj-expedition-v1']));
 assert.equal(s.coins,455);assert.equal(s.styles.ninja.flash,'nova');
 await p.setViewportSize({width:390,height:844});await home.tap(p,'#open-market');
 await p.tap('#fashion-tabs [data-slot=hat]');await snap('portrait');
 assert.ok((await p.locator('#shelves').boundingBox()).height>145);
 await p.tap('[data-style="hare"] .try-on');
 await p.tap('#market-close');await home.tap(p,'#start');await p.waitForSelector('body.playing #btn-light');
 await p.tap('#btn-light');await snap('strike');assert.deepEqual(errors,[]);console.log('PASS accessory purchases, preview, saved, launch');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(String(e).slice(0,280));process.exitCode=1});
