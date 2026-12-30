// Batch 3: four different Story chapters, milestones, freed guardians, and the bot team's harder arena.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,idle,tick,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {plans,arenas,markOf,markSaved,maxShades,veil,lastLife} from "../assets/tasks.js";
import {botPressure,teamSpec,goal} from "../assets/rounds.js";
import {profile} from "../assets/progression.js";
import {version} from "../assets/guest-save.js";
const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const chapter=(n,resume=false,keep=false)=>{
 if(!keep)saved.clear();const g=run();if(!keep)for(let i=1;i<n;i++)g.account.dawnWin(i,"fight");
 g.resumeStory=resume;g.startRun(false,true,false,n);g.pilot().iFrame=1e9;return g;
};
const stand=(g,p,frames=1)=>{for(let i=0;i<frames;i++){g.pilot().iFrame=1e9;g.pilot().pos.copy(p);tick(g,1)}};
const reachStep=(g,n)=>{let f=0;while(g.shard.road&&g.shard.index<n&&f++<1500)stand(g,g.shard.steps[g.shard.index].p);assert.equal(g.shard.index,n)};
const quiet=g=>{for(const e of g.enemies)if(e.enemyKind!=="boss"&&!e.node){e.alive=false;e.remove=true}g.cancelThreats("firefall")};
// Straight into the duel, with a guardian that only stands there.
const duel=n=>{
 saved.clear();const g=run();for(let i=1;i<n;i++)g.account.dawnWin(i,"fight");g.account.trail(n,n%2?6:5);
 g.resumeStory=true;g.startRun(false,true,false,n);
 const boss=g.enemies.find(e=>e.enemyKind==="boss");assert.ok(boss);assert.equal(g.phase,"boss");boss.maxHp=boss.hp=1e5;g.updateBoss=()=>{};return {g,boss,a:g.shard.arena};
};
const until=(g,ok,p,limit=900)=>{let f=0;while(!ok()&&f++<limit)stand(g,typeof p==="function"?p():p);assert.ok(ok(),"reached within "+limit)};

test("each chapter has its own kinds of task on the road and its own guardian trick",()=>{
 const own=plans.map(p=>new Set(p.filter(x=>x!=="touch")));
 for(const [i,a] of own.entries()){assert.ok(a.size);for(const [j,b] of own.entries())if(i!==j)for(const x of a)assert.ok(!b.has(x),x)}
 assert.equal(new Set(arenas).size,4);
 for(let n=1;n<=4;n++){const g=chapter(n);assert.deepEqual(g.shard.steps.map(s=>s.kind),plans[n-1])}
});
test("chapter 1: a blow puts the flame out, and it has to be fetched again",()=>{
 const g=chapter(1),s=g.shard,h=g.pilot();reachStep(g,2);assert.ok(s.flame);assert.ok(g.enemies.some(e=>e.alive),"shades wait on the bridge");quiet(g);
 const home=s.steps[2].home.clone();s.safe=0;h.pos.lerpVectors(s.steps[1].home,home,.5);tick(g,2);h.hp-=9;tick(g,1);
 assert.equal(s.flame,false);assert.ok(s.steps[2].p.distanceTo(home)>3,"the arrow leads back to the light");
 stand(g,home,3);assert.equal(s.index,2,"no flame, no lamp");
 stand(g,s.steps[2].p,1);assert.ok(s.flame);stand(g,home,2);assert.equal(s.index,3);
});
test("chapter 2: a mirror needs a moment on its seal and the second one comes after the first",()=>{
 const g=chapter(2),s=g.shard;reachStep(g,1);quiet(g);stand(g,s.steps[1].p,10);assert.equal(s.index,1);assert.ok(s.steps[1].work>0&&s.beam.visible);
 stand(g,s.steps[1].p,60);assert.equal(s.index,2);const first=s.steps[2].p.clone();quiet(g);stand(g,first,70);assert.equal(s.index,2);assert.ok(s.steps[2].p.distanceTo(first)>3);
 stand(g,s.steps[2].p,70);assert.equal(s.index,3);
});
test("chapter 3: fire frightens a villager, who has to be fetched; rows of fire leave a lane",()=>{
 const g=chapter(3),s=g.shard;reachStep(g,2);assert.equal(s.followers.length,1);const npc=s.followers[0];
 s.safe=0;s.blasts=[{p:npc.position.clone(),t:.01}];g.pilot().pos.copy(npc.position);g.pilot().pos.x+=4;tick(g,1);assert.equal(s.scared,npc);
 stand(g,s.steps[2].home,3);assert.equal(s.index,2,"nobody is left behind");stand(g,npc.position,1);assert.equal(s.scared,null);
 stand(g,s.steps[2].home,2);assert.equal(s.index,3);
 g.cancelThreats("firefall");tick(g,1);g.telegraphs=[];s.hazard=0;tick(g,1);assert.equal(g.telegraphs.filter(t=>t.owner==="firefall").length,2,"two of three lanes burn");
});
test("chapter 4: shadow, portals, then both lights",()=>{
 const g=chapter(4),s=g.shard;reachStep(g,1);s.elapsed=.01;stand(g,s.steps[1].p,60);assert.equal(s.index,1,"the sun does not count as shadow");
 until(g,()=>s.index===2,()=>s.steps[1].p,240);const gate=s.steps[2];stand(g,gate.p,64);assert.equal(gate.stops.length,0);assert.equal(gate.props[0].visible,false);
 reachStep(g,3);until(g,()=>s.index===4,()=>s.steps[3].p,400);assert.ok(s.steps[3].got.sun>=.6&&s.steps[3].got.moon>=.6);
});
test("the road never holds more than three shades",()=>{
 for(let n=1;n<=4;n++){const g=chapter(n);let most=0;for(let f=0;f<1500&&g.shard.road&&g.shard.index<5;f++){stand(g,g.shard.steps[g.shard.index].p);most=Math.max(most,g.enemies.filter(e=>e.alive).length)}assert.ok(most>0&&most<=maxShades,n+": "+most)}
});

const opened=(g,boss)=>boss.exposed>g.simClock;
const blow=(g,boss)=>{boss.shields=0;boss.broken=0;boss.history=[];g.counterTime=0;g.critChance=()=>-1;const hp=boss.hp;g.damage(boss,100,g.pilot().pos,0,0,0,0,boss.accent,null,false,false);return hp-boss.hp};
test("a veiled guardian takes less and an exposed one more; no other boss has a veil",()=>{
 const {g,boss}=duel(1);assert.equal(blow(g,boss),100*veil.shut);boss.exposed=g.simClock+5;assert.equal(blow(g,boss),100*veil.open);
 saved.clear();const solo=run();solo.beginBoss();const b=solo.enemies.find(e=>e.enemyKind==="boss");assert.equal(b.exposed,undefined);assert.equal(blow(solo,b),100);
});
test("arena 1: three lamps lit with a carried flame expose the guardian, then go out",()=>{
 const {g,boss,a}=duel(1);stand(g,a.spots[0].p,2);assert.ok(!a.spots[0].on);stand(g,a.fire.p,1);assert.ok(a.flame);for(const m of a.spots)stand(g,m.p,1);
 assert.ok(opened(g,boss));boss.exposed=0;tick(g,1);assert.ok(a.spots.every(m=>!m.on));assert.ok(g.enemies.filter(e=>e.alive&&e.enemyKind!=="boss").length<=2);
});
test("arena 2: two doubles stand beside the real guardian until a mirror finds it",()=>{
 const {g,boss,a}=duel(2);assert.equal(a.decoys.length,2);assert.ok(a.decoys.every(u=>g.enemies.includes(u)&&u.enemyKind!=="boss"));assert.equal(g.enemies.filter(e=>e.enemyKind==="boss").length,1);
 stand(g,a.spots[0].p,75);assert.ok(opened(g,boss));tick(g,2);assert.equal(g.enemies.filter(e=>e.enemyKind==="double").length,0);
 boss.exposed=0;tick(g,2);assert.equal(a.decoys.length,2);assert.ok(a.spots[0].rest>0);
});
test("arena 3: raiders run at the crystal; guarded it shines, lost it can be woken",()=>{
 const {g,boss,a}=duel(3);const away=a.spots[0].p.clone();away.x+=6;
 until(g,()=>g.enemies.some(e=>e.raider),away,500);const u=g.enemies.find(e=>e.raider);assert.equal(g.pickTarget(u),a.bait);
 u.pos.copy(a.spots[0].p);const life=a.life;stand(g,away,20);assert.ok(a.life<life);
 a.life=.0001;u.pos.copy(a.spots[0].p);stand(g,away,2);assert.equal(a.life,0);for(const e of g.enemies)if(e.raider){e.alive=false;e.remove=true}
 a.next=1e9;stand(g,a.spots[0].p,130);assert.ok(a.life>0);a.pulse=8.99;stand(g,away,3);assert.ok(opened(g,boss));
});
test("arena 4: light and shadow, two portals, three chains, and then the sun is free",()=>{
 const {g,boss,a}=duel(4),sky=[];g.onEclipse=on=>sky.push(on);
 until(g,()=>opened(g,boss),()=>a.now?.p||boss.pos,900);
 boss.exposed=0;boss.hp=boss.maxHp*.6;tick(g,1);assert.equal(a.phase,1);until(g,()=>opened(g,boss),()=>a.now?.p||boss.pos,900);
 boss.exposed=0;boss.hp=boss.maxHp*.3;tick(g,1);assert.equal(a.phase,2);assert.deepEqual(sky,[true]);until(g,()=>opened(g,boss),()=>a.now?.p||boss.pos,1500);
 assert.deepEqual(sky,[true,false]);assert.ok(g.shard.freed,"the chains visibly burst");tick(g,900);assert.ok(opened(g,boss),"it stays open to the end");
});

// Plain blows through the real damage path: nothing about the guardian is adjusted by hand.
const strike=(g,foe,n)=>g.damage(foe,n,g.pilot().pos,0,0,0,0,foe.accent,null,false,false);
test("arena 3: the shield comes first, and the opening waits until its last crystal is gone",()=>{
 const {g,boss,a}=duel(3),bossTurn=Object.getPrototypeOf(g).updateBoss,far=a.spots[0].p.clone();far.x+=6;
 a.pulse=8.99;stand(g,far,2);assert.ok(opened(g,boss));assert.equal(a.now.p,boss.pos);
 // Half its life is gone during the opening: the real transformation raises the shield.
 boss.hp=boss.maxHp*.5;bossTurn.call(g,boss,1/60);assert.equal(boss.shields,3);
 const nodes=()=>g.enemies.filter(e=>e.alive&&e.anchor===boss);assert.equal(nodes().length,3);
 const life=a.life;
 for(let left=3;left;left--){
  // Longer than a whole pulse: the light must not promise an opening that no blow can use.
  stand(g,far,left===3?700:5);
  assert.equal(boss.shields,left);assert.equal(opened(g,boss),false);assert.equal(a.now.icon,"shards");
  const hp=boss.hp;strike(g,boss,500);assert.equal(boss.hp,hp,"shielded");
  const aim=nodes().find(e=>e.pos===a.now.p);assert.ok(aim,"the arrow points at a shield crystal");strike(g,aim,500);
 }
 assert.equal(a.life,life,"the great crystal rests meanwhile");
 stand(g,far,2);assert.equal(boss.shields,0);assert.ok(opened(g,boss),"the opening that was cut short comes back");assert.equal(a.now.p,boss.pos);
 const hp=boss.hp;strike(g,boss,100);assert.ok(boss.hp<hp);
});
test("arena 4: no blow ends the fight while a chain holds; breaking all three does",()=>{
 const {g,boss,a}=duel(4),sky=[];g.onEclipse=on=>sky.push(on);const floor=Math.ceil(boss.maxHp*lastLife);
 for(let i=0;i<30;i++){boss.broken=0;strike(g,boss,1e6);tick(g,1)}
 assert.equal(g.phase,"boss");assert.equal(boss.hp,floor);assert.equal(a.phase,2);assert.equal(sky.at(-1),true);assert.ok(a.posts.every(m=>m.link.visible));
 let broken=0;
 until(g,()=>{const n=a.posts.filter(m=>m.on).length;if(n>broken){broken=n;if(n<3){strike(g,boss,1e6);assert.equal(boss.hp,floor,n+" of 3 is not enough")}}return !boss.chained},()=>a.now?.p||boss.pos,1500);
 assert.ok(a.posts.every(m=>m.on&&!m.link.visible));assert.equal(sky.at(-1),false);
 strike(g,boss,1e6);assert.equal(g.phase,"celebrate");assert.equal(sky.at(-1),false);
});
test("arena 4: a victory always clears the chains and brings the day back; so does leaving",()=>{
 const dark=()=>{const d=duel(4),sky=[];d.g.onEclipse=on=>sky.push(on);d.g.showFreed=()=>{};d.g.narrate=()=>{d.g.reading=true};d.boss.hp=d.boss.maxHp*.3;tick(d.g,1);assert.equal(sky.at(-1),true);assert.ok(d.a.posts.every(m=>m.link.visible&&m.link.parent&&m.art.parent));return {...d,sky}};
 const props=a=>[...a.posts,...a.portals,...a.zones].flatMap(m=>[m.ring,m.art,m.link]).filter(Boolean);
 const {g,boss,a,sky}=dark();g.kill(boss,g.active());
 assert.equal(g.phase,"celebrate");assert.ok(g.shard.freed,"the freed celebration still plays");assert.ok(props(a).every(m=>!m.parent),"nothing of the arena is left");
 assert.equal(sky.at(-1),false);assert.equal(g.eclipseOn,false);tick(g,60);assert.equal(sky.at(-1),false);
 const left=dark();left.g.backToTitle();assert.equal(left.sky.at(-1),false);assert.ok(props(left.a).every(m=>!m.parent));
});
test("every chapter keeps its own milestone, also after a reload",()=>{
 const g=chapter(4);g.account.trail(4,5);g.account.trail(2,3);
 g.startRun(false,true,false,1);reachStep(g,1);
 const again=run();assert.deepEqual([1,2,3,4].map(n=>again.account.path(n)),[1,3,0,5]);
 again.startRun(false,true,false,1);assert.deepEqual([1,2,3,4].map(n=>again.account.path(n)),[0,3,0,5],"a new start forgets only its own");
 again.account.trail(1,4);again.account.dawnWin(1,"fight");assert.deepEqual([1,2,3,4].map(n=>again.account.path(n)),[0,3,0,5],"a win forgets only its own");
 again.resumeStory=true;again.startRun(false,true,false,4);assert.equal(again.phase,"boss");
});
test("an older save with one milestone is carried over; damaged ones are dropped one by one",()=>{
 const open=extra=>{const box=new Map([["wahaj-expedition-v1",JSON.stringify({version:1,daily:{},unlocks:{},chapter:3,...extra})]]);return profile({getItem:k=>box.get(k),setItem:(k,v)=>box.set(k,v)})};
 const all=a=>[1,2,3,4].map(n=>a.path(n));
 const old=open({path:{chapter:3,step:4}});assert.deepEqual(all(old),[0,0,4,0]);assert.equal(old.trail(1,2),true);old.refresh();assert.deepEqual(all(old),[2,0,4,0]);assert.equal(old.state.path,undefined);
 assert.deepEqual(all(open({path:{chapter:3,step:4},paths:{3:5,1:1}})),[1,0,5,0],"the newer record wins");
 assert.deepEqual(all(open({paths:{1:9,2:"3",3:6,4:2}})),[0,0,6,0]);
 for(const paths of [null,7,"x",[]]){const a=open({paths});assert.equal(a.blocked,false);assert.deepEqual(all(a),[0,0,0,0])}
});
test("a refused save is never shown as saved, however often the chapter is retried",()=>{
 const g=chapter(2),put=localStorage.setItem;
 try{
  localStorage.setItem=()=>{throw Error("full")};reachStep(g,2);assert.deepEqual(g.shard.kept,{n:2,ok:false});
  for(let i=0;i<3;i++){g.pilot().iFrame=0;g.defeatHero();g.resumeStory=true;g.startRun(false,true,false,2);assert.equal(g.shard.index,2);assert.deepEqual(g.shard.kept,{n:2,ok:false});assert.equal(markSaved(g,2),false)}
 }finally{localStorage.setItem=put}
 assert.equal(run().account.path(2),0,"a reload really has nothing");
 // The next stop is written, and from there on the flag is honest again.
 g.pilot().iFrame=1e9;reachStep(g,3);assert.deepEqual(g.shard.kept,{n:3,ok:true});g.defeatHero();g.resumeStory=true;g.startRun(false,true,false,2);assert.deepEqual(g.shard.kept,{n:3,ok:true});
 const back=run();back.resumeStory=true;back.startRun(false,true,false,2);assert.deepEqual(back.shard.kept,{n:3,ok:true},"a milestone read from the save is a saved one");
});

test("milestones are saved on the road, at the arena and in the duel, and a retry starts there",()=>{
 for(let n=1;n<=4;n++){
  const g=chapter(n);assert.equal(markOf(g,n),0);reachStep(g,3);assert.equal(g.account.path(n),3);
  g.defeatHero();const again=run();again.resumeStory=true;again.startRun(false,true,false,n);
  const s=again.shard;assert.equal(s.index,3);assert.ok(s.road);assert.ok(again.pilot().pos.distanceTo(s.steps[2].home)<1);assert.equal(again.pilot().hp,again.pilot().maxHp);
  if(n===1)assert.ok(s.flame);if(n===3)assert.equal(s.followers.length,2);
  reachStep(again,5);tick(again,160);assert.equal(again.shard.road,false);assert.ok(n%2===0||n===3?again.account.path(n)===5:again.account.state.cleared===1);
 }
});
test("a lost guardian fight goes on in the arena; a new start and a win forget the milestone",()=>{
 for(let n=1;n<=4;n++){
  const {g}=duel(n);assert.equal(g.account.path(n),n%2?6:5);g.pilot().iFrame=0;g.defeatHero();assert.equal(g.mode,"defeat");
  g.resumeStory=true;g.startRun(false,true,false,n);assert.equal(g.phase,"boss");assert.ok(g.shard.arena);assert.equal(g.resumeStory,false);assert.equal(g.enemies.filter(e=>e.enemyKind==="boss").length,1);
  g.startRun(false,true,false,n);assert.equal(g.shard.index,0);assert.equal(g.account.path(n),0);
  g.account.trail(n,4);g.account.dawnWin(n,"share");assert.equal(g.account.path(n),0);
 }
});
test("a refused save still keeps the milestone for this visit, and a bad one is thrown away",()=>{
 const g=chapter(1);const commit=g.account.trail;g.account.trail=()=>false;reachStep(g,2);assert.equal(markOf(g,1),2);assert.equal(g.shard.kept.ok,false);g.account.trail=commit;
 for(const path of [{chapter:3,step:2},{chapter:1,step:9},{chapter:"1",step:1},null,7]){
  const box=new Map([["wahaj-expedition-v1",JSON.stringify({version:1,daily:{},unlocks:{},chapter:2,path})]]),a=profile({getItem:k=>box.get(k),setItem:(k,v)=>box.set(k,v)});
  assert.equal(a.blocked,false);assert.equal(a.path(1),0);assert.equal(a.path(3),0);
 }
 const box=new Map(),a=profile({getItem:k=>box.get(k),setItem:(k,v)=>box.set(k,v)});assert.equal(a.trail(2,1),false,"a closed chapter has no milestone");
});
test("props of the road and the arena never pile up in the scene",()=>{
 const g=chapter(1);g.backToTitle();const base=g.scene.children.length;
 for(let n=1;n<=4;n++){g.account.dawnWin(n,"share");g.startRun(false,true,false,n);reachStep(g,2);g.account.trail(n,n%2?6:5);g.storyPath=null;g.resumeStory=true;g.startRun(false,true,false,n);tick(g,30);g.backToTitle();assert.equal(g.scene.children.length,base,"chapter "+n)}
});

test("freeing a guardian bursts its chains and lights its piece of the sun, in Story only",()=>{
 for(let n=1;n<=4;n++){
  const {g,boss}=duel(n),seen=[],sounds=[];g.showFreed=v=>seen.push(v);g.freeSound=()=>sounds.push(1);
  let asked=null;g.narrate=(title,speech,goalLine,options)=>{asked={title,options};g.reading=true};
  const before=g.account.state.cleared;boss.hp=0;g.kill(boss,g.active());
  assert.equal(seen.length,1);assert.deepEqual([seen[0].piece,seen[0].lit],[n-1,n]);assert.equal(sounds.length,1);assert.ok(g.shard.freed.links>=8);
  assert.equal(asked,null,"the celebration comes before the scene");if(n<4)assert.equal(g.account.state.cleared,n);else assert.equal(before,3);
  tick(g,200);assert.ok(asked,"then the story goes on");assert.equal(g.phase,"celebrate");
 }
 saved.clear();const forge=run(),seen=[];forge.showFreed=v=>seen.push(v);forge.startRun(false,true);forge.beginBoss();const b=forge.enemies.find(e=>e.enemyKind==="boss");b.shields=0;b.hp=0;forge.kill(b,forge.active());
 assert.deepEqual(seen,[]);assert.equal(forge.account.state.cleared,0);
});

const roster=["warrior","ninja","mage","heavy"];
const teamOf=(bots,size,route=null)=>{const g=run(),party=new Party(g,partyAPI(g),roster.slice(0,size),0,bots,false,[],route);return {g,party}};
test("spare lives make the bot team's arena harder, more so later and with more bots",()=>{
 assert.deepEqual(botPressure(30,0),{mob:1,boss:1,hit:1,quota:0,extra:0});
 for(const bots of [1,2,3]){
  let last=botPressure(1,bots);assert.deepEqual(last,{mob:1,boss:1,hit:1,quota:0,extra:0});
  for(let n=2;n<=25;n++){const p=botPressure(n,bots);for(const key of ["mob","boss","hit"])assert.ok(p[key]>last[key],key+n);assert.ok(p.quota>=last.quota);last=p}
  assert.ok(last.boss<=1.5&&last.mob<=1.34&&last.hit<=1.24);if(bots>1)assert.ok(last.boss>botPressure(25,bots-1).boss);
 }
 for(const route of [null,"power1"])for(const wave of [5,12,20]){
  saved.clear();const bots=teamOf(true,4,route),mates=teamOf(false,4,null);bots.g.wave=mates.g.wave=wave;
  const p=botPressure(wave,3),foe=(party,kind)=>{const u={enemyKind:kind,speed:3,hp:1000,maxHp:1000};party.scaleEnemy(u);return u.maxHp};
  const mob=route?teamSpec(3).mob:1+3*.48,boss=route?teamSpec(3).boss:1+3*.86;
  assert.equal(foe(bots.party,"brute"),Math.round(1000*mob*p.mob));assert.equal(foe(bots.party,"boss"),Math.round(1000*boss*p.boss));
  assert.equal(foe(mates.party,"brute"),2440,"people online are unchanged");assert.equal(foe(mates.party,"boss"),3580);
  bots.g.squadPlan=mates.g.squadPlan=null;
  if(!route){assert.ok(bots.g.threat(1000)>=mates.g.threat(1000)*(p.hit-.01));assert.equal(bots.g.goalFor(wave)-mates.g.goalFor(wave),p.quota)}
  else assert.equal(bots.g.goalFor(wave),goal(wave)+teamSpec(3).quota+p.quota);
 }
});
test("a late Power boss sends the bot team one helper at a time, and nobody else",()=>{
 const boss=(g,wave)=>{g.clearCombat();g.wave=wave;g.applyRound(wave);g.trial.encounter&&(g.trial.encounter.pending=false);g.beginBoss();const b=g.enemies.find(e=>e.enemyKind==="boss");assert.ok(b);const count=()=>g.enemies.filter(e=>e.alive&&e.enemyKind!=="boss"&&!e.node).length;g.fillMobs();const now=count();g.simClock+=10;g.fillMobs();const later=count();g.simClock+=10;g.fillMobs();return [now,later,count()]};
 saved.clear();assert.deepEqual(boss(teamOf(true,4,"power11").g,20),[0,1,1]);
 saved.clear();const solo=run();solo.startRun(false,false,false,0,"power11");assert.deepEqual(boss(solo,20),[0,0,0]);
});
test("solo numbers are exactly what they were",()=>{
 // Taken from the build before this batch.
 saved.clear();const g=run();g.squadPlan=null;const out=[];
 for(const wave of [1,2,5,10,20,30]){g.wave=wave;g.compositionRoll=()=>.99;out.push([wave,g.goalFor(wave),g.threat(100),g.spawnEnemy("swarmer",1,1).maxHp,g.spawnEnemy("brute",1,1).maxHp])}
 assert.deepEqual(out,[[1,7,100,40,170],[2,9,111,46,197],[5,18,131,66,279],[10,33,163,98,418],[20,48,221,146,622],[30,48,278,194,826]]);
});
test("release 1.4.6-playtest is one number everywhere and asks for no new permission",async()=>{
 const [pack,gradle,sw,manifest,html,policy]=await Promise.all(["package.json","android/build.gradle","sw.js","android/src/main/AndroidManifest.xml","index.html","PRIVACY_1_6_DRAFT.html"].map(read));
 assert.equal(version,"1.4.6-playtest");assert.equal(JSON.parse(pack).version,version);assert.match(gradle,/versionCode 15\b/);assert.match(gradle,/versionName releaseVersion/);assert.ok(policy.includes(version));
 assert.match(html,/id="hud-more"[^>]*>[^<]*<small class="build-badge"/);assert.doesNotMatch(manifest,/INTERNET|RECORD_AUDIO/);
 for(const f of ["tasks.js","freed.js"])assert.ok(sw.includes('"./assets/'+f+'"'),f);
 for(const text of [html,sw,gradle,pack])assert.doesNotMatch(text,/1\.2\.[01]\b/);
});
