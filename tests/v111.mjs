import test from "node:test";
import assert from "node:assert/strict";
import {run,saved} from "./harness.mjs";
import {raidView} from "../assets/raid-play.js";
import {qualityGovernor,tuningDefaults} from "../assets/tuning.js";

function recruit(){
  saved.clear();
  const game=run();
  game.beginBoss();
  const boss=game.enemies.find(e=>e.enemyKind==="boss"&&e.alive);
  game.kill(boss,game.active());
  game.advanceRound();
  return {game,boss};
}
test("possessed solo ally renders through every ancestor, amber ring, both cooldowns, 420ms protection",()=>{
  const {game:g,boss:b}=recruit();
  assert.ok(b.pose.visible&&b.rig.visible);
  g.kill(g.active());g.chooseSoul(b.uid);g.poseAll(.016);
  assert.equal(g.pilot(),b);assert.ok(b.scale<=1.36);
  let meshes=0;
  b.rig.traverseVisible(m=>{if(m.isMesh)meshes++});
  assert.ok(meshes>0);
  for(let m=b.rig;m;m=m.parent)assert.equal(m.visible,true,m.name);
  assert.equal(b.marker.material.color.getHex(),0xffb830);
  assert.ok(b.shadowSlot===0&&b.shadow.amount.value===1,"the Shadow Summon look stays");
  assert.equal(b.marker.getObjectByName("boss-ring").visible,false);
  const source=b.pos.clone();source.x++;
  const hp=b.hp;
  g.hurtFriend(b,7,0,source);assert.equal(b.iFrame,.42);
  g.updateHero(.41,{x:0,y:0});g.hurtFriend(b,7,0,source);assert.equal(b.hp,hp-7);
  g.updateHero(.02,{x:0,y:0});g.hurtFriend(b,7,0,source);assert.equal(b.hp,hp-14);
  g.updateHero(.44,{x:0,y:0});g.tryAct("skill");g.syncHud();
  assert.ok(b.cd>=3&&g.hud.skillCdMax===b.cd);
  for(let i=0;i<50;i++)g.updateHero(1/60,{x:0,y:0});
  const cd=b.cd;g.tryAct("skill");assert.equal(b.cd,cd);
  g.spawnEnemy("brute",b.pos.x+.7,b.pos.z);
  g.tryAct("second");assert.ok(b.secondCd>0);
  g.advanceRound();assert.equal(g.pilot(),g.active());assert.equal(g.active().job,"warrior");
});
test("solo wave hits ally then hero once each; a dodge consumes only that unit's crossing",()=>{
  for(const evade of [false,true]){
    const {game:g,boss:b}=recruit(),h=g.active(),p=h.pos.clone().set(0,0,0);
    h.pos.x=5;h.pos.z=0;h.iFrame=evade?1:0;b.pos.set(2,0,0);
    const hp=h.hp,ally=b.hp;
    g.telegraphs=[{kind:"ring",pos:p,dur:1,radius:8,t:0,dmg:10,knock:0,visual:{set(){},dispose(){}}}];
    g.updateTelegraphs(.25);assert.equal(b.hp,ally-10);assert.equal(h.hp,hp);
    g.updateTelegraphs(.01);assert.equal(b.hp,ally-10);
    g.updateTelegraphs(.36);h.iFrame=0;g.updateTelegraphs(.01);
    assert.equal(h.hp,hp-(evade?0:10));
    g.updateTelegraphs(.5);assert.equal(g.telegraphs.length,0);
  }
});
test("online Power replica places, reuses and clears crystal pillars",()=>{
  const g=run(),client=raidView(g,{}, {start:1},()=>{});
  const frame={wave:3,power:{stones:[[1,2],[-2,1]],kits:[],left:0},deliveries:[]};
  client.receive(frame);
  assert.equal(g.stones.length,2);const mesh=g.stones[0].mesh;
  assert.equal(mesh.parent,g.scene);assert.deepEqual(g.stones[0].toArray(),[1,0,2]);
  client.receive(frame);assert.equal(g.stones[0].mesh,mesh);
  frame.power.stones=[];client.receive(frame);assert.equal(mesh.parent,null);
});
test("60 fps default, transient drops tolerated, sustained drops downgrade and upgrades back off",()=>{
  assert.equal(tuningDefaults.cap,60);
  const q=qualityGovernor(),sample=v=>q.sample(v,60);
  for(let i=0;i<30;i++)assert.equal(sample(i%2?58:51),0);
  assert.deepEqual([51,51,51].map(sample),[0,0,-1]);
  for(let i=0;i<11;i++)assert.equal(sample(60),0);
  assert.equal(sample(60),1);
  assert.deepEqual([39,39].map(sample),[0,-1]);
  for(let i=0;i<23;i++)assert.equal(sample(59),0);
  assert.equal(sample(59),1);
  assert.equal(q.sample(30,30),0);
});
