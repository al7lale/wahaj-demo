import test from "node:test";
import assert from "node:assert/strict";
import {run,saved,tick} from "./harness.mjs";
import {bag,deposit} from "../assets/gear.js";
import {classes} from "../assets/embers.js";

test("a solo boss joins in its own body, leaves one chest and cannot pay twice",()=>{
 saved.clear();
 const g=run();g.beginBoss();
 const b=g.enemies.find(f=>f.alive&&f.enemyKind==="boss");
 g.kill(b,g.active());
 assert.ok(!g.enemies.includes(b)&&g.allies.includes(b));
 assert.equal(b.rig.visible,true);assert.equal(b.pose.visible,true);
 assert.equal(g.drops.length,1);assert.equal(g.drops[0].group.name,"loot-chest");
 assert.equal(g.account.mastery("warrior").xp,40);
 const box=g.drops[0];g.active().pos.set(8,0,0);
 tick(g,72);
 assert.equal(g.wave,2);assert.ok(g.legend);assert.equal(g.drops.length,0);
 g.openRelic(box);assert.equal(g.account.mastery("warrior").xp,40);
 assert.equal(b.rig.visible,true);
});
test("sun ward expires, absorbs a limited pool and doesn't make the hero immune",()=>{
 saved.clear();const g=run(),h=g.active();g.startSecond();h.iFrame=0;
 assert.equal(h.sunWard,28);
 const start=h.hp;
 g.tryDamagePlayer(18,0,h.pos.clone());assert.equal(h.hp,start);
 g.tryDamagePlayer(22,0,h.pos.clone());assert.equal(h.hp,start-12);
 h.sunWard=28;h.iFrame=0;g.simClock+=3.1;
 g.tryDamagePlayer(20,0,h.pos.clone());assert.equal(h.hp,start-32);
});
test("plate reduces solo damage without copying attack bonuses",()=>{
 saved.clear();const g=run(),s=g.account.state;
 const p={rank:3,slot:1,set:1,subs:[0,2,3],level:10};
 deposit(s,"warrior",p);bag(s,"warrior").wear[1]=p.id;
 localStorage.setItem("wahaj-expedition-v1",JSON.stringify(s));
 g.startRun();const h=g.active();h.iFrame=0;
 g.tryDamagePlayer(50,0,h.pos.clone());assert.equal(h.maxHp-h.hp,43);assert.ok(!h.bonus);
});
test("mastery is personal, durable, bounded and unavailable to practice farming",()=>{
 saved.clear();const g=run(),a=g.account;
 assert.equal(a.train("warrior"),false);
 g.startRun(true);g.earnTechnique(40);assert.equal(a.mastery("warrior").xp,0);
 g.startRun();const cd=g.active().cdMax;
 for(let i=0;i<10;i++)g.earnTechnique(40);
 for(let i=0;i<5;i++)assert.ok(a.train("warrior"));
 assert.equal(a.train("warrior"),false);
 const next=run();assert.equal(next.active().masteryRank,5);assert.equal(next.account.mastery("ninja").rank,0);
 assert.ok(Math.abs(next.active().cdMax-.85*cd)<.001);
 next.startSecond();assert.equal(next.active().secondCd,7*.85);
});
test("all solo classes: normal, technique and upgraded damage use separate modifiers",()=>{
 for(const job of Object.keys(classes)){
  saved.clear();const g=run(job);g.clearCombat();const h=g.active();g.critChance=()=>0;
  const f=g.spawnEnemy("brute",0,2);f.hp=999;
  function hit(skill){const hp=f.hp;g.damage(f,40,h.pos,0,0,0,0,h.accent,null,true,true,h,skill);return hp-f.hp}
  assert.equal(hit(false),40,job);assert.equal(hit(true),49,job);
  g.wave=3;assert.equal(hit(false),37,job);
  h.masteryRank=5;assert.equal(hit(true),59,job);
 }
});
test("real sword spin and shield bash outdamage an opening attack, then improve with XP",()=>{
 function sample(move,trained){
   saved.clear();const g=run();
   if(trained){g.earnTechnique(40);g.account.train("warrior");g.startRun()}
   const h=g.active();g.clearCombat();h.yaw=0;g.phase="boss";g.critChance=()=>0;
   const f=g.spawnEnemy("brute",0,1.6);f.hp=f.maxHp=500;
   g.updateEnemies=()=>{};
   g[move]();tick(g,32);
   return 500-f.hp;
 }
 const light=sample("startLight",false);
 assert.ok(light>0);
 for(const move of ["startSkill","startSecond"]){
   const normal=sample(move,false),trained=sample(move,true);
   console.log(move,{light,normal,trained});
   assert.ok(normal>light&&trained>normal);
 }
});
