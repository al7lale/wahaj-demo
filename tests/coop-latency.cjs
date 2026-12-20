// Real Chrome contexts and the normal LAN server. The browser delays and repeats
// input messages. No test/control protocol is added to either production endpoint.
const assert = require("node:assert/strict");
const { setTimeout: sleep } = require("node:timers/promises");
const play = require("./coop.cjs");

function delayedInputs() {
  const send = WebSocket.prototype.send;
  const sockets = new WeakSet();
  const qa = window.networkQA = {
    delayed: 0, repeated: 0, attacks: 0, sessions: 0, bosses: {}, errors: [], shortest: Infinity,
  };
  WebSocket.prototype.send = function(payload) {
    if (!this.url.endsWith("/team")) return send.call(this,payload);
    if (!sockets.has(this)) {
      sockets.add(this);
      qa.sessions++;
      this.addEventListener("message", e => {
        const f = JSON.parse(e.data);
        if (f.type !== "frame") return;
        const bosses = f.units.filter(u => u.team === "foe" && u.kind === "boss" && u.alive);
        if (bosses.length !== Number(f.phase === "boss")) qa.errors.push("boss count at " + f.tick);
        if (bosses.length) {
          const previous = qa.bosses[f.wave];
          if (previous !== undefined && previous !== bosses[0].id) qa.errors.push("boss replaced");
          qa.bosses[f.wave] = bosses[0].id;
        }
        qa.last = { wave:f.wave, seed:f.stage.seed, tick:f.tick, phase:f.phase, variant:f.stage.variant };
      });
    }
    const m = JSON.parse(payload);
    if (m.type !== "input") return send.call(this,payload);
    const start = performance.now();
    setTimeout(() => {
      if (this.readyState !== 1) return;
      send.call(this,payload);
      qa.delayed++;
      qa.shortest = Math.min(qa.shortest,performance.now() - start);
      if (m.keys.lightHeld || m.keys.light) qa.attacks++;
      setTimeout(() => {
        if (this.readyState !== 1) return;
        send.call(this,payload);
        qa.repeated++;
      },40);
    },120);
  };
}

async function run({room,g,pages,all,until}) {
  const [host,guest] = pages;
  const players = g.party.players;
  const bosses = [];
  const variants = [];
  let rewards = 0;
  async function sync(wave,phase) {
    await until(()=>room.stage.wave===wave && g.phase===phase,"server phase "+wave+" "+phase);
    const {seed,variant} = room.stage;
    await all(page=>page.waitForFunction(
      ({wave,phase,seed,variant,realm,origin})=>{
        const last = window.networkQA.last;
        return last?.wave === wave && last.phase === phase && last.seed === seed &&
          window.__WAHAJ.realm===realm && window.__WAHAJ.bossRealm===origin &&
          last.variant === variant && window.__WAHAJ.wave === wave && window.__WAHAJ.phase === phase;
      },{wave,phase,seed,variant,realm:g.realm,origin:g.enemies.find(e=>e.alive && e.enemyKind==="boss")?.originRealm},{polling:150}));
  }
  for (let wave=1;wave<=12;wave++) {
    await until(()=>g.wave===wave && room.stage.wave===wave,"wave "+wave);
    const stage=room.stage;
    if (stage.split) stage.remaining = 100;
    for (const p of players) p.hero.iFrame = 100;
    for (const ally of g.allies) ally.iFrame = 100;
    await sync(wave,"hunt");
    variants.push(stage.name);
    if (stage.split) {
      assert.equal(stage.zones.length,2);
      for (const z of stage.zones) {
        for (const e of g.enemies) if (e.alive && e.zone===z) g.kill(e,g.active());
        await sleep(100);
      }
      await until(()=>room.stage.joined,"convergence");
    }
    for (let i=0;g.phase==="hunt" && i<60;i++) {
      g.fillMobs();
      g.debugSlay();
    }
    const alive=g.enemies.filter(e=>e.alive && e.enemyKind==="boss");
    assert.equal(alive.length,1);
    assert(room.stage.joined && room.stage.zones.length===0);
    const boss = alive[0];
    bosses.push(boss.uid);
    boss.stagger=100;
    boss.pos.set(0,0,0);
    boss.hp=boss.maxHp=10000;
    await sync(wave,"boss");
    if (wave>=6 && wave<=10 && process.env.CAPTURES) {
      const path = require("node:path").resolve(process.env.CAPTURES,"coop-"+g.realm+".png");
      await guest.screenshot({path});
    }
    if (wave===1) {
      // Interrupt during real browser attacks and let the second session recover
      // the original boss rather than join a fresh room.
      await guest.keyboard.down("j");
      await until(()=>players[1].contribution>0 && players[1].input.lightHeld,"delayed hit");
      const socket = room.members[1].socket;
      socket.terminate();
      await guest.keyboard.up("j");
      await until(()=>room.members[1].socket && room.members[1].socket!==socket,"socket recovery");
      await guest.waitForFunction(()=>window.networkQA.sessions>=2 && window.networkQA.last?.phase==="boss");
      await until(()=>!players[1].input.lightHeld && !players[1].hero.swing,"guest idle");
      await sleep(400);
      assert.equal(bosses[0],boss.uid);
      assert.equal(g.enemies.filter(e=>e.alive && e.enemyKind==="boss").length,1);
    }
    const before = g.earned;
    const award = ["mirage","abyss"].includes(g.realm) ? 4 : 2;
    if (wave===1) {
      // Both clients attack a one-HP target with repeated messages.
      boss.pos.set(0,0,0);
      boss.vel.set(0,0,0);
      boss.hp=1;
      await Promise.all([host.keyboard.down("j"),guest.keyboard.down("j")]);
      await until(()=>g.phase==="celebrate","delayed finishing attack");
      await all(p=>p.keyboard.up("j"));
    } else {
      g.kill(boss,g.active());
    }
    assert.equal(g.phase,"celebrate");
    await sleep(260);
    assert.equal(g.earned-before,award);
    assert.equal(g.allies.filter(a=>a.alive).length,1);
    rewards+=award;
    console.log(wave,stage.name,stage.variant,g.realm,"boss",boss.uid,"award",award);
  }
  await sync(13,"hunt");
  const results=await all(p=>p.evaluate(()=>window.networkQA));
  for (const qa of results) {
    assert.deepEqual(qa.errors,[]);
    assert.deepEqual(Object.values(qa.bosses),bosses);
    assert(qa.delayed && qa.repeated && qa.attacks && qa.shortest>=115);
    console.log("input count",qa.delayed,"repeated",qa.repeated,"min ms",qa.shortest,"connections",qa.sessions);
  }
  assert.deepEqual([...new Set(variants)].sort(),["individual","rescue","shared","teams"]);
  assert.equal(new Set(bosses).size,12);
  console.log("12 synchronized bosses, awards",rewards,"next wave",g.wave);
}
play(2,{ server:{ makeSeed:()=>114 }, init:delayedInputs, run })
  .then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

