const home=require("./home.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const server = require("../lan.cjs")();
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const page = await browser.newPage({
      viewport: { width: 780, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 250));
    });
    page.setDefaultTimeout(80000);
    const snap = async (name) => {
      if (process.env.CAPTURES) await page.screenshot({ path: process.env.CAPTURES + "/" + name + ".png" });
    };
    await page.goto("http://127.0.0.1:" + server.address().port + "/?debug=1");
    await page.waitForFunction(() => window.__WAHAJ?.ready);
    assert.equal(await page.locator(".portrait").count(), 6);
    await home.tap(page,"#open-gifts");
    await page.tap("#claim");
    assert.ok(await page.isDisabled("#claim"));
    await snap("gifts");
    await page.tap("#gifts .accept");
    await home.tap(page,"#open-options");
    await page.selectOption("#quality", "low");
    assert.equal(await page.locator("#splatter").count(), 0);
    await page.tap("#options .accept");
    await home.tap(page,'[data-key="ninja"]');
    await home.tap(page,"#start");
    await page.waitForFunction(() => window.__WAHAJ.mode === "playing");
    await page.waitForSelector("#hero-pin:visible");
    for (let wave = 1; wave <= 3; wave++) {
      await page.waitForFunction((w) => window.__WAHAJ.wave === w && window.__WAHAJ.phase === "hunt", wave);
      await page.waitForFunction(() => {
        if (window.__WAHAJ.phase === "boss") return true;
        for (
          let i = 0;
          i < Math.min(window.__WAHAJ.foes.length, window.__WAHAJ.killGoal - window.__WAHAJ.kills);
          i++
        )
          window.__WAHAJ.slay();
        return false;
      });
      if (wave === 1) await snap("boss");
      await page.waitForFunction(() => {
        if (window.__WAHAJ.phase === "celebrate") return true;
        window.__WAHAJ.slay();
        return false;
      });
      console.log("Defeated boss", wave);
    }
    await page.waitForFunction(() => window.__WAHAJ.wave === 4);
    await page.reload();
    await page.waitForFunction(() => window.__WAHAJ?.ready);
    await home.tap(page,"#open-gifts");
    assert.ok(await page.isDisabled("#claim"));
    assert.equal(await page.locator("#suits button").count(), 2);
    await page.tap("#suits button:last-child");
    await snap("wardrobe");
    await page.tap("#gifts .accept");
    await page.tap("#continue");
    await page.waitForFunction(() => window.__WAHAJ.wave === 4 && window.__WAHAJ.mode === "playing");
    assert.equal(await page.evaluate(() => window.__WAHAJ.style), "star");
    await page.waitForSelector(".ult-btn:nth-child(2) .element-icon");
    await snap("resume");
    assert.deepEqual(errors, []);
    console.log("Touch reward, three victories, outfit, reload, ninja checkpoint and ability icons passed");
  } finally {
    server.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
