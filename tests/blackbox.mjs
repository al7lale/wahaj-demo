import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,saved,own} from "./harness.mjs";
import {profile} from "../assets/progression.js";
import {classes} from "../assets/embers.js";
import {bag,generate,loadout,duplicates,stats,resale,boxRank} from "../assets/gear.js";
import {packKit,readKit} from "../assets/raid.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {spec,tierOf} from "../assets/rounds.js";
import {guaranteed} from "../assets/store-service.js";

function start(bots=false){
 saved.clear();
 const g=run();g.bonusRandom=()=>1;g.boxRandom=()=>1;
 if(bots)new Party(g,partyAPI(g),["warrior","mage","falcon","heavy"],0,true,false,[],"power1");
 else g.startRun(false,false,false,0,"power1");
 return g;
}
const satchel=g=>bag(g.account.state,g.discipline);
const weapon=()=>generate(5,()=>.96);
function killWave(g){
 for(let i=0;i<35&&g.phase==="hunt";i++){
   g.fillMobs();const e=g.enemies.find(x=>x.alive&&!x.node&&!x.hunter);
   assert.ok(e);g.kill(e);
   assert.equal(g.trial.loot.length,0);
 }
 if(g.phase==="boss")g.kill(g.enemies.find(x=>x.alive&&x.enemyKind==="boss"));
 assert.equal(g.phase,"celebrate");
}
test("defeat in round 12, 23, 31 or 41 preserves each earned box without dropping items",()=>{
 for(const bots of [false,true])for(const wave of [12,23,31,41]){
   const g=start(bots);
   g.roundSummary=advance=>advance();
   for(let n=1;n<wave;n++){
     killWave(g);
     assert.equal(satchel(g).boxes.length,n+Math.floor(n/10));
     assert.equal(satchel(g).items.length,0);
     g.advanceRound();
   }
   assert.equal(g.wave,wave);g.defeatHero();g.party?.close();
   const h=run(),b=satchel(h);
   const ranks=Array.from({length:wave-1},(_,i)=>i+1).flatMap(n=>n%10?[boxRank(n)]:[boxRank(n),boxRank(n)]);
   assert.deepEqual(b.boxes.map(x=>x.rank),ranks);
   const open={type:"unseal",ids:b.boxes.map(x=>x.id)};
   assert.ok(!h.account.gear("mage",open));
   assert.ok(h.account.gear("warrior",open));assert.ok(!h.account.gear("warrior",open));
   assert.deepEqual(satchel(run()).items.map(x=>x.rank),ranks);
 }
});
test("moving chest is a timed side target in all four venues, no quota or double award",()=>{
 const g=start();g.boxRandom=()=>0;
 for(const wave of [1,19,20,29,30,40]){
   g.clearCombat();g.wave=wave;g.phase="hunt";g.killGoal=g.goalFor(wave);g.applyRound(wave);g.fillMobs();
   g.active().iFrame=40;
   const u=g.enemies.find(x=>x.hunter);
   assert.ok(u.boxBody&&!u.rig.visible);
   const p=u.pos.clone();
   tick(g,80);assert.ok(u.secondsLeft<20&&g.dist(u.pos,p)>.5);
   assert.ok(g.layout.contains(u.pos,u.radius));
   const n=satchel(g).boxes.length;g.kill(u);g.kill(u);
   assert.equal(satchel(g).boxes.length,n+1);
   assert.equal(satchel(g).boxes.at(-1).rank,wave>=30?5:wave>=20?3:2);assert.equal(g.kills,0);
   assert.equal(g.trial.loot.length,0);
 }
 const last=satchel(g).boxes.length;
 g.trial.treasure=true;g.fillMobs();
 const u=g.enemies.find(x=>x.alive&&x.hunter);u.escape=g.simClock;
 g.kill(u);assert.equal(satchel(g).boxes.length,last);
});
test("all hero weapons mount, both blades follow sockets, online kit values match and bots use each hero's own weapon",()=>{
 saved.clear();
 for(const job of Object.keys(classes)){
   const g=run(job);assert.ok(g.account.gear(job,{type:"pickup",item:weapon()}));
   const id=satchel(g).items[0].id;
   assert.ok(!g.account.gear(job==="mage"?"warrior":"mage",{type:"equip",id}));
   assert.ok(g.account.gear(job,{type:"equip",id}));
   own(g,job).startPractice(job,true);
   const h=g.active(),fx=h.gearMeshes.filter(m=>m.name==="gear-4");
   assert.ok(fx.length>=1,job);assert.ok(fx.every(x=>x.parent.name==="weapon-seat"&&x.parent.parent.parent.name==="chosen-weapon"));
   if(job==="falcon")assert.equal(fx.length,2);
   assert.ok(h.bonus.atk>=.14);assert.ok(h.gearMeshes.some(m=>m.name==="gear-mythic-aura"));
   assert.equal(readKit(packKit(g)).power,h.bonus.score);
 }
 const g=run();
 const party=new Party(g,partyAPI(g),["warrior","falcon","mage","ninja"],0,true,false,[],"power1");
 for(const p of party.players){
   if(p.bot)assert.equal(p.hero.bonus.atk,0);else assert.ok(p.hero.bonus.atk>=.14);
   assert.ok(p.hero.gearMeshes.some(m=>m.name==="gear-4"));
 }
 party.close();
});
test("the fifth slot changes actual damage and leaves a four-piece set active",()=>{
 const g=start(),s=g.account,job=g.discipline;
 function strike(){
   g.startPractice(job);g.fillMobs();g.critChance=()=>0;
   const e=g.enemies.find(x=>x.alive&&!x.node);
   g.damage(e,100,g.active().pos,0,0,0,0,e.accent,null,true,true);return g.practiceDamage;
 }
 const base=strike();
 s.gear(job,{type:"pickup",item:weapon()});s.gear(job,{type:"best"});
 assert.ok(strike()>=base*1.13);
 for(let i=0;i<4;i++)s.gear(job,{type:"pickup",item:{...weapon(),slot:i}});
 s.gear(job,{type:"best"});
 const kit=loadout(satchel(g));
 assert.equal(kit.counts[2],5);assert.equal(kit.mods[7],.24);
 assert.ok(stats(weapon())[2]>stats({...weapon(),rank:4})[2]);
});
test("gold-only guaranteed market, binding, fail-closed storage, no double sale, keep locked worn or upgraded",()=>{
 let fail=false,raw;
 const s=profile({getItem:()=>raw,setItem:(_,x)=>{if(fail)throw Error();raw=x}});
 const op=(type,id)=>s.gear("mage",{type,id});
 const buy=p=>s.openChests("mage",{productId:p.productId,count:1,useKey:false});
 assert.ok(!buy(guaranteed[0]));
 for(let i=0;i<20;i++)s.gear("mage",{type:"reward",kind:"boss",wave:40,tier:3});
 fail=true;assert.ok(!buy(guaranteed[0]));fail=false;
 assert.equal(s.refresh().coins,1600);
 for(const p of guaranteed){
   const before=s.state.coins;assert.ok(buy(p));assert.equal(s.state.coins,before-p.price);
   assert.equal(bag(s.state,"mage").items.at(-1).rank,p.rank);
 }
 assert.equal(bag(s.state,"ninja").items.length,0);
 const before=s.state.coins;assert.ok(op("sell",1));assert.ok(!op("sell",1));
 assert.equal(s.state.coins,before+35);
 assert.ok(resale(weapon())>resale({...weapon(),rank:3}));
 const ids=[];
 for(let i=0;i<6;i++){
   s.gear("mage",{type:"pickup",item:weapon()});ids.push(bag(s.state,"mage").items.at(-1).id);
 }
 assert.ok(op("equip",ids[0])&&op("lock",ids[1])&&op("upgrade",ids[2]));
 assert.ok(!op("sell",ids[0])&&!op("sell",ids[1]));
 const copies=duplicates(bag(s.state,"mage"));assert.ok(copies.length>=2);
 const balance=s.state.coins;assert.ok(op("duplicates"));
 assert.equal(s.state.coins,balance+copies.reduce((n,x)=>n+resale(x),0));
 assert.ok(ids.slice(0,3).every(id=>bag(s.state,"mage").items.some(x=>x.id===id)));
});
test("old save migration and full bag retain boxes through reload and failed opening",()=>{
 let raw,fail=false;const storage={getItem:()=>raw,setItem:(_,x)=>{if(fail)throw Error();raw=x}};
 const a=profile(storage),op=x=>a.gear("mage",x);
 for(let i=0;i<120;i++)op({type:"pickup",item:generate(0)});
 const old=JSON.parse(raw);old.gear.heroes.mage.wear=[1,0,0,0];delete old.gear.heroes.mage.boxes;raw=JSON.stringify(old);
 const clear={type:"delivery",kind:"clear",tier:2,run:"aa".repeat(12),seq:1,wave:30};
 assert.ok(op(clear)&&op(clear));assert.equal(bag(a.state,"mage").boxes.length,2);
 const open={type:"unseal",ids:[1]};assert.ok(!op(open));
 assert.ok(op({type:"sell",id:120}));fail=true;assert.ok(!op(open));fail=false;
 assert.equal(bag(profile(storage).state,"mage").boxes.length,2);
 assert.ok(op(open));assert.equal(bag(a.state,"mage").items.at(-1).rank,5);
 assert.deepEqual(bag(a.state,"mage").wear,[1,0,0,0,0]);
});
test("progressive pressure increases and known checkpoint ranks",()=>{
 for(const n of [10,20,30,40]){
   const p=spec(n+10,1),b=spec(n,1);
   for(const k of ["life","hit","bossLife"])assert.ok(p[k]>b[k]);
 }
 assert.deepEqual([10,20,30,40,50].map(boxRank),[2,3,5,5,5]);
});
