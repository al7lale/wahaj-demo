const home=require("./home.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const server = require("../lan.cjs")();
(async () => {
  const { shapes } = await import("../assets/arena.js");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const page = await browser.newPage({viewport:{width:960,height:540},serviceWorkers:"block"});
    const errors = [];
    page.on("pageerror", e => { errors.push(e.message); console.error(e.message); });
    page.on("console", m => { if(m.type()==="error") console.error(m.text().slice(0,250)); });
    await page.addInitScript(()=>{
      localStorage.setItem("wahaj-camera-v2",JSON.stringify({classic:{distance:26,fov:62,angle:61}}));
      localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
    });
    page.setDefaultTimeout(75000);
    await page.goto("http://127.0.0.1:" + server.address().port + "/?debug=1");
    await page.waitForFunction(() => window.__WAHAJ?.ready);
    await home.tap(page,"#start","click");
    await page.waitForFunction(() => window.__WAHAJ.mode==="playing");
    for (const shape of shapes) {
      const dynamic = ["rotating","collapsing","terraces"].includes(shape);
      if (process.env.DYNAMIC_ONLY && !dynamic) continue;
      const objective = shape==="collapsing" ? "escape" : "seals";
      await page.evaluate(([s,o]) => window.__WAHAJ.previewArena(s,o),[shape,objective]);
      await page.waitForFunction(s => window.__WAHAJ.layout===s,shape);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await page.evaluate(()=>window.__WAHAJ.objective),objective);
      if(process.env.CAPTURES) await page.screenshot({path:process.env.CAPTURES+"/"+shape+".png"});
      console.log("rendered",shape);
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exit(1);});
