import {test} from 'node:test';
import assert from 'node:assert/strict';
import {run,tick,idle} from './harness.mjs';

function encounter(job){
 const g=run(job), h=g.active();g.clearCombat();g.fillMobs=()=>{};
 h.pos.set(0,0,0);h.iFrame=0;g.note(idle,.016);g.critChance=()=>0;
 const foe=g.spawnEnemy("brute",0,4);
 foe.hp=foe.maxHp=800;
 tick(g,10);assert.ok(foe.pos.z<4&&foe.vel.length()>0);
 return {g,h,foe};
}
// An incoming bolt from outside the control area tests interruption and armor.
function incoming(g,h){
 const p=h.pos.clone();p.x+=1;
 g.launch(p,h.pos.clone().sub(p),20,"caster");tick(g,6);
}
test("live chase halts in ice, enemy thaws and pursues again",()=>{
 const {g,h,foe}=encounter("mage");
 g.startLight();tick(g,30);assert.ok(g.frost.get(foe.uid)?.freeze>0);
 const p=foe.pos.clone();tick(g,18);assert.ok(foe.pos.distanceTo(p)<.001);
 tick(g,95);assert.ok(!g.frost.get(foe.uid)?.freeze);assert.ok(foe.pos.distanceTo(h.pos)<p.distanceTo(h.pos)-.25);
});
test("living roots halt a pursuer while bark absorbs a projectile then expires",()=>{
 const {g,h,foe}=encounter("roots");g.startSkill();tick(g,20);
 assert.ok(foe.boundUntil>g.simClock);const p=foe.pos.clone(), hp=h.hp;
 incoming(g,h);tick(g,25);assert.equal(h.hp,hp);assert.equal(h.bark,8);assert.ok(foe.pos.distanceTo(p)<.001);
 tick(g,175);assert.ok(foe.pos.distanceTo(h.pos)<p.distanceTo(h.pos)-.25);
 assert.ok(h.barkEnd<g.simClock);h.iFrame=0;g.tryDamagePlayer(12,0,foe.pos);assert.ok(h.hp<hp);
});
test("tide pulls a flanking attacker through incoming fire, takes half damage, then full",()=>{
 const {g,h,foe}=encounter("tide");const b=g.spawnEnemy("swarmer",3,4);b.hp=b.maxHp=500;
 g.startSkill();tick(g,14);assert.ok(h.superArmor);
 const hp=h.hp;incoming(g,h);assert.equal(h.hp,hp-10);
 tick(g,17);assert.ok(b.pos.x<2&&h.anim==="skill");tick(g,27);
 assert.ok(b.hp<500&&foe.hp<800);assert.ok(!h.superArmor);
 const before=h.hp;incoming(g,h);assert.equal(h.hp,before-20);
});
test("mirror decoy echoes at most three ranged-away swings",()=>{
 const {g,h,foe}=encounter("mirror");g.startSkill();tick(g,21);assert.equal(g.pickTarget(foe),h.reflection);
 h.pos.set(0,0,-4);for(let i=0;i<4;i++){const before=foe.hp;g.startLight();g.updateSwing(h,.14);assert.equal(foe.hp<before,i<3)}
 assert.equal(h.reflection.echoes,3);tick(g,100);assert.equal(h.reflection,null);assert.ok(h.pos.z>0);
});
test("scythe cuts flanks and drains only during four second harvest",()=>{
 const {g,h}=encounter("shadow");h.hp=50;
 const b=g.spawnEnemy("brute",1.65,1.7);b.hp=b.maxHp=500;
 g.startLight();h.yaw=0;g.updateSwing(h,.18);assert.ok(b.hp<500);assert.equal(h.hp,50);
 g.startSkill();g.updateSkill(h,.35);assert.ok(h.hp>50);
 g.simClock+=4.1;const hp=h.hp;g.startLight();h.yaw=0;g.updateSwing(h,.18);assert.equal(h.hp,hp);
});
test("three visible pulse cells power the beam and reset after use",()=>{
 const {g,h,foe}=encounter("wameed");foe.pos.z=6;foe.stagger=12;foe.vel.set(0,0,0);
 for(let i=1;i<=3;i++){g.throwMissile(h,{range:14,dmg:15,power:0,knock:0},0);tick(g,24);assert.equal(h.cells.children.filter(c=>c.visible).length,i)}
 const hp=foe.hp;g.startSkill();tick(g,25);assert.ok(hp-foe.hp>=110);
 assert.equal(h.focusShots,0);assert.equal(h.cells.visible,false);
});
test("seeds reward timed hits and close pulses have no charge",()=>{
 for(const [job,near,bonus,expected] of [["roots",false,false,20],["roots",false,true,25],["wameed",true,false,13],["wameed",false,false,20]]){
  const {g,h,foe}=encounter(job);foe.pos.z=near?2:5;foe.vel.set(0,0,0);
  if(bonus)foe.boundUntil=g.simClock+1;
  g.throwMissile(h,{range:8,dmg:20,power:1,knock:0},0);
  assert.equal(g.projectiles[0].kind,job==="roots"?"seed":"pulse");
  const hp=foe.hp;g.updateProjectiles(.34);
  assert.equal(hp-foe.hp,expected);assert.equal(h.focusShots,job==="wameed"&&!near?1:0);
 }
});
test("switching heroes with the same legacy socket refreshes the displayed weapon",async()=>{
 const {createHands}=await import("../assets/viewmodel.js");
 let shown;
 const draw=createHands(),renderer={clearDepth(){},render(scene){shown=scene.children[0].children.at(-1).name}};
 for(const [job,name] of [["archer","bow"],["wameed","pulse-cannon"],["archer","bow"],["warrior","sword"],["tayf","hook-dagger"],["tide","wave-lash"]]){
   const g=run(job);draw(renderer,g.active(),2);
   assert.equal(shown,name);assert.equal(renderer.autoClear,undefined);
 }
});
