import assert from "node:assert/strict";
import test from "node:test";
import {run,tick,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {spec,teamSpec} from "../assets/rounds.js";
import {tactics,planFor,reserve} from "../assets/squad.js";
import server from "../coop-server.cjs";

function round(g,n){
 g.clearCombat();g.wave=n;g.phase="hunt";g.kills=0;g.killGoal=g.goalFor(n);
 g.applyRound(n);g.roundMod="none";g.compositionRoll=()=>.99;
}
function make(count,power=true){
 saved.clear();const g=run(),route=power?"power1":null;
 if(count)new Party(g,partyAPI(g),["warrior","ninja","heavy","mage"].slice(0,count+1),0,true,false,[],route);
 else g.startRun(false,false,false,0,route);
 return g;
}
test("fifth to sixth across solo and every bot count, power and normal",()=>{
 for(const power of [true,false])for(const bots of [0,1,2,3]){
   const g=make(bots,power);
   round(g,5);assert.equal(g.squadPlan,null);
   const old=g.spawnEnemy("swarmer",2,2,"squad"),before=g.threat(100);
   round(g,6);const fresh=g.spawnEnemy("swarmer",2,2,"squad");
   assert.ok(g.threat(100)>before);
   if(power){
     const pressure=g.party?.pressure().mob??1;
     assert.equal(fresh.maxHp,Math.round(Math.round(100*spec(6,1).life)*teamSpec(bots).mob*pressure));
     assert.ok(fresh.maxHp>old.maxHp);
   }else assert.ok(fresh.maxHp>=1.2*old.maxHp);
   assert.ok(fresh.speed>old.speed);
   if(power)assert.equal(g.threat(9,fresh),Math.round(20*spec(6,1).hit*teamSpec(bots).hit*(g.party?.pressure().hit??1)));
   g.fillMobs();assert.deepEqual(g.enemies.filter(u=>u.role).slice(0,4).map(u=>u.role),["flanker","flanker","caster","charger"]);
   tick(g,150,{x:.35,y:.5,ult:-1,lightHeld:true});
   assert.ok(g.enemies.every(u=>Number.isFinite(u.pos.x+u.pos.z)));
   g.party?.close();
 }
});
test("new five-round plans, staggered enemy attacks and unchanged alternatives",()=>{
 for(let n=6;n<=56;n+=5){
   const a=spec(n-1,1),b=spec(n,1);
   for(const key of ["life","hit","speed"])assert.ok(b[key]>a[key],n+" "+key);
   assert.notEqual(planFor({},n-1)?.title,planFor({},n).title);
 }
 for(const options of [{tower:true},{training:true},{story:true},{trial:{id:"survival"}}])assert.equal(planFor(options,16),null);
 const g=make(0);round(g,31);g.fillMobs();
 const [a,b,c]=g.enemies.filter(u=>u.role);
 assert.ok(reserve(g,a));g.simClock+=.35;assert.ok(reserve(g,b));g.simClock+=.35;assert.ok(!reserve(g,c));
});
test("flankers take opposing lanes; ranged lead is capped and fixed during telegraph",()=>{
 const g=make(0);round(g,6);const h=g.active();h.pos.set(0,0,0);h.yaw=0;h.vel.set(6,0,0);
 const [a,b,c]=Array.from({length:3},()=>g.spawnEnemy("swarmer",0,5,"squad"));
 for(const u of [a,b]){u.aiT=.1;tactics(g,u,h,5,.02)}
 assert.ok(a.vel.x*b.vel.x<0);
 c.aiT=1.1;tactics(g,c,h,5,.02);
 const zone=g.telegraphs.at(-1);
 assert.equal(zone.dur,.75);assert.ok(zone.pos.x>0&&zone.pos.x<=1.35);
 const x=zone.pos.x;h.pos.x=-4;g.updateEnemies(.1);assert.equal(zone.pos.x,x);
});
test("server-authoritative sixth wave sends tactical roles and warnings to replicas",async()=>{
 const room={seed:57,members:["warrior","mage"].map(job=>({job,nick:job,suit:0,socket:{readyState:1,bufferedAmount:0,send(){}}}))};
 await server.start(room);
 const g=room.game;round(g,6);g.fillMobs();
 const caster=g.enemies.find(u=>u.role==="caster");
 caster.pos.set(0,0,4);g.active().pos.set(0,0,0);caster.aiT=1.4;
 tactics(g,caster,g.active(),4,.033);
 const frame=g.party.snapshot();
 assert.ok(frame.units.some(u=>u.role==="caster"));assert.ok(frame.warnings.length);
 const replica=run();replica.authoritative=true;
 const team=new Party(replica,partyAPI(replica),["warrior","mage"],0,false,true);
 team.receive(frame);
 assert.ok(replica.enemies.some(u=>u.role==="caster"&&u.badge));
 assert.ok(team.marks.size);team.close();g.party.close();
});
test("a timed counter breaks frontal guard once without bypassing ordinary blocks",()=>{
 const g=make(0);round(g,11);
 const h=g.active(),wall=g.spawnEnemy("brute",0,-2,"squad");
 wall.yaw=0;h.pos.set(0,0,0);g.critChance=()=>0;
 const hit=()=>g.damage(wall,20,h.pos,0,0,0,0,h.accent,null,true,true);
 const start=wall.hp;hit();assert.equal(wall.hp,start);
 g.onPerfect(h.pos);hit();assert.ok(wall.hp<start);assert.ok(wall.openUntil>g.simClock);
 assert.equal(g.counterTime,0);
});
