const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const host=require("../tools/party-playtest.cjs")(process.argv[2]);
 await new Promise(resolve=>host.server.listen(0,"127.0.0.1",resolve));
 const url=host.allow("http://127.0.0.1:"+host.server.address().port);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const errors=[];
 try{
   const clients=[];
   for(const [name,soloBest,teamBest] of [["شهاب",17,6],["بدر",8,23]]){
     const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
     clients.push(p);p.on("pageerror",e=>errors.push(e.message));
     await p.addInitScript(({soloBest,teamBest})=>localStorage.setItem("wahaj-expedition-v1",JSON.stringify({version:1,daily:{},unlocks:{},gear:{heroes:{},serial:0,keys:[0,0,0],dust:0,pity:[0,0],soloBest,teamBest}})),{soloBest,teamBest});
     await p.goto(url);
     await p.tap('[data-language="ar"]');
     await p.waitForSelector("#title.on #start:not([disabled])");
     await p.tap("#highscores");await p.fill("#podium input",name);
     const post=p.waitForResponse(r=>r.url()===url+"scores"&&r.request().method()==="POST");
     await p.tap("#podium form button");
     assert.equal((await post).status(),200);
   }
   const p=clients[0];await p.tap("#podium header button");await p.tap("#highscores");
   await p.waitForSelector(".podium-list div:nth-child(2)");
   const names=()=>p.locator(".podium-list bdi").allTextContents();
   assert.deepEqual(await names(),["شهاب","بدر"]);
   await p.tap("#podium .play-route button:last-child");
   assert.deepEqual(await names(),["بدر","شهاب"]);
   await p.screenshot({path:"android/build/gear-check/ranks-bonus.png"});
   assert.deepEqual(errors,[]);console.log("Two independent clients, two lanes, opposing leaders OK");
 }finally{await browser.close();host.server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
