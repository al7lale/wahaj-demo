import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,saved} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {odds,seconds} from "../assets/bonus.js";
import {skipCount,generate,bag} from "../assets/gear.js";
import {spec} from "../assets/rounds.js";
function play(bots=0,n=1){
 saved.clear();
 const g=run();g.bonusRandom=()=>0;
 if(bots)new Party(g,partyAPI(g),["warrior","ninja","mage","heavy"].slice(0,bots+1),0,true,false,[],"power1");
 else g.startRun(false,false,false,0,"power1");
 if(n!==1){
   g.clearCombat();g.wave=n;g.killGoal=g.goalFor(n);g.applyRound(n);g.fillMobs();
 }
 g.active().iFrame=70;return g;
}
function clearHunt(g){
 while(g.kills<g.killGoal){
   g.fillMobs();const f=g.enemies.find(u=>u.alive&&!u.hunter&&!u.node&&!u.prize);assert.ok(f);g.kill(f);
 }
}
test("chance responds to clear speed and damage; no fixed round, either outcome at each tier",()=>{
 assert.ok(odds(8,0,6)>odds(8,45,6));assert.ok(odds(8,45,6)>odds(40,45,6));
 const g=play();
 for(const n of [1,6,10,19,25,30,31,41]){
   g.wave=n;g.bonusRandom=()=>.999;g.applyRound(n);assert.equal(g.trial.encounter.pending,false);
   g.bonusRandom=()=>0;g.applyRound(n);assert.equal(g.trial.encounter.pending,true);
 }
 assert.ok(spec(5,1).hit>spec(1,1).hit);
});
test("bonus encounter, real simulation, countdown and pause; winner keeps card across reload",()=>{
 const g=play();tick(g,160);
 const q=g.trial.encounter,b=q.foe;
 assert.ok(b.prize&&b.corona&&g.hud.boss.prize);
 g.paused=true;const now=g.trial.time;tick(g,90);assert.equal(g.trial.time,now);g.paused=false;
 tick(g,260);assert.ok(g.trial.time>now+3);
 const gems=g.account.state.gems;
 g.damage(b,1e5,g.active().pos,0,0,0,0,b.accent,null,true,true);
 assert.ok(!b.alive&&q.won);g.kill(b);
 const s=run().account.state;
 assert.equal(s.gems,gems+8);assert.equal(skipCount(s.gear),1);
 assert.equal(bag(s,"warrior").items.length,0);assert.equal(g.kills,0);
});
test("timeout cannot pay and normal boss still spawns after the bonus encounter",()=>{
 const g=play(0,10);tick(g,160);const q=g.trial.encounter,b=q.foe;
 clearHunt(g);assert.equal(g.phase,"hunt");assert.ok(b.alive);
 g.trial.time=q.end-.001;tick(g,2);g.kill(b);
 assert.equal(g.phase,"boss");assert.ok(g.enemies.some(e=>e.alive&&e.enemyKind==="boss"&&!e.prize));
 assert.equal(skipCount(g.account.state.gear),0);
});
test("full duration burn-in without killing the bonus boss",()=>{
 const g=play();tick(g,(seconds+4)*60);assert.equal(g.trial.encounter.foe,null);assert.equal(g.phase,"hunt");
 assert.equal(skipCount(g.account.state.gear),0);
});
test("opt in after round 7 skips 8–10 exactly once; loot, checkpoint, leaderboards and bots",()=>{
 for(const bots of [0,1,2,3]){
   const g=play(bots,7);tick(g,159);
   const b=g.trial.encounter.foe;assert.ok(b.alive);g.kill(b);clearHunt(g);
   // The card is armed from the HUD; the tenth round then opens the reward chests.
   let advance;g.tierReward=fn=>advance=fn;g.trial.skip=true;
   const before=structuredClone(g.account.state),v=before.gear;
   assert.equal(g.wave,7);assert.equal(skipCount(v),1);
   g.advanceRound();const s=g.account.state,items=bag(s,"warrior").items.length;
   assert.ok(g.reading);assert.equal(advance(),true);assert.equal(g.wave,11);assert.equal(advance(),false);
   assert.equal(bag(s,"warrior").picks[0].left,3);
   const a=run().account.state;
   assert.equal(a.gear[bots?"teamBest":"soloBest"],7);
   assert.equal(skipCount(a.gear),0);assert.equal(a.gear.keys[0],v.keys[0]+1);
   assert.equal(a.coins,s.coins);assert.equal(bag(a,"warrior").checkpoint,11);
   assert.equal(bag(a,"warrior").items.length,items);assert.deepEqual(bag(a,"warrior").boxes.map(p=>[p.wave,p.source]),[[7,"floor"],[10,"checkpoint"]]);
   g.party?.close();
 }
});
test("stale receipt never spends a skip, full inventory allows sealed rewards",()=>{
 const g=play(),op=a=>g.account.gear("warrior",a);
 assert.ok(op({type:"eclipseWin",tier:0,item:generate(1),expected:0}));
 assert.ok(!op({type:"eclipseWin",tier:0,item:generate(2),expected:0}));
 assert.ok(!op({type:"skip",wave:1,receipt:7}));
 for(let i=1;i<118;i++)assert.ok(op({type:"pickup",item:generate(1)}));
 assert.ok(op({type:"skip",wave:1,receipt:0}));assert.equal(skipCount(g.account.state.gear),0);
});
test("idle spine remains stable for all enemy rigs and positions and radii stay unchanged",()=>{
 const g=play();g.clearCombat();
 for(const role of ["swarmer","brute","caster"])g.spawnEnemy(role,2,3);
 for(let i=1;i<=8;i++){g.wave=i;g.enemies.push(g.takeBoss())}
 const poses=g.enemies.map(u=>{
   u.walk=.91;u.anim="idle";
   const bone=u.rig.getObjectByName("spine");assert.ok(bone);
   return {u,bone,q:bone.quaternion.clone(),p:u.pos.clone(),r:u.radius};
 });
 for(let i=0;i<600;i++){
   g.poseAll(1/60);
   for(const {u,bone,q,p,r} of poses){
     assert.ok(q.angleTo(bone.quaternion)<.12);
     assert.equal(u.radius,r);assert.ok(u.pos.equals(p));
   }
 }
});
test("friends board checks origin, best-only per lane and never returns player tokens",async()=>{
 const {default:serverFor}=await import("../tools/party-playtest.cjs");
 const fs=await import("node:fs/promises"),os=await import("node:os"),path=await import("node:path");
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),"wahaj-scores-"));
 const page=path.join(dir,"fixture.html");
 await fs.writeFile(page,"<html><head></head><body>wahaj/coop.js</body></html>");
 const host=serverFor(page);
 await new Promise(resolve=>host.server.listen(0,"127.0.0.1",resolve));
 try{
   const origin="http://127.0.0.1:"+host.server.address().port;
   const url=host.allow(origin)+"scores";
   const post=(id,name,solo,team,site=origin)=>fetch(url,{method:"POST",headers:{origin:site,"Content-Type":"application/json"},body:JSON.stringify({id:id.repeat(32),name,solo,team})});
   assert.equal((await post("a","صقر",4,0,"https://example.invalid")).status,403);
   assert.equal((await post("a","<x>",4,0)).status,400);
   assert.equal((await post("a","صقر",3.5,0)).status,400);
   assert.ok((await post("a","صقر",9,2)).ok);
   assert.ok((await post("a","صقر",4,4)).ok);
   assert.ok((await post("b","برق",1,8)).ok);
   // Two players may share a name and a score. Each reply marks only its reader's own row.
   assert.ok((await post("c","بطل",7,0)).ok);
   for(const id of ["d","c"]){
     const text=await (await post(id,"بطل",7,0)).text(),twins=JSON.parse(text).solo.filter(p=>p.name==="بطل");
     assert.deepEqual(twins.map(p=>p.own===true),[id==="c",id==="d"]);
     assert.equal(JSON.parse(text).solo.filter(p=>p.own).length,1);
     assert.doesNotMatch(text,/[0-9a-f]{32}|"id"/,"no private token");
   }
   assert.deepEqual(await (await fetch(url)).json(),{solo:[{name:"صقر",wave:9},{name:"بطل",wave:7},{name:"بطل",wave:7},{name:"برق",wave:1}],team:[{name:"برق",wave:8},{name:"صقر",wave:4}]});
   const rank=async(id,best,top,solo)=>await (await fetch(url,{method:"POST",headers:{origin,"Content-Type":"application/json"},
     body:JSON.stringify({id:id.repeat(32),name:id,solo,team:0,power:{job:"mage",sword:40,shield:43,best,top,solo}})})).json();
   await rank("a",25,21,19);await rank("b",25,22,18);await rank("c",25,22,21);await rank("d",26,18,17);
   const list=(await rank("d",5,3,2)).power;
   assert.deepEqual(list.map(p=>p.name),["d","c","b","a"]);assert.equal(list[0].best,26);
   assert.equal(list[0].own,true);assert.equal(list[1].shield,43);
 }finally{host.server.close();await fs.unlink(page);await fs.rmdir(dir)}
});
