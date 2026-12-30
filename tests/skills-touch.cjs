const home=require("./home.cjs");
const {chromium}=require('playwright'), assert=require("node:assert/strict");
(async()=>{
 const server=require("../lan.cjs")();await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.stack?.slice(0,300))});
 page.setDefaultTimeout(15500);
 const tap=s=>page.tap(s);
 await page.goto("http://127.0.0.1:"+server.address().port+"/?debug=1");
 await page.waitForSelector("#title.on #start:enabled");
 const snap=name=>page.screenshot({path:"android/build/second-"+name+".png"});
 await snap("home");
 await tap("#start");await tap('#classes [data-key="ninja"]');await tap("#second-name");await snap("info");await tap("#skill-info button");
 await home.tap(page,"#open-options");await page.locator("#tuning summary").first().tap();
 await page.fill("#opt-exposure","135");await tap("#options .accept");await page.reload();
 await page.waitForSelector("#title.on #start:enabled");await home.tap(page,"#open-options");
 assert.equal(await page.inputValue("#opt-exposure"),"135");await tap("#options .accept");
 await home.unlock(page,...await page.locator("#classes button").evaluateAll(el=>el.map(x=>x.dataset.key)));
 await home.tap(page,"#train");await page.waitForSelector("#practice-picks [data-job]");
 const jobs=await page.locator("#practice-picks [data-job]").evaluateAll(el=>el.map(x=>x.dataset.job));
 assert.equal(jobs.length,18);const icons=new Set();
 for(const job of jobs){
  await tap("#practice-picks [data-job="+job+"]");
  await page.waitForSelector("#btn-second[data-job="+job+"]");
  icons.add(await page.locator("#btn-second svg").evaluate(el=>el.innerHTML.replace(/enamel[0-9]+/g,"paint")));
  await tap("#btn-second");
  await page.waitForFunction(()=>+document.querySelector("#secondCd").textContent>0,null,{timeout:15000}).catch(e=>{throw Error(job+" cooldown missing")});
  await page.waitForTimeout(275);
  if(["ninja","dragon","mage","shadow","watar"].includes(job))await snap(job);
  console.log(job,await page.textContent("#secondCd"),await page.textContent("#practice-score"));
  assert.deepEqual(errors,[]);
 }
 assert.equal(icons.size,jobs.length);await tap("#leave-practice");await page.waitForSelector("#title.on");
 await home.tap(page,"#start");await page.waitForSelector("body.playing #btn-second");
 await page.keyboard.press("f");await page.waitForFunction(()=>+document.querySelector("#secondCd").textContent>0);
 assert.deepEqual(errors,[]);console.log("PASS 18 skills, distinct icons, exposure, keyboard");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
