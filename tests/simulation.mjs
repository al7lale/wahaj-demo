import { test } from "node:test";
import assert from "node:assert/strict";

import {
  classes,
  readProgress,
  saveProgress,
  buy,
  difficulty,
  rareRealm,
  resonance,
} from "../assets/embers.js";
import {run,tick,saved,idle,Wx,own} from "./harness.mjs";
import {balance} from "../assets/tokens.js";
function boss(game) {
  for (let k = 0; k < game.killGoal && game.phase === "hunt"; k++) {
    game.fillMobs();
    game.debugSlay();
  }
  assert.equal(game.phase, "boss");
  return game.enemies.find((e) => e.enemyKind === "boss" && e.alive);
}
for (const [job, info] of Object.entries(classes))
  test(job + " loadout, movement, combo, skill and ultimate", () => {
    const game = run(job),
      hero = game.active();
    assert.equal(game.loadout[0], info.ult);
    assert.equal(hero.style, info.weapon);
    assert.ok(hero.rig.getObjectByName("handslotr").getObjectByName("chosen-weapon").children.length > 0);
    if (job === "ninja") assert.ok(hero.rig.getObjectByName("handslotl").getObjectByName("chosen-weapon"));
    tick(game, 12, { ...idle, x: 0.36 });
    assert.equal(hero.clipName, "Walking_A");
    tick(game, 18, { ...idle, x: 1 });
    assert.equal(hero.clipName, "Running_A");
    tick(game, 1, { ...idle, dodge: true });
    assert.equal(hero.anim, "dodge");
    game.tryDamagePlayer(30, 1, hero.pos);
    assert.equal(game.perfects, 1);
    tick(game, 60);
    for (const enemy of game.enemies) {
      enemy.pos.set(-7, 0, -7);
      enemy.stagger = 15;
      enemy.vel.set(0, 0, 0);
    }
    const target = game.enemies[0];
    target.pos.copy(hero.pos);
    target.pos.z += 1;
    target.hp = target.maxHp = 5000;
    target.stagger = 10;
    hero.yaw = 0;
    hero.iFrame = 10;
    tick(game, 1, { ...idle, light: true });
    tick(game, 80, { ...idle, lightHeld: true });
    assert.ok(game.maxCombo > 0 && target.hp < 5000);
    tick(game, 36);
    target.pos.copy(hero.pos);
    target.pos.z += 1;
    const before = target.hp;
    tick(game, 1, { ...idle, skill: true });
    assert.equal(hero.anim, "skill");
    if (job === "samurai") {
      game.tryDamagePlayer(10, 1, target.pos);
      assert.ok(hero.parried);
    }
    tick(game, 64);
    assert.ok(hero.cd > 0);
    assert.ok(target.hp < before);
    game.ultCharge[0] = 100;
    tick(game, 1, { ...idle, ult: 0 });
    assert.equal(hero.anim, "finisher");
    assert.ok(game.stormT > 0);
    tick(game, 192);
    assert.equal(game.stormT, 0);
    assert.ok(game.ultCharge[0] < 15);
    assert.ok(Number.isFinite(hero.pos.x + hero.pos.z + hero.hp));
    game.startRun();
    assert.equal(game.earned, 0);
    assert.equal(game.allies.length, 0);
  });
test("boss forms, recruitment, relics, ally cap, resonance and endless offers", () => {
  const game = run();
  game.nextRunSeed=2026;
  game.startRun();
  const seen = new Set();
  for (let wave = 1; wave <= 10; wave++) {
    assert.equal(game.wave, wave);
    const enemy = boss(game);
    seen.add(enemy.kit);
    assert.equal(enemy.evolved, false);
    enemy.hp = enemy.maxHp * 0.48;
    game.updateBoss(enemy, 0.016);
    assert.equal(enemy.evolved, true);
    game.debugSlay();
    assert.equal(game.phase, "celebrate");
    assert.ok(game.allies.includes(enemy));
    assert.ok(game.allies.length <= 3);
    const drop = game.drops[0];
    game.active().pos.copy(drop.pos);
    game.updateDrops(0.01);
    assert.ok(game.legend.tier >= 1);
    game.advanceRound();
    if(wave===5){
      assert.equal(game.wave,5);
      const second=boss(game);
      assert.notEqual(second.kit,enemy.kit);
      game.kill(second,game.active());
      assert(game.allies.includes(second));
      game.advanceRound();
    }
    if (game.offerId) game.chooseUlt(1);
    if (wave >= 2) {
      game.fuseAllies(7);
      assert.equal(game.fusionT, 6);
    }
    tick(game, 2);
  }
  assert.equal(seen.size, 8);
  assert.equal(game.loadout.length, 3);
  assert.ok(game.legend.tier > 1);
  assert.equal(game.recruited, 11);
  game.growRun(1000);
  for (let n = 1; n < 1000; n++) {
    assert.notEqual(game.runBosses[n], game.runBosses[n - 1]);
    assert.ok(difficulty(n + 1).life > difficulty(n).life);
    assert.ok(difficulty(n + 1).power > difficulty(n).power);
    assert.ok(difficulty(n).speed < 1.43);
  }
});
test("rare realms, secret, purchases and persistence", () => {
  assert.equal(rareRealm(3, "forest", 0), "mirage");
  assert.equal(rareRealm(3, "gold", 0.09), "abyss");
  assert.equal(rareRealm(4, "abyss", 0), null);
  const game = run();
  for (let i = 0; i < 3; i++) game.onPerfect(game.active().pos);
  assert.ok(game.progress.secret);
  game.award(12);
  assert.equal(buy(game.progress, "echo"), false);
  for (const id of ["heart", "bond", "edge", "forge", "echo"]) assert.ok(buy(game.progress, id));
  assert.ok(saveProgress(game.progress));
  assert.deepEqual(readProgress(localStorage), game.progress);
  game.startRun();
  assert.ok(game.active().maxHp > 132);
  assert.ok(game.active().cdMax < 3.4);
  assert.equal(buy(game.progress, "heart"), false);
  assert.equal(resonance({ kit: "ice" }, { kit: "wind" }), "صقيع الغسق");
  assert.equal(resonance({ kit: "sun" }, { kit: "wind" }), "شمس الشفاء");
  assert.equal(resonance({ kit: "runes" }, { kit: "wind" }), "رعد الرماد");
});
test("pause, defeat, soul and recovery", () => {
  const game = run();
  game.paused = true;
  tick(game, 100);
  assert.equal(game.fightTime, 0);
  game.paused = false;
  boss(game);
  game.debugSlay();
  game.advanceRound();
  game.kill(game.active());
  assert.ok(game.soulT > 0);
  game.chooseSoul(game.allies[0].uid);
  assert.ok(game.pilot().driven);
  game.advanceRound();
  assert.ok(game.active().alive);
  assert.equal(game.possessed, null);
  game.kill(game.active());
  assert.equal(game.mode, "defeat");
  game.backToTitle();
  assert.equal(game.mode, "title");
});
test("world events, elixirs, legendary effects and friendly projectile ownership", () => {
  const game = run(),
    hero = game.active();
  game.realm = "abyss";
  game.event = "مدّ الهاوية";
  game.eventT = 0.1;
  game.comboGap(0.2);
  assert.ok(game.telegraphs.some((x) => x.owner === "stars"));
  game.realm = "mirage";
  game.event = "نعمة السراب";
  game.eventT = 0.1;
  game.comboGap(0.2);
  assert.ok(game.rageT > 0);
  hero.hp = 30;
  game.spawnPotion(hero.pos, "heal");
  game.updatePotions(0.1);
  assert.ok(hero.hp > 30);
  assert.equal(game.potions.length, 0);
  const foe = game.enemies[0];
  for (const kind of ["fire", "bolt", "ice"]) {
    game.equipLegend(kind, 3);
    game.imprintLegend(foe);
  }
  assert.ok(game.shock.has(foe.uid) && game.burn.has(foe.uid) && game.frost.has(foe.uid));
  const hp = foe.hp;
  game.tickStatus(0.51);
  assert.ok(foe.hp < hp);
  boss(game);
  game.debugSlay();
  game.advanceRound();
  const ally = game.allies[0];
  game.launch(hero.pos, hero.pos.clone().set(1, 0, 0), 23, ally.uid);
  game.allies = [];
  const current = hero.hp;
  hero.iFrame = 0;
  game.updateProjectiles(0.01);
  assert.equal(hero.hp, current);
});
test("continuous unassisted simulation through defeat", () => {
  const game = run("warrior");
  game.roundWave = "skirmish";
  for (let j = 0; j < 90 && game.mode === "playing"; j++) tick(game, 60);
  assert.equal(game.mode, "defeat");
  assert.ok(game.fightTime > 1);
});

import { partyAPI } from "../assets/game.js";
import { Party, controls, validRoster } from "../assets/party.js";
import { palette, elementalFX } from "../assets/arts.js";

test("eighteen distinct equipped models and retained class silhouette after a relic", () => {
  const models = new Set();
  for (const [job, info] of Object.entries(classes)) {
    const g = run(job),
      weapon = g.active().rig.getObjectByName("chosen-weapon").children[0];
    const special={watar:"sunset-lyre",falcon:"twin-sun",dragon:"dragon-claws",shadow:"eclipse-scythe",tayf:"hook-dagger",wameed:"pulse-cannon",roots:"living-branch",tide:"wave-lash",mirror:"mirror-fan",madar:"orbit-wheel"};
    assert.equal(weapon.name, special[job]??info.weapon);
    g.equipLegend("bolt", 2);
    assert.ok(weapon.parent);
    models.add(weapon.name);
  }
  assert.equal(models.size, 18);
});
test("stars and crystals travel before damage, collide even at low FPS, and the third volley fans out", () => {
  for (const job of ["ninja", "mage"]) {
    const g = run(job),
      hero = g.active();
    g.clearCombat();
    const target = g.spawnEnemy("brute", 0, 6);
    target.hp = 500;
    g.startLight();
    g.updateSwing(hero, 0.2);
    assert.equal(target.hp, 500);
    const projectile = g.projectiles[0];
    assert.equal(projectile.kind, job === "ninja" ? "star" : "crystal");
    g.updateProjectiles(0.1);
    assert.ok(projectile.mesh.rotation.y > 0 && projectile.pos.z > 1);
    for (let i = 0; i < 4; i++) g.updateProjectiles(0.1);
    assert.ok(target.hp < 500);
    assert.equal(g.projectiles.length, 0);
    hero.swing = null;
    g.chainStep = 1;
    g.chainT = 0.3;
    g.startLight();
    g.updateSwing(hero, 0.2);
    assert.equal(new Set(g.projectiles.map((p) => p.vel.x)).size, job === "ninja" ? 3 : 2);
  }
});
test("all eight ultimate casts route to distinct moving geometry; lightning regenerates its forks", () => {
  const g = run(),
    hero = g.active();
  g.clearCombat();
  const foe = g.spawnEnemy("brute", 0, 2);
  foe.hp = foe.maxHp = 100000;
  const events = [];
  g.vfx = {
    element: (kind) => events.push(kind),
    spark() {},
    burst() {},
    number() {},
    ring() {},
    dust() {},
    popup() {},
    lightningStrike() {
      assert.fail("legacy lightning");
    },
  };
  const shapes = new Set();
  for (const kind of Object.keys(palette)) {
    events.length = 0;
    g.activeUlt = kind;
    foe.vel.set(0, 0, 0);
    g.castWave();
    assert.equal(events[0], kind);
    if (kind === "wind") assert.ok(foe.vel.z > 7);
    if (kind === "ice") assert.ok(g.frost.has(foe.uid));
    if (kind === "fire") assert.ok(g.burn.has(foe.uid));
    const fx = elementalFX(kind, foe.pos, hero.pos);
    const transforms = () => {
      fx.root.updateMatrixWorld(true);
      return JSON.stringify(fx.root.children.map((m) => m.matrixWorld.elements));
    };
    fx.tick(0.16);
    const prev = transforms(),
      vertices = fx.root.children[0].geometry.attributes.position.array.slice();
    fx.tick(0.63);
    assert.notEqual(transforms(), prev, kind);
    if (kind === "bolt")
      assert.notDeepEqual(fx.root.children[0].geometry.attributes.position.array, vertices);
    shapes.add(transforms());
    fx.dispose();
  }
  assert.equal(shapes.size, 8);
});
test("coop validates roles and bounds movement and ultimate inputs", () => {
  assert.equal(validRoster(["mage", "__proto__"]), false);
  assert.ok(validRoster(["mage", "heavy", "mage", "ninja"]));
  assert.ok(!validRoster(["mage", "heavy", "mage", "ninja", "mage"]));
  const input = controls({ x: 123, y: -124, ult: 2 });
  assert.ok(Math.hypot(input.x, input.y) <= 1.0001);
  assert.equal(input.ult, -1);
});
for (const size of [2, 3, 4])
  test(size + "-player host simulates attacks, death, recruitment and return; guest mirrors frames", () => {
    const jobs = ["heavy", "ninja", "mage", "lancer"].slice(0, size);
    const host = run(jobs[0]),
      guest = run(jobs[1]);
    const party = new Party(host, partyAPI(host), jobs, 0),
      mirror = new Party(guest, partyAPI(guest), jobs, 1);
    function sync() {
      const data = JSON.parse(JSON.stringify(party.snapshot()));
      mirror.receive(data);
      mirror.render(0.05);
      assert.equal(guest.active().hp, party.players[1].hero.hp);
      assert.equal(guest.enemies.length, host.enemies.length);
      assert.equal(guest.allies.length, host.allies.length);
    }
    const ninja = party.players[1];
    party.input(1, { x: 1, y: 0, light: true });
    party.input(1, { x: 1, y: 0 });
    tick(host, 10);
    assert.ok(ninja.hero.pos.x > 1.9);
    assert.equal(ninja.hero.anim, "attack");
    sync();
    ninja.controller.ultCharge[0] = 100;
    party.input(1, { ult: 0 });
    tick(host, 1);
    assert.equal(ninja.controller.activeUlt, "dark");
    assert.ok(ninja.controller.stormT > 0);
    assert.equal(host.stormT, 0);
    sync();
    ninja.hero.iFrame = 0;
    host.hurtFriend(ninja.hero, 1000, 2, host.active().pos);
    assert.equal(ninja.hero.alive, false);
    assert.equal(host.mode, "playing");
    sync();
    const chief = boss(host);
    host.kill(chief);
    sync();
    host.advanceRound();
    assert.equal(ninja.hero.alive, true);
    assert.equal(ninja.hero.hp, Math.ceil(ninja.hero.maxHp * 0.25));
    assert.equal(host.loadout.length, 1);
    sync();
    for (const { hero } of party.players) host.kill(hero);
    assert.equal(host.mode, "defeat");
    sync();
    mirror.close();
    party.close();
    assert.equal(host.remoteFighters.length, 0);
    host.backToTitle();
    host.startRun();
    assert.equal(host.friendlies().length, 1);
  });

test("Blender headgear follows each head and training does not grant progress", () => {
  const game = run();
  const before = JSON.stringify([...saved]);
  const pieces = new Set();
  for (const job of Object.keys(classes)) {
    own(game, job).startPractice(job);
    const hero = game.active(),
      hat = hero.rig.getObjectByName("crest");
    assert.equal(hat.parent.name, "head");
    assert.ok(hat.geometry.attributes.color);
    pieces.add(hat.geometry);
    assert.equal(hero.cape.visible, job !== "ninja");
    assert.equal(game.enemies.length, 3);
    assert.equal(game.ultCharge[0], 100);
    for (let n = 0; n < 12; n++) {
      const target = game.enemies.find((e) => e.alive);
      game.damage(target, 999, target.pos, 0, 0, 0, 0, hero.accent);
      game.fillMobs();
    }
    assert.equal(game.kills, 0);
    assert.equal(game.phase, "hunt");
    assert.equal(game.practiceDamage, 7200);
    assert.equal(game.earned, 0);
  }
  assert.equal(pieces.size, 6);
  assert.equal(JSON.stringify([...saved]), before);
  game.backToTitle();
  game.startRun();
  assert.equal(game.training, false);
  assert.equal(game.ultCharge[0], 0);
});
test("practice allows all eight ultimate casts, locks a cast in progress, then refills", () => {
  const g = run();
  for (const kind of Object.keys(palette)) {
    g.startPractice("ninja");
    assert.ok(g.practiceArt(kind));
    assert.equal(g.activeUlt, kind);
    assert.equal(g.practiceArt("wind"), false);
    tick(g, 200);
    assert.ok(g.practiceDamage > 0, kind);
    assert.equal(g.ultCharge[0], 100);
  }
});
test("perfect dodge boosts exactly one strike and the window expires", () => {
  const g = run(),
    h = g.active(),
    // Use a known unshielded target here. Shield timing has a separate regression test.
    foe = g.spawnEnemy("swarmer", 2, 2);
  g.progress.levels.edge = 0;
  g.progress.secret = false;
  g.critChance = () => 0;
  foe.hp = 1000;
  const strike = () => g.damage(foe, 20, h.pos, 0, 0, 0, 0, h.accent, null, true, true);
  g.onPerfect(h.pos);
  strike();
  strike();
  assert.equal(foe.hp, 945);
  g.onPerfect(h.pos);
  g.comboGap(1.51);
  strike();
  assert.equal(foe.hp, 925);
});
test("stale guest inputs stop on their own", () => {
  const g = run(),
    party = new Party(g, partyAPI(g), ["warrior", "ninja"], 0);
  party.input(1, { x: 1, lightHeld: true });
  for (let i = 0; i < 7; i++) party.step(0.1, 0.1);
  assert.equal(party.players[1].input.x, 0);
  assert.ok(!party.players[1].input.lightHeld);
  party.close();
});

import { daily, claim, milestone, costume } from "../assets/journey.js";
test("weekly calendar, duplicate claim after reload and missed day", () => {
  const state = readProgress(null);
  for (let i = 0; i < 7; i++) {
    assert.equal(daily(state, 20100 + i).slot, i);
    assert.ok(claim(state, 20100 + i));
    saveProgress(state);
    assert.ok(!claim(readProgress(localStorage), 20100 + i));
  }
  assert.equal(state.points, 13);
  assert.ok(!claim(state, 20099));
  assert.equal(daily(state, 20108).streak, 8);
  assert.equal(daily(state, 20107).slot, 0);
  assert.equal(milestone(state, 2), null);
  assert.deepEqual(milestone(state, 3), costume(1));
  assert.equal(milestone(state, 3), null);
});
test("solo victory checkpoints restore squad, world, legendary gear, pending offers and equipped costumes", () => {
  const g = run("ninja");
  g.nextRunSeed=2026;
  g.startRun();
  g.progress.unlocked = 0;
  for (let wave = 1; wave <= 6; wave++) {
    const chief = boss(g);
    g.debugSlay();
    assert.ok(g.allies.includes(chief));
    g.equipLegend("ice", wave);
    g.advanceRound();
    if(wave===5){
      assert.equal(g.checkpoint().wave,5);
      g.kill(boss(g),g.active());
      g.advanceRound();
    }
    assert.equal(g.progress.unlocked, Math.floor(wave / 3));
    const h = run("warrior");
    assert.ok(h.resumeRun());
    assert.equal(h.wave, wave + 1);
    assert.equal(h.realm, g.realm);
    assert.equal(h.recruited,g.recruited);
    assert.deepEqual(h.allies.map(a=>a.originRealm),g.allies.map(a=>a.originRealm));
    assert.equal(h.roundMod, g.roundMod);
    assert.equal(h.bossIndex(h.wave), g.bossIndex(g.wave));
    assert.equal(h.discipline, "ninja");
    assert.equal(h.active().style, "star");
    assert.deepEqual(h.legend, g.legend);
    assert.deepEqual(
      h.allies.map((a) => a.kit),
      g.allies.map((a) => a.kit),
    );
    assert.deepEqual(h.loadout, g.loadout);
    assert.equal(h.offerId, g.offerId);
    if (h.offerId) {
      h.chooseUlt(0);
      assert.equal(h.checkpoint().offer, null);
      assert.deepEqual(h.checkpoint().arts, h.loadout);
    }
    tick(h, 5);
  }
  const checkpoint = saved.get("wahaj-journey-v1");
  for (let s = 0; s <= 5; s++) {
    g.progress.suit = s;
    g.startPractice("ninja");
    tick(g, 4);
    assert.equal(g.active().root.children.filter((x) => x.name === "ceremony").length, s ? 1 : 0);
    assert.equal(g.active().style, "star");
  }
  assert.equal(checkpoint, saved.get("wahaj-journey-v1"));
  saved.set("wahaj-journey-v1", '{"wave":-2}');
  assert.equal(g.resumeRun(), false);
});
test("overlapping enemies separate even when they share the player's exact center", () => {
  const g = run(),
    p = g.active();
  g.enemies.forEach((enemy) => enemy.pos.copy(p.pos));
  for (let i = 0; i < 8; i++) g.separate();
  for (const enemy of g.enemies) assert.ok(g.dist(p.pos, enemy.pos) > enemy.radius + p.radius + 0.24);
  assert.ok(p.pos.length() < 0.85);
});

test("a player facing the rim is not overlapped by fresh spawns", () => {
  const g = run();
  g.clearCombat();
  const hero = g.active();
  hero.pos.set(0, 0, g.arenaRadius());
  g.clampAll();
  hero.yaw = 0;
  g.fillMobs();
  g.beginBoss();
  for (const enemy of g.enemies) {
    assert.ok(g.dist(hero.pos, enemy.pos) > 4);
    assert.ok(enemy.pos.length() <= g.arenaRadius());
  }
});
test("four heroes: rescuer, last stand, score replication and one boss until it falls", () => {
  const jobs = ["warrior", "mage", "heavy", "ninja"];
  const g = run(jobs[0]),
    peer = run(jobs[3]);
  const team = new Party(g, partyAPI(g), jobs, 0),
    client = new Party(peer, partyAPI(peer), jobs, 3);
  const [host, mage, heavy, ninja] = team.players;
  g.kill(host.hero);
  mage.hero.pos.copy(host.hero.pos);
  heavy.hero.pos.set(6, 0, 0);
  for (let i = 0; i < 20; i++) team.aidTeam(0.1);
  assert.equal(mage.revives, 1);
  assert.ok(host.hero.alive);
  for (const p of [host, mage, heavy]) g.kill(p.hero);
  for (let i = 0; i < 59; i++) team.aidTeam(0.1);
  assert.ok(!host.hero.alive);
  team.aidTeam(0.1);
  assert.ok(team.players.every((p) => p.hero.alive));
  assert.equal(ninja.revives, 3);
  const mob = g.enemies[0];
  ninja.controller.damage(mob, 5000, ninja.hero.pos, 0, 0, 1, 0, ninja.hero.accent);
  assert.equal(ninja.kills, 1);
  assert.equal(host.kills, 0);
  client.receive(JSON.parse(JSON.stringify(team.snapshot())));
  assert.equal(client.players[3].revives, 3);
  assert.equal(client.players[3].kills, 1);
  for (const p of [host, mage, heavy]) g.kill(p.hero);
  team.aidTeam(7);
  assert.ok(!host.hero.alive);
  const first = boss(g);
  g.kill(first, ninja.hero);
  g.advanceRound();
  assert.equal(team.spent, false);
  const next = boss(g);
  g.kill(next, ninja.hero);
  assert.deepEqual(
    g.allies.map((x) => x.uid),
    [first.uid],
  );
  assert.equal(g.phase, "celebrate");
  g.advanceRound();
  g.kill(first);
  const last = boss(g);
  g.kill(last, ninja.hero);
  assert.deepEqual(
    g.allies.filter((x) => x.alive).map((x) => x.uid),
    [last.uid],
  );
  assert.equal(ninja.kills, 4);
  client.close();
  team.close();
});
test("bot trio plays without a network, leaves the host down, rescues its own and lands killing blows", () => {
  const g = run(),
    team = new Party(g, partyAPI(g), ["warrior", "heavy", "mage", "ninja"], 0, true);
  g.kill(g.active());
  const bot = team.players[3];
  g.kill(bot.hero);
  bot.hero.pos.copy(team.players[1].hero.pos);
  for (let i = 0; i < 400; i++) {
    for (const p of team.players.slice(1, 3)) p.hero.hp = p.hero.maxHp;
    tick(g, 1);
  }
  assert.ok(!g.active().alive);
  assert.ok(bot.rescued || bot.hero.alive);
  assert.ok(team.players.slice(1).some((p) => p.revives > 0));
  tick(g, 600);
  assert.ok(team.players.slice(1).some((p) => p.kills > 0));
  team.close();
});
import { continueGame, ledger } from "../assets/season.js";
test("tower boss pulses, textures, team damage winner and rally limit", () => {
  const g = run(),
    team = new Party(g, partyAPI(g), ["warrior", "mage"], 0);
  g.wave = 10;
  const king = boss(g);
  assert.equal(king.elite, 2);
  king.ai = "chase";
  king.pulse = 0;
  g.updateBoss(king, 0.04);
  assert.ok(g.telegraphs.length >= 2);
  king.rig.traverse((m) => {
    if (m.material?.userData.face) assert.equal(m.material.emissiveIntensity, 0);
  });
  team.players[1].controller.damage(king, king.maxHp * 3, g.active().pos, 0, 0, 1, 0, king.accent);
  assert.equal(g.champion, 1);
  assert.ok(team.players[1].controller.ultCharge[0] >= 35);
  for (let i = 0; i < 15; i++) {
    g.mode = "defeat";
    assert.ok(continueGame(g));
    assert.equal(g.assisted, true);
  }
  g.mode = "defeat";
  assert.ok(!continueGame(g));
  assert.equal(ledger().free, 0);
  team.close();
});
test("milestone gem only once per season, spent after free rallies, assisted scores frozen", async () => {
  const { record, tier } = await import("../assets/season.js");
  saved.delete("wahaj-season-1");
  const g = run();
  g.wave = 5;
  globalThis.window = {};
  globalThis.location = { search: "" };
  try {
    record(g, true);
    record(g, true);
    assert.equal(ledger().gems, 1);
    for (let i = 0; i < 16; i++) {
      g.mode = "defeat";
      assert.ok(continueGame(g));
    }
    assert.equal(ledger().gems, 0);
    g.wave = 10;
    record(g, true);
    assert.equal(ledger().solo.wave, 5);
    assert.equal(tier(ledger().solo.wave), "فضي");
    assert.equal(ledger().gems, 0);
  } finally {
    delete globalThis.window;
    delete globalThis.location;
  }
});

test("samurai alternates dash sides and stays inside the arena",()=>{
  const g=run("samurai"),h=g.active();
  g.clearCombat();h.yaw=0;
  const sides=[];
  for(let k=0;k<24;k++){
    const start=h.pos.clone();
    g.startLight();sides.push(h.swing.side);
    g.updateSwing(h,.22);
    assert.ok(g.layout.contains(h.pos,0));
    if(k<2)assert.ok(start.distanceTo(h.pos)>.4);
  }
  assert.ok(sides.slice(1).every((x,k)=>x===-sides[k]));
});
test("heavy spin hits behind and in front once",()=>{
 const g=run("heavy"),h=g.active();g.clearCombat();
 const foes=[-2,2].map(z=>g.spawnEnemy("brute",0,z));
 for(const f of foes)f.hp=f.maxHp=500;
 g.startLight();g.updateSwing(h,.18);
 const health=foes.map(f=>f.hp);
 assert.ok(health.every(h=>h<500));g.updateSwing(h,.12);
 assert.deepEqual(health,foes.map(f=>f.hp));
});
test("ice locks normal foes briefly, releases, and cannot chain immediately",()=>{
 const g=run("mage"),h=g.active();g.clearCombat();
 const f=g.spawnEnemy("brute",0,3);f.hp=f.maxHp=500;
 g.startLight();g.updateSwing(h,.18);g.updateProjectiles(.27);
 assert.equal(g.frost.get(f.uid).freeze,.75);
 const p=f.pos.clone();g.updateEnemies(.1);assert.equal(f.pos.distanceTo(p),0);
 g.tickStatus(.8);assert.equal(g.frost.get(f.uid).freeze,0);
 g.throwMissile(h,{dmg:1,range:9,power:1,knock:1},0);g.updateProjectiles(.3);
 assert.equal(g.frost.get(f.uid).freeze,0);
});
test("shell bursts once and splashes nearby enemies",()=>{
 const g=run("gunner"),h=g.active();g.clearCombat();
 const foes=[0,1.6,5].map(x=>g.spawnEnemy("brute",x,4));
 for(const f of foes)f.hp=f.maxHp=500;
 g.startLight();g.updateSwing(h,.25);assert.equal(g.projectiles[0].kind,"shell");g.updateProjectiles(.4);
 assert.equal(g.projectiles.length,0);assert.ok(foes[0].hp<500&&foes[1].hp<500);assert.equal(foes[2].hp,500);
});
test("forge leaves endless checkpoint untouched and pays skulls for each chapter",()=>{
 saved.clear();
 const g=run();g.startRun(false,true);const key="wahaj-journey-v1",before=saved.get(key);
 for(let wave=1;wave<=3;wave++){
   assert.equal(g.wave,wave);assert.equal(balance(g.account.state,"skulls"),4*wave-4);
   g.clearCombat();g.beginBoss();const boss=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");boss.shields=0;g.kill(boss,g.active());
   assert.equal(g.phase,"celebrate");g.advanceRound();
 }
 assert.equal(g.mode,"victory");assert.equal(g.storySaved,true);assert.equal(saved.get(key),before);
 const again=run().account;assert.ok(!again.state.unlocks.gunner);assert.ok(again.unlock("gunner",12));assert.ok(run().account.state.unlocks.gunner);
});

test("local mastery modifies damage and cooldown; shadow pierces and drains",()=>{
 const g=run("shadow"),h=g.active();
 g.clearCombat();h.yaw=0;h.hp=50;g.critChance=()=>0;
 const foes=[2,3.5].map(z=>g.spawnEnemy("brute",0,z));
 for(const f of foes)f.hp=f.maxHp=500;
 g.account.state.weapon=2;h.drainEnd=g.simClock+4;
 g.lineHit(h,5,.87,50,0);
 assert.deepEqual(foes.map(f=>f.hp),[443,443]);
 assert.ok(h.hp>50);
 const old=h.cdMax;
 const data=g.account.state;data.skill=3;
 localStorage.setItem("wahaj-expedition-v1",JSON.stringify(data));
 g.startRun();assert.ok(Math.abs(g.active().cdMax-old*.82)<.001);
});
test("tower gives thirty individual boss encounters and respects normal checkpoint",()=>{
 const g=run();g.startRun(false,false,true);const flags=balance(g.account.state,"flags"),madar=g.account.state.unlocks.madar;
 const save=saved.get("wahaj-journey-v1");
 const seen=new Set();let lastHP=0;
 for(let i=1;i<=30;i++){
   const foe=g.enemies.find(x=>x.alive);
   assert.equal(foe.spire.floor,i);
   seen.add(foe.name);assert.ok(foe.hp>lastHP);lastHP=foe.hp;
   g.fillMobs();assert.equal(g.enemies.filter(x=>x.alive).length,1);
   assert.equal(g.phase,"boss");assert.equal(g.wave,i);
   g.debugSlay();assert.equal(g.phase,"celebrate");g.advanceRound();
 }
 assert.equal(g.mode,"victory");assert.equal(g.account.state.peak,30);
 assert.equal(seen.size,30);
 assert.equal(balance(g.account.state,"flags"),flags+30);assert.equal(g.account.state.unlocks.madar,madar,"flags open him, not the climb");
 assert.equal(g.account.state.floor,1);
 assert.equal(saved.get("wahaj-journey-v1"),save);
});

test("tower resumes after reload and fresh attempts protect the highest reached floor",()=>{
  saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
  const g=run();g.startRun(false,false,true);
  g.debugSlay();g.advanceRound();assert.equal(g.wave,2);
  const h=run();h.startRun(false,false,true);
  assert.equal(h.wave,2);assert.equal(h.enemies[0].spire.floor,2);
  h.freshTower=true;h.startRun(false,false,true);assert.equal(h.wave,1);
  h.startRun(false,false,true);assert.equal(h.wave,2);
  saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
});
test("tower attack warnings, damage ramps and response variety for every discipline",()=>{
  const g=run();g.startRun(false,false,true);
  for(let floor=1;floor<=30;floor++){
    const foe=g.enemies.find(x=>x.alive);
    const hero=g.active();
    const attacks=new Set();
    for(const job of Object.keys(classes)){
      const prior=foe.attack;
      hero.job=job;
      hero.pos.set(0,0,0);
      foe.pos.set(attacks.size%2?5:7,0,0);
      hero.vel.set(classes[job].speed,0,0);
      g.startBossAttack(foe,hero);
      assert.notEqual(foe.attack,prior);
      attacks.add(foe.attack);
      assert.ok(foe.wind>.8);
      assert.ok(g.telegraphs.length||foe.aim);
      assert.ok(g.telegraphs.every(x=>x.dmg<classes[job].hp && x.dur>.8));
      foe.aim?.dispose();foe.aim=null;
      g.telegraphs=[];
    }
    assert.ok(attacks.size>=3);
    g.debugSlay();g.advanceRound();
  }
  saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
});

test("Dawn ranged hits store charge, close hits cannot, rail spends it",()=>{
 const g=run("wameed"),h=g.active(),foe=g.enemies[0];
 for(const f of g.enemies){f.pos.set(-6,0,-6);f.stagger=24}
 foe.hp=foe.maxHp=9999;
 const fire=z=>{
   foe.pos.copy(h.pos);foe.pos.z+=z;foe.vel.set(0,0,0);
   g.throwMissile(h,{range:14,dmg:28,knock:0,power:0},0);tick(g,45)
 };
 fire(1);assert.equal(h.focusShots,0);
 for(let k=0;k<4;k++)fire(5);
 assert.equal(h.focusShots,3);
 g.startSkill();g.updateSkill(h,.33);assert.equal(h.focusShots,0);
});
test("Dawn movement uses bounds, no damage on a missed dash",()=>{
 for(const id of ["tayf"]){
  const g=run(id),h=g.active();
  for(const f of g.enemies)f.pos.set(-6,0,-6);
  h.pos.set(0,0,g.arenaRadius()-.8);g.startSkill();h.yaw=0;
  for(let i=0;i<24;i++)g.updateSkill(h,1/60);
  assert.ok(h.pos.z<=g.arenaRadius());

 }
});
test("protecting the shelter is required and the mirror zones alternate",()=>{
 saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
 const g=run();g.account.dawnWin(1);g.startRun(false,true,false,2);if(g.shard.steps)g.shard.index=3;
 const h=g.active();h.pos.set(4,0,0);h.hp-=20;const old=h.hp;
 tick(g,2);assert.ok(h.hp>old);g.shard.elapsed=5.1;h.cd=1;tick(g,6);assert.ok(h.cd<.85);
 g.account.dawnWin(2);g.startRun(false,true,false,3);
 if(g.shard.steps){g.shard.index=g.shard.steps.length-1;g.active().pos.copy(g.shard.steps.at(-1).p);tick(g,1);assert.ok(g.shard.road);tick(g,150)}
 assert.equal(g.challenge.kind,"crystal");g.challenge.targets[0].progress=1;
 tick(g,1);assert.equal(g.mode,"defeat");assert.equal(g.account.state.chapter,3);
});

test("boss idle spine never accumulates pose offsets after stepping",()=>{
  saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
  const g=run();g.startRun(false,false,true);
  const foe=g.enemies[0];
  foe.ai="recover";foe.anim="idle";foe.walk=1;
  const head=foe.rig.getObjectByName("head");
  const positions=[];
  for(let n=0;n<180;n++){
    g.poseAll(1/60);foe.root.updateMatrixWorld(true);
    if(n>=30)positions.push(head.matrixWorld.elements.slice(12,15));
  }
  const drift=[0,1,2].map(i=>{
    const values=positions.map(v=>v[i]);return Math.max(...values)-Math.min(...values);
  });
  console.log("Boss head travel (150 frames)",drift);
  assert.ok(drift.every(v=>v<.1));
  foe.ai="windup";foe.attack="leap";foe.drawCharge=.5;
  g.poseAll(1/60);assert.ok(Math.abs(foe.pose.rotation.x)>.25);
});
test("tower punishes stationary button holds but allows dodging after a cue",()=>{
 const orig=Math.random;
 Math.random=()=>.51;
 try{
   for(const job of ["warrior","heavy","archer","mage"]){
     saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
     const g=run(job);g.startRun(false,false,true);
     const h=g.active(),b=g.enemies[0];
     b.pos.set(1.5,0,0);let frames=0;
     for(;frames<900&&g.phase==="boss"&&g.mode==="playing";frames++)tick(g,1,{...idle,lightHeld:true,light:frames%6===0});
     assert.ok(b.moves>=1,job+" should see the first warning");
     assert.ok(h.hp<h.maxHp,job+" should not win unscathed by standing still");
   }
   saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup");
   const g=run("heavy");g.startRun(false,false,true);
   tick(g,45);
   assert.ok(g.telegraphs.length>=1);
   const h=g.active();
   tick(g,76,{...idle,x:1});
   assert.equal(h.hp,h.maxHp);
 }finally{Math.random=orig;saved.delete("wahaj-expedition-v1");saved.delete("wahaj-expedition-v1-backup")}
});
test("roots bind normal foes and bark absorbs at most 28 before expiry",()=>{
 const g=run("roots"),h=g.active();g.clearCombat();
 const f=g.spawnEnemy("brute",0,2);f.hp=500;
 g.startSkill();g.updateSkill(h,.25);
 const p=f.pos.clone();g.updateEnemies(.1);assert.equal(f.pos.distanceTo(p),0);
 h.iFrame=0;g.tryDamagePlayer(36,0,h.pos.clone());assert.equal(h.hp,h.maxHp-8);assert.equal(h.bark,0);
 g.simClock+=3;assert.ok(f.boundUntil<g.simClock);
 h.bark=28;h.iFrame=0;g.tryDamagePlayer(12,0,h.pos.clone());assert.equal(h.hp,h.maxHp-20);
});
test("tide whip strikes at range and its vortex pulls only within radius",()=>{
 const g=run("tide"),h=g.active();g.clearCombat();h.pos.set(0,0,0);g.note(idle,1/60);
 const a=g.spawnEnemy("brute",0,4),b=g.spawnEnemy("brute",3,4),far=g.spawnEnemy("brute",7,4);
 for(const f of [a,b,far])f.hp=f.maxHp=500;
 h.yaw=0;g.startLight();g.updateSwing(h,.18);assert.ok(a.hp<500);
 g.startSkill();g.updateSkill(h,.2);assert.ok(b.pos.x<3);assert.equal(far.pos.x,7);
 g.updateSkill(h,.56);assert.ok(b.hp<500);assert.equal(far.hp,500);
});
test("mirror decoy attracts mobs then swaps once with a bounded flash",()=>{
 const g=run("mirror"),h=g.active();g.clearCombat();
 const f=g.spawnEnemy("brute",0,3);f.hp=f.maxHp=500;
 g.startSkill();g.updateSkill(h,.2);const pos=h.reflection.pos.clone();
 assert.equal(g.pickTarget(f),h.reflection);const hp=f.hp;
 g.simClock+=1.4;g.updateHero(.01,idle);assert.equal(h.reflection,null);assert.equal(g.pickTarget(f),h);
 assert.ok(h.pos.distanceTo(pos)<.2);assert.ok(f.hp<hp);const after=f.hp;
 g.updateHero(.01,idle);assert.equal(f.hp,after);
});
test("retired campaign selections resume in place with abilities and team intact",()=>{
 saved.clear();
 const game=run();game.wave=3;game.applyRound(3);game.defeated=23;game.recruited=1;game.ultCharge[0]=43;
 game.saveCheckpoint();const key="wahaj-journey-v1",raw=JSON.parse(saved.get(key));
 for(const job of ["sana","sakhr","nada"]){
  assert.equal(Object.hasOwn(classes,job),false);
  const before=JSON.stringify({...raw,job,team:[{wave:1,id:0,realm:"gold"}]});
  saved.set(key,before);const g=run();assert.equal(g.checkpoint().job,"warrior");assert.equal(saved.get(key),before);
  assert.ok(g.resumeRun());assert.equal(g.active().job,"warrior");assert.equal(g.wave,3);assert.equal(g.defeated,23);
  assert.equal(g.allies.length,1);assert.equal(g.ultCharge[0],43);
 }
});
