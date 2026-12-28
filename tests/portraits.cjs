const home=require("./home.cjs");
const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('../lan.cjs')();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=d3d11']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/?debug=1&lightapp=1');
 await p.waitForFunction(()=>window.__WAHAJ?.ready);
 assert.equal(await p.textContent('.epithet'),'وهج');
 const snap=name=>p.screenshot({path:'evidence/portraits/'+name+'.png'});
 for(const [width,height] of [[844,390],[1280,720],[390,844]]){
  await p.setViewportSize({width,height});
  // The cards are measured where they are shown, in the hero picker.
  if(!await p.isVisible('#hero-picker'))await p.tap('#start');
  await p.waitForTimeout(320);
  const entries=await p.evaluate(()=>Array.from(document.querySelectorAll('#classes button'),card=>{
   const img=getComputedStyle(card.querySelector('.portrait')),tile=getComputedStyle(document.querySelector('#practice-picks [data-job="'+card.dataset.key+'"]'));
   // The small tile may name two sizes of one sheet. The largest is the sheet the card uses.
   const frame=x=>[x.backgroundImage.match(/[\w-]+\.webp/g).at(-1),x.backgroundSize,x.backgroundPosition].join('|');
   return {key:card.dataset.key,src:frame(img),match:frame(img)===frame(tile),width:parseFloat(img.width),height:parseFloat(img.height),overflow:card.scrollWidth-card.clientWidth}
  }));
  assert.equal(new Set(entries.map(x=>x.src)).size,18);
  console.log(width,entries.filter(x=>!x.match||x.overflow>1||Math.abs(x.width-x.height)>1));
  assert.ok(entries.every(x=>x.match&&Math.abs(x.width-x.height)<1));
  for(const [name,y] of [['first',0],['middle',.55],['last',1]]){
   await p.evaluate(k=>{const c=document.querySelector('#classes');c.scrollTop=k*(c.scrollHeight-c.clientHeight)},y);
   await snap(name+width);
  }
 }
 await p.setViewportSize({width:844,height:390});
 await home.unlock(p,...await p.locator('#classes button').evaluateAll(list=>list.map(i=>i.dataset.key)));await home.tap(p,'[data-key=mirror]');await home.tap(p,'#train');
 for(const key of await p.locator('#classes button').evaluateAll(list=>list.map(i=>i.dataset.key))){
  const tile=p.locator('#practice-picks [data-job='+key+']');
  await tile.tap();await p.waitForFunction(k=>document.querySelector('#practice-picks [aria-pressed=true]').dataset.job===k,key);
 }
 await snap('practice');
 assert.deepEqual(errors,[]);
 console.log('PASS 18 selections');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
