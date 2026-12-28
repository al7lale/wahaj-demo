const { test } = require("node:test");
const assert = require("node:assert/strict");
const { formation, start, update } = require("../coop-server.cjs");

test("separation is seeded, minority and never back-to-back", () => {
  const counts = { shared:0, individual:0, rescue:0, teams:0 };
  let previous;
  for(let wave=1;wave<5001;wave++) {
    const name=formation(123,wave,4,previous);
    assert.equal(name,formation(123,wave,4,previous));
    if(previous?.split) assert.equal(name,"shared");
    previous={split:name!=="shared"};
    counts[name]++;
  }
  console.log("formation distribution including repeat protection",counts);
  assert(counts.shared > 3000 && counts.shared < 4000);
  assert(counts.individual > counts.teams && counts.rescue > 200);
});
for(const count of [1,2,3,4]) test(count+" player accelerated convergence",async()=>{
  let bytes=0;
  const jobs=["heavy","mage","ninja","lancer"];
  const room = { seed:47, members:jobs.slice(0,count).map(job=>({job,nick:job,suit:0,
    socket:{readyState:1,bufferedAmount:0,send:raw=>{ bytes+=Buffer.byteLength(raw); }}})) };
  await start(room);
  const g=room.game;
  const seen=new Set(),late=new Set();
  for(let wave=1;wave<=10;wave++) {
    assert.equal(g.wave,wave);
    seen.add(room.stage.name);
    if(room.stage.split) {
      const assigned=room.stage.zones.flatMap(z=>z.slots);
      assert.equal(new Set(assigned).size,count);
      if(count>1) {
        const player=room.members.at(-1);
        const socket=player.socket;
        player.socket=null;
        update(room);
        player.socket=socket;
      }
      for (const z of room.stage.zones) {
        for(const e of g.enemies) if(e.alive && e.zone===z) g.kill(e,g.active());
        update(room);
      }
      assert(room.stage.joined);
    }
    for(let i=0;i<60 && g.phase==="hunt";i++){g.fillMobs();g.debugSlay();}
    assert.equal(g.phase,"boss");
    assert.equal(room.stage.zones.length,0);
    assert(g.party.players.every(p=>p.hero.pos.length()<3));
    const bosses=g.enemies.filter(e=>e.enemyKind==="boss" && e.alive);
    assert.equal(bosses.length,1);
    if (wave>=6) {
      late.add(g.realm);
      assert.equal(bosses[0].originRealm,g.realm);
      assert.equal(g.challenge,null);
    }
    for(let i=0;i<15;i++) update(room);
    g.kill(bosses[0],g.active());
    for(let i=0;i<70 && g.phase==="celebrate";i++) update(room);
    assert.equal(g.allies.length,1);
  }
  assert.deepEqual([...late].sort(),["castle","cavern","cosmic","ocean","sky"]);
  console.log(count,"players", [...seen], room.tick,"ticks",Math.round(bytes*30/count/room.tick),"JSON bytes/s per client");
  if(count>1) assert(seen.size>1);
});


test("stale input, disconnected host, inactive team, duplicate sequence and lost challenger",async()=>{
  const { EventEmitter } = require("node:events");
  const { hub } = require("../coop-server.cjs");
  const rooms=new Map();
  const receive=hub({rooms,weights:{individual:1}});
  const connect=(msg)=>{
    const c=new EventEmitter();
    Object.assign(c,{readyState:1,bufferedAmount:0,send(){},ping(){},close(){this.emit("close");}});
    receive(c,{coop:1,job:"warrior",...msg},120);
    return c;
  };
  const a=connect({create:true});
  const room=a.room;
  const b=connect({code:room.code});
  clearInterval(room.timer);
  for(const c of [a,b]) receive(c,{type:"ready"},15);
  await new Promise(r=>setImmediate(r));
  assert(room.game);
  const g=room.game;
  const players=g.party.players;
  const hp=players.map(p=>p.hero.hp);
  receive(a,{type:"drawn"},16);
  receive(a,{type:"input",seq:1,keys:{x:1}},70);
  for(let i=0;i<120;i++)update(room);
  assert.equal(room.tick,0);
  assert.deepEqual(players.map(p=>p.hero.hp),hp);
  assert.equal(players[0].input.x,0);
  receive(b,{type:"drawn"},16);
  update(room);
  assert.equal(room.tick,1);
  receive(a,{type:"input",seq:1,keys:{x:100,damage:99999}},120);
  receive(a,{type:"input",seq:1,keys:{x:-1}},75);
  assert.equal(players[0].input.x,1);
  assert.equal(players[0].input.damage,undefined);
  for(let i=0;i<20;i++)update(room);
  assert.equal(players[0].input.x,0);
  g.advanceRound();
  update(room);
  assert.equal(room.stage.zones.length,2);
  const token=a.member.token;
  a.close();
  update(room);
  assert(room.stage.zones[0].open);
  assert(!room.stage.zones[1].open);
  const restored=connect({code:room.code,token});
  assert.equal(room.members[0].socket,restored);
  assert.equal(room.members.length,2);
  for (const p of players) p.hero.iFrame=60;
  for(let i=0;i<850;i++) update(room);
  assert(room.stage.joined);
  assert.equal(room.stage.zones.length,0);
  assert.equal(g.wave,2);
});


test("personal legendary pickup and per-slot snapshot, including a tie", async () => {
  const room = {seed:114, members:["warrior","mage"].map(job=>({job,nick:job,suit:0,socket:{}}))};
  await start(room);
  const g=room.game;
  const [first,second]=g.party.players;
  first.hero.pos.set(0,0,0);
  second.hero.pos.set(6,0,0);
  g.dropLegend(second.hero.pos);
  g.updateDrops(1/30);
  assert.equal(g.drops.length,0);
  assert.deepEqual(g.party.snapshot().players.map(p=>p.relic),[undefined,"fire"]);
  second.hero.pos.copy(first.hero.pos);
  g.dropLegend(first.hero.pos);
  g.updateDrops(1/30);
  assert.equal(g.drops.length,0);
  assert.deepEqual(g.party.snapshot().players.map(p=>[p.relic,p.rank]),[["bolt",1],["fire",1]]);
});


test("unresponsive or disconnected browsers cannot hold the initial ready gate",async()=>{
  const room={starting:true,seed:114,members:["warrior","heavy"].map(job=>({
    job,nick:job,suit:0,socket:{readyState:1,bufferedAmount:0,send(){}}
  }))};
  await start(room);
  assert(room.readyBy>Date.now());
  update(room);
  assert.equal(room.tick,0);
  room.members[0].drawn=true;
  room.members[1].socket=null;
  update(room);
  assert.equal(room.tick,1);
  room.members[1].socket=room.members[0].socket;
  update(room);
  assert.equal(room.tick,2,"a later reconnect must never refreeze the room");
  const other={starting:true,seed:114,members:[{job:"heavy",suit:0,socket:{}}]};
  await start(other);
  other.readyBy=Date.now()-1;
  update(other);
  assert.equal(other.tick,1);
});
