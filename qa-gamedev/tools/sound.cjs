// Loudest sample that leaves the game in 20 seconds of fight, and how often the preview's echo was built.
// Real time on purpose: sound does not follow the fixed clock. It cannot say whether the sound is pleasant.
const {serve,launch,root,screens}=require("./lib.cjs"),home=require("../../tests/home.cjs");
(async()=>{const {server,url}=await serve(root),browser=await launch();
 try{for(const query of ["","&polish=1"]){
  const context=await browser.newContext({...screens.phone,isMobile:true,hasTouch:true,serviceWorkers:"block"}),errors=[];
  await context.addInitScript(()=>{localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low",cap:60,music:false,voices:false,master:100}));localStorage.setItem("wahaj-cap-60","1");
   const P=BaseAudioContext.prototype,shaper=P.createWaveShaper,delay=P.createDelay;window.__s={peak:0,sum:0,n:0,echo:0};
   P.createDelay=function(...a){window.__s.echo++;return delay.apply(this,a)};
   P.createWaveShaper=function(){const w=shaper.call(this),a=this.createAnalyser(),d=new Float32Array(a.fftSize);w.connect(a);setInterval(()=>{a.getFloatTimeDomainData(d);for(const v of d){const k=Math.abs(v);if(k>window.__s.peak)window.__s.peak=k;window.__s.sum+=v*v;window.__s.n++}},20);return w}});
  const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url+"/?debug=1&lang=ar&seed=2026"+query);await page.waitForSelector("#start:enabled",{timeout:60000});await home.tap(page,"#start");
  await page.waitForFunction(()=>window.__WAHAJ?.mode==="playing");await page.evaluate(()=>window.__WAHAJ.previewStage(6));
  await page.keyboard.down("KeyJ");for(let i=0;i<10;i++){await page.waitForTimeout(1000);await page.keyboard.press("KeyE");await page.waitForTimeout(1000);await page.keyboard.press("KeyF")}
  const s=await page.evaluate(()=>window.__s);console.log(query||"default","peak",s.peak.toFixed(3),"rms",Math.sqrt(s.sum/s.n).toFixed(4),"echo nodes",s.echo,"errors",errors.length);await context.close()}
 }finally{await browser.close();server.close()}})();
