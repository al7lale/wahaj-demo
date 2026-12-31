const home=require("./home.cjs");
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
     await p.addInitScript(({soloBest,teamBest,name})=>{localStorage.setItem("wahaj-expedition-v1",JSON.stringify({version:1,daily:{},unlocks:{},gear:{heroes:{warrior:{items:[],wear:[0,0,0,0,0],solo:soloBest,team:teamBest}},serial:0,keys:[0,0,0],dust:0,pity:[0,0],soloBest,teamBest}}));localStorage.setItem("wahaj-profile",JSON.stringify({name}))},{soloBest,teamBest,name});
     await p.goto(url);
     await p.tap('[data-language="ar"]');
     await p.waitForSelector("#title.on #start:not([disabled])");
     // Opening the board is enough: the hero name is already known and the score posts itself.
     const post=p.waitForResponse(r=>r.url()===url+"scores"&&r.request().method()==="POST");
     await home.tap(p,"#highscores");
     assert.equal(await p.locator("#podium input,#podium form").count(),0);
     assert.equal((await post).status(),200);
   }
   const p=clients[0];await p.tap("#podium header button");await home.tap(p,"#highscores");
   await p.waitForSelector(".podium-list div:nth-child(2)");
   const names=()=>p.locator(".podium-list bdi").allTextContents();
   assert.equal(await p.locator(".podium-row .hero-face").count(),2);
   assert.deepEqual(await names(),["بدر","شهاب"]);
   await p.screenshot({path:"android/build/gear-check/ranks-bonus.png"});
   assert.deepEqual(errors,[]);console.log("Two independent clients, one best hero each OK");
 }finally{await browser.close();host.server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
