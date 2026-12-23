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

import {loadout,deposit} from "../assets/gear.js";
import {classes} from "../assets/embers.js";
function item(slot,set=0,rank=3){
 return {...generate(rank,()=>.55),slot,set};
}
function outfit(g,job){
 for(let slot=0;slot<4;slot++)assert.ok(g.account.gear(job,{type:"pickup",item:item(slot)}));
 assert.ok(g.account.gear(job,{type:"best"}));
}
test("every rig attaches six animated pieces; gear stays private to each hero",()=>{
 saved.clear();
 for(const job of Object.keys(classes)){
   const g=run(job);outfit(g,job);
   g.startPractice(job,true);tick(g,16);
   assert.deepEqual(g.active().gearMeshes.map(m=>m.parent.name),["head","chest","handl","handr","footl","footr"]);
   assert.ok(g.active().bonus.atk>0);
   g.startRun(false,true);assert.equal(g.active().bonus,null);
   assert.equal(bag(g.account.refresh(),job).items.length,4);
 }
});
test("two and four set bonuses, tower HP, avoidance, damage and cooldown",()=>{
 saved.clear();const g=run();
 const h=g.active(),hp=h.maxHp,cd=h.cdMax,speed=h.speed;
 outfit(g,"warrior");const b=bag(g.account.state,"warrior");
 assert.equal(bag(g.account.state,"mage").items.length,0);
 const two=loadout(b,[1,2,0,0]),full=loadout(b);
 assert.ok(full.power>two.power&&two.mods[2]>=.04&&full.mods[6]>=.05);
 g.startRun(false,false,true);
 assert.ok(h.speed>speed&&h.maxHp>hp&&h.cdMax<cd);
 h.iFrame=0;g.damage(h,50,h.pos,0,0,0,0,h.accent);
 assert.ok(h.hp<h.maxHp&&h.maxHp-h.hp<50);
 g.startRun(false,false,false,0,null,"farm0");g.startDodge();assert.ok(h.evadeReady-g.simClock<.56);
});
test("salvage protects worn and locked gear; upgrades stop at ten and persist",()=>{
 saved.clear();const g=run(),op=(type,id)=>g.account.gear("warrior",{type,id});
 for(let i=0;i<14;i++)g.account.gear("warrior",{type:"pickup",item:item(i%4,0,i<3?1:4),boss:true,tier:3});
 assert.ok(op("lock",1)&&op("equip",2)&&op("bulk"));
 assert.ok(!op("salvage",1)&&!op("salvage",2));
 for(let i=0;i<10;i++)assert.ok(op("upgrade",2));
 assert.ok(!op("upgrade",2));
 const b=bag(run().account.state,"warrior");
 assert.equal(b.items[1].level,10);assert.equal(b.wear[1],2);assert.ok(b.items[0].locked);
 assert.equal(b.items.length,13);
});

import {profile} from "../assets/progression.js";
import {openChests,productCatalog,nextOdds} from "../assets/store-service.js";
test("free store handles ten at once, tenth Epic, thirtieth Unique and vault capacity",()=>{
 const s={coins:80*30,gems:45};
 for(let i=0;i<3;i++){
   assert.ok(openChests(s,"mage",{productId:"knight",count:10,useKey:false},()=>0));
   assert.equal(s.gear.heroes.mage.items.at(-1).rank,i===2?3:2);
 }
 assert.deepEqual(s.gear.pity,[0,0]);assert.equal(s.coins,0);
 assert.ok(openChests(s,"mage",{productId:"eclipse",count:1,useKey:false},()=>.99));
 assert.equal(s.gear.heroes.mage.items.at(-1).rank,4);
 assert.equal(s.gems,0);
 const req={productId:"elite",count:1,useKey:true};s.gear.keys[1]=1;
 assert.ok(openChests(s,"mage",req));
 const snapshot=JSON.stringify(s);
 for(const x of [req,{...req,count:-2},{...req,productId:"reserve"},{...req,useKey:false}]){
   assert.equal(openChests(s,"mage",x),false);
   assert.equal(JSON.stringify(s),snapshot);
 }
 s.gear.keys[1]=10;
 while(s.gear.heroes.mage.items.length<115)deposit(s,"mage",item(0));
 assert.equal(openChests(s,"mage",{...req,count:10}),false);assert.equal(s.gear.keys[1],10);
});
test("legacy save survives offline chest transaction, quota failure and restart",()=>{
 let raw=JSON.stringify({version:1,chapter:3,coins:800,gems:0,unlocks:{archer:true},daily:{},wear:{},floor:20}),fail=true;
 const storage={getItem:()=>raw,setItem(k,x){if(fail)throw Error("full");raw=x}};
 const store=profile(storage),request={productId:"knight",count:1,useKey:false};
 assert.equal(store.openChests("mage",request),false);assert.equal(store.state.coins,800);
 fail=false;assert.ok(store.openChests("mage",request));
 const copy=profile(storage).state;
 assert.equal(copy.coins,720);assert.equal(copy.floor,20);assert.equal(copy.chapter,3);
 assert.equal(copy.gear.pity[1],1);assert.equal(copy.gear.heroes.mage.items.length,1);
 assert.ok(copy.unlocks.archer);
});
test("all five ranks have distinct affix counts and the counter never reduces a natural drop",()=>{
 for(let i=0;i<=4;i++)assert.equal(new Set(generate(i).subs).size,Math.min(i,3));
 assert.deepEqual(nextOdds(productCatalog[2],[9,29]),[0,0,0,92,8]);
});

test("reject pre-upgraded pickups, check glow at seven after a fresh run",()=>{
 saved.clear();const g=run(),give=p=>g.account.gear("warrior",{type:"pickup",item:p,boss:true,tier:3});
 assert.equal(give({...item(0),level:8}),false);
 for(let i=0;i<12;i++)assert.ok(give(item(0)));
 g.account.gear("warrior",{type:"equip",id:1});
 const glow=()=>{g.startPractice("warrior");return g.active().gearMeshes[0].material.emissiveIntensity};
 const before=glow();
 for(let i=0;i<7;i++)assert.ok(g.account.gear("warrior",{type:"upgrade",id:1}));
 assert.ok(glow()>before);
});
test("equipment increases real practice damage and leaves story stats untouched",()=>{
 saved.clear();const g=run();
 const strike=()=>{
   g.startPractice("warrior");g.critChance=()=>0;g.fillMobs();
   const target=g.enemies.find(u=>u.alive&&!u.node);
   g.damage(target,100,g.active().pos,0,0,0,0,g.active().accent,null,true,true);
   return g.practiceDamage;
 };
 const base=strike();g.startRun(false,true);const hp=g.active().maxHp;
 outfit(g,"warrior");assert.ok(strike()>base);g.startRun(false,true);assert.equal(g.active().maxHp,hp);
});
