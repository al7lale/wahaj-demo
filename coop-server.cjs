// Node 22.13+ authoritative simulation. Only the browser client ships in assets/.
const { randomBytes, randomInt } = require("node:crypto");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { Wx, partyAPI, ox } = require("./assets/game.js");
const power=require("./power-room.cjs");
const {readKit,checkpoint}=require("./assets/raid.js");
const routes=require("./coop-objectives.cjs");
const { setStage, arenaSpread } = require("./assets/arena.js");
const { Party, controls } = require("./assets/party.js");
const { classes } = require("./assets/embers.js");
const { team } = require("./assets/balance.js");
const { alias } = require("./assets/season.js");
const { M0: Scene, Qe: Group, w_: Loader } = require("./assets/three-runtime.js");
let library;
function preload() {
  globalThis.self ??= globalThis;
  globalThis.createImageBitmap ??= async () => ({ width: 1, height: 1 });
  return library ??= ox(async (file) => {
    const b = await readFile(join(__dirname, "models", file));
    return new Loader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), "");
  });
}

function effects() {
  // Keep combat meshes for the original simulation. Relay transient FX as events.
  const visual = { set() {}, update() {}, dispose() {} };
  const point = (v) => [v.x, v.z];
  return new Proxy({
    makeOrb: () => new Group(),
    slash(p, yaw, color, arc, range, step, roll = 0, weapon = null) { this.relay?.("slash", point(p), color.getHex(), yaw, step, arc, range, roll, weapon); },
    element(kind, p, src) { this.relay?.(kind, point(p), point(src)); },
    shockwave(p, c, radius) { this.relay?.("wave", point(p), c.getHex(), radius); },
    impact(p,a,heavy,kind,tint,weapon){this.relay?.('impact',point(p),a,heavy,kind,tint,weapon)},
    burst(p, c) { this.relay?.("burst", point(p), c.getHex()); },
    relay: null,
  }, { get: (obj, name) => name in obj ? obj[name] : () => visual });
}

const defaults = { shared: 60, individual: 20, teams: 10, rescue: 10 };
function formation(seed, wave, active, previous, weights = defaults) {
  const draw = (s) => {
    let n = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  if (wave === 1 || active < 2 || previous?.split) return "shared";
  let roll = draw(seed + wave) * Object.values(weights).reduce((a, b) => a + b, 0);
  for (const [name, weight] of Object.entries(weights)) {
    if ((roll -= weight) < 0) return name;
  }
  return "shared";
}

function gather(game) {
  const players = game.party.players;
  for (const { hero, index } of players) {
    const angle = index * Math.PI * 2 / players.length;
    hero.pos.set(Math.cos(angle) * 2, 0, Math.sin(angle) * 2);
    hero.vel.set(0, 0, 0);
  }
  for (const ally of game.allies) if (ally.alive) ally.pos.set(0, 0, 0);
  for (const shot of game.projectiles) shot.life = 0;
  for (const warning of game.telegraphs) if (warning) warning.done = true;
}

function beginStage(room) {
  const { game: g, members, seed } = room;
  if(room.power){
    g.allowLandEvent=false;
    room.stage={wave:g.wave,name:"shared",variant:"together",shape:g.layout.shape,
      zones:[],remaining:0,joined:true,split:false};
    return;
  }
  const active = g.party.players.filter(p => members[p.index].socket);
  const name = formation(seed, g.wave, active.length, room.stage, room.weights);
  const stage = room.stage = {
    name, wave: g.wave, seed: (seed + g.wave) >>> 0, split: name !== "shared",
    zones: [], remaining: 0, joined: false,
  };
  const roll = Math.imul(seed ^ g.wave, 0x9e3779b1) >>> 0;
  const variants = {
    shared: ["together","together","together","survival","shelter"],
    individual: ["individual","corners","islands","paths"],
    teams: ["teams"], rescue:["rescue"],
  };
  const options = variants[name];
  stage.variant = g.wave===1 ? "together" : options[roll%options.length];
  g.allowLandEvent=stage.variant==="together";
  stage.shape = ({corners:"corners",islands:"islands",paths:"cross",teams:"bridge"})[stage.variant] || "circle";
  setStage(g,{shape:stage.shape,objective:"hunt"});
  if (!stage.split) {
    if (stage.variant==="survival") {
      stage.remaining=20;
      g.banner("✦","الصمود معًا","اصمدوا ٢٠ ثانية أو اهزموا الموجة",2);
    } else if (stage.variant==="shelter") {
      stage.shelter={x:0,z:0,radius:8*arenaSpread,warning:6};
      g.banner("✦","دائرة الأمان","ابقوا في الدائرة الفيروزية قبل النبضة",3);
    }
    return;
  }
  stage.remaining = 28;
  const count = name === "individual" ? active.length : 2;
  for (let j = 0; j < count; j++) {
    const a = Math.PI / 4 + 2 * j * Math.PI / count;
    const zone = { x: 12 * Math.cos(a), z: 12 * Math.sin(a), radius: count > 2 ? 6 : 8,
      slots: [], left: 0, open: false };
    if (stage.shape==="corners") {
      const k = count===2 ? j*2 : j;
      Object.assign(zone,{x:[9,-9,-9,9][k],z:[9,9,-9,-9][k],radius:5.5});
    }
    if (stage.shape==="islands" || stage.shape==="cross" || stage.shape==="bridge") {
      const k = count===2 ? j*2 : j;
      const reach=stage.shape==="islands"?15.75:12;
      Object.assign(zone,{x:[reach,0,-reach,0][k],z:[0,reach,0,-reach][k],
        radius:stage.shape==="islands"?4.6:5});
    }
    // Zones are drawn on the unit arena and grow with the floor they stand on.
    for (const key of ["x","z","radius"]) zone[key]*=arenaSpread;
    routes.assign(zone,stage.variant,g.layout);
    stage.zones.push(zone);
  }
  active.forEach(({ hero, index }, j) => {
    const z = stage.zones[name === "rescue" ? Number(j !== 0) : j % count];
    // A fixed world-axis offset spawned the western player on the first gate.
    if(z.goal){
      hero.pos.set(z.x,0,z.z);
      hero.vel.set(0,0,0);
    }else hero.pos.set(z.x - 1.6, 0, z.z + z.slots.length * 1.5 - 0.75);
    z.slots.push(index);
  });
  g.enemies.filter(e => e.alive).forEach((foe, i) => {
    const z = stage.zones[i % count];
    foe.pos.set(z.x + 2.4, 0, z.z + 1.7 * z.left++ - 1.5);
    foe.zone = z;
    // Individual encounters should not have the HP of a full-party monster.
    foe.hp = foe.maxHp = Math.ceil(foe.hp * (1 + (z.slots.length - 1) * team.server.mob) /
      (1 + (active.length - 1) * team.server.mob));
  });
  if(name==="rescue") {
    // Only the support party can charge the seal. The isolated hero keeps
    // fighting. Opening the route never grants kills, loot or a resurrection.
    const support=stage.zones[1];
    stage.seal={x:support.x+2.35,z:support.z+2.35,radius:2.25,ticks:0,required:45};
  }
  const label={rescue:"إنقاذ",teams:"فريقان",corners:"الزوايا",islands:"الجزر",paths:"الممرات"};
  const hint=stage.variant==="islands" ? "هاجم مرتين داخل الحلقة أو اهزم الوحوش" :
    stage.variant==="paths" ? "اعبر الحلقتين بالترتيب أو اهزم الوحوش" : "اهزم وحوشك ثم ساعد رفاقك";
  g.banner("✦ " + count, label[stage.variant] || "تحدّي الدوائر",hint,2);
}

function contain(pos, zone) {
  const dx = pos.x - zone.x, dz = pos.z - zone.z;
  const scale = (zone.radius - .45) / Math.hypot(dx, dz);
  if (scale < 1) {
    pos.x = zone.x + dx * scale;
    pos.z = zone.z + dz * scale;
  }
}

function stepStage(room, dt) {
  const { game: g, stage, members } = room;
  if (stage.wave !== g.wave) return beginStage(room);
  if (stage.joined || g.phase !== "hunt" || g.mode!=="playing") return;
  if (!stage.split) {
    if (stage.variant==="survival") {
      stage.remaining=Math.max(0,stage.remaining-dt);
      if (!stage.remaining) g.beginBoss();
    }
    const safe=stage.shelter;
    if (safe) {
      // The center moves under 1.4 units/s. It always contains the origin.
      const t=room.tick/30;
      safe.x=+((Math.cos(t*.23)*5)).toFixed(2);
      safe.z=+((Math.sin(t*.23)*5)).toFixed(2);
      safe.warning-=dt;
      if (safe.warning<=0) {
        safe.warning=6;
        for(const {hero} of g.party.players) {
          if(hero.alive && Math.hypot(hero.pos.x-safe.x,hero.pos.z-safe.z)>safe.radius)
            g.hurtFriend(hero,g.threat(5),0,hero.pos.clone().set(safe.x,0,safe.z));
        }
      }
    }
    return;
  }
  stage.remaining = Math.max(0, stage.remaining - dt);
  const players = g.party.players;
  for (const z of stage.zones) {
    z.left = g.enemies.filter(e => e.alive && e.zone === z).length;
    z.open ||= !z.left || !z.slots.some(i => members[i].socket && players[i].hero.alive);
    if (!z.open)routes.advance(z,players,members);
    if(z.open && z.goal)delete z.goal;
    if (!z.open) {
      for (const i of z.slots) contain(players[i].hero.pos, z);
      for (const e of g.enemies) if (e.zone === z && e.alive) contain(e.pos, z);
    }
  }
  if(stage.seal) {
    const seal=stage.seal, [isolated,support]=stage.zones;
    const charging=support.slots.some(i=>{
      const h=players[i].hero;
      return members[i].socket && h.alive &&
        Math.hypot(h.pos.x-seal.x,h.pos.z-seal.z)<=seal.radius;
    });
    if(charging)seal.ticks++;
    if(seal.ticks>=seal.required) {
      isolated.open=support.open=true;
      stage.unsealed=true;
    }
    if(support.open)isolated.open=true;
  }
  if (!stage.remaining || stage.zones.every(z => z.open)) {
    stage.joined = true;
    delete stage.seal;
    stage.zones = [];
    gather(g);
    g.banner("✦", "التقاء الفريق", "أكملوا القتال معًا", 1.5);
  }
}

async function start(room) {
  const lib = await preload();
  if (room.closed || room.members.some(m => !m.socket)) return;
  const g = room.game = new Wx(new Scene(), effects(), lib);
  g.authoritative = true;
  g.discipline = room.members[0].job;
  g.arenaSize = "large";
  g.progress.suit = room.members[0].suit;
  g.avatarIndex = room.members[0].girl ? 2 : 0;
  g.nextRunSeed = room.seed;
  const route=room.power?power.prepare(room,g):null;
  const party = new Party(g, partyAPI(g), room.members.map(m => m.job), 0, false, false, room.members,route);
  if(room.power)power.equip(room);
  for (const p of party.players) {
    const m = room.members[p.index];
    p.hero.name = m.nick;
    if (p.index) party.api.dress(p.hero, m.suit);
  }
  party.scaleEnemy = foe => {
    const count = room.members.filter(m => m.socket).length;
    foe.hp = foe.maxHp = Math.round(foe.maxHp * (1 + Math.max(0, count - 1) *
      (foe.enemyKind === "boss" ? team.server.boss : team.server.mob)));
  };
  // Keep the normal kill goal but stop replenishment inside locked challenges.
  const fill = g.fillMobs.bind(g), boss = g.beginBoss.bind(g);
  g.fillMobs = () => {
    if (room.stage?.wave === g.wave && room.stage.split && !room.stage.joined) return;
    fill();
  };
  if(!room.power)g.beginBoss = () => {
    if (g.phase !== "hunt") return;
    room.stage.zones = [];
    delete room.stage.shelter;
    delete room.stage.seal;
    room.stage.joined = true;
    gather(g);
    boss();
  };
  beginStage(room);
  room.tick = 0;
  // Only socket-backed rooms wait for a browser paint. Direct simulations
  // never enter the lobby. A missing browser cannot hold up the first wave.
  if (room.starting) {
    room.readyBy=Date.now()+12000;
    room.previewTicks=0;
  }
  for (const m of room.members) welcome(room, m);
}

function update(room) {
  const { game: g, members } = room;
  if (room.readyBy) {
    if (Date.now()<room.readyBy && members.some(m=>m.socket && !m.drawn)) {
      if (room.previewTicks++%6===0) broadcast(room);
      return;
    }
    room.readyBy=0;
  }
  if(room.power)power.step(room);
  const dt = 1 / 30;
  const host = g.party.players[0];
  host.silence = (host.silence || 0) + dt;
  if (host.silence > .55) host.input = controls({});
  g.hitStop = Math.max(0, g.hitStop - dt);
  g.update(g.hitStop ? 0 : dt * g.timeScale, dt, host.input);
  if (!g.hitStop) host.input = controls({ x: host.input.x, y: host.input.y, lightHeld: host.input.lightHeld });
  stepStage(room, dt);
  if (++room.tick % 2) return;
  broadcast(room);
}

function broadcast(room) {
  const {game:g,members}=room;
  const frame = g.party.snapshot();
  if (room.readyBy) frame.preparing=true;
  frame.tick = room.tick;
  frame.stage = room.stage;
  frame.connected = members.map(m => !!m.socket);
  frame.loot = frame.loot.slice(0, 5);
  if(room.power)power.enrich(room,frame);
  const raw = room.power?null:JSON.stringify(frame);
  for (const { socket,due } of members) {
    if (socket?.readyState === 1 && socket.bufferedAmount < 65536)
      socket.send(raw??JSON.stringify({...frame,deliveries:due.slice(0,12)}));
  }
}

function send(socket, packet) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(packet));
}
function welcome(room, member) {
  send(member.socket, {
    type: room.game ? "play" : "lobby", code: room.code, token: member.token,
    slot: room.members.indexOf(member),
    ...(room.power?{power:true,start:Math.min(...room.members.map(m=>m.start)),run:member.run}:{}),
    roster: room.members.map(({ job, nick, ready, girl }) => ({ job, nick, ready, girl })),
  });
}
function lobby(room) {
  for (const m of room.members) welcome(room, m);
}

function hub({ minPlayers = 1, weights = defaults, rooms = new Map(), makeSeed = () => randomInt(2 ** 32) } = {}) {
  function destroy(room) {
    clearInterval(room.timer);
    room.closed = true;
    rooms.delete(room.code);
    for (const m of room.members) {
      send(m.socket, { type: "ended" });
      m.socket?.close();
    }
  }
  function create(powerMode) {
    let code;
    do {
      code = Array.from(randomBytes(8), n => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]).join("");
    } while (rooms.has(code));
    const room = { code, power:powerMode, members: [], weights, seed: makeSeed(), last: Date.now(), heartbeat: 0 };
    rooms.set(code, room);
    room.timer = setInterval(() => {
      const now = Date.now();
      if (++room.heartbeat >= 150) {
        room.heartbeat = 0;
        for (const { socket } of room.members) if (socket) {
          if (socket.unresponsive) socket.terminate();
          else { socket.unresponsive = true; socket.ping(); }
        }
      }
      if (!room.members.some(m => m.socket)) {
        if (!room.game || now - room.last > 60000) destroy(room);
        return;
      }
      room.last = now;
      if (!room.game) return;
      try { update(room); }
      catch (err) {
        console.error("Co-op simulation stopped", err);
        destroy(room);
      }
    }, 1000 / 30);
    room.timer.unref();
    return room;
  }
  return (socket, msg, size) => {
    const reject = () => {
      send(socket, { type: "ended" });
      socket.close();
    };
    if (socket.readyState !== 1 || size > 1024) return reject();
    const second = Math.floor(Date.now() / 1000);
    if (socket.window !== second) { socket.window = second; socket.count = 0; }
    if (++socket.count > 90) return socket.close();
    if (!socket.room) {
      if (msg.coop !== 1 || typeof msg.job !== "string" || !Object.hasOwn(classes, msg.job)) return reject();
      if (msg.create && (rooms.size >= 32 || msg.token)) return reject();
      const room = msg.create ? create(msg.power===true) : rooms.get(msg.code);
      if (!room) return reject();
      let m;
      if (msg.token) {
        m = room.members.find(m => m.token === msg.token);
        if (!m || !room.game) return reject();
        m.socket?.terminate();
      } else {
        if (room.game || room.starting || room.members.length >= 4) return reject();
        if(room.power&&!readKit(msg.kit))return reject();
        m = { ...(room.power?{kit:msg.kit,floors:msg.floors,start:checkpoint(msg.start)}:{}),job: msg.job, nick: alias(msg.nick) || classes[msg.job].name, girl: !!msg.girl,
          token: randomBytes(24).toString("hex"), ready: false, seq: -1,
          suit: Number.isSafeInteger(msg.suit) && msg.suit >= -6 && msg.suit <= 1000000 ? msg.suit : 0 };
        room.members.push(m);
      }
      socket.room = room;
      socket.member = m;
      m.seq = -1;
      m.socket = socket;
      socket.on("pong", () => { socket.unresponsive = false; });
      socket.on("close", () => {
        if (m.socket !== socket || room.closed) return;
        m.socket = null;
        if (!room.game) {
          room.members.splice(room.members.indexOf(m), 1);
          lobby(room);
        } else room.game.party.players[room.members.indexOf(m)].input = controls({});
      });
      if (room.game) welcome(room, m);
      else lobby(room);
      return;
    }
    const { room, member } = socket;
    if (member.socket !== socket || room.closed) return;
    if (msg.type === "leave") {
      member.token = null;
      return socket.close();
    }
    if (room.game) {
      if (room.readyBy) {
        if (msg.type==="drawn") member.drawn=true;
        return;
      }
      if(room.power&&msg.type!=="input")return power.command(room,member,msg);
      if (msg.type !== "input" || !Number.isSafeInteger(msg.seq) || msg.seq <= member.seq ||
          typeof msg.keys !== "object" || !msg.keys) return;
      member.seq = msg.seq;
      room.game.party.input(room.members.indexOf(member), controls(msg.keys));
    } else if (msg.type === "ready" && !room.starting) {
      if(room.members.length < minPlayers)return;
      member.ready = true;
      lobby(room);
      if (room.members.every(m => m.ready)) {
        room.starting = true;
        start(room).catch(err => { console.error("Could not start co-op", err); destroy(room); });
      }
    }
  };
}
module.exports = { hub, start, update, formation, beginStage };

