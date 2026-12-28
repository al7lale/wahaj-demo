const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),server=require("../lan.cjs")();
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
 const errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e)});
 p.setDefaultTimeout(16000);
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1&seed=2026");
 await p.waitForFunction(()=>window.__WAHAJ?.ready);await home.unlock(p,"mirror","roots","tide");await p.waitForFunction(()=>window.__WAHAJ?.ready);await home.tap(p,"#train");
 for(const id of ["mirror","roots","tide","mage","samurai","warrior","lancer","heavy"]){
  await p.selectOption("#practice-class",id,{force:true});
  await p.waitForFunction(id=>document.querySelector("#practice-class").value===id&&__WAHAJ.training,id);
  await p.tap("#btn-light");await p.waitForFunction(()=>__WAHAJ.practiceDamage>0);
  await p.waitForTimeout(600);await p.tap("#btn-skill");
  await p.waitForTimeout(id==="mirror"?500:id==="roots"?480:id==="tide"?280:160);
  await p.screenshot({path:"evidence/combat16-"+id+".png"});
  await p.waitForTimeout(id==="mirror"?1400:700);
  assert.deepEqual(errors,[]);console.log(id,await p.evaluate(()=>__WAHAJ.practiceDamage));
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
