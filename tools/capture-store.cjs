// Capture unmodified WebGL frames and the live touch HUD at device resolution.
// node tools/capture-store.cjs [--draft] [one or more shot numbers]
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require("playwright"),server=require("../lan.cjs")();
const draft=process.argv.includes("--draft");
const dest=path.resolve(__dirname,"..",draft?"android/build/store-drafts":"play-store-screenshots");
fs.mkdirSync(dest,{recursive:true});
const scenes=[
  ["01-roster","warrior","home",0,0,0],
  ["02-frost","mage","start",9,30,1.14,"skill",1.20,.45],
  ["03-katana","samurai","start",8,19,.7,"skill",1.52,.40],
  ["04-tower","lancer","tower",10,20,.45,"skill",2.46,.43],
  ["05-shadow","ninja","start",8,20,.2,"second",1.65,.16],
  ["06-cosmetics","warrior","shop",0,0,0],
];
(async()=>{
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  let b;
  try{
    b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==="win32"?["--use-angle=d3d11"]:[]});
    for(const [idx,[name,job,kind,distance,angle,yaw,action,when,after]] of scenes.entries()){
      const filter=process.argv.slice(2).map(Number).filter(Boolean);
      if(filter.length&&!filter.includes(idx+1))continue;
      const menu=kind==="home"||kind==="shop";
      const page=await b.newPage({viewport:kind==="home"?{width:1536,height:864}:{width:960,height:540},deviceScaleFactor:kind==="home"?1.25:2,hasTouch:true,isMobile:true,serviceWorkers:"block"});
      page.setDefaultTimeout(18000);
      const errors=[];
      page.on("pageerror",e=>{console.error(e.message);errors.push(e.message)});
      await page.addInitScript(({distance,angle,yaw})=>{
        localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"ultra",resolution:100}));
        if(distance)localStorage.setItem("wahaj-camera-v2",JSON.stringify({mode:"classic",classic:{distance,angle,yaw,fov:45,locked:true}}));
        localStorage.setItem("wahaj-camera-intro-hidden","1");
        // Frame stepping keeps brief attacks reproducible across fast and slow machines.
        // Only advance the browser animation clock; no writes to hero, targets, or HUD.
        const raf=window.requestAnimationFrame.bind(window);
        let backlog=[],time;
        window.requestAnimationFrame=fn=>time===undefined?raf(fn):backlog.push(fn);
        window.freeze=()=>new Promise(resolve=>raf(t=>{time=t;raf(()=>resolve())}));
        window.advance=async seconds=>{
          for(let i=0;i<Math.round(seconds*20);i++){
            await new Promise(r=>raf(r));time+=1000/20;
            const pending=backlog;backlog=[];pending.forEach(fn=>fn(time));
          }
        };
      },{distance,angle,yaw});
      await page.goto("http://127.0.0.1:"+server.address().port+"/?lang=ar&lightapp=1&debug=1&seed="+(idx+23));
      await page.waitForSelector("#title.on #start:enabled");await page.evaluate(()=>document.fonts.ready);
      await page.tap('[data-key="'+job+'"]');
      const snap=async suffix=>{
        const file=path.join(dest,name+suffix+".png");
        const data=await page.screenshot({path:file,type:"png",scale:"device",timeout:12000});
        assert.equal(data.readUInt32BE(16),1920);assert.equal(data.readUInt32BE(20),1080);
        console.log(name+suffix,data.length);
      };
      if(menu){
        if(kind==="shop"){
          await page.tap("#open-market");await page.locator('[data-id="-3"] .try-on').evaluate(button=>button.click());
        }
        await page.waitForTimeout(380);await snap("");
      }else{
        await page.evaluate(()=>window.freeze());
        await page.evaluate(kind=>document.getElementById(kind).click(),kind);
        await page.evaluate(t=>window.advance(t),when);
        const point=await page.locator("#btn-"+action).boundingBox();
        assert.ok(point,name);
        const cdp=await page.context().newCDPSession(page);
        await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:point.x+point.width/2,y:point.y+point.height/2}]});
        await page.evaluate(t=>window.advance(t),after);
        await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        await page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll("#actions img"),img=>img.decode())));
        await snap("");
        if(draft)for(const suffix of ["b","c"]){await page.evaluate(()=>window.advance(.17));await snap(suffix)}
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{server.close();await b?.close()}
})().catch(e=>{console.error(e.message.slice(0,440));process.exitCode=1});
