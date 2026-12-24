import assert from "node:assert/strict";
import test from "node:test";
import {run,tick,saved} from "./harness.mjs";
import {profile} from "../assets/progression.js";
import {bag,generate} from "../assets/gear.js";
import {readKit} from "../assets/raid.js";
import {strain} from "../assets/duels.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import server from "../coop-server.cjs";
import power from "../power-room.cjs";

const empty=[null,null,null,null];
const roomFor=async(count,n=1)=>{
 const members=["warrior","ninja","mage","heavy"].slice(0,count).map((job,i)=>({
   job,nick:job,start:i?n:31,kit:i?empty:[[3,0,6,2,4,7],null,null,null],
   socket:{readyState:1,bufferedAmount:0,send(payload){this.packet=JSON.parse(payload)}}
 }));
 const r={power:true,members,seed:887};
 await server.start(r);return r;
};
const advance=(r,m)=>{
 const wave=r.game.wave;
 power.command(r,m,{type:"receipt",run:m.run,seq:m.serial});
 power.command(r,m,{type:"advance",wave,kit:m.kit});
};
test("team checkpoint, real equipment modifiers and private delivery streams across a group bonus",async()=>{
 for(const count of [2,3,4]){
  const r=await roomFor(count,11),g=r.game;
  assert.equal(g.wave,11);assert.equal(r.stage.split,false);
  const [a,b]=g.party.players;
  const gearedHP=a.hero.maxHp;
  assert.ok(a.hero.bonus.score>b.hero.bonus.score);
  assert.ok(a.hero.bonus.atk>0&&a.hero.maxHp>a.hero.bare.maxHp);
  assert.equal(a.hero.gearMeshes.length,1);
  for(const p of g.party.players)p.hero.iFrame=80;
  g.trial.encounter.pending=true;
  for(let i=0;i<84;i++)server.update(r);
  const q=g.trial.encounter;assert.ok(q.foe?.alive);
  const frames=r.members.map(m=>m.socket.packet);
  assert.ok(frames.every(f=>f.power.left===frames[0].power.left&&f.units.find(u=>u.prize).hp===q.foe.hp));
  g.kill(q.foe);
  for(const u of g.enemies)if(u.hunter&&u.alive)g.kill(u);
  for(let i=0;i<25&&g.phase==="hunt";i++){g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.node&&!u.hunter))}
  for(let i=0;i<42;i++)server.update(r);
  assert.ok(g.reading&&r.advance);
  for(const m of r.members){
   assert.equal(m.due.filter(d=>d.kind==="bonus").length,1);
   assert.ok(m.due.every(d=>d.kind!=="drop"&&!d.item));
   assert.equal(m.due.at(-1).kind,"clear");
   assert.ok(m.socket.packet.deliveries.every(d=>d.run===m.run));
   for(const other of r.members)if(m!==other)assert.ok(!JSON.stringify(m.socket.packet).includes(other.run));
   power.command(r,m,{type:"advance",wave:11,kit:empty});
   assert.equal(m.next,false);
  }
  a.hero.hp=41;b.hero.hp=b.hero.maxHp*.375;
  r.members[1].kit=r.members[0].kit;
  const prevMax=b.hero.maxHp;
  for(const m of r.members.slice(1))advance(r,m);
  server.update(r);assert.equal(g.wave,11);
  advance(r,r.members[0]);server.update(r);
  assert.equal(g.wave,12);assert.equal(g.reading,false);
  assert.equal(r.stage.shape,"bridge");
  assert.equal(a.hero.maxHp,gearedHP);
  assert.equal(a.hero.hp,41);
  assert.ok(b.hero.maxHp>prevMax);
  assert.equal(b.hero.hp,b.hero.maxHp*.375);
 }
});
test("boss round, timeout, all live players advance even after a disconnect",async()=>{
 const r=await roomFor(3),g=r.game;
 g.clearCombat();g.wave=10;g.killGoal=g.goalFor(10);g.applyRound(10);g.fillMobs();
 g.trial.encounter.pending=true;
 for(let i=0;i<90;i++)server.update(r);
 const q=g.trial.encounter;g.trial.time=q.end;server.update(r);
 assert.equal(q.foe,null);
 while(g.phase==="hunt"){g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.node&&!u.hunter))}
 assert.equal(g.phase,"boss");
 const b=g.enemies.find(x=>x.alive&&x.enemyKind==="boss");
 g.kill(b);for(let i=0;i<42;i++)server.update(r);
 for(const m of r.members){
   assert.equal(m.due.some(d=>d.kind==="bonus"),false);
   assert.ok(m.due.some(d=>d.kind==="boss"));
 }
 for(const {hero} of g.party.players)hero.hp=8;
 r.members[2].socket=null;
 for(const m of r.members.slice(0,2))advance(r,m);
 server.update(r);assert.equal(g.wave,11);
 for(const {hero} of g.party.players)assert.equal(hero.hp,hero.maxHp);
 assert.ok(r.members[2].due.length>0);
});
test("delayed, duplicated and reordered loot, atomic save retry and full bag reserve",()=>{
 let raw,fail=true;
 const store={getItem:()=>raw,setItem:(_,v)=>{if(fail)throw Error();raw=v}};
 const a=profile(store),job="ninja",run="abcdef123456".repeat(2);
 const first={type:"delivery",run,seq:1,wave:10,tier:0,item:generate(2),kind:"bonus"};
 const clear={...first,seq:2,kind:"clear"};
 assert.equal(a.gear(job,first),false);fail=false;
 assert.equal(a.gear(job,clear),false);
 for(let i=0;i<120;i++)assert.ok(a.gear(job,{type:"pickup",item:generate(0)}));
 assert.ok(a.gear(job,first)&&a.gear(job,first)&&a.gear(job,clear));
 const c=profile(store);assert.ok(c.gear(job,first));
 assert.equal(c.state.gems,8);assert.equal(c.state.gear.hunts,1);
 const data=bag(c.state,job);assert.equal(data.checkpoint,11);assert.equal(data.reserve.length,1);
 assert.ok(c.gear(job,{type:"bulk"}));assert.equal(bag(c.state,job).items.length,1);
 assert.equal(bag(c.state,job).items[0].rank,2);
});
test("gear snapshots reject illegal rank, substats, duplicates and levels",()=>{
 for(const row of [[6,1,3,1,2,3],[3,0,5,1,2,1],[1,0,11,4],[2,2,0,8,1],[1,1,4,0],["2",1,0,4,5]])
   assert.equal(readKit([row,null,null,null]),null);
 assert.equal(readKit(empty).power,100);
 assert.ok(readKit([[5,1,3,1,2,3],null,null,null,null]).power>100);
});
test("ten seconds of sustained impacts no longer reset the boss attack loop",()=>{
 saved.clear();
 const g=run();g.clearCombat();g.phase="hunt";g.beginBoss();
 const b=g.enemies.find(x=>x.enemyKind==="boss"),h=g.active();
 b.hp=b.maxHp=h.hp=h.maxHp=1e5;b.pos.set(1.8,0,0);b.yaw=-Math.PI/2;b.ai="chase";
 let tells=0,shift=0;
 for(let i=0;i<600;i++){
   if(i%10===0)g.damage(b,1,h.pos,3,.28,4,0,b.accent,null,true,true);
   tick(g,1);if(g.telegraphs.length)tells++;
   shift=Math.max(shift,Math.abs(b.pos.z));
 }
 assert.ok(b.moves>=2&&tells>0&&shift>.1);
 assert.ok(h.hp<h.maxHp);assert.ok(!(b.stagger>0));
 strain(g,b,100);assert.equal(b.stagger,3);tick(g,200);
 strain(g,b,30);assert.equal(b.gauge,0);
});
test("real bot attackers cannot suppress all retaliation from a bonus boss",()=>{
 saved.clear();const g=run();
 const team=new Party(g,partyAPI(g),["warrior","ninja","mage","heavy"],0,true,false,[],"power1");
 g.trial.encounter.pending=true;tick(g,156);
 const b=g.trial.encounter.foe;assert.ok(b?.alive);
 b.hp=b.maxHp=1e5;
 for(const e of g.enemies)if(e.alive&&e!==b){e.alive=false;e.remove=true}
 g.kills=g.killGoal;
 for(const p of team.players)p.hero.hp=p.hero.maxHp=5000;
 let strikes=0;
 const hit=g.hurtFriend.bind(g);
 g.hurtFriend=(...args)=>{strikes++;return hit(...args)};
 tick(g,900,{x:0,y:0,ult:-1,lightHeld:true});
 assert.ok(b.moves>=2);assert.ok(b.hp<1e5);
 // Bots can dodge or heal. Require an actual contact, not a particular ending HP.
 assert.ok(strikes>0);
 team.close();
});

test("four private saves receive checkpoint and hunter independently, before the intermission; retries cannot duplicate",async()=>{
 for(const wave of [10,20,30,40]){
   const r=await roomFor(4),g=r.game;
   g.clearCombat();g.wave=wave;g.phase="hunt";g.kills=0;g.killGoal=g.goalFor(wave);
   g.boxRandom=()=>0;g.bonusRandom=()=>1;g.applyRound(wave);g.fillMobs();
   const hunter=g.enemies.find(u=>u.hunter);
   assert.ok(hunter?.alive);g.kill(hunter);
   for(let i=0;i<30&&g.phase==="hunt";i++){
     g.fillMobs();g.kill(g.enemies.find(u=>u.alive&&!u.node&&!u.hunter));
   }
   g.kill(g.enemies.find(u=>u.alive&&u.enemyKind==="boss"));
   assert.equal(g.phase,"celebrate");
   for(const m of r.members){
     let raw;
     const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v}};
     const a=profile(storage);
     assert.deepEqual(m.due.map(d=>d.kind),["hunter","boss","clear"]);
     for(const d of [...m.due,...m.due])assert.ok(a.gear(m.job,{...d,type:"delivery"}));
     const s=profile(storage).state,b=bag(s,m.job);
     const rank=wave===10?2:wave===20?3:5;
     assert.deepEqual(b.boxes.map(x=>x.rank),[rank,rank]);
     assert.deepEqual(Object.keys(s.gear.heroes),[m.job]);assert.equal(b.items.length,0);
     assert.ok(a.gear(m.job,{type:"unseal",ids:b.boxes.map(x=>x.id)}));
     assert.deepEqual(bag(a.state,m.job).items.map(x=>x.rank),[rank,rank]);
   }
   g.party.close();
 }
});
