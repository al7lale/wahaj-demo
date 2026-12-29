const home=require("./home.cjs");
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
  const server=require("../lan.cjs")();
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--use-angle=d3d11"]});
  try{
    const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"});
    const errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(10000);
    const tap=id=>p.tap("#"+id);
    const box=id=>p.locator("#"+id).boundingBox();
    const snap=key=>p.screenshot({path:"android/build/layout-"+key+".png"});
    const drag=async(id,x,y)=>{
      const r=await box(id);
      await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
      await p.mouse.down();await p.mouse.move(x,y,{steps:4});await p.mouse.up();
    };
    const check=async()=>{
      const ids=["btn-light","btn-dodge","btn-skill","btn-second","ult-slots","stick"];
      const size=p.viewportSize(),rects=[];
      for(const id of ids){
        const r=await box(id);
        assert(r&&r.width>40&&r.height>40&&r.x>=0&&r.y>=0&&r.x+r.width<=size.width&&r.y+r.height<=size.height,id+" "+JSON.stringify([r,size]));
        for(const prev of rects)assert(r.x+r.width<prev.x||prev.x+prev.width<r.x||r.y+r.height<prev.y||prev.y+prev.height<r.y,id+" overlap "+prev.id+" "+JSON.stringify(size));
        rects.push({...r,id});
      }
    };
    await p.goto("http://127.0.0.1:"+server.address().port+"/");
    assert.ok(await p.isChecked("#language-hide"));await p.tap('[data-language="ar"]');
    await p.waitForSelector("#start:enabled");await tap("start");await p.tap('#classes [data-key="warrior"]');await tap("hero-go");await snap("welcome");
    await tap("welcome-adjust");await snap("confirm");
    assert.equal(await p.textContent("#view-close span"),"حفظ");
    await tap("view-close");await tap("welcome-layout");await snap("stage");
    await check();
    await drag("btn-second",500,192);await tap("layout-save");
    assert(await p.isVisible("#view-welcome"));
    await tap("welcome-back");await p.reload();await p.waitForSelector("#start:enabled");
    await tap("open-options");await tap("options-layout");
    const after=await box("btn-second");
    assert(Math.abs(after.x+after.width/2-500)<1);
    await tap("layout-reset");await tap("layout-cancel");
    assert(await p.isVisible("#options"));
    await p.tap("#options .accept");
    await tap("start");await p.tap('#classes [data-key="warrior"]');await tap("hero-go");await tap("welcome-go");await p.waitForSelector("body.playing #btn-second");
    await snap("battle");
    assert(Math.abs((await box("btn-second")).x-after.x)<1);
    await p.waitForSelector("#btn-second svg");
    await tap("btn-second");
    await p.waitForFunction(()=>Number(document.getElementById("secondCd").textContent)>0);
    await snap("cooldown");
    await tap("btn-pause");await tap("layout-open");await tap("layout-reset");await tap("layout-save");
    await tap("retitle");
    await p.reload();await p.waitForSelector("#start:enabled");
    for(const [width,height] of [[640,360],[390,844],[768,1024],[1024,768],[320,640],[568,320]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(250);
      await tap("open-options");await tap("options-layout");await snap(String(width));
      await check();await tap("layout-cancel");await p.tap("#options .accept");
    }
    await p.setViewportSize({width:844,height:390});
    await home.tap(p,"#open-options");await tap("options-layout");
    const base=await box("btn-second");
    const point=[(base.x+base.width/2)/844,(base.y+base.height/2)/390];
    await p.evaluate(pos=>{
      localStorage.setItem("wahaj-button-layout",JSON.stringify({Rwide:{"btn-skill":pos}}));
      localStorage.setItem("wahaj-language","en");
    },point);
    await p.reload();await p.waitForSelector("#start:enabled");
    await tap("start");await p.tap('#classes [data-key="warrior"]');await tap("hero-go");
    assert.equal(await p.textContent("#welcome-layout"),"Move buttons");
    await tap("welcome-adjust");
    assert.equal(await p.textContent("#view-close span"),"Save");
    await tap("view-close");await tap("welcome-layout");
    await check();await snap("legacy");
    assert(Math.abs((await box("btn-skill")).x-base.x)<1);
    await p.keyboard.press("Escape");
    assert(await p.isVisible("#view-welcome"));
    assert.deepEqual(errors,[]);
    console.log("PASS pregame and pause layout, saved second skill, mobile and tablet viewports");
  }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
