const {chromium}=require("playwright"),server=require("../lan.cjs")(),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:460},serviceWorkers:"block"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/assets/game.js*",async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace("window.__WAHAJ = {","window.studioGame=s;window.__WAHAJ = {")});
 });
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1");
 await p.waitForFunction(()=>window.studioGame?.previewOutfit);
 const url=await p.evaluate(()=>{
 const sheet=document.createElement('canvas'),tile=document.createElement('canvas');
 sheet.width=864;sheet.height=1080;tile.width=tile.height=216;
 const ctx=sheet.getContext('2d');
 ["warrior","ninja","samurai","mage","lancer","heavy","archer","dragon","shadow","gunner","roots","tide","mirror","tayf","wameed","madar","falcon","watar"].forEach((key,i)=>{
 studioGame.previewOutfit(tile,key,0,true,false);
 ctx.drawImage(tile,(i%4)*216,Math.floor(i/4)*216);
 ctx.fillStyle="white";ctx.fillText(key,(i%4)*216+3,Math.floor(i/4)*216+14);
 });
 return sheet.toDataURL();
 });
 assert.deepEqual(errors,[]);
 fs.writeFileSync("evidence/portraits/models"+(process.argv.includes("--before")?"-before":"")+".png",Buffer.from(url.split(",")[1],"base64"));console.log("PASS");
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
