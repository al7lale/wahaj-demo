import { lateIds } from "./realms.js";
import { record } from "./season.js";
import { classes } from "./embers.js";
import { impacts } from "./hype.js";
import { R as Vec, ie as Color } from "./three-runtime.js";
import { missile, palette } from "./arts.js";
import { teamSpec, botPressure } from "./rounds.js";
import { telegraph, readWarning } from "./danger.js";
import { available } from "./progression.js";
import { pays } from "./tokens.js";
import { cues } from "./boss-cues.js";
import { bonds, shroud, validSlot } from "./shadow.js";
import { evolveLook } from "./insignia.js";
import { freeMaterials } from "./steady.js";
import {tr} from "./locale.js";
import { swingFor } from "./combos.js";
import { strokeOf } from "./strokes.js";
import { team } from "./balance.js";
const idle = () => ({ x: 0, y: 0, ult: -1 });
const round = (value) => Math.round(value * 100) / 100;
const point = (p) => [round(p.x), round(p.z)];
const pos = ([x, z]) => new Vec(x, 0, z);
const number = (v) => (Number.isFinite(v) ? v : 0);
const fine = (value) => Math.round(value * 1000) / 1000;
const jobs = new Set(Object.keys(classes));
const orbTones = { foe: new Color("#edff69"), friend: new Color("#65dbff"), bonds: bonds.map((b) => new Color(b.accent)) };
// Seconds a fallen player has to pick a teammate before the healthiest one is handed over.
export const takeoverWait = 2.5;
// One-off screen effects a controller keeps to itself, unless the player is the one steering it.
const feelings = ["hitStop", "shake", "flash", "flare", "hurt", "poke", "slowT"], moods = ["timeScale", "pokeAmp"];
const allowedAnims = new Set(["run", "idle", "attack", "heavy", "skill", "finisher", "hit", "dead", "dodge"]);
export function controls(input) {
  const x = number(input.x),
    y = number(input.y),
    scale = Math.max(1, Math.hypot(x, y));
  return {
    x: x / scale,
    y: y / scale,
    light: !!input.light,
    lightHeld: !!input.lightHeld,
    skill: !!input.skill,
    second: !!input.second,
    dodge: !!input.dodge,
    ult: input.ult === 0 || input.finisher ? 0 : -1,
  };
}

// A controller has its own action timers, charge and effects, but reads the host's current world.
// World-changing kills, recruitment and rewards are resolved only by the host.
function fighter(game, hero) {
  const controller = Object.create(game);
  const ult = classes[hero.job].ult;
  Object.assign(controller, {
    active: () => hero,
    pilot: () => hero,
    heroes: [hero],
    discipline: hero.job,
    activeUlt: ult,
    loadout: [ult],
    ultCharge: [0],
    charge: 0,
    activeSlot: -1,
    stormT: 0,
    stormTick: 0,
    counterTime: 0,
    chainStep: 0,
    chainT: 0,
    chainHold: 0,
    combo: 0,
    buf: null,
    bufT: 0,
    finisherBoom: false,
    caster: null,
    ultHand: undefined,
    rageT: 0,
    buffT: 0,
    eventT: 0,
    perfects: 0,
    meteors: [],
    vortexPos: new Vec(),
    vortex: game.makeVortex(),
    kill: game.kill.bind(game),
    banner: game.banner.bind(game),
    award: game.award.bind(game),
  });
  if (game.authoritative) { controller.legend=null; controller.legendLabel=""; }
  controller.makeMeteors();
  return controller;
}

// Together, because the groups may share a shape or a material. Each is released once.
function disposeEffects(groups) {
  const shapes = new Set();
  for (const group of groups) {
    group.removeFromParent();
    group.traverse((child) => child.geometry && shapes.add(child.geometry));
  }
  for (const shape of shapes) shape.dispose();
  freeMaterials(groups);
}
function unitView(unit) {
  return {
    id: unit.uid,
    kind: unit.enemyKind,
    ...(unit.prize?{prize:true}:{}),
    ...(unit.node?{node:unit.anchor?2:1}:{}),
    ...(unit.master!=null?{master:unit.master,body:unit.originBoss,gauge:unit.gauge,broken:unit.broken,shields:unit.shields,
      title:unit.title,name:unit.name,buried:unit.buried,hover:unit.hover}:{}),
    role: unit.role,hunter:unit.hunter,boxTime:unit.hunter?unit.secondsLeft??20:undefined,veteran:unit.veteran,
    shieldOpen: unit.role==="vanguard"?!unit.badge?.visible:undefined,
    origin: unit.originRealm,
    kit: unit.kit,
    element: unit.element,
    shiny: unit.shiny,
    team: unit.team,
    p: point(unit.pos),
    y: round(unit.yaw),
    h: round(unit.hop),
    hp: unit.hp,
    max: unit.maxHp,
    scale: round(unit.scale),
    anim: unit.anim,
    time: round(unit.animT),
    step: unit.atkStep,
    flash: round(unit.flash),
    alive: unit.alive,
    art: unit.art,
    evolved: unit.evolved,
    ...(unit.enraged?{enraged:true}:{}),
    ...(unit.team==="ally"&&validSlot(unit.shadowSlot)?{shadowSlot:unit.shadowSlot}:{}),
  };
}
function applyUnit(unit, view) {
  const to = pos(view.p);
  if (!unit.goal || unit.pos.distanceTo(to) > 3) unit.pos.copy(to);
  unit.goal = to;
  unit.vel.subVectors(to, unit.pos).multiplyScalar(16);
  unit.yaw = view.y;
  unit.hop = view.h;
  if(view.master!=null){
    unit.rig.visible=!view.buried;
    unit.shields=view.shields;unit.gauge=view.gauge;unit.broken=view.broken;unit.title=view.title;
    unit.name=view.name;unit.hover=view.hover||0;
  }
  unit.enraged = !!view.enraged && view.alive && view.team !== "ally";
  // A fresh blow on the host squeezes the body here too.
  if (unit.kind === "enemy" && view.flash > (unit.flash || 0) + .3) unit.squash = Math.max(unit.squash || 0, .7);
  unit.hp = view.hp;
  unit.maxHp = view.max;
  unit.scale = view.scale;
  if (view.anim === "attack" && (unit.atkStep !== view.step || view.time < unit.animT))
    unit.restartClip = true;
  unit.animT = view.time;
  unit.anim = allowedAnims.has(view.anim) ? view.anim : "idle";
  unit.atkStep = view.step;
  unit.flash = view.flash;
  if(view.hunter)unit.secondsLeft=view.boxTime;
  unit.alive = view.alive;
  unit.art = view.art;
  // Guardians with signs of their own show their second phase here as on the host, also when they arrive already changed.
  if (view.evolved && !unit.evolved && unit.identity?.regal) evolveLook(unit);
  unit.evolved = view.evolved;
  unit.team = view.team;
  // An older host sends no slot. Its guardian still gets the look, in the first colour.
  if (unit.kind === "enemy" && unit.enemyKind === "boss" && view.team === "ally") {
    const slot = validSlot(view.shadowSlot) ? view.shadowSlot : 0;
    if (unit.shadowSlot !== slot) shroud(unit, slot);
  }
}
// A normal strike under way: how far it is, its side and its real timing. The step travels with the pose.
const strikeView = ({ swing }) =>
  swing?.kind === "light" ? { strike: [fine(swing.t), swing.side ?? 1, fine(swing.wind), fine(swing.end)] } : null;
// The same strike on a joined screen, for the pose, the wrist and the blade only. It is marked as already struck,
// so it can never hit, throw or push. An older host sends none and the hero keeps the plain pose.
function applyStrike(hero, view) {
  const s = view.strike;
  if (view.anim !== "attack" || !Array.isArray(s) || s.length !== 4 || !s.every(Number.isFinite) || s[0] < 0 || s[2] <= 0 || s[3] < s[2] || s[3] > 3) {
    hero.swing = null;
    return;
  }
  const [t, side, wind, end] = s;
  let swing = hero.swing;
  if (!swing || swing.step !== view.step || t < swing.heard) {
    swing = hero.swing = swingFor(hero.job, view.step);
    Object.assign(swing, { fx: true, hit: true, second: true, side: side < 0 ? -1 : 1, wind, end });
  }
  swing.heard = t;
  // This screen runs on between two frames. It is never pulled back within one strike.
  swing.t = Math.max(swing.t, t);
}
// What a normal shot needs to shed its trail on a joined screen. An older guest reads only the first four fields.
const shotView = (p) => [p.kind || "orb", point(p.pos), p.friendly,
  ...(p.weapon ? [p.friendly && validSlot(p.bond) ? p.bond : null, p.weapon, point(p.vel), p.accent.getHex()]
    : p.friendly && validSlot(p.bond) ? [p.bond] : [])];
function applyShot(shot, weapon, vel, tint) {
  shot.weapon = strokeOf(weapon)?.shot && Array.isArray(vel) && vel.length === 2 && vel.every((v) => Number.isFinite(v) && Math.abs(v) < 100) ? weapon : null;
  if (!shot.weapon) return;
  shot.pos = shot.mesh.position;
  (shot.vel ??= new Vec()).set(vel[0], 0, vel[1]);
  (shot.accent ??= new Color()).setHex(Number.isInteger(tint) ? tint & 0xffffff : 0xffffff);
  shot.ahead = 0;
}
// Count the current round: the refill happens after winning, never on entry.
export const roundsToHeal = wave => 5 - ((wave - 1) % 5);
// With bots, the player's own fallen hero comes back only after a round whose number divides by five.
export const returnRound = wave => Math.ceil(wave / 5) * 5;
// The power in a frame. An older host does not send it: then it is taken for the hero's own.
function firedArt({ art }, own) {
  if (!Array.isArray(art)) return [own, 0];
  // A power this version has never heard of is shown as a general one, never called by the name of the hero's own.
  return Object.hasOwn(impacts, art[0]) ? [art[0], art[1] === 0 ? 0 : 1] : [own, 1];
}
export class Party {
  survival = 0;
  spent = false;
  // The bot the player is steering while their own hero is down, or null. The player's own slot never changes.
  steer = null;
  waitT = 0;
  free = []; // reused by choices(), which the takeover bar reads every frame
  constructor(game, api, roster, slot, bots = false, replica = false, profiles = [], route = null) {
    this.game = game;
    this.api = api;
    this.slot = slot;
    this.bots = !!bots && !slot && !replica && !game.authoritative;
    this.closed = false;
    this.guest = !!slot || replica;
    // Numbered news from the host. The last few travel in every frame, so a lost frame hides nothing
    // and a repeated one counts once.
    this.cues = { n: 0, list: [] };
    this.fallen = { n: 0, list: [] };
    this.seen = {};
    this.owned = new Map();
    this.marks = new Map();
    this.events = [];
    this.roster = roster;
    this.players = [];
    game.startRun(false,false,false,0,bots||game.authoritative&&!replica?route:null,true);
    if (slot || replica) game.clearCombat();
    game.party = this;
    for (const [index, job] of roster.entries()) {
      const hero = index === slot ? game.active() : api.hero(job, profiles[index]?.girl);
      hero.pos.set([0, 1.9, -1.9, 0][index], 0, index === 3 ? 2.15 : 0);
      hero.name = (bots && index ? tr("بوت ") : "") + (index + 1) + " · " + classes[job].name;
      hero.teammate = index !== slot;
      if(bots&&hero.teammate&&game.trial?.power){game.fitBotGear(hero);hero.hp=hero.maxHp}
      const controller = index === slot ? game : slot || replica ? null : fighter(game, hero);
      this.players.push({
        bot: !!bots && index > 0,
        kills: 0,
        revives: 0,
        aid: 0,
        rescued: false,
        hero,
        controller,
        input: idle(),
        index,
      });
    }
    game.remoteFighters = this.players.filter((player) => player.index !== slot);
    if (!slot && !replica) {
      // startRun spawns before the party exists. Reinforcements use the same cap as later rounds.
      if (game.trial?.power) game.killGoal = game.goalFor(game.wave);
      for (const foe of game.enemies) this.scaleEnemy(foe);
      game.vfx.relay = (...args) => {
        if (this.events.length < 36) this.events.push(args);
      };
      if(!game.trial?.power)game.banner("فريق وهج", "الجولة ١", "تكتمل صحة الفريق بعد كل ٥ جولات", 1.7);
    }
    game.syncHud();
  }
  // The warning before a heavy boss attack. A joined screen starts the rage cue itself, from the boss's own state.
  noteCue(kind, boss) {
    if (this.guest || this.bots || kind === "rage") return;
    this.cues.list.push({ at: this.game.simClock, entry: [++this.cues.n, kind, boss.originBoss ?? 0] });
    if (this.cues.list.length > 4) this.cues.list.shift();
  }
  noteFall(boss) {
    if (this.guest || this.bots) return;
    this.fallen.list.push([++this.fallen.n, boss.originBoss ?? null, boss.master ?? null]);
    if (this.fallen.list.length > 6) this.fallen.list.shift();
  }
  // Entries this screen has not met yet. The first frame only sets the count, also after a reconnect.
  news(key, packet) {
    const n = packet?.n, fresh = [];
    if (!Number.isSafeInteger(n) || n < 0 || !Array.isArray(packet.list) || packet.list.length > 8) return fresh;
    const last = this.seen[key];
    this.seen[key] = Math.max(last ?? 0, n);
    if (last === undefined) return fresh;
    let at = last;
    for (const entry of packet.list)
      if (Array.isArray(entry) && Number.isSafeInteger(entry[0]) && entry[0] > at && entry[0] <= n) {
        at = entry[0];
        fresh.push(entry);
      }
    return fresh;
  }
  // The extra weight of an offline team whose player can take over a bot. Neutral in every online party.
  pressure(wave = this.game.wave) {
    return botPressure(wave, this.bots ? this.players.length - 1 : 0);
  }
  scaleEnemy(foe) {
    // More pursuit and endurance; attack windups stay the same. The challenge has its own, steeper table.
    const allies = this.players.length - 1;
    const boss = foe.enemyKind === "boss";
    const squad = this.game.trial?.power && teamSpec(allies);
    const amount = squad ? (boss ? squad.boss : squad.mob) : 1 + allies * (boss ? team.life.boss : team.life.mob);
    if (!boss) foe.speed *= 1 + team.speed * allies;
    const push = this.pressure();
    foe.hp = foe.maxHp = Math.round(foe.maxHp * amount * (boss ? push.boss : push.mob));
  }
  input(index, input) {
    const player = this.players[index];
    if (!player || !input) return;
    if (
      player.hero.suit === undefined &&
      Number.isSafeInteger(input.suit) &&
      input.suit >= -14 &&
      input.suit <= 1000000
    )
      this.api.dress(player.hero, input.suit);
    const next = controls(input);
    for (const key of ["light", "dodge", "skill", "second"]) next[key] ||= player.input[key];
    if (player.input.ult === 0) next.ult = 0;
    player.input = next;
    player.silence = 0;
  }
  get lead() {
    return this.players[this.steer ?? this.slot];
  }
  isHuman(player) {
    return !player.bot || player.index === this.steer;
  }
  // Offline with bots nobody picks the player's own hero up: it waits for the milestone round.
  waits(player) {
    return this.bots && player.index === this.slot && !player.hero.alive;
  }
  // Is anyone standing whom the player may move? Offline that is their own hero or a bot of a hero they own.
  // Online every living player counts.
  hasControllableSurvivor() {
    return this.players.some((p) => p.hero.alive && (!this.bots || !p.bot || available(this.game, p.hero.job)));
  }
  // Nobody is left to play as. Any rescue under way stops here, so nothing brings the team back behind the end screen.
  surrender() {
    const locked = this.players.some((p) => p.hero.alive);
    this.survival = 0;
    for (const p of this.players) {
      p.aid = 0;
      p.helper = undefined;
    }
    this.letGo();
    this.game.defeatHero(!locked ? "" : tr("لم يبقَ بطل مفتوح تتحكم به"));
  }
  // The milestone round is won. Called right after its boss falls, or its last foe where it has no boss.
  milestone() {
    const player = this.players[this.slot], g = this.game;
    if (!this.waits(player) || g.mode !== "playing" || g.phase !== "celebrate" || g.wave % 5) return false;
    if (g.gauntlet && g.gauntlet.index + 1 < g.gauntlet.total) return false;
    const near = (this.steer != null ? this.lead : this.players.find((p) => p.hero.alive))?.hero.pos;
    this.letGo();
    this.stand(player);
    if (near) {
      player.hero.pos.set(near.x + 1.2, 0, near.z);
      g.clampPos(player.hero.pos, player.hero.radius);
    }
    g.snapCam = true;
    g.vfx.ring(player.hero.pos, player.hero.accent, 0.2, 2.6, 0.5);
    g.vfx.spawnText(player.hero.pos, tr("عاد بطلك!"), "dmg ally-join", 1.6, player.hero);
    g.syncHud();
    return true;
  }
  stand(player) {
    const { hero, controller } = player;
    this.game.resetHero(hero, true);
    hero.iFrame = 1.6;
    player.aid = 0;
    player.rescued = false;
    player.input = idle();
    controller.buf = null;
    controller.chainT = 0;
    controller.chainStep = 0;
  }
  // Teammates the player may take over right now: only bots of heroes they own, only while their own hero is down.
  choices() {
    const g = this.game;
    this.free.length = 0;
    if (this.bots && g.mode === "playing" && g.phase !== "celebrate" && !this.players[this.slot].hero.alive)
      for (const p of this.players) if (p.bot && p.hero.alive && available(g, p.hero.job)) this.free.push(p);
    return this.free;
  }
  suggested(list = this.choices()) {
    const share = (p) => p.hero.hp / Math.max(1, p.hero.maxHp);
    return list.reduce((best, p) => (!best || share(p) > share(best) ? p : best), null);
  }
  take(index) {
    if (index === this.steer) return true;
    const next = this.choices().find((p) => p.index === index);
    if (!next) return false;
    this.letGo();
    this.steer = index;
    const { hero, controller } = next;
    hero.teammate = false;
    hero.steered = true;
    if (!hero.swing && hero.anim !== "skill" && hero.anim !== "finisher") hero.hand = undefined;
    next.input = idle();
    controller.buf = null;
    controller.bufT = 0;
    for (const key of [...feelings, ...moods]) delete controller[key];
    this.game.vfx.ring(hero.pos, hero.accent, 0.2, 2.2, 0.48);
    this.game.syncHud();
    return true;
  }
  // The next living teammate in roster order.
  cycle() {
    const list = this.choices();
    if (!list.length) return false;
    return this.take((list.find((p) => p.index > (this.steer ?? this.slot)) ?? list[0]).index);
  }
  // Back to the player's own slot. The bot keeps its health, cooldowns, charge and gear, and thinks for itself again.
  letGo() {
    this.waitT = 0;
    if (this.steer == null) return;
    const { hero, controller } = this.lead, g = this.game;
    this.feel();
    hero.teammate = true;
    hero.steered = false;
    if (!hero.swing && hero.anim !== "skill" && hero.anim !== "finisher") hero.hand = undefined;
    this.lead.input = idle();
    controller.buf = null;
    controller.bufT = 0;
    this.steer = null;
    g.buf = null;
    g.bufT = 0;
    g.syncHud();
  }
  watchTakeover(real) {
    if (!this.bots) return;
    if (this.players[this.slot].hero.alive) return this.letGo();
    if (this.steer != null) {
      if (this.lead.hero.alive) return;
      this.letGo();
    }
    const list = this.choices();
    if (!list.length || this.game.phase === "celebrate") return;
    this.waitT += real;
    if (this.waitT >= takeoverWait) this.take(this.suggested(list).index);
  }
  // Shakes, freezes and flashes of the steered fighter reach the player's screen.
  feel() {
    if (this.steer == null) return;
    const c = this.lead.controller, g = this.game;
    for (const key of feelings) if (Object.hasOwn(c, key)) {
      g[key] = Math.max(g[key] || 0, c[key] || 0);
      delete c[key];
    }
    for (const key of moods) if (Object.hasOwn(c, key)) {
      g[key] = c[key];
      delete c[key];
    }
  }
  // The same party starts its run again from the first round.
  restart() {
    this.letGo();
    if (!this.bots) return;
    this.survival = 0;
    this.spent = false;
    for (const player of this.players) {
      Object.assign(player, { aid: 0, rescued: false, helper: undefined, input: idle(), cool: 0 });
      if (player.index === this.slot) continue;
      this.game.resetHero(player.hero, true);
      player.hero.pos.set([0, 1.9, -1.9, 0][player.index], 0, player.index === 3 ? 2.15 : 0);
      Object.assign(player.controller, { buf: null, bufT: 0, chainT: 0, chainStep: 0, combo: 0, stormT: 0, activeSlot: -1, ultCharge: [0], charge: 0, rageT: 0 });
      player.controller.vortex.visible = false;
      for (const meteor of player.controller.meteors) meteor.on = meteor.mesh.visible = false;
    }
  }
  botInput(player, dt) {
    const g = this.game,
      h = player.hero,
      c = player.controller;
    const foe = g.nearestFoe(h.pos, 100);
    const down = this.players.find((p) => !p.hero.alive && !p.rescued && !this.waits(p));
    const medic =
      down &&
      this.players
        .filter((p) => p.bot && p.hero.alive && p.index !== this.steer)
        .sort((a, b) => g.dist(a.hero.pos, down.hero.pos) - g.dist(b.hero.pos, down.hero.pos))[0];
    const rescue = medic === player && this.players.filter((p) => p.hero.alive).length > 1;
    const target = rescue ? down.hero : foe;
    if (!target) return idle();
    const dist = g.dist(h.pos, target.pos);
    const ranged = ["mage", "ninja", "archer", "gunner", "wameed", "roots", "watar"].includes(h.job);
    const reach = ranged ? 8.4 : h.job === "lancer" ? 2.7 : 2.15;
    let move = dist > (rescue ? 1.25 : ranged ? 6.3 : 1.85) ? 1 : !rescue && ranged && dist < 3.4 ? -0.8 : 0;
    const attack = !!foe && g.dist(h.pos, foe.pos) < reach;
    player.cool = Math.max(0, (player.cool || 0) - dt);
    const dodge =
      !rescue &&
      !player.cool &&
      g.telegraphs.some((t) => telegraph(t) && !t.done && t.dur - t.t < 0.24 && g.dist(t.pos, h.pos) < t.radius + 0.45);
    if (dodge) {
      move = -1;
      player.cool = 2.4;
    }
    const dx = ((target.pos.x - h.pos.x) * move) / Math.max(0.01, dist),
      dz = ((target.pos.z - h.pos.z) * move) / Math.max(0.01, dist);
    const ready = attack && !h.swing && h.anim !== "skill" && h.anim !== "dodge";
    // Stagger companion skills instead of spending all three bursts on one target.
    const cast = ready && h.cd <= 0 && !rescue && !dodge && !(this.nextBotCast > g.simClock);
    // Hold the second technique for durable enemies or a wounded squad.
    const needAid = h.job==="roots" && this.players.some(p=>p.hero.alive && p.hero.hp<p.hero.maxHp*.7 && g.dist(h.pos,p.hero.pos)<5);
    const second = ready && !cast && !rescue && !dodge && !(h.secondCd>0) && !(this.nextBotCast>g.simClock)
      && (needAid || (h.job!=="roots" && (foe.enemyKind==="boss" || h.hp<h.maxHp*.48) && (h.job!=="tide"||dist<5)));
    if (cast||second) this.nextBotCast = g.simClock + .9;
    return {
      x: (dx - dz) * Math.SQRT1_2,
      y: -(dx + dz) * Math.SQRT1_2,
      dodge,
      light: ready,
      lightHeld: attack,
      skill: cast,
      second,
      ult: ready && c.ultCharge[0] >= 100 && !c.stormT ? 0 : -1,
    };
  }
  rescue(player, helper) {
    if (this.waits(player)) return false;
    const h = player.hero;
    if (player.index === this.slot) this.letGo();
    this.game.resetHero(h, true);
    h.iFrame = 1.6;
    h.hp = Math.ceil(h.maxHp * 0.55);
    player.rescued = true;
    player.aid = 0;
    player.input = idle();
    player.controller.buf = null;
    player.controller.chainT = 0;
    player.controller.chainStep = 0;
    helper.revives++;
    this.game.vfx.ring(h.pos, h.accent, 0.2, 2.2, 0.48);
    return true;
  }
  aidTeam(dt) {
    const g = this.game;
    if (g.mode !== "playing" || g.phase === "celebrate") return;
    if (this.bots && !this.hasControllableSurvivor()) return this.surrender();
    const up = this.players.filter((p) => p.hero.alive);
    if (!up.length) return;
    const fallen = this.players.filter((p) => !p.hero.alive && !this.waits(p));
    if (up.length === 1 && fallen.length && !this.spent) {
      this.survival = Math.min(6, this.survival + dt);
      if (this.survival >= 5.9999) {
        this.spent = true;
        this.survival = 0;
        for (const p of fallen) this.rescue(p, up[0]);
        g.banner("عودة الفريق", up[0].hero.name, "أنقذ جميع رفاقه", 1.4);
      }
      return;
    }
    this.survival = 0;
    for (const p of fallen) {
      if (p.rescued) continue;
      const helper = up.find((a) => g.dist(a.hero.pos, p.hero.pos) < 2.25);
      if (p.helper !== helper?.index) {
        p.aid = 0;
        p.helper = helper?.index;
      }
      if (!helper) continue;
      p.aid += dt;
      if (p.aid >= 1.9999) this.rescue(p, helper);
    }
  }
  step(dt, real, keys = idle()) {
    this.aidTeam(dt);
    this.watchTakeover(real);
    for (const player of this.game.remoteFighters) {
      // An interrupted guest stream must not leave an attack or joystick stuck.
      player.silence = (player.silence ?? 0) + real;
      if (player.silence > 0.55) player.input = idle();
      if (player.index === this.steer) {
        player.input = controls(keys);
        player.silence = 0;
      } else if (player.bot && player.hero.alive) player.input = this.botInput(player, dt);
      const { hero, controller: c, input } = player;
      if (!hero.alive) {
        player.input = idle();
        continue;
      }
      const cd = hero.cd, second = hero.secondCd || 0, storm = c.stormT;
      c.rageT = Math.max(0, c.rageT - real);
      c.tickUltimate(real);
      c.note(input, dt);
      c.updateHero(dt, input);
      c.pullVortex(dt);
      c.tickMeteors(dt);
      // A bot that has just fired a skill or its ultimate says so once. The player's own casts already have their cues.
      if (player.bot && player.index !== this.steer && (hero.cd > cd || (hero.secondCd || 0) > second || c.stormT > storm)) this.game.assistCue(hero);
      player.input = { x: input.x, y: input.y, lightHeld: input.lightHeld, ult: -1 };
    }
  }
  potionDrop(extra, roll = Math.random()) {
    const count = this.game.potions.length;
    if (count >= 2) return null;
    // One shared roll per kill. A critically wounded team gets a small boost, never a guarantee.
    const critical = !count && this.players.some(({hero}) => hero.alive && hero.hp <= hero.maxHp * .25);
    if (roll < (extra ? .08 : .04)) return "power";
    if (roll < (extra ? .28 : .14) + (critical ? .06 : 0)) return "heal";
    return null;
  }
  potionRecipient(item) {
    let best = null;
    for (const player of this.players) {
      const h = player.hero;
      if (!h.alive || this.game.dist(h.pos, item.pos) > 1.8) continue;
      if (item.kind === "power") return player.controller;
      if (h.hp >= h.maxHp) continue;
      if (!best || h.hp / h.maxHp < best.hero.hp / best.hero.maxHp) best = player;
    }
    return best?.controller;
  }
  finishRound(cleared) {
    const full = cleared > 0 && roundsToHeal(cleared) === 1;
    this.revive(full, this.bots && !full);
    return full;
  }
  // `wait` keeps the player's own fallen hero down, and the teammate they are playing in their hands.
  revive(full = true, wait = false) {
    const absent = wait && this.waits(this.players[this.slot]) ? this.players[this.slot] : null;
    if (!absent || !this.lead.hero.alive) this.letGo();
    const up = this.players.filter((p) => p.hero.alive);
    if (up.length === 1 && !this.spent) up[0].revives += this.players.length - 1 - (absent ? 1 : 0);
    this.spent = false;
    this.survival = 0;
    for (const p of this.players) {
      p.aid = 0;
      p.rescued = false;
      p.helper = undefined;
    }
    for (const player of this.players) {
      const h = player.hero;
      if (player === absent) {
        // The body does not follow the team into the next arena.
        h.root.visible = false;
        player.input = idle();
        continue;
      }
      if (!h.alive) {
        this.game.resetHero(h, true);
        // A downed teammate can rejoin, but field rescue still gives more health.
        if (!full) h.hp = Math.ceil(h.maxHp * 0.25);
        player.controller.buf = null;
        player.controller.chainT = 0;
        h.iFrame = 1;
        h.pos.set(player.index * 1.6, 0, 0);
      }
      player.input = idle();
      if (full) h.hp = h.maxHp;
    }
  }
  // Clients receive only positions, combat state and transient visuals, never storage/profile data.
  snapshot() {
    const g = this.game;
    const players = this.players.map(({ hero, controller: c, kills, revives, aid, rescued }) => ({
      kills,
      revives,
      aid: round(aid),
      rescued,
      ...unitView(hero),
      ...strikeView(hero),
      contribution: round(this.players.find((p) => p.hero === hero).contribution || 0),
      suit: hero.suit,
      relic:g.authoritative ? c.legend?.element : undefined,
      rank:g.authoritative ? c.legend?.tier : undefined,
      cd: round(hero.cd),
      secondCd: round(hero.secondCd||0),
      rage: round(c.rageT),
      cdMax: round(hero.cdMax),
      charge: round(c.ultCharge[0]),
      storm: round(c.stormT),
      // Which power it is and from which place, so every screen names the right one.
      art: c.stormT > 0 ? [c.activeUlt, c.activeSlot] : undefined,
      combo: c.combo,
    }));
    return {
      type: "frame",
      assisted: g.assisted,
      champion: g.champion,
      cheer: [this.cheers || 0, this.cheered ?? -1],
      survival: round(this.survival),
      spent: this.spent,
      players,
      wave: g.wave,
      mod: g.roundMod,
      phase: g.phase,
      realm: g.realm,
      eclipse: g.eclipseOn,
      mode: g.mode,
      paused: g.paused,
      goal: g.killGoal,
      kills: g.kills,
      defeated: g.defeated,
      recruited: g.recruited,
      // A weapon is named by each screen in its own language.
      banner: g.hud.banner?.reward ? { ...g.hud.banner, kicker: "", big: "", sub: "" } : g.hud.banner,
      // An old warning is worth nothing: a screen that was away must not hear it late.
      cues: { n: this.cues.n, list: this.cues.list.filter((c) => g.simClock - c.at < 0.8).map((c) => c.entry) },
      fallen: this.fallen,
      end: g.hud.showEnd,
      legend: g.legend?.element,
      tier: g.legend?.tier,
      units: [...g.enemies, ...g.allies].map(unitView),
      events: this.events.splice(0),
      warnings: g.telegraphs
        .map(telegraph)
        .filter((t) => t && !t.done)
        .map((t) => [
          t.owner,
          t.kind,
          point(t.pos),
          point(t.dir),
          t.radius,
          t.length,
          t.width,
          round(t.t / t.dur),
          t.id,
        ]),
      // A guardian's bolt adds its colour slot. Everything else keeps the three fields an older guest knows.
      shots: g.projectiles.map(shotView),
      loot: [
        ...g.potions.map((p) => [p.kind, point(p.pos)]),
        ...g.drops.map((p) => ["legend", point(p.pos)]),
      ],
    };
  }
  receive(frame) {
    const g = this.game,
      me = frame.players[this.slot];
    if (
      !me ||
      frame.players.length !== this.players.length ||
      frame.units.length > 48 ||
      frame.shots.length > 100 ||
      frame.warnings.length > 50 ||
      frame.events.length > 36 ||
      frame.loot.length > 5
    )
      throw Error("Invalid frame");
    if (
      !Number.isSafeInteger(frame.wave) ||
      frame.wave < 1 ||
      (!g.authoritative && frame.wave > g.wave + 1) ||
      (!["mirage", "abyss", "forest", "gold", "snow", "volcano", "desert"].includes(frame.realm) &&
        !(g.authoritative && lateIds.includes(frame.realm)))
    )
      throw Error("Invalid realm");
    for (const view of frame.units.concat(frame.players)) {
      if (
        !Array.isArray(view.p) ||
        view.p.length !== 2 ||
        !view.p.every((v) => Number.isFinite(v) && Math.abs(v) < 1000) ||
        ![view.y, view.scale, view.hp, view.max, view.h, view.time, view.flash].every(Number.isFinite)
      )
        throw Error("Invalid pose");
    }
    if (this.realm !== frame.realm) {
      this.realm = g.realm = frame.realm;
      g.onEclipse(false);
      g.onBiome(g.realm);
    }
    if (this.eclipse !== frame.eclipse) {
      this.eclipse = g.eclipseOn = frame.eclipse;
      g.onEclipse(g.eclipseOn);
    }
    this.survival = number(frame.survival);
    this.spent = !!frame.spent;
    const victory = g.phase !== frame.phase && frame.phase === "celebrate";
    if (frame.wave !== g.wave || frame.mode !== g.mode) g.enrageT = 0;
    const save = frame.wave !== g.wave || victory || frame.mode !== g.mode;
    g.assisted = !!frame.assisted;
    g.champion = frame.champion;
    g.mode = frame.mode === "defeat" ? "defeat" : "playing";
    const bossTurn = g.phase !== frame.phase && (frame.phase==="boss"||frame.phase==="celebrate"&&(!frame.power||g.phase==="boss"));
    if (!frame.power && g.phase !== frame.phase && frame.phase === "celebrate") g.unlockSuit(frame.wave);
    g.phase = frame.phase;
    g.wave = frame.wave;
    g.runBiomes[g.planIndex(g.wave)] = g.realm;
    g.runMods[g.planIndex(g.wave)] = g.roundMod = frame.mod;
    g.kills = frame.kills;
    g.killGoal = frame.goal;
    g.defeated = frame.defeated;
    g.recruited = frame.recruited;
    g.endDelay = frame.end ? 0 : 1;
    this.frozen = frame.paused;
    // The host may go on with this very frame. What it says must not be sent into the closed way out.
    this.api.hearing?.();
    for (const { hero, index } of this.players) {
      const view = frame.players[index];
      Object.assign(this.players[index], {
        kills: number(view.kills),
        contribution: number(view.contribution),
        revives: number(view.revives),
        aid: number(view.aid),
        rescued: !!view.rescued,
      });
      if (
        index !== this.slot &&
        hero.suit === undefined &&
        Number.isSafeInteger(view.suit) &&
        view.suit >= -14 &&
        view.suit <= 1000000
      )
        this.api.dress(hero, view.suit);
      if(g.authoritative && index!==this.slot && view.relic && hero.relic!==view.relic &&
        ["fire","bolt","ice"].includes(view.relic)){
        g.tintHeldWeapon(hero, {element:view.relic});
        hero.relic=view.relic;
      }
      // A teammate's ultimate starts when their storm does.
      const storm = number(view.storm);
      if (index !== this.slot && this.players[index].storm === 0 && storm > 0) g.announceUlt(index, ...firedArt(view, classes[hero.job].ult));
      this.players[index].storm = storm;
      applyStrike(hero, view);
      applyUnit(hero, view);
    }
    for (const [, body, master] of this.news("fallen", frame.fallen)) g.book?.beat({ originBoss: body, master });
    for (const [, kind, body] of this.news("cues", frame.cues))
      if (typeof kind === "string" && Object.hasOwn(cues, kind) && Number.isInteger(body) && body >= 0 && body < 8) g.bossCue({ originBoss: body }, kind);
    if (save&&!frame.power) record(g, victory);
    // The host keeps its own record. A guest is paid here, once for each round it saw being won.
    if (victory && !frame.power && this.greeted && this.paidWave !== frame.wave) {
      this.paidWave = frame.wave;
      g.payTokens(pays.team);
    }
    this.greeted = true;
    g.active().cd = me.cd;
    g.active().secondCd = me.secondCd||0;
    g.active().cdMax = me.cdMax;
    g.rageT = me.rage;
    g.ultCharge[0] = me.charge;
    g.charge = me.charge;
    if (!g.stormT && me.storm > 0) {
      this.api.sound(firedArt(me, g.activeUlt)[0]);
      g.announceUlt(this.slot, ...firedArt(me, g.activeUlt));
    }
    // The voices of this frame, in the order things happened: the ultimates above, a bonus boss, the boss of the round.
    // One frame may hold the end of the first and the arrival of the second. The cheers come after every scream.
    for (const [type] of frame.events) if (type === "laugh" || type === "cry") this.api.bossVoice?.(type === "cry", frame.wave, frame.units);
    if (bossTurn) this.api.bossVoice?.(frame.phase === "celebrate", frame.wave, frame.units);
    // The host says who beat a boss, and only when it was a person. The first frame just sets the count.
    const [count, star] = Array.isArray(frame.cheer) ? frame.cheer : [];
    if (Number.isSafeInteger(count)) {
      if (this.cheers !== undefined && count > this.cheers && this.players[star]) g.cheerFor(star);
      this.cheers = count;
    }
    g.stormT = me.storm;
    g.activeSlot = me.storm > 0 ? 0 : -1;
    g.combo = me.combo;
    const relic = g.authoritative ? me.relic : frame.legend;
    const rank = g.authoritative ? me.rank : frame.tier;
    if (["fire", "bolt", "ice"].includes(relic) &&
        Number.isInteger(rank) && rank>=1 && rank<=12 &&
        (g.legend?.element !== relic || g.legend?.tier !== rank))
      g.equipLegend(relic, rank);
    g.bannerT = 0;
    const [gift, element, tier] = Array.isArray(frame.banner?.reward) ? frame.banner.reward : [];
    if (gift === "legend" && ["fire", "bolt", "ice"].includes(element) && Number.isInteger(tier) && tier >= 1 && tier <= 12) g.legendBanner(element, tier, 1);
    else if (frame.banner) g.banner(frame.banner.kicker, frame.banner.big, frame.banner.sub, 1, frame.banner.icon);
    if (frame.paused) g.banner("الفريق", "توقّف مؤقت", "بانتظار المضيف", 1);
    const keep = new Set();
    g.enemies = [];
    g.allies = [];
    for (const view of frame.units) {
      let unit = this.owned.get(view.id);
      if (!unit) {
        unit = this.api.unit(view);
        this.owned.set(view.id, unit);
      }
      keep.add(view.id);
      if (unit.alive && !view.alive && unit.team === "foe") g.fallEffect(unit);
      const joined=unit.team==="foe"&&view.team==="ally"&&!!unit.goal;
      const angry = !!view.enraged && !unit.enraged && view.alive && view.team !== "ally";
      applyUnit(unit, view);
      if (angry) g.showEnrage(unit);
      if(joined)g.showRecruit(unit);
      if(unit.badge)unit.badge.visible=!view.shieldOpen;
      (view.team === "ally" ? g.allies : g.enemies).push(unit);
    }
    for (const [key, unit] of this.owned)
      if (!keep.has(key)) {
        this.api.dispose(unit);
        this.owned.delete(key);
      }
    // The alert belongs to an enraged enemy. It leaves with the rage, the boss or the boss's side.
    if (g.enrageT > 0 && (g.mode !== "playing" || g.phase === "celebrate" ||
        !g.enemies.some((u) => u.alive && u.enraged && u.team !== "ally"))) g.enrageT = 0;
    const marks = new Set();
    this.incoming=frame.warnings.map(readWarning).filter(Boolean);
    for (const [owner, type, center, dir, radius, length, width, progress, id] of this.incoming) {
      // Rings of one attacker may overlap exactly; an older host sends no number.
      const key = id ?? JSON.stringify([owner, type, center, dir]);
      marks.add(key);
      if (!this.marks.has(key)) {
        const at = pos(center);
        this.marks.set(
          key,
          type === "line"
            ? g.vfx.lineTelegraph(at, pos(dir), length, width, radius)
            : type === "ring"
              ? g.vfx.ringTelegraph(at, radius)
              : g.vfx.circleTelegraph(at, radius, owner),
        );
      }
      this.marks.get(key).set(progress,this.owned.get(owner)?.enemyKind==='boss');
    }
    for (const [key, mark] of this.marks)
      if (!marks.has(key)) {
        mark.dispose();
        this.marks.delete(key);
      }
    const images = frame.shots.concat(frame.loot);
    while (g.projectiles.length > images.length) g.dropOrb(g.projectiles.pop());
    for (const [index, [type, coords, side, slot, weapon, vel, tint]] of images.entries()) {
      // An older host sends no slot, and a wild number means none.
      const friendly = !!side, bond = friendly && validSlot(slot) ? slot : null;
      let shot = g.projectiles[index];
      if (shot && shot.kind === type && (shot.friendly !== friendly || shot.bond !== bond) && type === "orb" && g.vfx.paintOrb) {
        g.vfx.paintOrb(shot.mesh, bond != null ? orbTones.bonds[bond] : friendly ? orbTones.friend : orbTones.foe);
        shot.friendly = friendly;
        shot.bond = bond;
      }
      if (!shot || shot.kind !== type || shot.friendly !== friendly || shot.bond !== bond) {
        if (shot) g.dropOrb(shot);
        const color = {
          legend: "#ffae31",
          heal: "#6eff86",
          power: "#fff46b",
          orb: bond != null ? orbTones.bonds[bond] : friendly ? orbTones.friend : orbTones.foe,
        }[type];
        const mesh = ["star","crystal","pulse","seed","note","arrow","shell"].includes(type) ? missile(type, bond != null ? orbTones.bonds[bond] : undefined) : g.vfx.makeOrb(new Color(color));
        if (type === "legend") mesh.scale.set(1.3, 3, 1.3);
        g.scene.add(mesh);
        shot = g.projectiles[index] = { kind: type, mesh, friendly, bond };
      }
      shot.mesh.position.copy(pos(coords)).setY(type === "heal" || type === "power" ? 0.6 : 1);
      applyShot(shot, weapon, vel, tint);
    }
    for (const [type, origin, detail, yaw, step, arc, range, roll, weapon] of frame.events) {
      const at = pos(origin);
      if (Object.hasOwn(palette, type)) g.vfx.element(type, at, pos(detail));
      else if (type === "slash") g.vfx.slash(at, yaw, new Color(detail), arc, range, step, number(roll), weapon);
      else if(type==="chord")g.stringBeam(at,pos(detail));
      else if(type==="beam")g.beam(at,pos(detail));
      else if(type==="impact")g.vfx.impact(at,detail,yaw,step,arc,range);
      else if (type === "burst") g.vfx.burst(at, new Color(detail), 7, 4);
      else if (type === "wave") g.vfx.shockwave(at, new Color(detail), yaw);
    }
  }
  render(dt) {
    const g = this.game;
    if (this.frozen) dt = 0;
    g.simClock += dt;
    g.tickLines(dt);
    g.hintT = Math.max(0, g.hintT - dt);
    g.cutT = Math.max(0, g.cutT - dt);
    g.enrageT = Math.max(0, g.enrageT - dt);
    g.poseRage(dt);
    g.paintEyes();
    for (const unit of [...this.owned.values(), ...this.players.map((p) => p.hero)]) {
      if(unit.corona)unit.corona.rotation.z+=dt*1.8;
      if (unit.goal) unit.pos.lerp(unit.goal, 1 - Math.exp(-24 * dt));
      if (!unit.alive && unit.kind === "enemy") unit.dying += dt;
      unit.walk += dt * Math.min(9, unit.vel.length());
    }
    for (const { hero } of this.players) if (hero.swing) hero.swing.t = Math.min(hero.swing.end, hero.swing.t + dt);
    for (const shot of g.projectiles) {
      if (!shot.weapon) { shot.mesh.rotation.y += dt * 24; continue; }
      // It flies on between two frames, so its trail is a line and not a row of heaps. A lost frame stops it soon.
      const step = Math.min(dt, Math.max(0, 0.12 - shot.ahead));
      shot.ahead += step;
      shot.mesh.position.addScaledVector(shot.vel, step);
      if (["arrow", "pulse", "seed"].includes(shot.kind)) shot.mesh.rotation.y = Math.atan2(shot.vel.x, shot.vel.z);
      else shot.mesh.rotation.y += dt * 24;
      if (step) g.vfx.wake?.(shot, step);
    }
    const here = g.active().pos;
    g.onGlow(here.x, here.z, g.eclipseOn ? 8 : 0);
    g.poseAll(dt);
    g.syncHud();
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    const g = this.game;
    this.letGo();
    g.active().teammate = false;
    g.active().goal = null;
    if (this.guest) g.active().swing = null;
    g.vfx.relay = null;
    for (const { hero, controller } of g.remoteFighters) {
      this.api.dispose(hero);
      if (controller) disposeEffects([controller.vortex, ...controller.meteors.map((m) => m.mesh)]);
    }
    for (const mark of this.marks.values()) mark.dispose();
    this.marks.clear();
    // The copies a guest drew of the host's world: their bodies, bolts and smoke leave with the party.
    const copies = new Set(this.owned.values()), mine = (unit) => !copies.has(unit);
    for (const unit of copies) this.api.dispose(unit);
    g.enemies = g.enemies.filter(mine);
    g.allies = g.allies.filter(mine);
    this.owned.clear();
    for (const shot of g.projectiles) g.dropOrb(shot);
    g.projectiles = [];
    g.vfx.smoke?.clear?.();
    g.remoteFighters = [];
    g.party = null;
  }
}
export function validRoster(list) {
  return Array.isArray(list) && list.length >= 2 && list.length <= 4 && list.every((job) => jobs.has(job));
}
