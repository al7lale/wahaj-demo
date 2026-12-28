import assert from "node:assert/strict";
import test from "node:test";
import {run,tick,idle} from "./harness.mjs";
import {voices} from "../assets/dawn-heroes.js";
import {available} from "../assets/progression.js";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";

function setup(count){
 const g=run("watar"),h=g.active();
 g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=()=>{};g.critChance=()=>0;
 h.pos.set(0,0,0);g.note(idle,.016);
 const targets=[[0,3],[4,0],[-5,0],[0,-6],[0,8],[0,-11]].slice(0,count).map(([x,z])=>{
  const f=g.spawnEnemy("brute",x,z);
  f.hp=f.maxHp=999;
  return f;
 });
 return {g,h,targets};
}
function cast(g){g.startSkill();tick(g,40)}
function play(g){g.startLight();tick(g,36)}
test("Watar is free, carries a lyre and hits only after the note travels",()=>{
 const {g,h,targets:[f]}=setup(1);
 assert.ok(available(g,"watar"));
 assert.ok(h.rig.getObjectByName("sunset-lyre"));
 g.startLight();tick(g,9);assert.equal(g.projectiles[0].kind,"note");assert.equal(f.hp,999);
 tick(g,17);assert.equal(f.hp,982);
});
test("four closest foes share one echo each, no recursion, then the link expires",()=>{
 const {g,h,targets}=setup(6);
 cast(g);assert.equal(h.chord.targets.length,4);assert.ok(h.cd>6);
 const after=targets.map(f=>f.hp);
 assert.deepEqual(after,[971,971,971,971,999,999]);
 play(g);
 assert.deepEqual(targets.map((f,i)=>after[i]-f.hp),[17,8,8,8,0,0]);
 tick(g,250);assert.equal(h.chord,null);
 const hp=targets[1].hp;play(g);assert.equal(targets[1].hp,hp);
});
test("a lone boss takes an amplified note, an empty cast only costs one second",()=>{
 const {g,targets:[boss]}=setup(1);
 boss.enemyKind="boss";cast(g);assert.equal(boss.hp,949);
 play(g);assert.equal(boss.hp,927);
 const empty=setup(0);cast(empty.g);assert.ok(empty.h.cd<=1);assert.ok(!empty.h.chord);
});
test("allies, crystals and shielded targets excluded, links cannot survive a wave change",()=>{
 const {g,h,targets}=setup(6);
 targets[1].team="ally";targets[2].node=true;targets[3].shields=3;
 cast(g);assert.deepEqual(h.chord.targets.map(t=>t.id),[targets[0].uid,targets[4].uid]);
 targets[4].alive=false;assert.equal(voices(g,h).targets.length,1);
 g.wave++;tick(g,2);assert.equal(h.chord,null);
});
test("two musicians in one team cast independently and replicate chord visuals",()=>{
 const g=run("watar"),party=new Party(g,partyAPI(g),["watar","watar"],0,false);
 const [a,b]=party.players;
 g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=()=>{};
 a.hero.pos.set(-6,0,0);b.hero.pos.set(6,0,0);
 const left=g.spawnEnemy("brute",-7,0),right=g.spawnEnemy("brute",7,0);
 left.hp=right.hp=1000;
 for(const p of [a,b]){p.controller.critChance=()=>0;p.controller.startSkill();p.controller.updateSkill(p.hero,.2)}
 assert.deepEqual(a.hero.chord.targets.map(t=>t.id),[left.uid]);
 assert.deepEqual(b.hero.chord.targets.map(t=>t.id),[right.uid]);
 assert.ok(party.snapshot().events.some(e=>e[0]==="chord"));
 b.hero.chord.until=0;assert.equal(voices(g,b.hero),null);assert.ok(voices(g,a.hero));
 party.close();
});
test("the two ends of the light string follow distinct moving units",()=>{
 const {g,h,targets:[f]}=setup(1);
 let follow,a,b;
 g.vfx={aimBeam:()=>({update(x,y){a=x;b=y}}),tether(_ray,_from,_duration,tick){follow=tick}};
 g.drawLink(h.pos,f.pos,"#ff689e",1.2,.49,1.7);
 assert.notEqual(a,b);assert.equal(a.distanceTo(b),3);
 f.pos.x=4;follow();assert.equal(a.distanceTo(b),5);
});
test("a tap immediately after binding fires a note even during skill recovery",()=>{
 const {g,h,targets}=setup(3);
 g.startSkill();tick(g,12);assert.equal(h.chord.targets.length,3);
 tick(g,1,{...idle,light:true});tick(g,34);
 assert.deepEqual(targets.map(f=>999-f.hp),[45,36,36]);
});
