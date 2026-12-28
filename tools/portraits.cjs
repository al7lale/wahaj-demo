// Bake mobile thumbnails from actual in-game models once per roster change.
const {chromium}=require("playwright"),server=require("../lan.cjs")(),fs=require("node:fs");
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 try{
 const p=await b.newPage({viewport:{width:844,height:460},serviceWorkers:"block"});
 p.on("pageerror",e=>console.error(e.message));
 await p.route("**/assets/game.js*",async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace("window.__WAHAJ = {","window.studioGame=s;window.__WAHAJ = {")});
 });
 await p.goto("http://127.0.0.1:"+server.address().port+"/?debug=1");
 await p.waitForFunction(()=>window.studioGame?.previewOutfit);
 const url=await p.evaluate(async()=>{
 const {classes}=await import('/assets/embers.js');
 const sheet=document.createElement('canvas'),tile=document.createElement('canvas');
 sheet.width=640;sheet.height=512;tile.width=tile.height=128;
 Object.keys(classes).forEach((key,i)=>{
 studioGame.previewOutfit(tile,key,0,true,true);
 sheet.getContext('2d').drawImage(tile,(i%5)*128,Math.floor(i/5)*128);
 });
 return sheet.toDataURL('image/webp',.92);
 });
 fs.writeFileSync("assets/portraits.webp",Buffer.from(url.split(',')[1],"base64"));
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
