// Chromium runs four separate contexts against the actual LAN server on loopback.
const home=require("./home.cjs");
const { chromium } = require("playwright");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const localServer = require("../lan.cjs");
async function client(browser, port, job) {
  const page = await browser.newPage({
    viewport: { width: 640, height: 360 },
    deviceScaleFactor: 1,
    hasTouch: true,
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(75000);
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(job, err);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.warn(job, msg.text().slice(0, 200));
  });
  if (job === "ninja")
    await page.addInitScript(() =>
      localStorage.setItem("wahaj-ii-embers", JSON.stringify({ unlocked: 1, suit: 1 })),
    );
  await page.goto("http://127.0.0.1:" + port + "/?debug=1");
  await page.waitForFunction(() => window.__WAHAJ?.ready);
  await home.tap(page,'[data-key="' + job + '"]',"click");
  await home.friends(page,"click");
  return page;
}
let errors = [];
(async () => {
  const server = localServer();
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const port = server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const jobs = ["heavy", "ninja", "mage", "lancer"];
  let pages = [];
  try {
    pages = await Promise.all(jobs.map((job) => client(browser, port, job)));
    const [host, second, third, fourth] = pages;
    await host.click("#create-room");
    await host.waitForSelector("#copy-room");
    let key = await host.textContent("#copy-room");
    assert.match(key, /^[A-Z2-9]{8}$/);
    for (const [index, page] of [second, third, fourth].entries()) {
      await page.fill("#room-code", key.toLowerCase());
      await page.click("#join-room");
      await host.waitForFunction(
        (n) => document.querySelector("#team-list").textContent.split("/").length === n,
        index + 2,
      );
      console.log(index + 2, "players connected");
    }
    // A fifth browser cannot join this room or send controls to its host.
    const extra = await third.evaluate(async (key) => {
      const { LanPeer } = await import("./assets/lan.js");
      return new Promise((resolve) => {
        const peer = new LanPeer("wahaj-ii-4-guest-ABCD2345");
        peer.on("open", () => peer.connect("wahaj-ii-4-" + key, { metadata: { job: "mage" } }));
        peer.on("error", () => {
          peer.destroy();
          resolve("full");
        });
      });
    }, key);
    assert.equal(extra, "full");
    await host.click("#begin-room");
    await Promise.all(
      pages.map(async (page, index) => {
        await page.waitForFunction(() => window.__WAHAJ?.team?.length === 4);
        const team = await page.evaluate(() => window.__WAHAJ.team.map((hero) => hero.job));
        assert.deepEqual(team, jobs);
        await page.waitForFunction(() => window.__WAHAJ.team[1].suit === 1);
        assert.equal(await page.evaluate(() => window.__WAHAJ.partySlot), index);
      }),
    );
    await second.keyboard.down("d");
    await third.keyboard.down("w");
    await host.waitForFunction(
      () => window.__WAHAJ.team[1].x > 2.8 && Math.abs(window.__WAHAJ.team[2].z) > 0.75,
    );
    await second.keyboard.up("d");
    await third.keyboard.up("w");
    await second.keyboard.down("j");
    await third.waitForFunction(() => window.__WAHAJ.team[1].anim === "attack");
    await second.keyboard.up("j");
    console.log("Guest movement and attack replicated");
    if (process.env.CAPTURES) await host.screenshot({ path: resolve(process.env.CAPTURES, "party.png") });
    await host.click("#btn-pause");
    await host.waitForFunction(() => window.__WAHAJ.paused);
    await host.click("#retitle");
    await Promise.all(pages.map((page) => page.waitForSelector("#title.on")));
    await second.waitForSelector("#room[open]");
    assert.deepEqual(errors, []);
    console.log("Host pause and room shutdown passed");
  } catch (e) {
    for (const p of pages)
      console.log(
        await p.evaluate(() => [document.querySelector("#room-status").textContent, window.__WAHAJ?.team]),
      );
    throw e;
  } finally {
    await browser.close();
    server.close();
  }
})().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
