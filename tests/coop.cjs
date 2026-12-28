// Four independent Chrome profiles, real loopback transport and actual Wx simulation.
// Test control is available only to this process via localServer's injected room map.
const home=require("./home.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { setTimeout: sleep } = require("node:timers/promises");
const serverFactory = require("../lan.cjs");
const { resolve } = require("node:path");

async function until(check, label, timeout = 40000) {
  const deadline = Date.now() + timeout;
  while (!check()) {
    if (Date.now() > deadline) throw Error("timeout " + label);
    await sleep(80);
  }
}
async function test(n, scenario = {}) {
  const rooms = new Map();
  const server = serverFactory({ rooms, ...(scenario.server ?? { weights:{ individual:1 } }) });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  const url = "http://127.0.0.1:" + server.address().port + "/?debug=1&safe=1";
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args:["--enable-unsafe-swiftshader","--use-angle="+(process.env.TEST_ANGLE||(process.platform==="win32"?"d3d11":"swiftshader"))] });
  const errors = [];
  const pages = [];
  const all = fn => Promise.all(pages.map(fn));
  async function shot(name, i = 0) {
    if (name!=="room") {
      const overlap=await pages[i].evaluate(()=>{
        const rect=id=>document.getElementById(id).getBoundingClientRect();
        return ["heroName","quota","legend","wave"].filter(id=>{
          const a=rect(id), b=rect("coop-hud");
          return a.width && b.width && a.left<b.right && a.right>b.left && a.bottom>b.top && a.top<b.bottom;
        });
      });
      assert.deepEqual(overlap,[],name+" HUD overlaps "+overlap.join(","));
    }
    if (process.env.CAPTURES) await pages[i].screenshot({ path:resolve(process.env.CAPTURES, name + ".png"), timeout:45000 });
  }
  try {
    await Promise.all(["heavy","warrior","mage","lancer"].slice(0,n).map(async (job,i) => {
      const page = pages[i] = await browser.newPage({
        viewport:{width:i===0 ? 844 : 640,height:i===0 ? 390 : 360},
        hasTouch: i===0, isMobile:i===0, deviceScaleFactor:i === 0 ? .8 : .6, serviceWorkers:"block" });
      page.setDefaultTimeout(65000);
      page.on("pageerror", e => {errors.push(e.message); console.log(e);});
      page.on("console", m => { if (m.type()==="error") {errors.push(m.text().slice(0,180)); console.log(m.text().slice(0,180));} });
      await page.addInitScript(mode=>{
        // Cap only the automated browser's paint rate on shared software GPUs.
        const raf = requestAnimationFrame;
        window.requestAnimationFrame = cb => setTimeout(()=>raf(cb),125);
        localStorage.setItem("wahaj-ii-options",JSON.stringify({quality:"low"}));
        localStorage.setItem("wahaj-camera-v2",JSON.stringify({mode}));
      }, ["classic","third","first","classic"][i]);
      if (scenario.init) await page.addInitScript(scenario.init);
      await page.goto(url);
      await page.waitForFunction(() => window.__WAHAJ?.ready);
      await home.tap(page,'[data-key="'+job+'"]',"click");
      await home.friends(page,"click");
      await page.click("#coop-open");
    }));
    const host = pages[0];
    await host.click("#coop-create");
    await host.waitForSelector("#coop-code");
    const code = await host.textContent("#coop-code");
    const room = rooms.get(code);
    for (const [i, page] of pages.slice(1).entries()) {
      await page.fill("#coop-key", code);
      await page.click("#coop-join");
      await until(()=> room.members.length === i+2,"join");
    }
    await shot("room");
    await all(p => p.locator("#coop-ready").dispatchEvent("click"));
    await until(()=> room.game, "start");
    const g = room.game;
    // Keep players alive while the software GPU processes four concurrent scenes.
    if (!scenario.normalCombat) for (const p of g.party.players) p.hero.iFrame = 200;
    await all(p => p.waitForFunction(count => window.__WAHAJ.team?.length === count,n));
    console.log("dedicated players",n,"connected");
    await all((p,i)=>p.waitForFunction(mode=>window.__view?.mode===mode,["classic","third","first","classic"][i]));
    await until(()=>!room.readyBy, "paint barrier");
    assert(room.members.every(m=>m.drawn),"browser rendering timed out");
    await all(p=>p.waitForFunction(()=>document.getElementById("coop-hud").dataset.preparing==="false"));
    if (scenario.run) {
      if (scenario.normalCombat) await scenario.run({ pages, all });
      else await scenario.run({ room, g, pages, all, until });
      assert.deepEqual(errors,[]);
      return;
    }
    await shot("shared");
    const partner = g.party.players[1].hero;
    const beforeHP = partner.hp;
    partner.hp = partner.maxHp * .2;
    await host.waitForSelector('#coop-hud[data-remaining="5"] [data-slot="1"][data-state="critical"] strong');
    assert.match(await host.textContent('#coop-hud [data-slot="1"] strong'), /! 20%/);
    await shot("low-health");
    partner.hp = beforeHP;
    await host.waitForSelector('#coop-hud [data-slot="1"][data-state="alive"]');
    await all(p => p.keyboard.down("j"));
    await until(()=>g.party.players.every(p=>p.input.lightHeld), "attack replication");
    console.log("all clients attacking");
    await all(p=>p.keyboard.up("j"));
    await until(()=>g.party.players.every(p=>!p.input.lightHeld && !p.hero.swing), "released");
    await sleep(500);
    const forceBoss = () => {
      for(let i=0;g.phase==="hunt" && i<60;i++){g.fillMobs();g.debugSlay();}
      assert.equal(g.phase,"boss");
      return g.enemies.find(e=>e.alive && e.enemyKind==="boss");
    };
    const boss = forceBoss();
    boss.pos.set(0,0,0);
    boss.stagger = 60;
    boss.ai = "chase";
    boss.maxHp = boss.hp = 10000;
    for (const p of g.party.players) p.hero.iFrame = 200;
    await all(p => p.waitForFunction(()=> window.__WAHAJ.bossHp > 0));
    console.log("boss initial",boss.hp,await all(p=>p.evaluate(()=>window.__WAHAJ.bossHp)));
    await shot("boss");
    await all(p => p.keyboard.down("j"));
    await until(()=>{
      boss.pos.set(0,0,0);
      boss.vel.set(0,0,0);
      return g.party.players.every(p=> p.contribution>0);
    }, "boss hits from each client",20000);
    await all(p => p.keyboard.up("j"));
    await until(()=>g.party.players.every(p=>!p.input.lightHeld && !p.hero.swing) &&
      !g.projectiles.some(shot=>shot.friendly), "boss attacks settled");
    await sleep(500);
    const hp = boss.hp;
    assert(hp<10000);
    console.log("server hp after attacks",hp);
    await all(p=>p.waitForFunction(hp=>window.__WAHAJ.bossHp===hp,hp,{polling:250,timeout:18000}));
    console.log("all clients hit same boss, hp",hp);
    g.kill(boss, g.active());
    await until(()=>g.wave===2,"wave transition");
    // Leave enough time to capture four software-rendered clients.
    room.stage.remaining = 180;
    for (const ally of g.allies) ally.iFrame = 200;
    await all(p => p.waitForFunction(()=>window.__WAHAJ.wave===2 && document.querySelector("#coop-hud").dataset.allies==="1"));
    assert.equal(room.stage.zones.length,n>1?n:0);
    if(n>1) {
      console.log("separated challenge zones",n);
      await all((p,i)=>shot("challenge-"+(i+1),i));
      const last = room.members.at(-1);
      const old = last.socket;
      old.terminate();
      await until(()=>last.socket && old !== last.socket,"reconnect");
      await pages.at(-1).waitForFunction(()=>window.__WAHAJ.wave===2);
      console.log("disconnect and automatic recovery");
      if (n>2) g.kill(g.party.players[1].hero,g.active());
      for (const zone of room.stage.zones) {
        for(const e of g.enemies) if(e.zone===zone && e.alive) g.kill(e,g.active());
        await sleep(160);
      }
      await until(()=>room.stage.joined, "convergence",4500);
      await shot("convergence");
      const second = forceBoss();
      assert.equal(g.enemies.filter(e=>e.alive && e.enemyKind==="boss").length,1);
      await all(p=>p.waitForFunction(()=>window.__WAHAJ.phase==="boss"));
      await shot("reunited-boss");
      g.kill(g.allies[0],second);
      await until(()=>!g.allies.length, "fallen ally");
      const secondSocket = last.socket;
      secondSocket.terminate();
      await until(()=>last.socket && last.socket!==secondSocket, "second reconnect");
      await all(p=>p.waitForFunction(()=>document.querySelector("#coop-hud").dataset.allies==="0"));
      console.log("permanent ally loss replicated");
      if(n>2) {
        // Keep attack pressure out of this isolated rescue test. The actual
        // party timers, two-second threshold and network frames are unmodified.
        const [medic,fallen]=g.party.players;
        for(const e of g.enemies)if(e.alive)e.stagger=60;
        assert(!fallen.hero.alive);
        await all(p=>p.waitForFunction(()=>__WAHAJ.team[1].hp===0 &&
          document.getElementById("coop-hud").textContent.includes("✚")));
        const before=medic.revives;
        medic.hero.pos.copy(fallen.hero.pos);
        medic.hero.vel.set(0,0,0);
        await until(()=>fallen.aid>.15,"revival underway");
        await host.waitForFunction(()=>document.querySelector('#coop-hud [data-slot="1"][data-state="down"] strong')?.textContent.match(/✚ [1-9]\d?%/),null,{timeout:5000});
        await until(()=>fallen.hero.alive,"two-second revival");
        assert.equal(medic.revives,before+1);
        await all(p=>p.waitForFunction(()=>__WAHAJ.team[1].hp>0 &&
          !document.getElementById("coop-hud").textContent.includes("✚")));
        assert.equal(g.allies.length,0);
        await shot("revival");
        console.log("cooperative revival replicated without resurrecting the fallen boss ally");
      }
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    server.close();
  }
}
module.exports = test;
if (require.main === module)
  test(Number(process.argv[2] || 4)).then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

