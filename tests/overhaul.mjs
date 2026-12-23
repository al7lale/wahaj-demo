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
