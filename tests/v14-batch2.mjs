// The Shadow Summon look of recruited guardians, the amber ring of a borrowed body, assist cues, and the
// milestone return of the player's own hero in a team with bots.
import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,saved,idle} from "./harness.mjs";
import {Session} from "node:inspector";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {readFile} from "node:fs/promises";
import {partyAPI,graphicsResources,Qx} from "../assets/game.js";
import {skipHeld,heldText,next as nextRound} from "../assets/trials.js";
import {skipCount,generate} from "../assets/gear.js";
import {castSecond} from "../assets/second.js";
import {Party,returnRound,takeoverWait} from "../assets/party.js";
import {bonds,eyeResources,freeSlot,settleSlots,shroud,unshroud,tendShadow,ShadowSmoke,slots} from "../assets/shadow.js";
import {edgeLight} from "../assets/radiance.js";
import {ringColors,ringShapes} from "../assets/rings.js";
import {mantle} from "../assets/realms.js";
import {crown} from "../assets/duels.js";
import {hasIdentity,releaseShapes} from "../assets/insignia.js";
import {signatureWeapon} from "../assets/arts.js";
import {createHands} from "../assets/viewmodel.js";
import {adorn,catalog} from "../assets/finery.js";
import {weaponShape} from "../assets/seats.js";
import {classes} from "../assets/embers.js";
import {M0 as Scene,We as Standard,De as Basic,Qe as Group,ne as Mesh,Tn as Sphere,ie as Color} from "../assets/three-runtime.js";

const beat=(g,wave=g.wave)=>{g.wave=wave;g.applyRound(wave);g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);b.shields=0;g.kill(b,g.active());return b};
const next=g=>{g.advanceRound();if(g.offerId)g.chooseUlt(-1)};
const watch=g=>{const seen=[];g.vfx=new Proxy(g.vfx,{get:(o,k)=>(...a)=>{seen.push([k,...a]);return o[k](...a)}});return seen};
const team=(roster=["warrior","mage","heavy","ninja"])=>{const g=run(roster[0]),party=new Party(g,partyAPI(g),roster,0,true);strong(g);return {g,party}};
const strong=g=>{for(const h of [g.active(),...g.remoteFighters.map(p=>p.hero)])if(h.alive)h.hp=h.maxHp=99999;for(const e of g.enemies)e.hp=e.maxHp=1e9};
const step=(g,n,input=idle)=>{for(let i=0;i<n;i++){strong(g);tick(g,1,input)}};

test("three guardians take three colours, a freed one is used again, and accents never change",()=>{
 saved.clear();const g=run(),got=[];
 for(let i=0;i<3;i++){const accent=[];const b=beat(g);accent.push(b.accent.getHex());got.push(b);next(g);assert.equal(b.accent.getHex(),accent[0])}
 assert.deepEqual(got.map(b=>b.shadowSlot),[0,1,2]);
 // A fourth replaces the oldest and inherits its colour.
 const fourth=beat(g);assert.equal(fourth.shadowSlot,0);assert.ok(!g.allies.includes(got[0]));assert.equal(got[0].shadowSlot,null);next(g);
 got[1].alive=false;got[1].remove=true;g.cullDead();assert.equal(freeSlot(g.allies),1);assert.equal(beat(g).shadowSlot,1);
});
test("the save keeps the colour, an old save still loads, and a broken value never costs the journey",()=>{
 saved.clear();const g=run();for(let i=0;i<3;i++){beat(g);next(g)}
 const slotsOf=x=>x.allies.map(a=>a.shadowSlot),key="wahaj-journey-v1",text=saved.get(key);assert.deepEqual(JSON.parse(text).team.map(t=>t.shadowSlot),[0,1,2]);
 const load=change=>{const v=JSON.parse(text);v.team.forEach(change);saved.set(key,JSON.stringify(v));const r=run();const seen=watch(r);assert.ok(r.resumeRun());assert.ok(!seen.some(([k])=>k==="celebrate"||k==="spawnText"));assert.ok(r.allies.every(a=>!a.joinShown&&a.shadow.amount.value===1));return slotsOf(r)};
 assert.deepEqual(load((t,i)=>t.shadowSlot=2-i),[2,1,0]);
 assert.deepEqual(load(t=>delete t.shadowSlot),[0,1,2],"a 1.3 save");
 assert.deepEqual(load(t=>t.shadowSlot=1),[1,0,2],"repeated");
 assert.deepEqual(load((t,i)=>t.shadowSlot=["x",9,1.5][i]),[0,1,2],"nonsense");
 assert.deepEqual(load((t,i)=>i===2?t.shadowSlot=0:delete t.shadowSlot),[1,2,0],"a saved colour is not taken by an earlier guardian");
});
test("late crowns and mantles join the look, and nothing is recompiled while it moves",()=>{
 saved.clear();const g=run(),b=beat(g);b.joinLeft=0;g.poseAll(.016);
 mantle(b,"cosmic");crown(g,b,2);g.poseAll(.016);
 const lit=[];b.root.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!/Eyes/.test(m.name))lit.push(m.material)});
 assert.ok(lit.length>12);for(const m of lit){assert.equal(m.shadowLook,b.shadow);assert.ok(m.onBeforeCompile.edge)}
 assert.equal(new Set(lit.map(m=>m.customProgramCacheKey())).size,1);
 const before=lit.map(m=>m.version);b.joinLeft=1.2;for(let i=0;i<90;i++){g.assistCue(b);g.poseAll(.016)}assert.deepEqual(lit.map(m=>m.version),before);
 // The patch itself: four uniforms per unit, added after the light and before fog, and deaf to the comparison button.
 const shader={uniforms:{},fragmentShader:"#include <opaque_fragment>\n#include <fog_fragment>"};lit[0].onBeforeCompile(shader);
 assert.equal(shader.uniforms.shadowAmount,b.shadow.amount);assert.equal(shader.uniforms.shadowAccent,b.shadow.accent);
 const part=shader.fragmentShader.slice(shader.fragmentShader.indexOf("if (shadowAmount"));assert.doesNotMatch(part.slice(0,part.indexOf("#include")),/wahajEdge/);
 const other=new Standard();edgeLight(other);const plain={uniforms:{},fragmentShader:"#include <opaque_fragment>"};other.onBeforeCompile(plain);assert.equal(plain.uniforms.shadowAmount.value,0,"a hero stays lit");
});
test("the fade-in runs with the join, and a foe is never shrouded",()=>{
 saved.clear();const g=run();g.beginBoss();const foe=g.enemies.find(u=>u.enemyKind==="boss");g.poseAll(.016);assert.equal(foe.shadow.amount.value,0);assert.equal(foe.shadowSlot??null,null);
 g.kill(foe,g.active());g.poseAll(.1);const early=foe.shadow.amount.value;assert.ok(early>0&&early<.5,String(early));g.poseAll(.7);assert.equal(foe.shadow.amount.value,1);
});
test("each colour reads against dark and bright floors, also in grey",()=>{
 const grey=hex=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(hex>>16)+.7152*f(hex>>8&255)+.0722*f(hex&255)},ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 for(const {accent,core,body} of bonds){assert.ok(ratio(grey(body),.45)>5,"body on snow");assert.ok(ratio(grey(accent),.02)>3.2,"edge on night");assert.ok(ratio(grey(accent),grey(body))>3.2);assert.ok(grey(core)>grey(accent))}
});
// Counts every release of every material a unit owns, one by one, and of its skeleton.
const count2=(unit,...skip)=>{const n=new Map(),skeletons=new Set();unit.root.traverse(m=>{if(!m.isMesh||skip.includes(m))return;if(m.skeleton)skeletons.add(m.skeleton);for(const x of [m.material].flat())if(x.userData.owned)n.set(x,0)});
 for(const m of n.keys())m.addEventListener("dispose",()=>n.set(m,n.get(m)+1));for(const s of skeletons){n.set(s,0);const free=s.dispose;s.dispose=function(){n.set(s,n.get(s)+1);return free.call(this)}}return n};
test("every road out takes the eyes off once and leaves shared pieces alone",()=>{
 const roads={clear:g=>g.clearCombat(),restart:g=>g.startRun(),title:g=>g.backToTitle(),
  cull:(g,b)=>{g.kill(b);b.dying=2;g.updateAllies(.01);g.cullDead()},soul:(g,b)=>{g.kill(g.active());g.chooseSoul(b.uid);assert.ok(b.driven&&b.shadowSlot===0);g.releaseSoul()}};
 for(const [name,leave] of Object.entries(roads)){
  saved.clear();const g=run();g.runBosses[g.planIndex(1)]=3;const b=beat(g);assert.equal(b.kit,"halo");b.joinLeft=0;
  const eyes=b.rig.getObjectByName("shadow-eyes");assert.ok(eyes,name);let gone=0;const count=()=>gone++;eyes.material.addEventListener("dispose",count);eyes.geometry.addEventListener("dispose",count);
  const freed=count2(b,eyes);
  leave(g,b);assert.equal(eyes.parent,null,name);assert.equal(b.root.parent,null,name);assert.equal(gone,0,name);assert.ok(freed.size>5,name);
  for(const [m,n] of freed)assert.equal(n,1,name+": "+m.type+" released "+n+" times");
  assert.equal(b.shadow.amount.value,0);unshroud(b);unshroud(b);eyes.material.removeEventListener("dispose",count);eyes.geometry.removeEventListener("dispose",count);
 }
});
test("the smoke pool is small, writes only new puffs, stops in power saver and hides with its body",()=>{
 const scene=new Scene(),smoke=new ShadowSmoke(scene),unit=(slot,alive=true)=>({alive,shadowSlot:slot,scale:2,root:Object.assign(new Group(),{visible:true})});
 assert.ok(smoke.count>=48&&smoke.count<=64);
 const {position,drift,span}=smoke.geometry.attributes,arrays=[position.array,drift.array,span.array],allies=[unit(0),unit(1),unit(2),unit(null),unit(1,false)];
 for(let i=0;i<240;i++)smoke.tend(allies,1/60,700);
 assert.ok(smoke.points.visible&&!smoke.points.material.depthWrite&&smoke.points.material.transparent);
 assert.deepEqual([position.array,drift.array,span.array].map((a,i)=>a===arrays[i]),[true,true,true]);assert.equal(scene.children.length,1);
 const used=new Set();for(let i=0;i<smoke.count;i++)used.add(span.array[i*4+3]);assert.deepEqual([...used].sort(),[0,1,2]);
 smoke.veil(allies[1]);assert.deepEqual(smoke.uniforms.shown.value.toArray(),[1,0,1]);smoke.unveil();assert.deepEqual(smoke.uniforms.shown.value.toArray(),[1,1,1]);
 smoke.limit(25);assert.equal(smoke.geometry.drawRange.count,25);smoke.limit(0);const v=span.version;for(let i=0;i<60;i++)smoke.tend(allies,1/60);assert.ok(!smoke.points.visible&&span.version===v);
 smoke.limit(56);for(let i=0;i<30;i++)smoke.tend(allies,1/60);for(let i=0;i<120;i++)smoke.tend([],1/60);assert.ok(!smoke.points.visible,"it fades out behind the last guardian");
 smoke.dispose();assert.equal(scene.children.length,0);
});
test("a guest sees the same colour, and an older host or a wild number is harmless",()=>{
 const jobs=["warrior","ninja"],host=run(),guest=run("ninja"),leader=new Party(host,partyAPI(host),jobs,0),client=new Party(guest,partyAPI(guest),jobs,1);
 const b=beat(host);shroud(b,2);const send=change=>{const f=JSON.parse(JSON.stringify(leader.snapshot()));change?.(f.units.find(u=>u.id===b.uid));client.receive(f);client.render(.05);return guest.allies[0]};
 const raw=leader.snapshot().units.find(u=>u.id===b.uid);assert.equal(raw.shadowSlot,2);assert.ok(leader.snapshot().units.every(u=>u.team==="ally"||!("shadowSlot" in u)));
 assert.equal(send().shadowSlot,2);assert.equal(guest.allies[0].shadow.accent.value.getHex(),bonds[2].accent);
 assert.equal(send(u=>delete u.shadowSlot).shadowSlot,0);assert.equal(send(u=>u.shadowSlot=77).shadowSlot,0);
 const seen=guest.allies[0],copies=[...client.owned.values()],freed=copies.map(u=>count2(u,u.shadowEyes));assert.ok(copies.length>=1&&seen.root.parent);
 let puffs=0;const vfx=guest.vfx;guest.vfx=new Proxy(vfx,{get:(o,k)=>k==="smoke"?{clear:()=>puffs++}:o[k]});
 guest.projectiles.push({kind:"orb",mesh:new Group()});const orb=guest.projectiles.at(-1).mesh;guest.scene.add(orb);
 // Closing the party alone is enough: nobody has to clear the fight first. Closing twice changes nothing.
 for(let i=0;i<2;i++){client.close();assert.equal(seen.shadowSlot,null);assert.ok(copies.every(u=>!u.root.parent));assert.equal(client.owned.size,0);assert.deepEqual([guest.allies.length,guest.enemies.length,guest.projectiles.length],[0,0,0]);assert.equal(orb.parent,null);assert.equal(puffs,1);assert.ok(!guest.party);
  for(const n of freed)for(const [m,times] of n)assert.equal(times,1,m.type)}
 guest.clearCombat();for(const n of freed)for(const times of n.values())assert.equal(times,1);leader.close();
});
test("a guardian's shot is painted in its bond colour from the orb to the hit",()=>{
 saved.clear();const g=run(),b=beat(g),made=[],hits=[];next(g);
 g.vfx=new Proxy(g.vfx,{get:(o,k)=>k==="makeOrb"?c=>{made.push(c.getHex());return new Group()}:o[k]});
 b.pos.set(0,0,0);const foe=g.enemies.find(e=>e.alive);for(const e of g.enemies)if(e!==foe)e.alive=false;foe.pos.set(0,0,2);foe.hp=foe.maxHp=1e6;foe.role=null;
 const damage=g.damage;g.damage=function(...a){hits.push(a[7].getHex());return damage.apply(this,a)};
 g.launch(b.pos.clone(),foe.pos.clone().sub(b.pos),10,b.uid);const shot=g.projectiles.at(-1);assert.ok(shot.friendly);assert.equal(shot.tint.getHex(),bonds[0].accent);
 g.launch(foe.pos.clone(),b.pos.clone().setX(9),10,foe.uid);assert.ok(!g.projectiles.at(-1).friendly&&!g.projectiles.at(-1).tint);assert.equal(made[0],bonds[0].accent);assert.notEqual(made[0],made[1]);
 for(let i=0;i<40&&!hits.length;i++)g.updateProjectiles(1/60);assert.equal(hits[0],bonds[0].accent);
});
test("every fourth blow is an assist: a cue without words, without extra damage and without a queue",()=>{
 saved.clear();const g=run(),b=beat(g);next(g);const seen=watch(g);b.joinLeft=0;
 assert.deepEqual([1,2,3,4].map(()=>g.assistStrike(b)),[false,false,false,true]);assert.ok(b.flareT>0);
 const cues=()=>seen.filter(([k])=>k==="crest").length;assert.equal(cues(),1);for(let i=0;i<20;i++)g.assistCue(b);assert.equal(cues(),1,"one at a time");
 assert.ok(!seen.some(([k])=>["spawnText","popup","number"].includes(k)));
 tendShadow(b,.01);assert.ok(b.shadow.accent.value.g>1.5);tendShadow(b,1);assert.equal(b.shadow.accent.value.getHex(),bonds[0].accent,"back to rest");
});
test("team bots flare when they really fire a skill, the steered one does not",()=>{
 const {g,party}=team(),cues=[];g.assistCue=u=>cues.push(u);const bot=party.players[1];
 party.botInput=p=>({...idle,skill:p===bot});bot.hero.cd=0;step(g,20);assert.ok(cues.length>=1&&cues.every(u=>u===bot.hero));
});
test("the borrowed body stands on an amber ring, never blue, and gives it back",()=>{
 assert.equal(ringColors.control,0xffb830);const r=ringColors.control>>16,b=ringColors.control&255;assert.ok(r>b*3);assert.ok(ringShapes.control!==ringShapes.enemy&&ringShapes.control!==ringShapes.player);
 const {g,party}=team(),ring=p=>[p.hero.marker.material.color.getHex(),p.hero.marker.geometry];
 g.kill(g.active());party.take(1);g.poseAll(.016);assert.deepEqual(ring(party.players[1]),[ringColors.control,ringShapes.control]);assert.equal(ring(party.players[2])[0],ringColors.ally);
 party.cycle();g.poseAll(.016);assert.equal(ring(party.players[1])[0],ringColors.ally);assert.equal(ring(party.players[2])[0],ringColors.control);
 g.phase="celebrate";g.wave=5;party.milestone();g.poseAll(.016);assert.equal(ring(party.players[2])[0],ringColors.ally);assert.equal(ring(party.players[0])[0],ringColors.player);
 g.phase="hunt";g.wave=6;g.kill(g.active());party.take(3);const bot=party.players[3];g.defeatHero();g.poseAll(.016);assert.equal(ring(bot)[0],ringColors.ally);
 // A borrowed guardian keeps its smoke.
 saved.clear();const s=run(),spirit=beat(s);next(s);s.kill(s.active());s.chooseSoul(spirit.uid);s.poseAll(.016);
 assert.equal(spirit.marker.material.color.getHex(),ringColors.control);assert.equal(spirit.shadow.amount.value,1);assert.equal(spirit.shadowSlot,0);
});
test("the fallen hero waits: no bot, no last stand, no ordinary round brings it back",()=>{
 assert.deepEqual([1,4,5,6,10,11].map(returnRound),[5,5,5,10,10,15]);
 const {g,party}=team(),own=g.active(),shown=[];g.banner=(...a)=>shown.push(a);
 g.kill(own);assert.match(shown.at(-1)[2],/^يرجع بعد الجولة 5$/);assert.match(g.returnCue(),/يرجع/);
 for(const p of party.players)p.hero.pos.set(p.index*.3,0,0);step(g,300);assert.ok(!own.alive);assert.notEqual(party.steer,null);
 for(const i of [2,3])if(party.players[i].hero.alive)g.kill(party.players[i].hero);if(!party.players[1].hero.alive)assert.fail();
 for(let i=0;i<80;i++)party.aidTeam(.1);assert.ok(party.players.slice(1).every(p=>p.hero.alive),"the last stand still brings the bots back");assert.ok(!own.alive);
 party.take(1);
 for(const wave of [1,2,3,4]){g.wave=wave;party.finishRound(wave);assert.ok(!own.alive,"round "+wave);assert.equal(party.steer,1,"the player keeps the same body");assert.equal(own.root.visible,false)}
 g.phase="celebrate";g.wave=4;assert.equal(party.milestone(),false);g.phase="hunt";g.wave=5;assert.equal(party.milestone(),false,"not before the boss is down");
});
test("the milestone boss brings it back at once, in full, also with nobody steering",()=>{
 for(const [wave,steer] of [[5,1],[10,null],[15,2],[20,3]]){
  const {g,party}=team(),own=g.active();g.wave=wave;g.applyRound(wave);g.kill(own);if(steer)party.take(steer);
  g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);assert.ok(!own.alive);
  const by=party.players[steer??1];b.shields=0;b.hp=1;g.kill(b,by.hero);
  assert.equal(g.phase,"celebrate");assert.ok(own.alive&&own.root.visible&&own.hp===own.maxHp,"wave "+wave);assert.equal(party.steer,null);assert.equal(g.pilot(),own);
  if(steer)assert.deepEqual(g.bossKill,{index:steer,human:true},"the credit stays with the body that struck");
  g.advanceRound();assert.ok(own.alive&&g.wave===wave+1);
 }
});
test("a round without a boss counts too, and losing everyone still ends the run",()=>{
 const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","ninja"],0,true,false,[],"power1");assert.ok(g.trial?.power);
 const own=g.active();g.kill(own);g.wave=5;g.trial.main=g.trial.mini=false;g.phase="hunt";g.enemies.forEach(u=>u.hunter=false);g.beginBoss();assert.equal(g.phase,"celebrate");assert.ok(own.alive);
 const t=team();for(const p of t.party.players)t.g.kill(p.hero);assert.equal(t.g.mode,"defeat");t.party.revive();assert.ok(t.party.players.every(p=>p.hero.alive),"a free continue raises everyone");
});
test("only heroes the player owns can be taken over",()=>{
 const {g,party}=team(["warrior","archer","mage","tide"]);g.kill(g.active());assert.deepEqual(party.choices().map(p=>p.index),[2]);assert.equal(party.take(1),false);
 step(g,Math.ceil(takeoverWait*60)+8);assert.equal(party.steer,2);assert.ok(party.cycle());assert.equal(party.steer,2);
 g.account.state.unlocks.archer=true;assert.deepEqual(party.choices().map(p=>p.index),[1,2]);
});
test("people still pick each other up",()=>{
 const g=run(),party=new Party(g,partyAPI(g),["warrior","mage","heavy"],0);g.kill(g.active());party.players[2].hero.pos.set(9,0,0);party.players[1].hero.pos.copy(g.active().pos);
 for(let i=0;i<21;i++)party.aidTeam(.1);assert.ok(g.active().alive);assert.equal(party.players[1].revives,1);
 g.kill(g.active());party.finishRound(1);assert.ok(g.active().alive,"and return each round, as before");
});

// --- Audit of Batch 2 ---
const lost=/لم يبقَ بطل مفتوح|No unlocked hero left/;
test("locked bots alone cannot carry the run: it ends at once and says why",()=>{
 const {g,party}=team(["warrior","archer","mage","tide"]),shown=[],own=g.active();g.banner=(...a)=>shown.push(a);
 g.kill(own);assert.equal(g.mode,"playing");assert.ok(party.hasControllableSurvivor());party.take(2);party.players[1].aid=1.2;party.survival=4;
 // The body being played falls last. Two locked allies still stand.
 g.kill(party.players[2].hero);
 assert.equal(g.mode,"defeat");assert.ok(party.players[1].hero.alive&&party.players[3].hero.alive);assert.equal(party.steer,null);assert.deepEqual([party.survival,party.players[1].aid],[0,0]);
 assert.match(shown.at(-1).join(),lost);g.endDelay=0;g.syncHud();assert.match(g.hud.endSub,lost);
 for(let i=0;i<120;i++)party.aidTeam(.1);assert.ok(!own.alive&&!party.players[2].hero.alive,"no rescue and no last stand behind the end screen");
 party.revive();assert.ok(party.players.every(p=>p.hero.alive));
});
test("only locked allies: the hero's own fall ends the run, everyone's fall gives no such reason",()=>{
 const {g}=team(["warrior","archer","tide"]);g.kill(g.active());assert.equal(g.mode,"defeat");assert.match(g.defeatReason,lost);
 const all=team(["warrior","mage"]);for(const p of all.party.players)all.g.kill(p.hero);assert.equal(all.g.mode,"defeat");assert.equal(all.g.defeatReason,"");
 all.g.startRun();assert.equal(all.g.defeatReason,"");
 // People online are never locked for each other.
 const g2=run(),online=new Party(g2,partyAPI(g2),["warrior","archer"],0);g2.kill(g2.active());assert.equal(g2.mode,"playing");assert.ok(online.hasControllableSurvivor());
});
test("a fall just before the milestone boss dies is a defeat, not a victory",()=>{
 const {g}=team(["warrior","archer","tide"]),own=g.active();g.wave=5;g.applyRound(5);g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);b.shields=0;b.hp=1;
 const won=g.recruited;g.kill(own);g.kill(b,g.party.players[1].hero);
 assert.equal(g.mode,"defeat");assert.notEqual(g.phase,"celebrate");assert.ok(!own.alive);assert.equal(g.recruited,won);
});
test("nobody can rescue the hero who waits for the milestone, not even by a direct call",()=>{
 const {g,party}=team();g.kill(g.active());party.take(1);const own=party.players[0];
 assert.equal(party.rescue(own,party.players[1]),false);assert.ok(!own.hero.alive);assert.equal(party.steer,1);assert.equal(party.players[1].revives,0);
 g.kill(party.players[2].hero);assert.equal(party.rescue(party.players[2],party.players[1]),true);assert.ok(party.players[2].hero.alive);
});
test("four guardians around a borrowed one never share a colour, and the recruit takes the freed one",()=>{
 for(const pick of [0,1,2]){
  saved.clear();const g=run();for(let i=0;i<3;i++){beat(g);next(g)}
  const soul=g.allies[pick];g.kill(g.active());g.chooseSoul(soul.uid);assert.equal(freeSlot(g.allies),-1);
  const recruit=beat(g),worn=()=>g.allies.filter(u=>u.alive&&u.shadowSlot!=null).map(u=>u.shadowSlot);
  assert.equal(new Set(worn()).size,worn().length);assert.equal(soul.shadowSlot,pick,"the borrowed body keeps its look");
  g.gauntlet=null;next(g);assert.ok(!g.possessed);assert.equal(recruit.shadowSlot,pick);assert.deepEqual(worn().sort(),[0,1,2]);
  assert.deepEqual(JSON.parse(saved.get("wahaj-journey-v1")).team.map(t=>t.shadowSlot).sort(),[0,1,2]);
 }
 // A round with two bosses: the borrowed body stays for the second, whose recruit replaces the oldest free ally.
 {saved.clear();const g=run();for(let i=0;i<3;i++){beat(g);g.gauntlet=null;next(g)}const soul=g.allies[0];g.kill(g.active());g.chooseSoul(soul.uid);beat(g);
  g.gauntlet={index:0,total:2};g.advanceRound();assert.ok(g.possessed===soul);const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);b.shields=0;g.kill(b,soul);
  const worn=()=>g.allies.map(u=>u.shadowSlot).filter(n=>n!=null);assert.equal(new Set(worn()).size,worn().length);next(g);assert.ok(!g.possessed);assert.deepEqual(worn().sort(),[0,1,2]);assert.equal(g.allies.length,3)}
 // A repeated colour from anywhere is mended, and its first owner keeps it.
 saved.clear();const g=run();for(let i=0;i<3;i++){beat(g);next(g)}g.allies[2].shadowSlot=0;settleSlots(g.allies);assert.deepEqual(g.allies.map(a=>a.shadowSlot),[0,1,2]);
});
test("tearing the fight down gives the borrowed body back without a reward",()=>{
 for(const leave of [g=>g.clearCombat(),g=>g.backToTitle(),g=>g.startRun()]){
  saved.clear();const g=run(),b=beat(g);next(g);const own=g.active();g.kill(own);g.chooseSoul(b.uid);assert.ok(g.pilot()===b);
  const hp=own.hp;const freed=count2(b,b.shadowEyes);leave(g);
  assert.ok(!g.possessed);assert.equal(b.driven,false);assert.equal(g.soulT,0);assert.ok(g.pilot()===g.active());if(g.mode!=="playing")assert.equal(own.hp,hp);
  for(const n of freed.values())assert.equal(n,1);
 }
 saved.clear();const g=run();beat(g);next(g);g.kill(g.active());assert.ok(g.soulT>0);g.backToTitle();assert.equal(g.soulT,0);
});
test("steering survives an ordinary round of the challenge and ends with the fight",()=>{
 const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","ninja"],0,true,false,[],"power1");strong(g);
 g.kill(g.active());assert.ok(party.take(1));g.phase="celebrate";g.advanceRound();assert.equal(g.wave,2);assert.equal(party.steer,1);
 g.backToTitle();assert.equal(party.steer,null);
});
test("a skip card never jumps over the hero's return, and is not spent for trying",()=>{
 const make=wave=>{saved.clear();const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","ninja"],0,true,false,[],"power1");strong(g);
  for(let n=1;n<=7;n++)g.account.gear("warrior",{type:"round",wave:n,cleared:true,squad:true});
  assert.ok(g.account.gear("warrior",{type:"eclipseWin",tier:0,item:generate(1),expected:0}));g.wave=wave;g.applyRound(wave);return {g,party}};
 const go=(wave,fallen)=>{const {g}=make(wave),said=[];if(fallen)g.kill(g.active());g.notify=m=>said.push(m);g.trial.skip=true;g.phase="celebrate";g.advanceRound();return {g,said,cards:skipCount(g.account.state.gear)}};
 for(const [wave,due] of [[1,0],[2,5],[3,5],[4,5],[5,0],[6,0],[7,10]]){const {g}=make(wave);assert.equal(skipHeld(g),0);g.kill(g.active());assert.equal(skipHeld(g),due,"round "+wave)}
 const held=go(2,true);assert.equal(held.g.wave,3);assert.equal(held.cards,1,"the card is kept");assert.equal(held.g.trial.skip,false);assert.deepEqual(held.said,[heldText(5)]);assert.match(held.said[0],/بعد الطابق 5/);
 const free=go(2,false);assert.equal(free.g.wave,6);assert.equal(free.cards,0);assert.deepEqual(free.said,[]);
 const near=go(1,true);assert.equal(near.g.wave,5,"up to the milestone is fine");assert.equal(near.cards,0);
 // The purchase itself and the step to the next round refuse as well.
 const {g}=make(2);assert.equal(g.account.gear("warrior",{type:"skip",wave:2,receipt:0,held:true}),false);assert.equal(skipCount(g.account.state.gear),1);
 g.kill(g.active());nextRound(g,3);assert.equal(g.wave,3);
});
test("a blade in the hand, a nested piece and a swapped one are dressed when attached, never in the frame loop",()=>{
 saved.clear();const g=run(),b=beat(g);b.joinLeft=0;g.poseAll(.016);const hand=b.rig.getObjectByName("handslotr"),piece=()=>new Mesh(new Sphere(.1,4,3),new Standard());
 const nested=new Group(),inner=piece();nested.add(inner);hand.add(nested);assert.equal(inner.material.shadowLook,b.shadow);
 const later=piece();nested.add(later);assert.equal(later.material.shadowLook,b.shadow,"added to a piece that was added");
 const count=nested.children.length;nested.remove(later);const swap=piece();nested.add(swap);assert.equal(nested.children.length,count);assert.equal(swap.material.shadowLook,b.shadow);
 later.add(piece());assert.equal(later.children[0].material.shadowLook,undefined,"a piece that was taken off is left alone");
 // A piece another unit wore before is pointed at its new owner without another program.
 const old=piece(),other={amount:{value:0},body:{value:new Color()},accent:{value:new Color()},core:{value:new Color()}};edgeLight(old.material,undefined,other);const shader={uniforms:{},fragmentShader:"#include <opaque_fragment>"};old.material.onBeforeCompile(shader);const made=old.material.version;
 nested.add(old);assert.equal(shader.uniforms.shadowAccent,b.shadow.accent);assert.equal(old.material.version,made);
 const all=[inner,swap,old].map(m=>m.material),version=all.map(m=>m.version);for(let i=0;i<60;i++)g.poseAll(.016);assert.deepEqual(all.map(m=>m.version),version);
 assert.doesNotMatch(tendShadow.toString(),/traverse|edgeLight|needsUpdate|shroud\(/);
 unshroud(b);const free=piece();hand.add(free);assert.equal(free.material.shadowLook,undefined,"no guardian, no look");
});
test("a borrowed guardian fights in its bond colour from the swing to the hit",()=>{
 for(const style of ["axe","sword","staff","spear"]){
  saved.clear();const g=run(),b=beat(g);next(g);b.style=style;g.kill(g.active());g.chooseSoul(b.uid);const accent=b.accent.getHex(),tone=bonds[0].accent,seen=[],hex=c=>c?.getHex?.()??null;
  g.legend={element:"fire",tier:1};b.trail=new Color("#123456");assert.equal(g.bladeTint(b).getHex(),tone,style);assert.equal(g.attackTone(b).getHex(),tone);
  g.legend=null;g.tickStatus=()=>{}; // burn and frost keep marking the foe in their own colours, and frost is the mage's
  g.vfx=new Proxy(g.vfx,{get:(o,k)=>(...a)=>{for(const x of a)if(x?.isColor)seen.push([k,hex(x)]);return o[k](...a)}});
  const damage=g.damage;g.damage=function(...a){if(a[7]?.isColor)seen.push(["damage",hex(a[7])]);return damage.apply(this,a)};
  g.updateEnemies=()=>{};g.fillMobs=()=>{};for(const [i,e] of g.enemies.entries()){e.pos.set(0,0,1.4+i*.1);e.hp=e.maxHp=1e6;e.role=null}b.pos.set(0,0,0);b.yaw=0;
  for(const act of ["light","skill"]){b.cd=0;b.swing=null;b.anim="idle";tick(g,1,{...idle,[act]:true});for(let i=0;i<60;i++){tick(g,1);b.iFrame=1}}
  b.swing=null;b.anim="idle";castSecond(g,b);
  const shots=g.projectiles.filter(p=>p.owner===b.uid);for(const p of shots){assert.equal(p.accent.getHex(),tone);assert.equal(p.bond,0)}
  assert.ok(seen.some(([k])=>k==="damage"),style);assert.ok(seen.some(([,c])=>c===tone));const wrong=seen.filter(([,c])=>c===accent||c===0x123456||c===0xff6a1a).map(([k])=>k);assert.equal([...new Set(wrong)].join(),"",style);assert.equal(b.accent.getHex(),accent);
 }
});
test("a guest paints a reused bolt again when it changes sides or guardian",()=>{
 const jobs=["warrior","ninja"],host=run(),guest=run("ninja"),leader=new Party(host,partyAPI(host),jobs,0),client=new Party(guest,partyAPI(guest),jobs,1),b=beat(host);shroud(b,1);
 let made=0;guest.vfx=new Proxy(guest.vfx,{get:(o,k)=>k==="makeOrb"?c=>{made++;return Qx.prototype.makeOrb.call({orbGeo:new Sphere(.2,4,3)},c)}:k==="paintOrb"?Qx.prototype.paintOrb:o[k]});
 host.projectiles=[];host.launch(b.pos.clone(),b.pos.clone().setX(9),10,b.uid);const base=JSON.parse(JSON.stringify(leader.snapshot()));assert.deepEqual(base.shots[0].slice(2),[true,1]);
 host.projectiles=[];host.launch(b.pos.clone(),b.pos.clone().setX(9),10,"nobody");assert.equal(leader.snapshot().shots[0].length,3,"an enemy bolt keeps the old form");
 const see=(...tail)=>{const f=structuredClone(base);f.loot=[];f.shots=[["orb",[0,0],...tail]];client.receive(f);return guest.projectiles[0].mesh.children.map(m=>m.material.color.getHex())},both=c=>[c,c];
 assert.deepEqual(see(false),both(0xedff69));assert.deepEqual(see(true),both(0x65dbff));assert.deepEqual(see(true,1),both(bonds[1].accent));assert.deepEqual(see(true,2),both(bonds[2].accent));
 for(const wild of [7,-1,"x",null,1.5])assert.deepEqual(see(true,wild),both(0x65dbff));assert.deepEqual(see(false,1),both(0xedff69),"an enemy never wears a bond colour");
 assert.equal(made,1,"one bolt, painted again and again");client.close();leader.close();
});
test("shaders stay inside what the language defines, and the cloak ignores the comparison light",()=>{
 const smoke=new ShadowSmoke(new Scene()),shader={uniforms:{},fragmentShader:"#include <opaque_fragment>"},m=new Standard();edgeLight(m);m.onBeforeCompile(shader);
 let n=0;for(const code of [smoke.points.material.vertexShader,smoke.points.material.fragmentShader,shader.fragmentShader])for(const [,a,b] of code.matchAll(/smoothstep\(\s*([-.\d]+)\s*,\s*([-.\d]+)/g)){n++;assert.ok(Number(a)<Number(b),a+" < "+b)}assert.ok(n>=6);
 const code=shader.fragmentShader;assert.ok(code.indexOf("vec3 bare = outgoingLight")<code.indexOf("outgoingLight += wahajEdge"));assert.match(code,/lit = min\(1\.0,dot\(bare,/);smoke.dispose();
});
test("assist cues are spaced, run out, and stay silent for the body the player steers",()=>{
 saved.clear();const g=run(),a=beat(g);next(g);const b=beat(g);next(g);const seen=watch(g),rings=()=>seen.filter(([k])=>k==="crest").length;
 g.simClock=100;g.nextAssistNote=0;g.assistCue(a);const note=g.nextAssistNote;assert.ok(Math.abs(note-100.7)<1e-9);
 g.simClock=100.3;g.assistCue(a);assert.equal(rings(),1,"the same ally waits");g.assistCue(b);assert.equal(rings(),2,"another may show");assert.equal(g.nextAssistNote,note,"but one sound at a time");
 g.simClock=100.95;g.assistCue(a);assert.equal(rings(),3);assert.ok(g.nextAssistNote>note);
 for(let i=0;i<40;i++)tendShadow(a,1/60);assert.equal(a.flareT,0);assert.equal(a.shadow.accent.value.getHex(),bonds[a.shadowSlot].accent);
 const t=team(),cues=[];t.g.kill(t.g.active());t.party.take(1);t.g.assistCue=u=>cues.push(u);const body=t.party.players[1];body.hero.cd=0;
 for(let i=0;i<20;i++){for(const p of t.party.players)if(p!==body)p.hero.cd=p.hero.secondCd=9;strong(t.g);tick(t.g,1,{...idle,skill:true})}assert.ok(body.hero.cd>0,"it did cast");assert.ok(!cues.includes(body.hero));
});
test("a lost surface asks for the shared eyes once, worn or not, as often as it happens",()=>{
 saved.clear();const g=run();g.runBosses[g.planIndex(1)]=3;const b=beat(g),[geometry,...glow]=eyeResources(),n=new Map([geometry,...glow].map(r=>[r,0]));for(const r of n.keys())r.addEventListener("dispose",()=>n.set(r,n.get(r)+1));
 const lose=()=>{const all=graphicsResources(g.scene,null);for(const r of all)r.dispose();return all.size};
 assert.ok(b.shadowEyes.parent);const first=lose();assert.equal(lose(),first);assert.deepEqual([...n.values()],[...n.keys()].map(()=>2));
 unshroud(b);assert.equal(b.rig.getObjectByName("shadow-eyes"),undefined);lose();assert.deepEqual([...n.values()],[...n.keys()].map(()=>3),"detached pieces are asked too");
});
// The heroes of the third batch.
const third=["tide","mirror","tayf","wameed","madar","watar"];
test("a renewed surface leaves no listener on the cached head and collar of a closed preview",async()=>{
 // A page without a 2D canvas is enough to cut the painted heroes' real shapes.
 const was=globalThis.document;globalThis.document={};
 try{
  saved.clear();const g=run(),api=partyAPI(g),shapes=new Map();
  for(const job of ["warrior","ninja","samurai","mage","lancer","heavy","shadow","archer","dragon","gunner","falcon","roots",...third]){
   const h=api.hero(job,false);for(const name of ["guild-locks","guild-collar"]){const {geometry}=h.rig.getObjectByName(name);assert.ok(geometry.attributes.position.count>0,job+" "+name);shapes.set(geometry,geometry.attributes.position.array)}
   api.dispose(h);
  }
  assert.equal(shapes.size,36);
  // Each surface registers once per shape it draws and steps back when the shape is disposed, as the renderer does.
  let held=0;const draw=()=>{for(const shape of shapes.keys()){const free=()=>{shape.removeEventListener("dispose",free);held--};shape.addEventListener("dispose",free);held++}};
  for(let i=0;i<4;i++){draw();assert.equal(held,36,"surface "+i);releaseShapes();assert.equal(held,0,"surface "+i)}
  const again=api.hero("lancer",false),{geometry}=again.rig.getObjectByName("guild-locks");
  assert.ok(shapes.has(geometry),"the same shape is worn again");for(const [shape,array] of shapes)assert.equal(shape.attributes.position.array,array);
  api.dispose(again);
 }finally{if(was===undefined)delete globalThis.document;else globalThis.document=was}
 // Both ways a surface goes, lost or replaced, pass through the same release.
 const code=await readFile(new URL("../assets/game.js",import.meta.url),"utf8"),body=code.match(/function releaseGraphics\(\)\{[\s\S]*?\r?\n  \}/)[0];assert.match(body,/releaseShapes\(resources\);/);
});
const six=["archer","dragon","shadow","gunner","falcon","roots"];
// A page without a 2D canvas, for as long as the work takes.
const onPage=work=>{const was=globalThis.document;globalThis.document={};try{return work()}finally{if(was===undefined)delete globalThis.document;else globalThis.document=was}};
const points=root=>{let n=0;root.traverse(m=>{if(m.isMesh)n+=m.geometry.attributes.position.count});return n};
test("the six painted heroes wear their own identity, both variants",()=>onPage(()=>{
 saved.clear();const g=run(),api=partyAPI(g),heads=new Set();
 for(const job of six){
  assert.ok(hasIdentity(job),job);
  for(const girl of [false,true]){
   const h=api.hero(job,girl),part=n=>h.rig.getObjectByName(n),name=job+(girl?" f":" m");
   assert.equal(h.heroId==="noura",girl,name);assert.ok(h.identity,name+" is dressed");
   assert.ok(part("guild-locks").geometry.attributes.position.count>300,name+" head");assert.ok(part("guild-collar").geometry.attributes.position.count>0,name+" chest");
   assert.equal(part("crest").visible,false,name+" leaves the old crest off");heads.add(part("guild-locks").geometry);
   const shape=weaponShape(h.grip);assert.ok(points(shape)>300,name+" weapon");
   api.dispose(h);
  }
 }
 assert.equal(heads.size,12,"twelve heads, none shared");
}));
test("the six heroes of the third batch have an identity, two variants each, and every hero has one now",()=>onPage(()=>{
 saved.clear();const g=run(),api=partyAPI(g),heads=new Set();
 for(const job of Object.keys(classes))assert.ok(hasIdentity(job),job);
 for(const job of third)for(const girl of [false,true]){
  const h=api.hero(job,girl),part=n=>h.rig.getObjectByName(n),name=job+(girl?" f":" m");
  assert.ok(h.identity,name+" is dressed");assert.equal(h.identity.look.long,girl,name);assert.equal(part("crest").visible,false,name+" leaves the old crest off");
  assert.ok(part("identity-face").visible,name+" shows a face");assert.ok(part("guild-locks").geometry.attributes.position.count>300,name+" head");assert.ok(part("guild-collar").geometry.attributes.position.count>300,name+" chest");
  assert.ok(points(weaponShape(h.grip))>300,name+" weapon");heads.add(part("guild-locks").geometry);api.dispose(h);
 }
 assert.equal(heads.size,12,"twelve heads, none shared");
 // The lyre player keeps one frame for both. A rig that moves on to another hero forgets who wore it.
 const h=api.hero("watar",false);assert.equal(h.heroId,"noura");assert.equal(h.boy,true);api.dispose(h);
 const next=api.hero("tide",false);assert.equal(next.boy,false);api.dispose(next);
}));
test("the first-person scythe follows the skin and element of the one the hero carries",()=>onPage(()=>{
 saved.clear();const g=run(),api=partyAPI(g),hands=createHands();let seen=null;
 const renderer={autoClear:true,clearDepth(){},render(scene){seen=scene}},look=h=>{hands(renderer,h,16/9);return seen};
 const scythe=root=>root.getObjectByName("eclipse-scythe"),h=api.hero("shadow",false),carried=weaponShape(h.grip);
 const state=id=>({unlockStyle:id?{[id]:true}:{},styles:id?{shadow:{blade:id}}:{}}),glows=[];
 const same=(why,hero=h)=>{
  const a=weaponShape(hero.grip),b=scythe(look(hero));assert.notEqual(a,b);
  for(const n of ["scythe-body","scythe-fire","scythe-light"])assert.equal(b.getObjectByName(n).geometry,a.getObjectByName(n).geometry,why+" "+n);
  const [m,o]=[a,b].map(x=>x.getObjectByName("scythe-body").material);assert.notEqual(m,o);
  assert.equal(o.emissive.getHex(),m.emissive.getHex(),why);assert.equal(o.color.getHex(),m.color.getHex(),why);assert.equal(o.emissiveIntensity,m.emissiveIntensity,why);
  glows.push(o.emissive.getHexString());return b;
 };
 const held=same("plain"),plain=held.getObjectByName("scythe-body").geometry;
 assert.equal(glows[0],"7a0818");assert.equal(held.userData.dye,undefined,"a plain scythe is never dyed");
 // The camera stays in first person all along: the same weapon in the hands changes its colours.
 for(const {id} of catalog.filter(i=>i.slot==="blade")){adorn(h,state(id));assert.equal(same(id),held)}
 for(const element of ["fire","bolt","ice"]){g.tintHeldWeapon(h,{element});assert.equal(same(element),held)}
 assert.equal(new Set(glows).size,8,"red, four skins and three elements: "+glows);
 // Nothing is dyed again while nothing changes.
 const body=held.getObjectByName("scythe-body");let writes=0,shape=body.geometry;
 Object.defineProperty(body,"geometry",{configurable:true,get:()=>shape,set:v=>{writes++;shape=v}});
 for(let i=0;i<60;i++)look(h);assert.equal(writes,0);
 adorn(h,state("fin"));same("a skin under an element");
 // A freshly dressed hero carries a red scythe again, and so do the hands.
 const next=api.hero("shadow",true);same("next hero",next);assert.equal(glows.at(-1),"7a0818");assert.equal(shape,plain);assert.ok(writes>0);
 // Nobody else's weapon is touched.
 for(const job of six.filter(j=>j!=="shadow")){
  const other=api.hero(job,false),mark=()=>{const all=[];look(other).traverse(m=>{if(m.isMesh)all.push(m.geometry.uuid,m.material.uuid,m.material.color?.getHex(),m.material.emissive?.getHex())});return all};
  const before=mark();adorn(other,{unlockStyle:{sun:true},styles:{[job]:{blade:"sun"}}});g.tintHeldWeapon(other,{element:"ice"});assert.deepEqual(mark(),before,job);api.dispose(other);
 }
 assert.ok(carried.userData.dye);api.dispose(h);api.dispose(next);
}));
test("a simulation without a page cuts no weapon shapes, and keeps the sockets it plays with",()=>{
 assert.equal(globalThis.document,undefined);
 const frame=shape=>({name:shape.name,at:shape.position.toArray(),turn:shape.rotation.toArray(),parts:shape.children.map(m=>[m.name,m.type,!!m.material.userData.enamel,!!m.material.userData.forged,m.material.color.getHex(),m.position.toArray(),m.scale.toArray()])});
 const make=job=>signatureWeapon({job,accent:new Color(classes[job].color)},classes[job].weapon);
 // A cached shape hears releaseShapes(); a shared primitive or an empty one does not.
 const kept=shape=>{const heard=new Set(),list=new Set();shape.traverse(m=>{if(m.isMesh)list.add(m.geometry)});const hear=e=>heard.add(e.target);for(const x of list)x.addEventListener("dispose",hear);releaseShapes();for(const x of list)x.removeEventListener("dispose",hear);return heard.size};
 for(const job of [...six,...third]){
  const bare=make(job),full=onPage(()=>make(job));
  assert.ok(kept(full)>=2,job+" is cached on a page");assert.equal(kept(bare),0,job+" is not without one");
  assert.ok(bare.children.filter(m=>m.geometry.attributes.position.count===0).length>=2,job);
  assert.deepEqual(frame(bare),frame(full),job);
 }
 // They fight on in a party without a page.
 for(const roster of [six.slice(0,4),["falcon","roots","shadow","archer"],third.slice(0,4),["madar","watar","tide","mirror"]]){
  saved.clear();const {g,party}=team(roster);step(g,240,{...idle,light:true});
  for(const {hero} of party.players){assert.ok(hero.grip?.parent,hero.job);assert.equal(weaponShape(hero.grip).name,make(hero.job).name);assert.ok(Number.isFinite(hero.pos.x+hero.pos.z));assert.equal(kept(weaponShape(hero.grip)),0,hero.job)}
 }
});
test("the look of three guardians and their smoke creates no objects per frame",()=>{
 // Every allocation is counted by its size, in a process of its own. With the optimizer off the count is exact and the
 // same on every Node version: how many plain numbers get boxed is the engine's choice, but a box is 16 bytes and the
 // smallest object is larger, so the boxes drop out and one object is enough to be seen.
 if(!process.env.WAHJ_ALLOC){
  const env={...process.env,WAHJ_ALLOC:"1"};delete env.NODE_TEST_CONTEXT;
  const out=spawnSync(process.execPath,["--no-warnings","--no-opt","--no-maglev","--no-sparkplug","--test-name-pattern=creates no objects per frame",fileURLToPath(import.meta.url)],{env,encoding:"utf8",timeout:60000});
  assert.equal(out.status,0,out.stdout+out.stderr);assert.match(out.stdout,/pass 1\b/);return;
 }
 saved.clear();const g=run();for(let i=0;i<3;i++){beat(g);next(g)}const smoke=new ShadowSmoke(new Scene()),allies=g.allies;for(const a of allies)a.joinLeft=0;
 const dt=1/60,colour=allies[0].shadow.accent.value;let kept;
 const framesOf=(n,extra)=>{for(let i=0;i<n;i++){for(let k=0;k<3;k++){if(i%50===0)allies[k].flareT=.45;tendShadow(allies[k],dt)}smoke.tend(allies,dt,700);if(extra)kept=extra(i)}};
 const holders=allies.map(a=>Object.values(a.shadow).flatMap(u=>[u,u.value]).filter(v=>typeof v==="object"));
 const session=new Session();session.connect();
 const ask=(method,params)=>{let reply;session.post(method,params,(error,result)=>{if(error)throw error;reply=result});return reply};
 const objects=(n,extra)=>{
  ask("HeapProfiler.startSampling",{samplingInterval:1,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});framesOf(n,extra);
  const {profile}=ask("HeapProfiler.stopSampling"),place=new Map(),found=[];
  const visit=(node,inside)=>{const {functionName}=node.callFrame;inside||=functionName==="framesOf";if(inside)place.set(node.id,functionName);for(const child of node.children)visit(child,inside)};visit(profile.head,false);
  assert.ok(profile.samples.some(s=>place.has(s.nodeId)),"the frames were watched");
  for(const {nodeId,size} of profile.samples)if(place.has(nodeId)&&size>16)found.push(size+" bytes in "+(place.get(nodeId)||"an unnamed function"));
  return found;
 };
 framesOf(2000);const start=performance.now();framesOf(5000);const spent=(performance.now()-start)/5000;
 const made=objects(1000);assert.ok(made.length<=3,made.length+" objects in 1000 frames: "+[...new Set(made)].join(", "));
 // The same count does see the smallest leaks: a copied colour, an empty object, an empty list, and one only now and then.
 for(const [name,leak,wanted] of [["colour",()=>colour.clone(),1000],["object",()=>({}),1000],["list",()=>[],1000],["now and then",i=>i%50?kept:{},20]]){
  const seen=objects(1000,leak).length;assert.ok(seen>=wanted*.95,name+": "+seen+" of "+wanted+" seen");
 }
 session.disconnect();
 allies.forEach((a,i)=>Object.values(a.shadow).flatMap(u=>[u,u.value]).filter(v=>typeof v==="object").forEach((v,k)=>assert.equal(v,holders[i][k])));assert.ok(spent<.5,"a frame costs "+spent+" ms");assert.ok(smoke.points.visible);smoke.dispose();
});
test("both languages explain the return of the hero and the locked ally",async()=>{
 const html=await readFile(new URL("../index.html",import.meta.url),"utf8"),words=await readFile(new URL("../assets/locale.js",import.meta.url),"utf8");
 assert.equal(html.match(/بعد الجولات ٥ و١٠ و١٥/g).length,2);assert.equal(html.match(/الرفيق المقفل 🔒 بوت فقط/g).length,2);
 assert.equal(words.match(/returns after rounds 5, 10, 15/g).length,2);assert.equal(words.match(/A locked ally 🔒 is bot only/g).length,2);
});
test("with effects off an assisting ally throws no sparks",async()=>{
 const count=FX=>{let seen=0;FX.prototype.crest.call({limit:20,halo(){seen++},sparks:{emit(){seen++}}},{root:{position:{x:0,y:0,z:0}},pos:{x:0,z:0},scale:1,yaw:0},1);return seen};
 // The settings are read when the game loads, so a second copy loads with effects saved as off.
 saved.set("wahaj-ii-options",JSON.stringify({effects:false}));
 try{const quiet=await import("../assets/game.js?quiet");assert.ok(count(Qx)>2);assert.equal(count(quiet.Qx),0)}finally{saved.delete("wahaj-ii-options")}
});
