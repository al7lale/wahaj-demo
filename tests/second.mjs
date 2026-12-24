import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,idle} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {secondSkills,castSecond} from "../assets/second.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";

function arena(job,points=[[0,3]]) {
 const g=run(job),h=g.active();
 g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=()=>{};g.critChance=()=>0;
 h.pos.set(0,0,0);g.note(idle,.016);
 const foes=points.map(([x,z])=>{
  const f=g.spawnEnemy("brute",x,z);
  f.hp=f.maxHp=999;return f;
 });
 return {g,h,foes};
}

test("all disciplines have two named techniques with distinctive glyphs",()=>{
 assert.deepEqual(Object.keys(secondSkills).sort(),Object.keys(classes).sort());
 const arts=Object.values(secondSkills);
 for(const key of ["icon","ar","en","hintAr","hintEn"])assert.equal(new Set(arts.map(a=>a[key])).size,arts.length);
 for(const [id,a] of Object.entries(secondSkills)){
  assert(a.cd>=5&&a.cd<=10);assert.notEqual(a.ar,classes[id].skill);
  assert(!Object.values(classes).some(x=>x.icon===a.icon));
 }
});

for(const job of Object.keys(classes))test(job+" secondary uses its own cooldown, damages a foe and recovers",()=>{
 const {g,h,foes:[f]}=arena(job);
 h.cd=3;
 tick(g,1,{...idle,second:true});
 const cd=h.secondCd;
 assert(cd>secondSkills[job].cd-.1 && cd<=secondSkills[job].cd);
 assert(h.cd>0 && h.cd<3);
 tick(g,130); // Wait out ongoing effects like Ember fist before checking a rejected repeat.
 assert(f.hp<999 && f.hp>880);
 assert(!h.swing);assert(Number.isFinite(h.pos.x+h.pos.z));
 const hp=f.hp;
 g.startSecond();tick(g,12);
 assert.equal(f.hp,hp);assert(h.secondCd>0&&h.secondCd<cd);
});

test("cannot spend an out-of-range strike or cast during a hit",()=>{
 const {g,h,foes:[outside]}=arena("archer");
 outside.pos.set(0,0,16); // Normal spawning clamps positions to this arena's rim.
 assert(!castSecond(g,h));g.startSecond();assert(!h.secondCd);
 const f=g.spawnEnemy("brute",0,4);
 h.anim="hit";assert(!castSecond(g,h));h.anim="idle";
 f.team="ally";assert(!castSecond(g,h));
});

test("shatter rewards frozen targets and applies chill only to thawed neighbours",()=>{
 const {g,h,foes:[cold,warm,ally]}=arena("mage",[[0,3],[1,3],[-1,3]]);
 g.frost.set(cold.uid,{t:2,freeze:.4,stacks:1});ally.team="ally";
 castSecond(g,h);assert(cold.hp<warm.hp);assert(g.chill.has(warm.uid));assert(!g.chill.has(cold.uid));assert.equal(ally.hp,999);
});

test("hook draws an enemy but will not drag bosses across the map",()=>{
 for(const boss of [true,false]){
  const {g,h,foes:[near,far]}=arena("lancer",[[0,2],[0,7]]);
  if(boss)far.enemyKind="boss";
  castSecond(g,h);assert.equal(near.hp,999);assert(far.hp<999);
  assert.equal(far.vel.z<0,!boss);
 }
});

test("charge relay visits each target once, electricity cannot jump a large gap",()=>{
 const {g,h,foes:[a,b,c]}=arena("wameed",[[0,3],[0,5],[0,-7]]);
 castSecond(g,h);assert.equal(h.focusShots,2);assert(a.hp<b.hp);assert.equal(c.hp,999);
});

test("breaker only removes nearby hostile bolts and does not remove allied stars",()=>{
 const {g,h}=arena("tide");
 g.launch(h.pos,h.pos.clone().setZ(1),10,800);
 g.launch(h.pos.clone().setZ(7),h.pos.clone().setZ(1),10,801);
 g.launch(h.pos,h.pos.clone().setZ(1),10,802);
 g.projectiles.at(-1).friendly=true;
 castSecond(g,h);assert.deepEqual(g.projectiles.map(x=>x.owner),[801,802]);
});

test("a finisher refunds blink only on an actual kill",()=>{
 const {g,h,foes:[a,b]}=arena("tayf",[[0,3],[2,3]]);
 h.cd=4;b.hp=12;castSecond(g,h);assert.equal(a.hp,999);assert(!b.alive);assert.equal(h.cd,0);
});

test("support reaches eligible players from the remote controller, with no resurrection",()=>{
 const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","roots","watar","mage"],0,false);
 const [a,b,c,d]=party.players;
 g.clearCombat();
 for(const player of party.players){player.hero.hp=50;player.hero.cd=4}
 d.hero.alive=false;d.hero.hp=0;
 const f=g.spawnEnemy("brute",0,2);f.boundUntil=g.simClock+2;
 b.controller.startSecond();c.controller.startSecond();
 assert.equal(a.hero.hp,62);assert.equal(a.hero.cd,2.2);assert.equal(d.hero.hp,0);assert.equal(d.hero.cd,4);
 assert.equal(b.hero.secondCd,10);assert.equal(c.hero.secondCd,9);
 assert(party.snapshot().events.some(e=>e[0]==="chord"));
 party.close();
});

test("a remote marksman cannot cross a closed zone and sends one beam when reunited",()=>{
 const g=run("heavy");
 g.authoritative=true;
 const party=new Party(g,partyAPI(g),["heavy","archer"],0,false);
 const [,b]=party.players;
 g.clearCombat();
 const target=g.spawnEnemy("brute",1,4);target.zone={slots:[0],open:false};
 b.controller.startSecond();assert(!b.hero.secondCd);
 target.zone.open=true;b.controller.startSecond();
 const frame=party.snapshot();
 assert.equal(frame.players[1].secondCd,secondSkills.archer.cd);
 assert.equal(frame.players[0].secondCd,0);
 assert.equal(frame.events.filter(e=>e[0]==="beam").length,1);
 party.close();
});

test("orbit rewards spacing, the close hit pushes harder",()=>{
 const {g,h,foes:[close,far]}=arena("madar",[[0,2],[0,5]]);
 castSecond(g,h);
 assert(close.hp>far.hp);assert(close.vel.z>far.vel.z);
});

test("the mirror beam uses a live echo but ignores an echo from another wave",()=>{
 const damage=(advance)=>{
  const {g,h,foes:[f]}=arena("mirror");
  h.reflection={pos:h.pos.clone().setX(3),wave:g.wave+advance,until:g.simClock+1};
  castSecond(g,h);return 999-f.hp;
 };
 assert(damage(0)>damage(1));
});

test("soul toll heals proportionally to wound and cannot exceed maximum health",()=>{
 const siphon=(health,lost=15)=>{
  const {g,h,foes:[f]}=arena("shadow");
  f.hp=health;h.hp=h.maxHp-lost;castSecond(g,h);return h.hp-h.maxHp+lost;
 };
 assert.equal(siphon(888),5);assert.equal(siphon(220),12);assert.equal(siphon(220,2),2);
});

test("ninjas throw a real projectile fan and roll back inside the playable area",()=>{
 const {g,h}=arena("ninja");
 h.pos.z=-g.arenaRadius()+.4;
 castSecond(g,h);
 assert.equal(new Set(g.projectiles.map(s=>s.vel.x)).size,5);
 assert(Math.hypot(h.pos.x,h.pos.z)<=g.arenaRadius());
});

test("dragon fire expires and leaves no repeating hit",()=>{
 const {g,h,foes:[f]}=arena("dragon");
 castSecond(g,h);const hit=f.hp;assert(g.burn.has(f.uid));
 tick(g,145);assert(f.hp<hit);const end=f.hp;
 tick(g,120);assert.equal(end,f.hp);assert(!g.burn.has(f.uid));
});
