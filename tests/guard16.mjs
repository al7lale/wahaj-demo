import {test} from "node:test";
import assert from "node:assert/strict";
import {run,idle} from "./harness.mjs";
function setup(job){
 const g=run(job),h=g.active();g.clearCombat();g.note(idle,.016);
 h.pos.set(0,0,0);h.iFrame=0;h.yaw=0;
 return [g,h];
}
test("warrior guard only covers an early frontal attack and expires",()=>{
 const [g,h]=setup("warrior");g.startLight();h.yaw=0;
 g.tryDamagePlayer(20,2,{x:0,z:1});assert.equal(h.hp,h.maxHp-10);assert.ok(h.swing);
 h.iFrame=0;g.simClock+=1;g.tryDamagePlayer(20,2,{x:0,z:-1});
 assert.equal(h.hp,h.maxHp-30);assert.equal(h.swing,null);
});
test("heavy takes one reduced hit during overlapping impact and can be hurt again",()=>{
 const [g,h]=setup("heavy");g.startSkill();const p={x:1,z:0};
 g.tryDamagePlayer(20,1,p);g.tryDamagePlayer(20,1,p);assert.equal(h.hp,h.maxHp-11);
 g.updateHero(.26,idle);g.tryDamagePlayer(20,1,p);assert.equal(h.hp,h.maxHp-22);
 const f=g.spawnEnemy("brute",0,5.5),hp=f.hp;g.updateSkill(h,.16);assert.ok(f.hp<hp);
});
test("lancer hits a line, clears the flank on exit without double damage",()=>{
 const [g,h]=setup("lancer");const a=g.spawnEnemy("brute",0,4),b=g.spawnEnemy("brute",-1.8,0);
 a.hp=b.hp=500;g.startSkill();h.yaw=0;g.updateSkill(h,.1);
 const hp=a.hp;assert.ok(hp<500);assert.equal(b.hp,500);
 g.updateSkill(h,.23);assert.ok(b.hp<500);assert.equal(a.hp,hp);assert.equal(h.anim,"idle");
});
test("samurai blade points behind at rest and forward on draw",()=>{
 const [g,h]=setup("samurai");
 const axis=()=>{const blade=h.grip.children[0];return h.pos.clone().set(0,1,0).applyQuaternion(blade.getWorldQuaternion(blade.quaternion.clone())).dot(h.pos.clone().set(0,0,1).applyQuaternion(h.pose.getWorldQuaternion(blade.quaternion.clone())))};
 g.poseAll(.016);assert.ok(axis()<-.6);g.startLight();g.updateSwing(h,h.swing.wind);g.poseAll(.016);assert.ok(axis()>.6)
});
test("timed lance stops one frontal caster bolt and armor only reduces it",()=>{
 for(const job of ["lancer","heavy"]){
  const [g,h]=setup(job);g.startLight();h.yaw=0;
  const orb={pos:h.pos.clone().set(0,1,1),vel:{x:0,z:-8},dmg:20};
  g.interceptBolt(h,orb);assert.equal(h.maxHp-h.hp,job==="lancer"?0:15);
  if(job==="lancer"){g.interceptBolt(h,orb);assert.equal(h.maxHp-h.hp,20)}
 }
});
