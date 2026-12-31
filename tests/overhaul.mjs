import test from 'node:test';
import assert from 'node:assert/strict';
import {run,tick,saved,idle,own} from './harness.mjs';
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
  const g=run(k);own(g,k).startPractice(k);g.inspecting=false;g.tryUlt(0);assert.equal(g.slowT,.3);
  tick(g,65);assert.ok(g.active().alive);
 }
});
test("perfect dodge grants only one counter and dash strike changes reach",()=>{
 const g=run();const h=g.active();g.startDodge();h.dodgeT=.23;
 g.tryDamagePlayer(10,0,h.pos);assert.equal(g.slowT,.4);assert.ok(g.ultCharge[0]>=12);
 g.startLight();assert.ok(h.swing.dash);assert.ok(h.swing.range>3);
 g.startLight();assert.ok(!h.swing.dash);
});
import {grade,claim} from "../assets/trials.js";
test("survival reaches four distinct masters, one blessing per wave, best rewards once",()=>{
 saved.clear();const g=run();g.startRun(false,false,false,0,"survival");
 for(let wave=1;wave<=12;wave++){
  assert.equal(g.wave,wave);
  if(wave%3===0)assert.equal(g.enemies[0].master,wave/3-1);
  for(let i=0;i<24&&g.phase!=="celebrate";i++){g.fillMobs();g.debugSlay()}
  assert.equal(g.phase,"celebrate");
  g.advanceRound();assert.equal(new Set(g.trial.choices).size,3);
  const key=g.trial.choices[0];assert.ok(claim(g,key));assert.ok(!claim(g,key));
 }
 assert.equal(g.account.refresh().survival,12);
 const gems=g.account.state.gems;g.account.survived(9);assert.equal(g.account.state.gems,gems);
});
test("four timed encounters, rank tiers and duplicate rewards",()=>{
 saved.clear();const g=run();g.startRun(false,false,false,0,"rush");
 for(let i=0;i<4;i++){
  assert.equal(g.enemies[0].master,i);assert.equal(g.enemies[0].originBoss,[6,5,1,3][i]);g.debugSlay();if(i!==3)g.advanceRound();
 }
 assert.equal(g.mode,"victory");assert.equal(g.trial.grade,"S");
 assert.equal(g.account.refresh().badge,true);
 const gems=g.account.state.gems;g.account.rushWin("S");assert.equal(g.account.state.gems,gems);
 assert.deepEqual([90,130,210,310].map(t=>grade(t,0)),["S","A","B","C"]);
});
test("falcon price, distinct targets, gems and dye once",()=>{
 saved.clear();const g=run("falcon");for(let i=1;i<=10;i++)assert.ok(g.account.towerWin(i));assert.ok(!g.account.refresh().unlocks.falcon);assert.ok(g.account.unlock("falcon",10));assert.ok(g.account.refresh().unlocks.falcon);
 g.clearCombat();const h=g.active();h.pos.set(0,0,0);
 for(let i=1;i<=4;i++)g.spawnEnemy("brute",i*1.4,1);
 g.startSkill();for(let i=0;i<28;i++)g.updateSkill(h,1/60);
 assert.equal(g.enemies.filter(f=>f.weakUntil>0).length,3);
 const gems=g.account.state.gems;for(let i=0;i<7;i++)g.bounty("dodge");
 assert.equal(g.account.state.gems,gems+10);assert.equal(g.account.tint("dodge"),true);
});

test("escaping the last quarter-second earns one perfect evasion even outside impact",()=>{
 const g=run(),h=g.active(),enemy=g.enemies[0],start=g.perfects;
 g.warnArea(enemy,h.pos.clone(),1.2,.6,10);g.updateTelegraphs(.39);
 g.startDodge();h.pos.x+=4;g.updateTelegraphs(.24);
 assert.equal(g.perfects,start+1);
 g.warnArea(enemy,h.pos.clone(),1.2,.6,10);g.startDodge();
 assert.equal(g.perfects,start+1);
});
test("crystals cannot drift and a caster does not lunge after marking",()=>{
 const g=run(),h=g.active();g.clearCombat();h.pos.set(0,0,0);
 const c=g.crystal(h.pos.clone(),null);g.separate();assert.equal(c.pos.length(),0);
 const m=g.spawnEnemy("swarmer",0,6,"caster");m.ai="chase";m.aiT=2;
 for(let i=0;i<38;i++){g.simClock+=1/60;g.updateEnemies(1/60)}
 assert.equal(m.attack,"cast");assert.ok(m.pos.z>4);
});

test("three forge ranks and four legendary outfits persist independently",()=>{
 saved.clear();const g=run();assert.equal(g.active().forgeLevel,1);
 const key="wahaj-expedition-v1";
 saved.set(key,JSON.stringify({...g.account.refresh(),coins:1900,peak:5}));
 const colors=new Set();
 for(const [id,price] of [[-7,380],[-8,400],[-9,440],[-10,480]]){
   assert.ok(g.account.wear("warrior",id,0,price,"coins"));
   g.startRun();
   assert.equal(g.active().forgeLevel,2);assert.equal(g.active().suit,id);
   colors.add(g.bladeTint(g.active()).getHexString());
 }
 assert.equal(colors.size,4);assert.equal(g.account.refresh().coins,200);
 saved.set(key,JSON.stringify({...g.account.refresh(),peak:15}));
 g.startRun();assert.equal(g.active().forgeLevel,3);
 assert.equal(g.active().suit,-10);assert.equal(g.account.refresh().unlocks.falcon,true);
});
test("Spark waits 15s, prioritizes one bolt, then marks a boss",()=>{
 saved.clear();const g=run();g.clearCombat();g.beginBoss();
 const h=g.active(),b=g.enemies[0];const p={life:1,pos:h.pos.clone()};g.projectiles=[p];
 g.companion(h);assert.equal(p.life,1);
 g.simClock+=15.1;g.companion(h);assert.equal(p.life,0);
 g.companion(h);assert.ok(!b.weakUntil);
 g.simClock+=15.1;g.companion(h);assert.ok(b.weakUntil>g.simClock);
});

import {Party} from '../assets/party.js';
import {partyAPI} from '../assets/game.js';
import {classes as rosterClasses} from '../assets/embers.js';
test('selected companions fight in the requested slots across the roster',()=>{
 const roster=Object.keys(rosterClasses);
 for(let i=0;i<roster.length;i+=3){
   const jobs=[0,1,2,3].map(n=>roster[(i+n)%roster.length]);
   const g=run(jobs[0]), team=new Party(g,partyAPI(g),jobs,0,true);
   tick(g,420);
   assert.deepEqual(team.players.map(p=>p.hero.job),jobs);
   for(const {hero,bot} of team.players.slice(1)) assert.ok(bot && Number.isFinite(hero.pos.x+hero.pos.z+hero.hp));
   team.close();
 }
});

test('party pressure scales gently without adding kills or shortening boss tells',()=>{
 for(const size of [1,2,3,4]){
   const g=run(),team=size>1?new Party(g,partyAPI(g),['warrior','heavy','mage','ninja'].slice(0,size),0,true):null;
   g.arenaSize='small';g.roundMod='none';g.fillMobs();
   assert.equal(g.killGoal,7);
   assert.equal(g.enemies.filter(u=>u.alive&&!u.node).length,size>=3?5:4);
   if(!team)continue;
   for(const boss of [false,true]){
     const mob={enemyKind:boss?'boss':'brute',speed:3,maxHp:1000};
     team.scaleEnemy(mob);
     const old=1000*(1+(size-1)*(boss?.78:.43));
     assert.ok(mob.hp>old && mob.hp<=old*1.075);
     assert.equal(mob.maxHp,mob.hp);
     assert.equal(mob.speed,boss?3:3*(1+.015*(size-1)));
   }
   g.kills=6;g.clearCombat();g.fillMobs();
   assert.equal(g.enemies.filter(u=>u.alive&&!u.node).length,1);
   team.close();
 }
});
