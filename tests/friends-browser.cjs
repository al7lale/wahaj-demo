const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const remote=process.argv[2].startsWith("https://");
 const test=remote?null:require("../tools/party-playtest.cjs")(process.argv[2]);
 if(test)await new Promise(resolve=>test.server.listen(0,"127.0.0.1",resolve));
 const url=remote?process.argv[2]:test.allow("http://127.0.0.1:"+test.server.address().port);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
 const errors=[];
 try{
 const clients=[];
 const shot=(p,name)=>p.screenshot({path:"android/build/online-"+name+".png"});
 async function enter(i,link){
   const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
   const c={page,frames:0,ticks:[],played:false,actors:0};
   clients.push(c);
   page.setDefaultTimeout(remote?65000:20000);
   page.on("pageerror",err=>{console.log("browser error",err.message.slice(0,130));errors.push(err.message)});
   page.on("websocket",ws=>{
     ws.on("socketerror",msg=>console.log("ws error",String(msg).slice(-100)));
     ws.on("framereceived",({payload})=>{
       const m=JSON.parse(payload);
       if(m.type==='play')c.played=true;
       if(m.type==='frame'&&!m.preparing){c.frames++;c.actors=m.players.length;c.ticks.push(m.tick)}
     });
   });
   const response=await page.goto(link,{timeout:95000});
   console.log("client",i,response.status(),await page.title());
   page.on("response",r=>{if(r.request().resourceType()==="document")console.log("navigation",i,r.status())});
   if((await page.title()).startsWith("Caution"))await page.getByRole("button",{name:/Enter/}).tap();
   if(await page.isVisible("#language-welcome"))await page.tap('[data-language="ar"]');
   await page.waitForSelector("#title.on #start:not([disabled])",{timeout:45000}).catch(async err=>{
    console.log("failed loading",i,await page.title(),(await page.locator("body").innerText()).slice(0,118));
    throw err;
   });
   console.log("loaded",i);
   await page.tap('[data-key="'+["warrior","mage","ninja","heavy"][i]+'"]');
   await home.friends(page);
   if(!i)await shot(page,"menu");
   await page.tap("#coop-open");return page;
 }
 const host=await enter(0,url);
 await host.tap("#coop-create");
 await host.waitForSelector("#coop-code:not([hidden]),#coop-actions:not([hidden])",{timeout:18000});
 if(!await host.isVisible("#coop-code"))throw Error(await host.textContent("#coop-status"));
 const code=await host.textContent("#coop-code");
 assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/);assert(await host.isDisabled("#coop-ready"));
 console.log("host open");
 await host.evaluate(()=>{
   Object.defineProperty(navigator,"share",{value:async payload=>{window.shared=payload.url}});
   Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text}}});
 });
 await host.tap("#coop-code");
 await host.waitForFunction(()=>!!window.copied);
 assert.equal(await host.evaluate(()=>window.copied),code);
 await host.tap("#coop-share");
 await host.waitForFunction(()=>!!window.shared);
 const invite=await host.evaluate(()=>window.shared);
 assert.equal(invite,url+"?room="+code);
 const count=Number(process.argv[3]||2);
 for(let i=1;i<count;i++){
   const page=await enter(i,i===1?invite:url);
   if(i===1)assert.equal(await page.inputValue("#coop-key"),code);
   else await page.fill("#coop-key",code.toLowerCase());
   await page.tap("#coop-join");await page.waitForSelector("#coop-code:not([hidden])");
   assert.equal(await page.textContent("#coop-code"),code);
 }
 await host.waitForSelector("#coop-ready:not(:disabled)");await shot(host,"lobby");
 await Promise.all(clients.map(({page})=>page.tap("#coop-ready")));
 await Promise.all(clients.map(async({page})=>{
   await page.waitForSelector('body.dedicated #btn-light');
   await page.waitForSelector('#coop-hud[data-preparing="false"]');
   await page.tap("#btn-light");await page.tap("#btn-dodge");
 }));
 await host.waitForTimeout(2300);
 await shot(host,"combat");
 for(const c of clients){
   assert(c.played&&c.frames>=3);assert.equal(c.actors,count);
   assert(c.ticks.some(t=>t>0&&clients[0].ticks.includes(t)));
 }
 assert.deepEqual(errors,[]);console.log("PASS share, join, ready, synchronized combat",clients.map(c=>c.frames));
 }finally{await browser.close();test?.server.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1});
