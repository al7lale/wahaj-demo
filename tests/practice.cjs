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
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
async function mobile(browser, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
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
      { timeout: 75000 },
    );
    assert.ok(!(await page.locator("#nowebgl").isVisible()), errors.join("\n"));
    assert.equal(await page.locator("#classes button:not(.locked)").count(), 7);
    page.setDefaultTimeout(80000);
    await home.tap(page,"#train");
    await page.waitForFunction(() => window.__WAHAJ.training);
    for (const job of ["warrior", "samurai", "heavy", "lancer", "mage", "ninja"]) {
      await page.locator("#practice-picks [data-job="+job+"]").tap();
      await page.evaluate(
        () =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))),
      );
      if (process.env.CAPTURES) await page.screenshot({ path: resolve(process.env.CAPTURES, job + ".png") });
      await page.tap("#btn-light");
      await page.waitForFunction(()=>window.__WAHAJ.practiceDamage>0,null,{timeout:8000});
      console.log(job,"landed a hit");
    }
    await page.tap("#btn-light");
    await page.waitForFunction(() => window.__WAHAJ.practiceDamage > 0);
    await page.selectOption("#practice-art", "wind");
    await page.waitForFunction(() => window.__WAHAJ.storm > 0);
    await page.tap("#leave-practice");
    await page.waitForSelector("#title.on");
    assert.deepEqual(errors, []);
    console.log("Class selection, projectile hit, wind cast and exit passed");
  } finally {
    if (errors.length) console.error(errors);
    await page.close();
  }
}
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader", "--use-angle="+(process.env.TEST_ANGLE || "swiftshader")],
  });
  try {
    await mobile(b, 690, 390);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
