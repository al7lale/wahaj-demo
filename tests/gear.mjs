import test from 'node:test';
import assert from 'node:assert/strict';
import {run,tick,saved} from './harness.mjs';
import {drops,roll,generate,bag} from '../assets/gear.js';
import {drop,collect} from '../assets/loot.js';
test("farm loot tables and automatic collection",()=>{
 for(const table of drops){
   const counts=[0,0,0,0,0];
   for(let i=0;i<100;i++)counts[roll(table,()=>i/100)]++;
   assert.deepEqual(counts,table);
 }
 saved.clear();
 const g=run();g.startRun(false,false,false,0,null,"farm0");
 drop(g,g.active(),false,()=>{},()=>0);
 const d=g.trial.loot[0];assert.equal(d.root.parent,g.scene);
 collect(g,.5);assert.equal(d.root.parent,null);assert.equal(g.trial.count,1);
});
test("four consecutive farm tiers, two squad waves then boss and saved rewards",()=>{
 saved.clear();const g=run();
 for(let tier=0;tier<4;tier++){
   g.startRun(false,false,false,0,null,"farm"+tier);
   for(let w=1;w<=2;w++){
     assert.equal(g.wave,w);
     for(let i=0;i<20&&g.phase==="hunt";i++){
       g.fillMobs();const u=g.enemies.find(u=>u.alive&&!u.node);assert.ok(u);g.kill(u);
     }
     assert.equal(g.phase,"celebrate");tick(g,95);
   }
   assert.equal(g.phase,"boss");
   const boss=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");g.kill(boss);tick(g,105);
   assert.equal(g.mode,"victory");assert.equal(g.trial.loot.length,0);
   const b=bag(g.account.refresh(),"warrior");
   assert.equal(b.tier,Math.min(3,tier+1));assert.ok(b.items.length);
 }
 assert.deepEqual(g.account.state.gear.keys,[2,1,1]);
});
