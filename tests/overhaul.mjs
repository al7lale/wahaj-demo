import test from 'node:test';
import assert from 'node:assert/strict';
import {run,tick,saved,idle} from './harness.mjs';
import {reserve,defend,charge,tactics} from '../assets/squad.js';
test('two slots, spacing and recovery',()=>{
 const g=run();g.clearCombat();const units=['flanker','charger','caster','vanguard','caller'].map(r=>g.spawnEnemy('swarmer',0,2,r));
 assert.ok(reserve(g,units[0]));assert.ok(!reserve(g,units[1]));g.simClock+=.4;
 assert.ok(reserve(g,units[1]));g.simClock+=.4;assert.ok(!reserve(g,units[2]));
 g.simClock+=.4;assert.ok(reserve(g,units[2]));
 const h=g.active(),u=units[3];u.yaw=0;h.pos.set(0,0,3);
 assert.equal(defend(g,u,h,20,false),0);h.pos.z=0;assert.equal(defend(g,u,h,20,false),20);
 h.pos.z=3;assert.equal(defend(g,u,h,20,true),20);assert.ok(u.openUntil>g.simClock);
 units[4].nextAura=0;tactics(g,units[4],h,1,.02);assert.ok(u.haste>g.simClock);
});
test('missed rush stuns and other roles keep playing',()=>{
 const g=run();g.clearCombat();const c=g.spawnEnemy('swarmer',2,3,'charger');
 c.to.copy(c.pos);c.aiT=.8;charge(g,c,.02);assert.equal(c.stagger,2);
 for(let j=0;j<5;j++)g.spawnEnemy('swarmer',j,4);
 tick(g,210,{...idle,x:.6});assert.ok(g.enemies.every(x=>Number.isFinite(x.pos.x)));
});
import {arm,script,conduct,strain,metamorph,cover} from '../assets/duels.js';
for(let id=0;id<4;id++)test('duel and second phase '+id,()=>{
 saved.clear();const g=run();g.clearCombat();g.phase="hunt";g.beginBoss();
 const b=g.enemies[0],h=g.active();arm(g,b,id);h.iFrame=90;
 for(const evolved of [false,true]){
  b.evolved=evolved;
  if(evolved){
   metamorph(g,b);
   if(id===2){
    assert.equal(b.shields,3);
    for(const x of g.enemies.filter(x=>x.node))g.kill(x,h);
    assert.equal(b.shields,0);assert.equal(b.broken,3);
    assert.ok(cover(g,h.pos.clone().set(0,0,0),h.pos.clone().set(6,0,0)));
   }
  }
  for(let j=0;j<2;j++){
   script(g,b,h);
   for(let f=0;f<300;f++){conduct(g,b,1/60);g.updateTelegraphs(1/60)}
   assert.equal(b.sequence,null);assert.ok(b.rig.visible);
  }
 }
 strain(g,b,100);assert.equal(b.stagger,3);g.clearCombat();assert.equal(g.stones.length,0);
});
import {classes} from '../assets/embers.js';
import {seals} from '../assets/marks.js';
test("native ultimate seals, class weapons and casting",()=>{
 const jobs=Object.keys(classes);
 assert.equal(new Set(jobs.map(k=>seals[k][2])).size,jobs.length);
 assert.equal(new Set(jobs.map(k=>classes[k].icon)).size,jobs.length);
 for(const k of jobs){
  const g=run(k);g.startPractice(k);g.inspecting=false;g.tryUlt(0);assert.equal(g.slowT,.3);
  tick(g,65);assert.ok(g.active().alive);
 }
});
test("perfect dodge grants only one counter and dash strike changes reach",()=>{
 const g=run();const h=g.active();g.startDodge();h.dodgeT=.23;
 g.tryDamagePlayer(10,0,h.pos);assert.equal(g.slowT,.4);assert.ok(g.ultCharge[0]>=12);
 g.startLight();assert.ok(h.swing.dash);assert.ok(h.swing.range>3);
 g.startLight();assert.ok(!h.swing.dash);
});
