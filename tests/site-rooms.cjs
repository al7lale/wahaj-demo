const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const remote=process.argv[2].startsWith('https'),power=process.argv[3]!=="normal",count=Number(process.argv[4])||2;
 let srv;
 if(!remote){
 srv=require("http").createServer((req,res)=>{
 const name=new URL(req.url,"http://localhost").pathname.slice(1)||'index.html';
 if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.includes(".."))return res.writeHead(404).end();
 const f=path.join(process.argv[2],name);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader("content-type",({js:"text/javascript",css:"text/css",html:"text/html",webp:"image/webp"})[name.split(".").pop()]||"application/octet-stream");fs.createReadStream(f).pipe(res)
 });await new Promise(ok=>srv.listen(0,"127.0.0.1",ok))}
 const url=remote?process.argv[2]:"http://127.0.0.1:"+srv.address().port+"/";
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]}),pages=[],errors=[];
 try{
 const all=f=>Promise.all(pages.map(f));
 for(let i=0;i<count;i++){
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}});
 pages.push(p);p.setDefaultTimeout(remote?60000:18000);
 p.on("pageerror",e=>{errors.push(e.message);console.log(e.stack.slice(0,260))});
 p.on("console",m=>{if(["error","warning"].includes(m.type()))console.log(m.text().slice(0,145))});
 }
 await all(async(p,i)=>{await p.goto(url,{waitUntil:"domcontentloaded"});await p.tap('[data-language=ar]');await p.waitForSelector("#start:enabled");await home.tap(p,'[data-key='+["warrior","ninja","mage","heavy"][i]+']');if(power)await home.tap(p,'#power-mode');else await home.friends(p);await p.tap(power?'#route-online':'#coop-open')});
 await pages[0].tap("#coop-create");await pages[0].waitForSelector('#coop-code');
 const code=await pages[0].textContent("#coop-code");console.log("host ready");
 for(const p of pages.slice(1)){await p.fill("#coop-key",code);await p.tap("#coop-join");await p.waitForSelector('#coop-code');assert.equal(await p.textContent("#coop-code"),code)}
 console.log("joined",count);
 await all(p=>p.tap('#coop-ready'));await all(p=>p.waitForSelector('body.dedicated #coop-hud[data-preparing=false]'));
 await all(p=>p.tap("#btn-second"));await all(p=>p.waitForSelector('.team-member'));
 await Promise.all(pages.slice(0,2).map(p=>p.waitForFunction(()=>Number(document.querySelector('#secondCd').textContent)>0)));
 await all(p=>p.tap("#btn-light"));await pages[1].waitForTimeout(1250);
 for(const p of pages)assert.equal(await p.locator('.team-member').count(),count-1);
 await pages[1].screenshot({path:"android/build/site-"+power+"-"+remote+".png"});
 assert.deepEqual(errors,[]);console.log("PASS",power?"power":"adventure",count);
 }finally{for(const p of pages)console.log(new URL(p.url()).hostname,await p.locator("#coop-status").textContent({timeout:200}).catch(()=>""));await b.close();srv?.close()}
})().catch(e=>{console.error(e.message.slice(0,275));process.exitCode=1})
