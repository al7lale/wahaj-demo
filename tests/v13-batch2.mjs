// Five-strike chains for every hero, and taking over a teammate when the player's own hero is down.
import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,idle} from "./harness.mjs";
import {Party,takeoverWait} from "../assets/party.js";
import {classes} from "../assets/embers.js";
import {comboOf,moveOf,steps,sustained} from "../assets/combos.js";
import {partyAPI} from "../assets/game.js";

const hold={...idle,light:true,lightHeld:true},jobs=Object.keys(classes);
const finite=h=>[h.pos.x,h.pos.z,h.vel.x,h.vel.z,h.yaw,h.hp,h.root.rotation.x,h.root.rotation.y,h.root.rotation.z].every(Number.isFinite);
const calm=g=>{for(const e of g.enemies)e.hp=e.maxHp=1e9;for(const h of [g.active(),...g.remoteFighters.map(p=>p.hero)])if(h.alive){h.hp=h.maxHp=99999}};
// Sustained damage per second of the three-strike chains these replaced.
const before={warrior:179.1,ninja:145.6,samurai:180.5,mage:124.3,lancer:185.5,heavy:188.9,archer:69.1,dragon:200,shadow:146,gunner:149.3,falcon:174.9,roots:100.9,tide:126.8,mirror:139.8,tayf:166.1,wameed:136.5,madar:145.4,watar:123.9};

test("every hero has five different strikes and only the fifth finishes",()=>{
 assert.equal(steps,5);assert.equal(jobs.length,18);
 for(const job of jobs){
  const {moves}=comboOf(job);assert.equal(moves.length,5,job);
  assert.equal(new Set(moves.map(m=>m.name)).size,5,job);
  const look=m=>JSON.stringify([m.clip,m.turn,m.shift,m.side,m.tilt,m.spin,m.hop,m.shots,m.arc,m.range]);assert.equal(new Set(moves.map(look)).size,5,job+" moves look different");
  assert.deepEqual(moves.map(m=>!!m.finisher),[false,false,false,false,true],job);assert.ok(moves[4].breaksGuard);
  for(const m of moves){for(const k of ["wind","active","end","range","arc","dmg","stagger"])assert.ok(Number.isFinite(m[k])&&m[k]>0,job+" "+m.name+" "+k);assert.ok(m.end>=m.wind);assert.ok(Number.isFinite(m.knock))}
  const hit=m=>m.dmg*(m.shots?.length||1);assert.ok(hit(moves[4])>=Math.max(...moves.slice(0,4).map(hit)),job+" finisher hits hardest");
  assert.ok(Math.abs(sustained(job)/before[job]-1)<.06,job+" keeps its damage: "+sustained(job));
  assert.equal(moveOf(job,9).step>=0,true);
 }
});
test("holding Attack plays all five in order and starts again, for all eighteen",()=>{
 for(const job of jobs){
  const g=run(job),h=g.active(),order=[],pips=[],names=new Set;
  for(let i=0;i<330;i++){
   calm(g);h.iFrame=1;tick(g,1,hold);assert.ok(finite(h),job+" stays finite");
   if(h.swing?.kind==="light"){names.add(h.swing.name);if(order.at(-1)!==h.swing.step)order.push(h.swing.step);assert.equal(g.hud.pips,h.swing.step+1)}
   if(pips.at(-1)!==g.hud.pips)pips.push(g.hud.pips);
  }
  assert.ok(order.length>=6,job+" "+order);order.forEach((s,i)=>assert.equal(s,i%5,job+" "+order));assert.equal(names.size,5,job);
  assert.deepEqual([...new Set(pips)].filter(Boolean).sort(),[1,2,3,4,5]);
 }
});
test("tapping chains too, waiting starts over, and a dodge cuts any strike short",()=>{
 const g=run("warrior"),h=g.active(),seen=[];
 for(let i=0;i<150;i++){calm(g);h.iFrame=1;tick(g,1,i%8?idle:{...idle,light:true});if(h.swing&&seen.at(-1)!==h.swing.step)seen.push(h.swing.step)}
 assert.deepEqual(seen.slice(0,6),[0,1,2,3,4,0]);
 h.iFrame=4;tick(g,120);assert.equal(g.hud.pips,0);tick(g,1,{...idle,light:true});assert.equal(h.swing.step,0);
 for(let step=0;step<5;step++){
  h.swing=null;h.anim="idle";h.iFrame=1;g.chainStep=step-1;g.chainT=step?.3:0;g.startLight();assert.equal(h.swing.step,step);
  tick(g,3);tick(g,2,{...idle,dodge:true});tick(g,1);assert.equal(h.anim,"dodge","step "+step);tick(g,60);
 }
});

// Only heroes the player owns can be taken over.
const unlock=(g,roster)=>{g.gunnerUnlocked=true;for(const job of roster)g.account.state.unlocks[job]=true};
const team=(roster=["warrior","mage","archer","ninja"])=>{const g=run(roster[0]),party=new Party(g,partyAPI(g),roster,0,true);unlock(g,roster);calm(g);return {g,party}};
// Down for this round, so the bots do not revive the player in the middle of a check.
const fall=(g,party,index=0,forRound=true)=>{const p=party.players[index];p.hero.hp=0;p.hero.alive=false;p.rescued=forRound};
const step=(g,n,input)=>{for(let i=0;i<n;i++){calm(g);tick(g,1,input)}};

test("one call hands over a living bot, with its own body, health, charge and screen",()=>{
 const {g,party}=team(),own=g.active(),bot=party.players[2];
 assert.equal(party.take(2),false,"not while the player's hero stands");assert.deepEqual(party.choices(),[]);
 fall(g,party);assert.deepEqual(party.choices().map(p=>p.index),[1,2,3]);
 bot.controller.ultCharge[0]=42;bot.hero.cd=3;bot.hero.hp=777;const {bonus,maxHp}=bot.hero;
 assert.ok(party.take(2));assert.deepEqual([party.steer,party.slot],[2,0]);
 assert.equal(g.active(),own);assert.equal(g.pilot(),bot.hero);assert.equal(g.helm(),bot.controller);
 assert.deepEqual([bot.hero.hp,bot.hero.maxHp,bot.hero.cd,bot.controller.ultCharge[0]],[777,maxHp,3,42]);assert.equal(bot.hero.bonus,bonus);
 g.syncHud();assert.equal(g.hud.heroHp,777);assert.equal(g.hud.heroName,classes.archer.name);assert.equal(Math.round(g.hud.ults[0].charge),42);assert.equal(g.hud.skillCd,3);
 assert.ok(!bot.hero.teammate);assert.equal(party.players.length,4);assert.ok(g.scene.children.length);
});
test("the player's input moves only the steered bot, once per frame",()=>{
 const {g,party}=team();fall(g,party);party.take(1);
 const lead=party.lead,brains=[],think=party.botInput.bind(party);party.botInput=(p,dt)=>{brains.push(p.index);return think(p,dt)};
 let moved=0;const update=lead.controller.updateHero;lead.controller.updateHero=function(...a){moved++;return update.apply(this,a)};
 let own=0;const mine=g.updateHero;g.updateHero=function(...a){if(this===g)own++;return mine.apply(this,a)};
 const from=lead.hero.pos.clone();step(g,40,{...idle,x:1});
 assert.equal(moved,40);assert.equal(own,0);assert.ok(!brains.includes(1)&&brains.includes(2)&&brains.includes(3));
 const d=lead.hero.pos.distanceTo(from);assert.ok(d>1.5&&d<lead.hero.speed*40/60*1.3,"walked "+d);
 delete g.updateHero;const seen=new Set;step(g,1,idle);
 for(let i=0;i<260;i++){lead.hero.iFrame=1;step(g,1,hold);seen.add(g.hud.pips)}
 for(let n=1;n<6;n++)assert.ok(seen.has(n),"strike "+n);
 step(g,40);lead.hero.cd=0;step(g,1,{...idle,skill:true});step(g,1);assert.ok(lead.hero.cd>0,"skill");assert.ok(g.hud.skillCd>0);step(g,70);
 const shown=[];g.onUltimate=u=>shown.push(u);lead.controller.stormT=0;lead.controller.ultCharge[0]=100;lead.hero.anim="idle";lead.hero.swing=null;step(g,1,{...idle,ult:0});step(g,2);
 assert.deepEqual(shown.filter(u=>u.own).map(u=>[u.index,u.job]),[[1,"mage"]]);assert.ok(lead.controller.stormT>0);assert.ok(g.ultCharge[0]<100||g.stormT<=0);
});
test("switching goes round the living, and leaves the last body to its own mind",()=>{
 const {g,party}=team();fall(g,party);party.take(1);step(g,5,{...idle,x:1});
 assert.ok(party.cycle());assert.equal(party.steer,2);assert.ok(party.players[1].hero.teammate);assert.equal(party.players[1].input.x,0);
 party.cycle();assert.equal(party.steer,3);party.cycle();assert.equal(party.steer,1);
 fall(g,party,2);party.cycle();assert.equal(party.steer,3);assert.equal(party.take(2),false,"the fallen cannot be taken");assert.equal(party.take(0),false);assert.equal(party.steer,3);
});
test("waiting hands over the healthiest bot, and so does losing the one being played",()=>{
 const {g,party}=team();fall(g,party);
 for(const p of party.players.slice(1))p.hero.maxHp=99999;
 const keep=()=>{const hp=[0,500,90000,3000];for(const p of party.players)if(p.hero.alive)p.hero.hp=hp[p.index]};
 const wait=n=>{for(let i=0;i<n;i++){for(const e of g.enemies)e.hp=e.maxHp=1e9;keep();tick(g,1)}};
 wait(20);assert.equal(party.steer,null);wait(Math.ceil(takeoverWait*60));assert.equal(party.steer,2);
 // A strike may freeze the picture for up to five frames (0.08 s) before the fall is noticed.
 fall(g,party,2);wait(7);assert.equal(party.steer,null);assert.deepEqual(party.choices().map(p=>p.index),[1,3]);
 wait(Math.ceil(takeoverWait*60));assert.equal(party.steer,3);
});
test("nobody can pick up the player's own hero before the milestone, not even the steered bot",()=>{
 const {g,party}=team();fall(g,party,0,false);party.take(1);
 for(const p of party.players.slice(2)){p.hero.pos.set(12,0,12)}
 const own=g.active();party.lead.hero.pos.copy(own.pos);party.botInput=()=>({...idle});
 step(g,240);assert.ok(!own.alive);assert.equal(party.steer,1);assert.equal(party.players[1].revives,0);
 g.wave=5;g.phase="celebrate";assert.ok(party.milestone());assert.ok(own.alive);assert.equal(party.steer,null);g.phase="hunt";assert.equal(g.pilot(),own);assert.equal(g.helm(),g);
 assert.ok(party.players[1].hero.teammate&&!own.teammate);assert.equal(g.hud.heroName,own.name);
 const from=own.pos.clone();own.anim="idle";step(g,20,{...idle,x:1});assert.ok(own.pos.distanceTo(from)>.5);assert.ok(finite(own));
});
test("a cleared round, a restart, a defeat and leaving all give the screen back",()=>{
 for(const end of [(g,p)=>p.revive(),g=>g.startRun(),(g,p)=>p.close(),g=>g.defeatHero()]){
  const {g,party}=team();fall(g,party);party.take(3);step(g,10,hold);const bot=party.players[3];end(g,party);
  assert.equal(party.steer,null);assert.equal(g.pilot(),g.active());assert.equal(g.helm(),g);assert.ok(bot.hero.teammate!==false);assert.equal(g.buf,null);
 }
 const {g,party}=team();fall(g,party);fall(g,party,1);party.take(3);g.startRun();
 assert.ok(party.players.every(p=>p.hero.alive&&!p.rescued&&finite(p.hero)));assert.equal(g.wave,1);step(g,60,{...idle,x:1});assert.ok(party.players.every(p=>finite(p.hero)));
 const pads=g.scene.children.length;for(let i=0;i<20;i++){fall(g,party);party.take(1);party.cycle();party.revive()}assert.equal(g.scene.children.length,pads,"nothing is left in the scene");
});
test("the screen shakes for the steered bot and never for the others",()=>{
 const {g,party}=team();fall(g,party);party.take(1);g.shake=0;party.lead.controller.shake=.4;party.players[2].controller.shake=.9;party.feel();
 assert.equal(g.shake,.4);assert.ok(!Object.hasOwn(party.lead.controller,"shake"));
});
test("only the offline party with bots offers it",()=>{
 const solo=run();solo.active().alive=false;assert.equal(solo.party?.choices?.().length??0,0);
 const host=run(),mates=new Party(host,partyAPI(host),["warrior","mage"],0);host.active().alive=false;assert.deepEqual(mates.choices(),[]);assert.equal(mates.take(1),false);
 const guest=run("mage"),joined=new Party(guest,partyAPI(guest),["warrior","mage"],1);guest.active().alive=false;assert.deepEqual(joined.choices(),[]);assert.equal(joined.cycle(),false);
});

// ---- who gets the credit for a boss
const bossOnly=g=>{
 g.beginBoss();const boss=g.enemies.find(u=>u.enemyKind==="boss");for(const u of g.enemies)if(u!==boss){u.alive=false;u.remove=true}
 g.fillMobs=()=>{};g.updateEnemies=()=>{};g.updateAllies=()=>{};g.critChance=()=>0;g.hypeRandom=()=>0;boss.hp=boss.maxHp=1e6;boss.shields=0;return boss;
};
const settle=(g,done,n=400)=>{for(let i=0;i<n&&!done();i++)tick(g,1)};
const cheered=g=>g.hypes.some(h=>h.mood==="cheer");
// Everyone stands clear and thinks of nothing, so only the shot in the air can land.
const quiet=()=>{
 const t=team();t.boss=bossOnly(t.g);t.party.botInput=()=>({...idle});
 t.party.players.forEach((p,i)=>p.hero.pos.set(i*2-3,0,-6));t.boss.pos.set(0,0,3);return t;
};
const loose=(p)=>{p.controller.startLight();const h=p.hero;while(!h.swing.hit)p.controller.updateSwing(h,1/60);h.swing=null;h.anim="idle"};

test("a shot belongs to whoever fired it, not to whoever holds the hero when it lands",()=>{
 for(const [first,then,human] of [[null,2,false],[2,1,true],[2,2,true],[null,null,false]]){
  const {g,party,boss}=quiet();fall(g,party);
  if(first)assert.ok(party.take(first));
  loose(party.players[2]);assert.ok(g.projectiles.some(p=>p.friendly&&p.owner===party.players[2].hero.uid));
  if(then&&then!==first)assert.ok(party.take(then));
  boss.hp=1;settle(g,()=>g.phase==="celebrate",50);
  assert.equal(g.phase,"celebrate","the shot lands");
  assert.deepEqual(g.bossKill,{index:2,human},first+" then "+then);assert.equal(cheered(g),human);
  if(human)assert.ok(g.hypes.every(h=>h.unit!==party.lead.hero&&h.unit.alive),"never the body the player is in");
 }
});
test("an exploding shell, a burn and an ultimate keep their owner too",()=>{
 for(const human of [true,false]){
  // take(3) either ends the player's turn on the bot under test, or starts a turn on someone else.
  const swap=party=>assert.ok(party.take(human?3:1));
  {const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","gunner","ninja"],0,true);unlock(g,["gunner"]);calm(g);
   const boss=bossOnly(g);party.botInput=()=>({...idle});party.players.forEach((p,i)=>p.hero.pos.set(i*2-3,0,-6));boss.pos.set(0,0,3);fall(g,party);
   if(human)party.take(2);loose(party.players[2]);if(human)swap(party);else party.take(2);
   boss.hp=1;settle(g,()=>g.phase==="celebrate",60);assert.deepEqual(g.bossKill,{index:2,human},"shell")}
  {const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","dragon","ninja"],0,true);unlock(g,["dragon"]);calm(g);
   const boss=bossOnly(g),bot=party.players[2];party.botInput=()=>({...idle});party.players.forEach((p,i)=>p.hero.pos.set(i*2-3,0,-6));boss.pos.set(1,0,-3.6);fall(g,party);
   if(human)party.take(2);bot.controller.startSecond();assert.ok(g.burn.get(boss.uid)>0);if(human)swap(party);else party.take(2);
   boss.hp=1;settle(g,()=>g.phase==="celebrate",60);assert.deepEqual(g.bossKill,{index:2,human},"burn")}
  for(const job of ["mage","lancer","heavy"]){
   const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","archer",job,"ninja"],0,true);unlock(g,["archer"]);calm(g);
   const boss=bossOnly(g),bot=party.players[2];party.botInput=()=>({...idle});party.players.forEach((p,i)=>p.hero.pos.set(i*2-3,0,-3));boss.pos.set(1,0,0);fall(g,party);
   if(human)party.take(2);bot.controller.ultCharge[0]=100;bot.controller.tryUlt(0);bot.hero.anim="idle";if(human)swap(party);else party.take(2);
   boss.hp=1;settle(g,()=>g.phase==="celebrate",240);assert.deepEqual(g.bossKill,{index:2,human},job+" ultimate");assert.equal(cheered(g),human)}
 }
});
test("Dragon and Shadow ultimates that kill on the first touch still bring the cheers",()=>{
 for(const job of ["dragon","shadow"]){
  const g=run(job),party=new Party(g,partyAPI(g),[job,"mage","archer","ninja"],0,true);calm(g);
  const boss=bossOnly(g),h=g.active(),shown=[];g.onUltimate=u=>shown.push(u);g.nextHype=0;
  h.pos.set(0,0,0);boss.pos.set(0,0,2.5);boss.hp=1;g.ultCharge[0]=100;g.tryUlt(0);
  assert.deepEqual(g.bossKill,{index:0,human:true},job);assert.equal(shown.length,1);
  assert.equal(g.hypes.length,3,job);assert.ok(g.hypes.every(x=>x.mood==="cheer"));
 }
});
test("an ultimate stays with its caster when the player moves on",()=>{
 const g=run("shadow"),party=new Party(g,partyAPI(g),["shadow","mage","archer","ninja"],0,true);unlock(g,["archer"]);calm(g);
 const boss=bossOnly(g),own=g.active(),bot=party.players[2].hero;party.botInput=()=>({...idle});
 own.pos.set(0,0,0);boss.pos.set(0,0,2.5);g.ultCharge[0]=100;g.tryUlt(0);
 fall(g,party);assert.ok(party.take(2));bot.hp=500;boss.hp=1e6;
 for(let i=0;i<120;i++)tick(g,1);
 assert.equal(bot.hp,500,"the borrowed archer is not healed");assert.equal(own.hp,0,"and the fallen are not either");assert.ok(boss.hp<1e6,"the storm goes on");
});
test("a restart clears meteors a bot had in the air",()=>{
 const {g,party}=team(["warrior","lancer","mage"]),c=party.players[1].controller;c.launchMeteor(0,0,50);assert.ok(c.meteors.some(m=>m.on));
 g.startRun();assert.ok(c.meteors.every(m=>!m.on&&!m.mesh.visible));
});
test("closing a party releases what its meteors share once, and nothing is left in the scene",()=>{
 const {g,party}=team(["warrior","lancer","mage"]),bots=party.players.slice(1).map(p=>p.controller),count=new Map();
 for(const c of bots){
  assert.equal(c.meteors.length,8);const parts=[];
  for(const root of [c.vortex,...c.meteors.map(m=>m.mesh)])root.traverse(o=>{for(const x of [o.geometry,o.material].flat())if(x)parts.push(x)});
  for(const x of new Set(parts)){count.set(x,0);x.addEventListener("dispose",()=>count.set(x,count.get(x)+1))}
 }
 party.close();assert.ok(count.size>=4);assert.deepEqual([...new Set(count.values())],[1]);
 for(const c of bots)for(const m of c.meteors)assert.equal(m.mesh.parent,null);
});
test("a heavy swing without a side keeps every hero's numbers finite",()=>{
 for(const job of jobs){const g=run(job),h=g.active();g.startHeavy();for(let i=0;i<40;i++){calm(g);tick(g,1);assert.ok(finite(h),job)}}
});

// Damage per second of the replaced chains, measured with the same real shots: [distance, value]. Only distances
// where the older chain reached the target.
const ranged={mage:[[3,122.3],[5,124],[7.8,122.8],[9,124]],ninja:[[5,105.3],[7.8,105.3],[11,105.3]],archer:[[3,66],[7.8,66],[11,66]],
 gunner:[[3,142.5],[7.8,142.5],[11,142.5]],wameed:[[3,86.3],[6.3,131.5],[9,131.1],[11,131.1]],roots:[[3,97.3],[5,97.3],[7.8,97]],watar:[[5,118.8],[7.8,118.4],[9,117.4]]};
test("ranged heroes keep their damage at every normal distance, counted from real shots",()=>{
 for(const [job,list] of Object.entries(ranged))for(const [distance,old] of list){
  const g=run(job),h=g.active(),foe=g.enemies[0],landed=new Set;for(const e of g.enemies)if(e!==foe){e.alive=false;e.remove=true}
  g.fillMobs=g.updateEnemies=()=>{};g.critChance=()=>0;
  let sum=0;const seconds=12,strike=g.arcHit;let step=0;g.arcHit=function(e,s){step=s.step;const n=this.projectiles.length;strike.call(this,e,s);for(const p of this.projectiles.slice(n))p.step=step};
  const hurt=g.damage;g.damage=function(e,...a){if(e===foe)for(const p of this.projectiles)if(p.step>=0&&p.pos===a[1])landed.add(p.step);return hurt.call(this,e,...a)};
  for(let i=0;i<seconds*60+90;i++){
   h.pos.set(0,0,0);h.vel.set(0,0,0);foe.pos.set(0,0,distance);foe.vel.set(0,0,0);foe.hp=foe.maxHp=1e9;g.combo=g.hitStop=0;h.iFrame=1;
   tick(g,1,hold);if(i>=90)sum+=1e9-foe.hp;
  }
  const now=sum/seconds;assert.ok(Math.abs(now/old-1)<.1,job+" at "+distance+": "+now.toFixed(1)+" against "+old);
  assert.equal(landed.size,5,job+" at "+distance+" lands every strike");
 }
});
