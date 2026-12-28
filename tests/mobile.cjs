// Offline regression test for the GitHub distribution. No server or live site required.
const home=require("./home.cjs");
const { chromium } = require("playwright");
const { readFile } = require("node:fs/promises");
const { resolve, extname, sep } = require("node:path");
const assert = require("node:assert/strict");
const base = resolve(__dirname, "..");
const mime = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".glb": "model/gltf-binary",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
async function mobile(browser, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    serviceWorkers: "block",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 250));
  });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const path = resolve(base, "." + (url.pathname === "/" ? "/index.html" : url.pathname));
    if (url.hostname !== "fixture.invalid" || !path.startsWith(base + sep)) return route.abort();
    const body = await readFile(path);
    await route.fulfill({ body, contentType: mime[extname(path)] });
  });
  try {
    await page.goto("https://fixture.invalid/?debug=1");
    await page.waitForFunction(
      () =>
        !document.querySelector("#start").disabled ||
        document.querySelector("#nowebgl").classList.contains("on"),
      null,
      { timeout: 65000 },
    );
    assert.ok(!(await page.locator("#nowebgl").isVisible()), errors.join("\n"));
    assert.equal(await page.locator("#classes button:not([hidden])").count(), 18);
    const start = await page.locator("#start").boundingBox();
    assert.ok(start.y + start.height <= height, "Start button below fold at " + width + "x" + height);
    if (process.env.CAPTURES)
      await page.screenshot({ path: resolve(process.env.CAPTURES, "lobby-" + width + ".png"), scale: "css" });
    await home.tap(page,"#open-options");
    await page
      .locator("#quality")
      .selectOption(width === 844 ? "high" : width === 390 ? "medium" : width === 768 ? "auto" : "low");
    await page.locator("#options .accept").tap();
    await home.tap(page,"#open-tree");
    assert.equal(await page.locator("#branches button").count(), 5);
    await page.locator("#tree .accept").tap();
    await home.tap(page,'[data-key="mage"]');
    await home.tap(page,"#start");
    await page.waitForFunction(() => window.__WAHAJ?.mode === "playing");
    assert.equal(await page.evaluate(() => window.__WAHAJ.style), "staff");
    if (process.env.CAPTURES)
      await page.screenshot({ path: resolve(process.env.CAPTURES, "arena-" + width + ".png"), scale: "css" });
    if (width === 390) {
      for (const element of ["bolt", "wind", "fire", "ice", "gravity", "dark", "quake", "volcano"]) {
        const effects = await page.evaluate((id) => window.__WAHAJ.testArt(id), element);
        assert.ok(effects.includes("art-" + element));
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))),
        );
        if (process.env.CAPTURES && ["bolt", "wind", "ice"].includes(element))
          await page.screenshot({ path: resolve(process.env.CAPTURES, element + ".png"), scale: "css" });
      }
      console.log("Rendered eight distinct ultimate effects");
    }
    await page.locator("#btn-light").tap();
    await page.locator("#btn-skill").tap();
    await page.locator("#btn-dodge").tap();
    await page.locator("#btn-pause").tap();
    await page.locator("#retitle").tap();
    await page.locator("#start").waitFor({ state: "visible" });
    assert.equal(await page.locator("#pause").isVisible(), false);
    assert.deepEqual(errors, []);
    console.log(
      width +
        "x" +
        height +
        " touch menu, quality, class select, WebGL gameplay, actions, pause and return passed",
    );
  } finally {
    if (errors.length) console.error(errors);
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    for (const [width, height] of [
      [844, 390],
      [390, 844],
      [1024, 768],
      [768, 1024],
    ])
      if (!process.env.TEST_WIDTH || Number(process.env.TEST_WIDTH) === width)
        await mobile(browser, width, height);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
