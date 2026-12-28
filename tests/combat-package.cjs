const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const fs=require("node:fs"),http=require("node:http"),path=require("node:path");
const base=path.resolve(process.argv[2]);
const types={html:"text/html; charset=UTF-8",js:"text/javascript",css:"text/css",webmanifest:"application/manifest+json",woff2:"font/woff2",png:"image/png",webp:"image/webp",glb:"model/gltf-binary",mp3:"audio/mpeg",svg:"image/svg+xml"};
const server=http.createServer((req,res)=>{
 const name=req.url.split("?")[0].slice(1)||"index.html";
 if(!/^(?:(?:icons|assets|models)\/)?[a-zA-Z0-9._-]+$/.test(name)||!types[name.split(".").pop()]||!fs.existsSync(path.join(base,name))){
  res.writeHead(404);res.end();return;
 }
 res.writeHead(200,{"Content-Type":types[name.split(".").pop()]});
 fs.createReadStream(path.join(base,name)).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
  const context=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390}});
  const p=await context.newPage();
  const errors=[];p.on("pageerror",e=>{errors.push(e.message); console.error(e.message.slice(0,120))});
  p.setDefaultTimeout(20000);
  if(process.argv[3]){
   await context.setOffline(true);
   p.on("console",msg=>{if(msg.type()==="error")console.error(msg.text().slice(0,160))});
   await p.goto(require("node:url").pathToFileURL(process.argv[3]).href);
   await p.tap('[data-language="ar"]');
  }else{
  await p.goto("http://127.0.0.1:"+server.address().port+"/");
  await p.waitForSelector("#title.on");
  assert.ok(await p.isChecked("#language-hide"));await p.tap('[data-language="ar"]');
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==="activated");
  await context.setOffline(true);
  await p.reload({waitUntil:"domcontentloaded"});
  }
  await p.waitForSelector("#title.on");
  await p.waitForSelector("#title.on #start:not([disabled])");
  await p.waitForSelector("#practice-picks [data-job]",{state:"attached"});
  if(!process.argv[3])assert.equal(await p.evaluate(async()=>{const r=await fetch("./assets/vc-mage-ult-ar.mp3");return r.status+" "+r.headers.get("content-type")}),"200 audio/mpeg");
  // Practice is only for heroes the player has, so all of them are opened first.
  await home.unlock(p,...await p.locator("#classes button").evaluateAll(all=>all.map(x=>x.dataset.key)));
  await home.tap(p,"#train");
  await p.waitForSelector("#leave-practice",{state:"visible"});
  const jobs=await p.locator("#practice-picks [data-job]").evaluateAll(nodes=>nodes.map(x=>x.dataset.job));
  assert.equal(jobs.length,18);
  const skills=new Set(),finishers=new Set(),titles=new Set();
  for(const job of jobs){
    const btn=p.locator('#practice-picks [data-job="'+job+'"]');
    await btn.evaluate(el=>el.scrollIntoView({inline:"center",block:"nearest"}));
    await btn.tap();
    await p.waitForFunction(j=>document.querySelector('#btn-skill').dataset.job===j,job);
    const [skill,seal,title]=await p.evaluate(()=>[document.querySelector("#btn-skill svg")?.innerHTML.replace(/enamel[0-9]+/g,"paint"),document.querySelector(".ult-btn svg")?.innerHTML.replace(/enamel[0-9]+/g,"paint")||getComputedStyle(document.querySelector(".ult-btn .element-icon")).backgroundImage, document.querySelector("#practice-art").selectedOptions[0]?.textContent]);
    assert.ok(skill&&seal&&title,job);
    assert.equal(await p.locator(".ult-btn svg").first().getAttribute("data-art"),job+"-2");
    skills.add(skill);finishers.add(seal);titles.add(title);
  }
  assert.equal(skills.size,18);assert.equal(finishers.size,18);assert.equal(titles.size,18);
  await p.tap("#leave-practice");await home.tap(p,"#start");await p.tap("#welcome-go");
  await p.waitForSelector("#btn-skill",{state:"visible"});
  for(const mode of ["third","first","classic"]){
    await p.tap("#switch-camera");
    await p.waitForSelector('#switch-camera[data-mode="'+mode+'"] svg');
  }
  await p.tap("#btn-light");await p.tap("#btn-skill");await p.tap("#btn-dodge");
  await p.waitForTimeout(1000);
  assert.deepEqual(errors,[]);
  console.log("PASS offline reload, 18 skill glyphs, 18 ultimate glyphs and names, touch attack/skill/dodge");
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
