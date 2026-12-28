// Baseline screenshots for the Wahj overhaul. Writes qa-screenshots/<label>/.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const server = require("../lan.cjs")();

const label = process.argv[2] || "before";
const dest = path.resolve(__dirname, "..", "qa-screenshots", label);
fs.mkdirSync(dest, { recursive: true });

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  let browser;
  const errors = [];
  try {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: process.platform === "win32" ? ["--use-angle=d3d11"] : [],
    });

    async function openPage() {
      const page = await browser.newPage({
        viewport: { width: 960, height: 540 },
        deviceScaleFactor: 2,
        hasTouch: true,
        isMobile: true,
        serviceWorkers: "block",
      });
      page.setDefaultTimeout(24000);
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await page.addInitScript(() => {
        localStorage.setItem("wahaj-ii-options", JSON.stringify({ quality: "ultra", resolution: 100 }));
        localStorage.setItem("wahaj-camera-intro-hidden", "1");
        localStorage.setItem("wahaj-hide-language", "1");
        localStorage.setItem("wahaj-language", "ar");
      });
      await page.goto("http://127.0.0.1:" + port + "/?lang=ar&debug=1&seed=23");
      await page.waitForSelector("#start:enabled");
      await page.evaluate(() => document.fonts.ready);
      return page;
    }

    const title = await openPage();
    await title.waitForTimeout(500);
    await title.screenshot({ path: path.join(dest, "01-title.png"), type: "png" });
    await title.close();

    const combat = await openPage();
    await combat.tap('[data-key="warrior"]');
    await combat.evaluate(() => document.getElementById("start").click());
    await combat.waitForTimeout(3500);
    await combat.screenshot({ path: path.join(dest, "02-combat.png"), type: "png" });
    await combat.close();

    const shop = await openPage();
    await shop.tap('[data-key="warrior"]');
    await shop.tap("#open-market");
    await shop.waitForSelector("#market[open]");
    await shop.waitForTimeout(500);
    await shop.screenshot({ path: path.join(dest, "03-shop.png"), type: "png" });
    await shop.close();

    const unique = [...new Set(errors)];
    fs.writeFileSync(path.join(dest, "console-errors.txt"), unique.join("\n") || "none\n");
    console.log("saved", dest);
    console.log("console/page errors:", unique.length ? unique.join(" | ") : "none");
    assert.equal(unique.length, 0, unique.join(" | "));
  } finally {
    server.close();
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
