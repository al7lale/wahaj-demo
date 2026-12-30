const {test}=require("node:test");
const assert=require("node:assert/strict");
const {start,update,beginStage}=require("../coop-server.cjs");
for (const count of [2,3,4])test(count+" clients, nine layouts and a single shared boss gate",async()=>{
 const room={seed:2026,members:["heavy","warrior","lancer","mage"].slice(0,count).map(job=>({
  job,nick:job,suit:0,socket:{readyState:1,bufferedAmount:0,send(){}}
 }))};
 await start(room);
 const g=room.game;
 const variants=new Set();
 g.wave=2;
 for(const [name,n] of [["shared",5],["teams",1],["individual",4],["rescue",1]]){
  room.weights={[name]:1};
  for(let seed=0;seed<32;seed++){
   room.seed=seed;room.stage=null;
   beginStage(room);
   const s=room.stage;
   if(variants.has(s.variant))continue;
   variants.add(s.variant);
   assert.equal(g.layout.shape,s.shape);
   assert.ok(g.party.players.every(p=>g.layout.contains(p.hero.pos)),s.variant);
   for(const zone of s.zones){
     assert.ok(zone.slots.length>0);
     if(s.variant==="islands"||s.variant==="paths"){
       const goal=zone.goal;
       assert(goal && goal.count===0);
       const pos=g.party.players[zone.slots[0]].hero.pos;
       if(goal.kind==="path")assert(Math.hypot(pos.x-goal.x,pos.z-goal.z)>goal.radius,"no gate on spawn");
       require("../coop-objectives.cjs").advance(zone,g.party.players,room.members);
       assert.equal(zone.goal.count,0,"no automatic progress on spawn");
       assert(g.layout.contains(goal));
       assert(Math.hypot(goal.x-zone.x,goal.z-zone.z)+goal.radius<zone.radius);
     }
     for(let j=0;j<16;j++) assert.ok(g.layout.contains({
       x:zone.x+Math.cos(Math.PI*j/8)*zone.radius,z:zone.z+Math.sin(Math.PI*j/8)*zone.radius
     }),s.variant);
   }
   if(s.variant==="shelter"){
     const hero=g.active();hero.iFrame=0;hero.pos.x=s.shelter.radius+6; // outside, wherever the circle has drifted to
     const hp=hero.hp;s.shelter.warning=.02;update(room);
     assert.ok(hero.hp<hp);
     hero.pos.x=0;
   }
  }
 }
 assert.deepEqual([...variants].sort(),["corners","individual","islands","paths","rescue","shelter","survival","teams","together"]);
 g.beginBoss();g.beginBoss();
 assert.equal(g.enemies.filter(e=>e.enemyKind==="boss"&&e.alive).length,1);
 assert.ok(g.party.players.every(p=>p.hero.pos.length()<3));
 assert.equal(room.stage.zones.length,0);
});
test("dedicated loot goes to the collecting player only, once and in recovered snapshots", async()=>{
 const room={seed:60,members:["warrior","heavy"].map(job=>({job,nick:job,suit:0,
   socket:{readyState:1,bufferedAmount:0,send(){}}}))};
 await start(room);
 const g=room.game;
 const [host,guest]=g.party.players;
 guest.hero.pos.set(-7,0,0);
 g.dropLegend(guest.hero.pos);
 g.updateDrops(.02);
 assert.equal(g.drops.length,0);
 assert.equal(host.controller.legend,null);
 assert.equal(guest.controller.legend.element,"fire");
 const snapshot=g.party.snapshot();
 assert.equal(snapshot.players[0].relic,undefined);
 assert.equal(snapshot.players[1].relic,"fire");
 g.dropLegend(host.hero.pos);
 g.updateDrops(.02);
 g.updateDrops(.02);
 assert.equal(host.controller.legend.element,"bolt");
 assert.equal(guest.controller.legend.element,"fire");
 const fresh=g.party.snapshot();
 assert.equal(fresh.players[1].rank,1);
 assert.equal(fresh.players[0].relic,"bolt");
});
test("server rescue seal charges once per tick, frees everyone and never gates a boss", async()=>{
 const room={seed:13,members:["heavy","lancer","mage"].map(job=>({job,nick:job,suit:0,
   socket:{readyState:1,bufferedAmount:0,send(){}}}))};
 await start(room);
 const g=room.game;
 g.wave=2; room.stage=null;beginStage(room);
 const {seal,zones}=room.stage;
 assert.equal(room.stage.name,"rescue");
 assert(g.layout.contains(seal));
 assert(Math.hypot(seal.x-zones[1].x,seal.z-zones[1].z)+seal.radius<zones[1].radius);
 function place(i,at=seal){
   const h=g.party.players[i].hero;
   h.iFrame=2;h.pos.set(at.x,0,at.z);h.vel.set(0,0,0);
 }
 const saved=room.members[1].socket;
 room.members[1].socket=null;
 place(1);place(2,zones[1]);update(room);
 assert.equal(seal.ticks,0);
 room.members[1].socket=saved;
 for(let n=0;n<seal.required-1;n++){
   place(1);place(2);update(room);
 }
 assert.equal(seal.ticks,44);
 assert.equal(room.stage.joined,false);
 place(1,zones[1]);place(2,zones[1]);update(room);
 assert.equal(seal.ticks,44);
 const alive=g.enemies.filter(e=>e.alive).length;
 place(1);update(room);
 assert.equal(room.stage.unsealed,true);
 assert.equal(room.stage.joined,true);
 assert.equal(room.stage.seal,undefined);
 assert.equal(g.enemies.filter(e=>e.alive).length,alive);
 assert(g.party.players.every(p=>p.hero.pos.length()<2.1));
 room.stage=null;beginStage(room);
 assert(room.stage.seal);
 room.stage.remaining=.01;
 update(room);
 assert(room.stage.joined && !room.stage.seal && !room.stage.unsealed);
 room.stage=null;beginStage(room);
 const sockets=room.members.map(m=>m.socket);
 room.members[1].socket=room.members[2].socket=null;
 update(room);
 assert(room.stage.joined && !room.stage.seal && !room.stage.unsealed);
 room.members.forEach((m,i)=>m.socket=sockets[i]);
 room.stage=null;beginStage(room);
 assert(room.stage.seal);
 g.beginBoss();g.beginBoss();
 assert.equal(room.stage.seal,undefined);
 assert.equal(g.enemies.filter(e=>e.alive && e.enemyKind==="boss").length,1);
});

test("crystal consumes each authoritative strike once, ignoring misses and recovery",()=>{
 const {assign,advance}=require("../coop-objectives.cjs");
 const z={x:-15.75,z:0,radius:4.6,slots:[0]};
 assign(z,"islands",{contains:()=>true});
 const hero={alive:true,pos:{x:0,z:0}};
 const step=()=>advance(z,[{hero}],[{socket:{}}]);
 const swing=()=>({hit:true,t:.12,wind:.1,active:.08});
 hero.swing=swing();step();
 hero.pos=z.goal;step();
 assert.equal(z.goal.count,0);
 hero.swing={...swing(),t:.3};step();
 assert.equal(z.goal.count,0);
 hero.swing=swing();step();step();
 assert.equal(z.goal.count,1);
 hero.swing=swing();step();
 assert(z.open && z.completed==="crystal" && !z.goal);
});
test("paths require ordered crossings and invalid target positions retain combat exits",()=>{
 const {assign,advance}=require("../coop-objectives.cjs");
 const z={x:0,z:-12,radius:5,slots:[1]};
 assign(z,"paths",{contains:p=>p.z< -10});
 assert(!z.goal);
 assign(z,"paths",{contains:()=>true});
 const hero={alive:true,pos:{x:0,z:-9.45}};
 const step=()=>advance(z,[{}, {hero}],[{}, {socket:{}}]);
 step();
 assert.equal(z.goal.count,0);
 hero.pos=z.goal;step();step();
 assert.equal(z.goal.count,1);
 assert(!z.open);
 hero.pos=z.goal;step();
 assert(z.open && z.completed==="path" && !z.goal);
});
