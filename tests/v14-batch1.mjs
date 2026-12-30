// Batch 1: no fight may ever freeze, a wider arena, the boss's last stand, and weight only for blows that land.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,tick,idle,saved} from "./harness.mjs";
import {telegraph,readWarning,dangerLevel,sweepWarnings,ringBand,ringFront,ringReach} from "../assets/danger.js";
import {arenaSpread,buildArena,reachSpread,shapes} from "../assets/arena.js";
import {Party} from "../assets/party.js";
import {Qx,partyAPI} from "../assets/game.js";
import {bladeReach} from "../assets/impact.js";
import {renderRatio,ratioFloor,smoothEdges} from "../assets/tuning.js";
import {M0 as Scene,Qe as Group,ne as Mesh,Dt as BoxGeometry,R as Vec} from "../assets/three-runtime.js";
import {metamorph,script,rageRate} from "../assets/duels.js";
import {classes} from "../assets/embers.js";
const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const bossOf=g=>g.enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");
const tower=floor=>{saved.clear();const g=run();const fresh=g.account.refresh;g.account.refresh=function(...a){const out=fresh.apply(this,a);this.state.floor=floor;return out};g.startRun(false,false,true);assert.equal(g.wave,floor);return g};
const random=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1)+0x6d2b79f5|0;return ((seed^seed>>>14)>>>0)/4294967296};
// Everything a frame hands to the drawing code, the rumble and a joined phone must be a real number.
const sound=(g,tag)=>{
 for(const u of [g.pilot(),...g.enemies,...g.allies]){
  assert.ok([u.pos.x,u.pos.y,u.pos.z,u.vel.x,u.vel.z,u.yaw,u.hp].every(Number.isFinite),tag+" "+u.enemyKind+" "+u.name);
  // Bodies are pushed back inside on the same frame; a knockback may lean out by a step.
  assert.ok(Math.hypot(u.pos.x,u.pos.z)<=g.arenaRadius()+1.5,tag+" stranded "+u.enemyKind);
 }
 for(const t of g.telegraphs){
  assert.ok([t.pos.x,t.pos.z,t.dir.x,t.dir.z,t.radius,t.length,t.t,t.dur].every(Number.isFinite)&&t.dur>0,tag+" "+t.kind);
  assert.ok(t.kind!=="line"||Math.abs(Math.hypot(t.dir.x,t.dir.z)-1)<.01,tag+" a line needs a direction");
 }
 assert.ok(Number.isFinite(dangerLevel(g,g.pilot())),tag);
};
const fight=(g,frames,tag,seed)=>{
 const next=random(seed);let input=idle;
 for(let f=0;f<frames;f++){
  const h=g.pilot();h.hp=h.maxHp;
  if(f%20===0){const turn=next()*6.3,go=next()>.25;input={x:go?Math.cos(turn):0,y:go?Math.sin(turn):0,ult:-1}}
  if(f%47===0)g.startLight();if(f%200===90)g.startSkill();if(f%113===60)g.startHeavy();
  tick(g,1,input);sound(g,tag);
 }
};
for(const part of [0,1,2])test("Boss Tower floors "+(part*10+1)+"-"+(part*10+10)+": every form of every boss keeps running",()=>{
 for(let floor=part*10+1;floor<=part*10+10;floor++){
  const g=tower(floor),b=bossOf(g);assert.ok(b,"floor "+floor);b.maxHp=b.hp=1e6;
  fight(g,160,"floor "+floor,floor);
  b.hp=b.maxHp*.45;fight(g,360,"floor "+floor+" changed",floor+40);
  b.hp=b.maxHp*.12;fight(g,300,"floor "+floor+" enraged",floor+80);
  if(b.alive)assert.ok(b.enraged,"floor "+floor);
 }
});
test("all four masters run every changed attack to its end",()=>{
 for(let id=0;id<4;id++){
  const g=tower([1,2,3,4][id]),b=bossOf(g);b.maxHp=b.hp=1e6;b.master=id;b.hp=b.maxHp*.4;b.evolved=true;metamorph(g,b);
  for(let move=0;move<8;move++){b.shields=0;b.sequence=null;b.moves=move;script(g,b,g.pilot());fight(g,150,"master "+id+" move "+move,id*9+move+1)}
 }
});
test("the changed Dune Sultan's widening ring has a full description and hurts where it is drawn",()=>{
 const g=tower(1),b=bossOf(g);b.master=0;b.evolved=true;b.hp=b.maxHp*.4;metamorph(g,b);
 let ring;for(let move=0;move<12&&!ring;move++){b.sequence=null;b.shields=0;b.moves=move;b.ai="chase";script(g,b,g.pilot());for(let f=0;f<150&&!ring;f++){g.pilot().hp=g.pilot().maxHp;tick(g,1);ring=g.telegraphs.find(t=>t.kind==="ring"&&!t.done)}}
 assert.ok(ring,"the ring was cast");assert.ok(Number.isFinite(ring.dir.x)&&Number.isFinite(ring.dir.z));
 const h=g.pilot(),was=h.pos.clone(),front=ringFront(ring.t/ring.dur,ring.radius);
 const near=at=>{h.pos.set(ring.pos.x+at,0,ring.pos.z);return dangerLevel({telegraphs:[ring],projectiles:[],enemies:[]},h)};
 assert.ok(near(front+ringReach*.5)>0);assert.ok(near(Math.max(0,front-ringReach*.5))>0);h.pos.copy(was);
});
test("a broken warning is repaired or dropped, never thrown",()=>{
 for(const t of [{kind:"ring"},{kind:"line",pos:{x:NaN,y:0,z:1},dir:{x:0,z:0},length:NaN},{kind:"circle",pos:null,dir:null,radius:-3,dur:0,t:NaN},{}]){
  telegraph(t);assert.ok([t.pos.x,t.pos.z,t.dir.x,t.dir.z,t.radius,t.length,t.t,t.dur].every(Number.isFinite)&&t.dur>0);
  assert.ok(Number.isFinite(dangerLevel({telegraphs:[t],projectiles:[],enemies:[]},{alive:true,pos:{x:0,y:0,z:0},radius:.46})));
 }
 assert.doesNotThrow(()=>[null,undefined,[],["ring"],{},7].forEach(readWarning));
});
test("Story guardians and every playable hero survive a changed boss",()=>{
 for(let n=1;n<=4;n++){
  saved.clear();const g=run();for(let i=1;i<n;i++)g.account.dawnWin(i,"fight");g.account.trail(n,n%2?6:5);g.resumeStory=true;g.startRun(false,true,false,n);
  const b=bossOf(g);assert.ok(b,"chapter "+n);b.maxHp=b.hp=1e6;fight(g,200,"chapter "+n,n);b.hp=b.maxHp*.45;fight(g,300,"chapter "+n+" changed",n+5);b.hp=b.maxHp*.14;fight(g,240,"chapter "+n+" last",n+9);
 }
 for(const job of Object.keys(classes)){
  const g=run(job);g.beginBoss();const b=bossOf(g);b.maxHp=b.hp=1e6;b.hp=b.maxHp*.4;
  for(let i=0;i<3;i++){const h=g.pilot();h.cd=0;g.ultCharge[0]=100;g.tryUlt(0);fight(g,150,job,i+20);g.pilot().cd=0;g.startSkill()}
 }
});
test("the floor is 35-45% wider than it was, attacks reach as far as before, and everyone starts inside it at a fair distance",()=>{
 assert.equal(reachSpread,1.11);assert.ok(arenaSpread/reachSpread>=1.35&&arenaSpread/reachSpread<=1.45);
 for(const wave of [1,2,3,4,5,6,7,8]){
  const g=run();g.wave=wave;g.applyRound(wave);const layout=g.arenaRadius()/arenaSpread*reachSpread;
  assert.ok(Math.abs(g.reachMul()*12.35-layout)<1e-6,"wave "+wave);
  g.fillMobs();g.beginBoss();tick(g,2);
  for(const u of [g.pilot(),...g.enemies])assert.ok(g.layout.contains(u.pos,g.layout.shape==="circle"?u.radius:Math.min(u.radius,1.4)-1e-6),"wave "+wave+" "+u.enemyKind);
  let far=0;for(let a=0;a<6.28;a+=.05){const p=g.pilot().pos.clone().set(99*Math.cos(a),0,99*Math.sin(a));g.clampPos(p,.46);const d=Math.hypot(p.x,p.z);assert.ok(d<=g.arenaRadius()+.01,"wave "+wave);far=Math.max(far,d)}
  assert.ok(far>layout,"the new ground can be walked on, wave "+wave+": "+far+" of "+layout);
 }
});
test("on every floor and size enemies and guardians arrive on the ground, near enough to be seen and never on top of the hero",()=>{
 for(const [k,shape] of shapes.entries())for(const size of ["small","mid","large"]){
  const g=run();g.arenaSize=size;g.layout=buildArena(shape,g.arenaRadius());const h=g.pilot(),r=g.arenaRadius();
  // In the middle, and at the wall in four directions.
  for(const [x,z] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
   h.pos.set(x,0,z);g.clampPos(h.pos,h.radius);const tag=[shape,size,x|0,z|0].join(" ");
   for(let i=0;i<6;i++){
    g.clearCombat();g.spawnTrash();const e=g.enemies.find(u=>u.alive&&!u.node),d=g.dist(e.pos,h.pos);
    assert.ok(g.layout.contains(e.pos,Math.min(e.radius,1.4)-1e-6),tag+" is on the floor");
    assert.ok(d>=4&&d<=12.5*g.sizeMul(),tag+" at "+d);
   }
   const boss=g.spawnPoint(h,k,7.4*g.reachMul(),1.35);assert.ok(g.layout.contains(boss,1.35-1e-6)&&g.dist(boss,h.pos)>=4.5,tag+" guardian at "+g.dist(boss,h.pos));
  }
 }
});
const rage=()=>{const g=tower(1),b=bossOf(g);tick(g,2);return {g,b}};
test("a boss turns red once at 15%, hits 22% harder and acts about 12% faster",()=>{
 const {g,b}=rage();let shown=0;const show=g.showEnrage;g.showEnrage=function(e){shown++;show.call(this,e)};
 assert.equal(b.enraged,false);assert.equal(b.enrageDamageMult,1);const calm=g.threat(100,b),other=g.threat(100);
 b.hp=Math.floor(b.maxHp*.16);tick(g,1);assert.equal(b.enraged,false);
 b.hp=Math.floor(b.maxHp*.15);tick(g,1);assert.equal(b.enraged,true);assert.equal(b.enrageDamageMult,1.22);
 assert.ok(g.enrageT>0&&g.enrageT<2);assert.ok(Math.abs(g.threat(100,b)/calm-1.22)<.02);assert.equal(g.threat(100),other,"only the boss is angry");
 assert.ok(rageRate>=1.1&&rageRate<=1.15);
 b.hp=b.maxHp;tick(g,3);b.hp=1;tick(g,3);assert.equal(shown,1,"once per fight");
 for(let i=0;i<150;i++){g.pilot().hp=g.pilot().maxHp;tick(g,1)}assert.equal(g.enrageT,0,"the words leave by themselves");
});
test("rage ends with the boss, a restart, a new round and recruitment",()=>{
 let {g,b}=rage();b.hp=1;tick(g,1);assert.ok(b.enraged);g.kill(b);assert.equal(b.enraged,false);assert.equal(b.enrageDamageMult,1);
 ({g,b}=rage());b.hp=1;tick(g,1);g.startRun(false,false,true);assert.equal(g.enrageT,0);const again=bossOf(g);assert.notEqual(again.hp,1);assert.equal(again.enraged,false);tick(g,5);assert.equal(again.enraged,false);
 ({g,b}=rage());b.hp=1;tick(g,1);g.recruitBoss(b);assert.equal(b.enraged,false);assert.equal(g.enrageT,0);tick(g,30);assert.equal(b.enraged,false,"a friend is never enraged");
});
const range=(job="warrior")=>{const g=run(job);g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=()=>{};g.critChance=()=>-1;const h=g.active();h.pos.set(0,0,0);h.yaw=0;tick(g,1);g.hitStop=0;return {g,h}};
test("a missed finisher, heavy, slam or skill never freezes the fight; a hit does",()=>{
 const seen=(g,h,frames=60)=>{let top=0;const stop=g.freeze;g.freeze=function(...a){stop.apply(this,a);top=Math.max(top,this.hitStop)};tick(g,frames);return top};
 for(const job of ["warrior","heavy","dragon","samurai","lancer","shadow"])for(const hit of [false,true]){
  const swing=(name,go,frames)=>{const {g,h}=range(job);if(hit){const f=g.spawnEnemy("brute",0,1.4);f.hp=f.maxHp=1e5}go(g,h);const top=seen(g,h,frames);if(hit)assert.ok(top>0&&top<=.09,job+" "+name+" "+top);else{assert.equal(top,0,job+" "+name);assert.equal(g.hitStop,0)}};
  swing("light",g=>g.startLight());
  swing("finisher",(g,h)=>{g.startLight();h.swing.finisher=true});
  swing("skill",g=>g.startSkill(),90);
  swing("ultimate",g=>{g.ultCharge[0]=100;g.tryUlt(0)},150);
 }
});
test("a crowd or a fast chain cannot stack freezes, and a shared fight keeps them shorter",()=>{
 const {g}=range();for(let i=0;i<9;i++)g.freeze(.06,true);assert.equal(g.hitStop,.06);
 g.hitStop=0;g.freeze(.06,true);assert.equal(g.hitStop,0,"still resting");g.simClock+=.2;g.freeze(.06,true);assert.equal(g.hitStop,.06);
 const net=range().g;net.authoritative=true;net.freeze(.08,true);assert.ok(net.hitStop>0&&net.hitStop<=.045);
});
test("a struck body is pressed, springs back to exactly its size and flashes white, softer in a chain",()=>{
 const {g,h}=range(),f=g.spawnEnemy("brute",0,2);f.hp=f.maxHp=1e5;g.updateEnemies=()=>{};
 g.damage(f,30,h.pos,0,0,1,0,f.accent,null,false,true);assert.ok(f.squash>0);assert.equal(f.flash,1);assert.equal(f.pop,1);
 g.poseAll(1/60);assert.ok(f.pose.scale.y<1&&f.pose.scale.x>1&&f.pose.scale.y>.8);
 g.damage(f,30,h.pos,0,0,1,0,f.accent,null,false,true);assert.ok(f.pop<1);
 for(let i=0;i<60;i++)g.poseAll(1/60);assert.equal(f.squash,0);assert.ok(Math.abs(f.pose.scale.y-1)<1e-6);
});
test("the alert speaks both languages and nothing new is fetched",async()=>{
 const [page,locale,css,light]=await Promise.all(["index.html","assets/words.js","assets/hud.css","assets/radiance.js"].map(read));
 assert.match(page,/id="enrage"[^>]*>غضب الزعيم!</);assert.match(locale,/"غضب الزعيم!":"BOSS ENRAGED!"/);assert.match(css,/#enrage\{[^}]*pointer-events:none/);assert.doesNotMatch(light,/fetch\(|https?:/);
});

const broken=()=>[null,7,{kind:"ring",visual:{}},{kind:"ring",crossed:{}},undefined,"ring",[],{kind:"circle",dmg:50,dur:.05,radius:3},
 {kind:"ring",dmg:50,pos:{x:0,z:0},dur:.05},{kind:"line",dmg:50,pos:{x:0,z:0},dur:.05},{kind:"ring",whole:true,pos:{x:0,z:0},radius:5,visual:{dispose(){}},crossed:{}}];
test("a malformed warning costs no frame: it is gone or harmless on every following frame, and in every clean-up",()=>{
 const hero={alive:true,pos:{x:0,y:0,z:0},radius:.46};
 for(const [i,bad] of broken().entries()){
  const g=run(),h=g.pilot(),hits=[],hurt=g.hurtFriend;g.fillMobs=()=>{};g.clearCombat();h.pos.set(0,0,0);g.hurtFriend=function(...a){hits.push(a[1]);return hurt.apply(this,a)};
  assert.equal(dangerLevel({telegraphs:[bad]},hero),-1,"case "+i);assert.equal(dangerLevel({telegraphs:[broken()[i]]},h),-1);
  g.telegraphs.push(broken()[i]);
  for(let f=0;f<4;f++){tick(g,1);assert.ok(g.telegraphs.every(t=>t&&telegraph(t)===t),"case "+i);assert.ok(Number.isFinite(dangerLevel(g,h)))}
  if(i!==10)assert.equal(g.telegraphs.length,0,"case "+i+" is removed at once");
  tick(g,60);assert.equal(g.telegraphs.length,0);assert.deepEqual(hits,[],"no phantom attack, case "+i);assert.equal(h.anim==="hit",false);
  // Pushed after the frame, straight into each clean-up.
  g.telegraphs.push(broken()[i]);assert.doesNotThrow(()=>g.cancelThreats("nobody"));assert.doesNotThrow(()=>g.startDodge?.());
  assert.doesNotThrow(()=>g.clearCombat());assert.equal(g.telegraphs.length,0);
  g.telegraphs.push(broken()[i]);assert.doesNotThrow(()=>g.updateTelegraphs(1/60));
 }
 let freed=0;const lost={kind:"ring",dmg:9,visual:{set(){},dispose(){freed++}}},list=[lost,null];sweepWarnings(list);assert.equal(list.length,0);assert.equal(freed,1,"its drawing leaves once");
 // Spoilt after it was accepted: repaired again.
 const late=telegraph({kind:"ring",pos:{x:0,z:0},radius:4,dmg:3});late.visual={};late.crossed={};late.t=NaN;assert.equal(telegraph(late),late);assert.ok(late.crossed instanceof Set);assert.doesNotThrow(()=>late.visual.set(1));assert.equal(late.t,0);
});
test("a wave without damage or size passes through everyone without a stagger",()=>{
 for(const [dmg,radius,hurts] of [[undefined,5,false],[0,5,false],[-4,5,false],[NaN,5,false],[12,0,false],[12,NaN,false],[12,5,true]]){
  const g=run(),h=g.pilot();g.fillMobs=()=>{};g.updateEnemies=()=>{};g.clearCombat();h.pos.set(2,0,0);h.iFrame=0;const hp=h.hp;let calls=0,hurt=g.hurtFriend;g.hurtFriend=function(...a){calls++;return hurt.apply(this,a)};
  g.telegraphs.push({kind:"ring",pos:{x:0,z:0},radius,dur:.6,dmg});let stop=0;
  for(let f=0;f<60;f++){tick(g,1);stop=Math.max(stop,g.hitStop)}
  assert.equal(calls>0,hurts,dmg+" "+radius);assert.equal(h.hp<hp,hurts);if(!hurts){assert.equal(stop,0);assert.notEqual(h.anim,"hit")}
 }
});
// The real drawing code, without a page.
const painter=()=>Object.assign(Object.create(Qx.prototype),{scene:new Scene(),bands:[]});
test("the drawn ring covers exactly the strip that hurts, from one reused buffer",()=>{
 const v=painter(),radius=9*reachSpread,ring=v.ringTelegraph(new Vec(1,0,2),radius),array=ring.mesh.geometry.attributes.position.array,geometry=ring.mesh.geometry;
 const h=run().pilot();
 for(const f of [0,.05,.2,.5,.8,1]){
  ring.set(f);const front=ringFront(f,radius);ring.mesh.updateMatrixWorld(true);let inner=Infinity,outer=0;const p=new Vec(),a=ring.mesh.geometry.attributes.position;
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(ring.mesh.matrixWorld);const d=Math.hypot(p.x-1,p.z-2);inner=Math.min(inner,d);outer=Math.max(outer,d);assert.ok(Math.abs(p.y-.1)<1e-6)}
  assert.ok(Math.abs(inner-Math.max(0,front-ringReach))<1e-4&&Math.abs(outer-front-ringReach)<1e-4,f+": "+inner+" "+outer);assert.deepEqual(ringBand(front),[Math.max(0,front-ringReach),front+ringReach]);
  // The damage code agrees with the picture on both edges.
  for(const [at,hit] of [[inner-.02,false],[inner+.02,true],[outer-.02,true],[outer+.02,false]]){
   if(at<0)continue;const g=run();g.clearCombat();g.fillMobs=()=>{};const hero=g.pilot();hero.pos.set(at,0,0);hero.iFrame=0;let n=0;g.hurtFriend=()=>n++;
   g.telegraphs.push({kind:"ring",pos:{x:0,z:0},radius,t:f,dur:1,dmg:5});g.updateTelegraphs(0);assert.equal(n>0,hit,"front "+front+" at "+at);
  }
 }
 assert.equal(ring.mesh.geometry.attributes.position.array,array,"no new buffer per frame");
 ring.dispose();ring.dispose();assert.equal(v.scene.children.length,0);assert.equal(v.bands.length,1);
 assert.equal(v.ringTelegraph(h.pos,4).mesh.geometry,geometry,"the next wave takes the same outline");
});
const pair=(jobs=["warrior","mage"])=>{
 const host=run(jobs[0]),guest=run(jobs[1]),lead=new Party(host,partyAPI(host),jobs,0),mate=new Party(guest,partyAPI(guest),jobs,1);
 for(const p of lead.players)p.hero.hp=p.hero.maxHp=99999;
 return {host,guest,lead,mate,send:()=>mate.receive(JSON.parse(JSON.stringify(lead.snapshot())))};
};
test("two waves of one attacker on one spot stay two marks on a joined screen",()=>{
 const {host,guest,mate,send}=pair();host.telegraphs=[];const drawn=[];
 const vfx=guest.vfx;guest.vfx=new Proxy({ringTelegraph:()=>{const m={at:[],gone:0,set(f){this.at.push(f)},dispose(){this.gone++}};drawn.push(m);return m}},{get:(o,k)=>o[k]??vfx[k]});
 const wave=t=>host.telegraphs.push(telegraph({kind:"ring",owner:"sultan",pos:{x:1,z:1},dir:{x:0,z:1},radius:9,dur:1.5,t,dmg:5}));
 wave(.9);wave(.1);send();assert.equal(drawn.length,2);assert.equal(mate.marks.size,2);assert.notEqual(drawn[0].at[0],drawn[1].at[0],"each keeps its own progress");
 send();assert.equal(drawn.length,2,"the same waves are not drawn again");
 host.telegraphs.shift();send();assert.deepEqual(drawn.map(m=>m.gone),[1,0]);assert.equal(mate.marks.size,1);
 // A frame of an older host has no numbers and still draws.
 const old=JSON.parse(JSON.stringify(mate.incoming.length?host.party.snapshot():{}));for(const w of old.warnings)w.length=8;mate.receive(old);assert.equal(mate.marks.size,1);
});
test("a volley of a ranged finisher lands its weight once, and nothing reopens the pause between freezes",()=>{
 for(const job of ["watar","ninja","mage","archer"]){
  const {g,h}=range(job),starts=[];let punches=0,shots=0,last=0;
  for(const [x,z] of [[0,4],[-.9,5],[.9,5],[-1.8,6],[1.8,6],[0,7]]){const f=g.spawnEnemy("brute",x,z);f.hp=f.maxHp=1e6}
  const punch=g.punch;g.punch=function(...a){punches++;return punch.apply(this,a)};
  g.chainStep=3;g.chainT=1;g.startLight();assert.ok(h.swing,job);h.swing.finisher=true;
  let blows=new Set();
  for(let f=0;f<90;f++){
   tick(g,1);for(const p of g.projectiles)if(p.friendly){assert.ok(p.finisher);blows.add(p.blow);shots=Math.max(shots,g.projectiles.length)}
   if((g.nextHeavyStop||0)!==last){last=g.nextHeavyStop;starts.push(last)}
   if(!h.swing&&!g.projectiles.length)break;
  }
  if(["watar","ninja"].includes(job))assert.ok(shots>=3,job+" throws a volley: "+shots);
  assert.equal(blows.size,1,job);assert.equal(punches,1,job+" "+punches);
  for(let i=1;i<starts.length;i++)assert.ok(starts[i]-starts[i-1]>=.16-1e-9,job+" "+starts);
 }
 const {g}=range();g.punch(g.pilot().pos,g.pilot().accent,1,.041);const open=g.nextHeavyStop;
 g.punch(g.pilot().pos,g.pilot().accent,1,.07);assert.ok(Math.abs(g.hitStop-.07)<1e-9,"the same blow may weigh more");assert.equal(g.nextHeavyStop,open);
 g.hitStop=.02;g.punch(g.pilot().pos,g.pilot().accent,1,.07);assert.equal(g.hitStop,.02,"but it is not started again");
 g.simClock+=.1;g.hitStop=0;g.punch(g.pilot().pos,g.pilot().accent,1,.07);assert.equal(g.hitStop,0);assert.equal(g.nextHeavyStop,open);
});
test("a lost fight calms the boss for good",()=>{
 const {g,b}=rage();b.hp=1;tick(g,1);assert.ok(b.enraged&&g.enrageT>0);const red=b.rim.value.getHex();
 g.defeatHero();assert.equal(g.mode,"defeat");assert.deepEqual([b.enraged,b.enrageDamageMult,g.enrageT],[false,1,0]);
 tick(g,30);assert.deepEqual([b.enraged,b.enrageDamageMult,g.enrageT],[false,1,0],"and it stays calm");assert.notEqual(b.rim.value.getHex(),red);
 // Calmed in a running fight, the rage does not come a second time.
 const again=rage();again.b.hp=1;tick(again.g,1);again.g.endRage();tick(again.g,5);assert.equal(again.b.enraged,false);assert.equal(again.g.enrageT,0);
});
test("a joined screen drops the rage words when the boss joins, dies, leaves or the stage changes",()=>{
 for(const end of ["recruit","dies","leaves","stage","defeat"]){
  const {host,guest,send}=pair();host.beginBoss();const b=bossOf(host);send();assert.equal(guest.enrageT,0);
  b.hp=1;host.tickEnrage(b);send();const seen=guest.enemies.find(u=>u.enemyKind==="boss");assert.ok(seen.enraged&&guest.enrageT>1,end);
  send();assert.ok(guest.enrageT>1,"it stays while the boss is angry");
  if(end==="recruit")host.recruitBoss(b);
  if(end==="dies"){b.alive=false}
  if(end==="leaves")host.enemies=host.enemies.filter(u=>u!==b);
  if(end==="stage"){host.wave++;host.enemies=[]}
  if(end==="defeat")host.defeatHero();
  send();assert.equal(guest.enrageT,0,end);assert.equal(seen.enraged&&guest.enemies.includes(seen),false,end);
  if(end==="recruit"){assert.equal(host.phase,"celebrate");assert.ok(guest.allies.every(u=>!u.enraged))}
 }
});
test("automatic quality never draws under 0.75, whatever the render scale",()=>{
 for(const [width,height] of [[390,844],[844,390],[915,412],[1366,1024],[2560,1440]])for(const device of [1,2,3.5])for(const resolution of [50,75,100,120])for(const level of ["low","medium","high"])for(const lowScale of [.75/.84,1])for(const crisp of [true,false]){
  const v=renderRatio({level,adaptive:true,crisp,lowScale,resolution,device,width,height});assert.ok(v>=ratioFloor&&v<=1.75,[width,level,resolution,v].join());
 }
 const view={device:3,width:844,height:390};
 assert.equal(renderRatio({...view,level:"low",adaptive:true,lowScale:.75/.84,resolution:50}),.75);
 assert.equal(renderRatio({...view,level:"low",adaptive:false,resolution:50}),.42,"power saver and safe mode keep the player's scale");
 assert.equal(renderRatio({...view,level:"medium",adaptive:true}),1.5);assert.equal(renderRatio({...view,level:"high",adaptive:false}),1.75);
 for(const [quality,thermal,safe,on] of [["auto",false,false,true],["high",false,false,true],["ultra",false,false,true],["low",false,false,false],["medium",false,false,false],["auto",true,false,false],["auto",false,true,false]])assert.equal(smoothEdges({quality,thermal},safe),on);
});
test("a whole body stays on the round floor",()=>{
 for(const size of [1,1.35,1.75]){
  const layout=buildArena("circle",12.35*arenaSpread*size),g=run();g.layout=layout;
  for(const radius of [.15,.46,.89,.9,1.2,1.4,2.1])for(let a=0;a<6.28;a+=.3){
   const p=new Vec(80*Math.cos(a),0,80*Math.sin(a));g.clampPos(p,radius);assert.ok(layout.contains(p,radius),size+" "+radius);
   assert.ok(Math.abs(Math.hypot(p.x,p.z)+radius-12.35*arenaSpread*size)<1e-6,"and reaches the edge");
  }
 }
 const g=run();assert.equal(g.layout.shape,"circle");for(let i=0;i<240;i++){g.pilot().hp=g.pilot().maxHp;tick(g,1,{...idle,x:1});assert.ok(g.layout.contains(g.pilot().pos,g.pilot().radius))}
});
test("the light of a blade starts at its real tip, however the weapon is held",()=>{
 const holder=new Group(),shape=new Group(),blade=new Mesh(new BoxGeometry(.1,1.6,.3)),hook=new Mesh(new BoxGeometry(.8,.1,.1));
 blade.position.y=.5;hook.position.set(.3,1.2,0);hook.rotation.z=.6;shape.add(blade,hook);holder.add(shape);holder.rotation.set(.7,1.1,-.9);shape.rotation.set(.4,.2,.8);shape.scale.setScalar(1.3);
 const hookTop=1.2+.4*Math.sin(.6)+.05*Math.cos(.6);assert.ok(Math.abs(bladeReach(shape)-Math.max(1.3,hookTop))<1e-6,String(bladeReach(shape)));
 for(const [job,style] of [["warrior","sword"],["heavy","axe"],["shadow","scythe"],["lancer","spear"],["samurai","blade"]]){
  const g=run(job),h=g.active();g.startLight();tick(g,9);const own=h.grip.children.find(o=>o.name!=="weapon-seat"&&bladeReach(o)>0);if(!own)continue;
  // Measured again with the weapon lifted out of the hand, unturned: the plain bounds of its own points.
  own.updateWorldMatrix(true,true);const back=own.matrixWorld.clone().invert(),p=new Vec();let top=-Infinity;
  const visit=n=>{if(n.name==="weapon-seat")return;const a=n.isMesh&&n.geometry.attributes.position;if(a)for(let i=0;i<a.count;i++)top=Math.max(top,p.fromBufferAttribute(a,i).applyMatrix4(n.matrixWorld).applyMatrix4(back).y);n.children.forEach(visit)};visit(own);
  assert.ok(Math.abs(bladeReach(own)-Math.max(.2,top))<1e-4,job+" "+style+" "+bladeReach(own)+" "+top);
 }
});
