import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,saved} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {bag,generate,strength} from "../assets/gear.js";
import {might,suggested} from "../assets/floors.js";
import {spec,goal,botPressure} from "../assets/rounds.js";
import {buildArena,shapes,steer} from "../assets/arena.js";
import {watch} from "../assets/pursuit.js";

const enter=(g,n=1)=>g.startRun(false,false,false,0,"power"+n);
function clear(g){
 for(let i=0;i<24&&g.phase==="hunt";i++){
   g.fillMobs();const foe=g.enemies.find(f=>f.alive&&!f.node&&!f.hunter);
   assert.ok(foe);g.kill(foe);
 }
}
test("41 floors, no early entry, boss rewards, all four venues, checkpoints and reloading",()=>{
 saved.clear();const g=run();
 assert.equal(enter(g,31),false);enter(g);assert.equal(g.wave,1);
 let resume;
 g.tierReward=advance=>{resume=advance};
 for(let n=1;n<=41;n++){
   assert.equal(g.wave,n);assert.equal(g.killGoal,goal(n));
   const b=bag(g.account.state,"warrior");assert.equal(b.highest,n);assert.equal(b.best,n);
   assert.equal(b.checkpoint||1,1+Math.min(3,Math.floor((n-1)/10))*10);
   assert.equal(g.layout.shape,["octagon","natural","hexagon","bridge"][(n-1)%4]);
   assert.equal(g.sanctum.parent,g.scene);
   if(n>10)for(const role of ["caster","caller","vanguard"])assert.ok(g.enemies.some(u=>u.role===role));
   clear(g);
   const boss=n%10===0||(n>20&&n%10===5);
   assert.equal(g.phase,boss?"boss":"celebrate");
   if(boss){
     const u=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");assert.ok(u);assert.equal(u.maxHp,g.trial.bossLife);
     assert.equal(u.master,g.trial.master);g.kill(u);
   }
   // Nine rounds flow on their own; only the tenth stops, for the reward chests.
   resume=null;
   g.advanceRound();assert.equal(!!g.reading,n%10===0);assert.equal(!!resume,n%10===0);assert.equal(bag(g.account.state,"warrior").boxes.length,n+Math.floor(n/10));
   assert.equal(g.trial.loot.length,0);assert.notEqual(g.trial.saved,false);
   if(n%10===0)assert.ok(g.trial.found.some(x=>x.key));
   for(const item of [...bag(g.account.state,"warrior").items])g.account.gear("warrior",{type:"salvage",id:item.id});
   if(n<41)resume?.();
 }
 const again=run();enter(again,31);assert.equal(again.wave,31);enter(again,42);assert.equal(again.wave,42);
 assert.equal(bag(again.account.state,"warrior").highest,42);
 const other=run("ninja");assert.equal(enter(other,31),false);assert.equal(strength(other.account.state,"ninja").open,1);
});
test("every floor is a little harder than the last, and quick or golden floors begin at 11",()=>{
 for(const n of [2,11,21,31,60])for(const key of ["speed","life","hit"])assert.ok(spec(n,1)[key]>spec(n-1,1)[key],n+key);
 assert.ok(spec(11,1).life/spec(10,1).life<1.05,"no sudden jump");
 assert.ok(suggested(31)>suggested(21));assert.equal(spec(10,.22).mod,"");
 assert.equal(spec(11,.22).mod,"double");assert.equal(spec(11,0).mod,"rush");
});
test("hunter escapes without changing quota or issues one sealed Epic and a key on double gold",()=>{
 saved.clear();const g=run();enter(g);g.trial.treasure=true;g.fillMobs();
 const h=g.enemies.find(u=>u.hunter);assert.ok(h);
 const pos=h.pos.clone();tick(g,20);assert.ok(g.dist(h.pos,pos)>.1);
 h.escape=g.simClock;tick(g,2);assert.equal(g.kills,0);assert.ok(!h.alive);
 g.trial.treasure=true;g.fillMobs();g.trial.mod="double";g.kill(g.enemies.find(u=>u.hunter&&u.alive));
 assert.equal(g.kills,0);assert.equal(g.trial.loot.length,0);
 assert.deepEqual(bag(g.account.state,"warrior").boxes.map(p=>p.rank),[2]);
 assert.equal(g.account.state.gear.keys[1],1);
});
test("1–3 local bots use individual equipped meshes and stats through two rounds",()=>{
 for(let bots=1;bots<=3;bots++){
   saved.clear();const g=run(),roster=["warrior","ninja","mage","heavy"].slice(0,bots+1);
   for(let i=0;i<roster.length;i++){
     const job=roster[i],item={...generate(3),slot:i};
     assert.ok(g.account.gear(job,{type:"pickup",item}));
     assert.ok(g.account.gear(job,{type:"best"}));
   }
   const team=new Party(g,partyAPI(g),roster,0,true,false,[],"power1");
   for(const {hero:h,index} of team.players){
     assert.ok(h.gearMeshes[0].name==="gear-"+index);assert.ok(h.bonus);
     const stats=[h.speed,h.maxHp,h.cdMax];g.fitBotGear(h);assert.deepEqual([h.speed,h.maxHp,h.cdMax],stats);
   }
   tick(g,45);clear(g);g.roundSummary=fn=>fn();g.advanceRound();tick(g,10);
   assert.equal(g.wave,2);assert.equal(g.party.players.length,bots+1);
   assert.ok(team.players.every(p=>p.hero.gearMeshes.length>0));team.close();
 }
});
test("all 30 tower and four master bosses pursue through every shape and size",()=>{
 saved.clear();const g=run();g.startRun(false,false,true);
 const h=g.active(),dt=1/30;
 let paths=0,failed=0;
 for(let i=1;i<=34;i++){
   g.clearCombat();g.tower=i<=30;g.wave=g.tower?i:(i-30)*10;
   if(!g.tower)g.trial={power:true,tier:i-31,loot:[],perks:{},...spec(g.wave,1)};
   g.phase="hunt";g.applyRound(g.wave);g.beginBoss();
   const b=g.enemies.find(u=>u.enemyKind==="boss");
   assert.ok(b.radius<=1.4&&b.speed>0);
   b.ai="chase";b.sequence=null;
   for(const size of [1,1.35,1.75])for(const shape of shapes){
     g.arenaSize=size===1?"small":size===1.35?"mid":"large";
     const a=g.layout=buildArena(shape,g.arenaRadius());
     if(a.motion)a.transform(.48,.8);
     const angle=i*1.941;
     b.pos.set(40*Math.sin(angle),0,40*Math.cos(angle));
     h.pos.copy(b.pos).multiplyScalar(-1);b.vel.set(0,0,0);b.pursuit=null;
     a.clamp(b.pos,b.radius);a.clamp(h.pos,h.radius);
     // Isolate travel. Keep attack selection on cooldown, otherwise ranged masters cast at 10.
     b.aiT=-100;b.yaw=Math.atan2(h.pos.x-b.pos.x,h.pos.z-b.pos.z);
     let steps=0;
     while(g.dist(b.pos,h.pos)>3.5&&steps++<1200){
       g.simClock+=dt;g.updateBoss(b,dt);b.pos.addScaledVector(b.vel,dt);
       g.clampPos(b.pos,b.radius);watch(g,dt);
       assert.ok(a.contains(b.pos,b.radius),shape);
     }
     paths++;
     if(g.dist(b.pos,h.pos)>3.5){if(failed<5)console.log("blocked",i,shape,size);failed++}
   }
 }
 console.log({paths,failed});assert.equal(failed,0);
});
test("forced obstruction, slide, blink inside bounds and no recovery during freeze",()=>{
 const g=run();g.startRun(false,false,true);
 const b=g.enemies.find(u=>u.enemyKind==="boss");
 b.ai="chase";b.anim="run";g.layout=buildArena("bridge");b.pos.set(-8,0,0);
 g.active().pos.set(8,0,0);
 const step=()=>{b.pos.set(-8,0,0);b.vel.set(1,0,0);watch(g,.05)};
 g.frost.set(b.uid,{freeze:2});for(let i=0;i<50;i++)step();assert.equal(b.pursuit,null);
 g.frost.clear();for(let i=0;i<24;i++)step();
 assert.ok(b.pursuit.slide&&b.pos.x>-8);
 for(let i=24;i<40;i++)step();
 assert.equal(b.pursuit,null);assert.ok(b.pos.x>-7&&g.layout.contains(b.pos,b.radius));
});
test("actual silver scaling and live phase change on round 20, with and without bots",()=>{
 for(const grouped of [false,true]){
   saved.clear();const g=run();
   g.account.gear("warrior",{type:"round",wave:10,cleared:true});
   const sample=()=>{
     // applyRound installs a fresh roll function. Compare non-rare mobs after entry.
     g.compositionRoll=()=>.99;
     const u=g.spawnEnemy("swarmer",1,1);return [u.maxHp,g.threat(100),g.pace(u)];
   };
   enter(g);const bronze=sample();enter(g,11);const silver=sample();
   assert.ok(silver[0]>bronze[0]*1.4);assert.equal(silver[1],Math.round(100*spec(11,1).hit));assert.ok(silver[2]>bronze[2]);
   if(grouped)new Party(g,partyAPI(g),["warrior","ninja","mage","heavy"],0,true,false,[],"power11");
   g.clearCombat();g.wave=20;g.applyRound(20);g.beginBoss();
   const b=g.enemies.find(u=>u.enemyKind==="boss"),life=spec(20,1).bossLife;
   // Alone the boss is untouched. A squad whose player can take over a bot also meets the spare-life weight.
   assert.equal(b.maxHp,grouped?Math.round(life*4.15*botPressure(20,3).boss):life);
   b.ai="chase";b.hp=Math.floor(b.maxHp*.49);g.updateBoss(b,.02);assert.ok(b.evolved);
   g.active().iFrame=60;tick(g,150);assert.ok(b.alive&&g.layout.contains(b.pos,b.radius));
 }
});
test("eclipse strikes with an upgraded four-piece hero, unarmored ally and reload",()=>{
 saved.clear();const g=run();
 for(let slot=0;slot<4;slot++){
   g.account.gear("warrior",{type:"pickup",item:{...generate(3,()=>.1),slot,set:0},boss:true,tier:3});
   for(let i=0;i<5;i++){
     g.account.gear("warrior",{type:"pickup",item:generate(0),boss:true,tier:3});
     assert.ok(g.account.gear("warrior",{type:"upgrade",id:1+slot*6}));
   }
 }
 g.account.gear("warrior",{type:"best"});g.account.gear("warrior",{type:"round",wave:30,cleared:true});
 const battle=run(),team=new Party(battle,partyAPI(battle),["warrior","mage"],0,true,false,[],"power31");
 const u=battle.spawnEnemy("brute",1,2);
 function strike(controller){
   controller.critChance=()=>-1;const before=u.hp;
   controller.damage(u,100,controller.active().pos,0,0,0,0,u.accent,null,true,true);
   return before-u.hp;
 }
 assert.equal(battle.active().bonus.forged,4);assert.ok(battle.active().bonus.paired);
 const geared=strike(battle),base=strike(team.players[1].controller);
 // The bot carries 85% of what floor 31 suggests, whatever it wears; the hero has exactly its own sword.
 const own=strength(battle.account.state,"warrior").sword,want=might(own)/might(.85*suggested(31));
 assert.equal(geared,Math.round(100*might(own)));assert.ok(Math.abs(geared/base/want-1)<.02);
});
