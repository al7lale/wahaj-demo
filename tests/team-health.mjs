import test from "node:test";
import assert from "node:assert/strict";
import {run,saved} from "./harness.mjs";
import {Party,roundsToHeal} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {next} from "../assets/trials.js";

function squad(power,count=4,bots=true){
 saved.clear();
 const g=run("warrior");
 new Party(g,partyAPI(g),["warrior","ninja","heavy","mage"].slice(0,count),0,bots,false,[],power?"power1":null);
 return g;
}
for(const power of [false,true]){
 test((power?"Power":"Adventure")+" co-op carries individual health until clearing rounds 5, 10 and 15",()=>{
  const g=squad(power);
  for(let n=1;n<=16;n++){
   assert.equal(g.wave,n);
   assert.equal(roundsToHeal(n),Math.ceil(n/5)*5-n+1);
   for(const p of g.party.players)p.hero.hp=21+p.index;
   if(power)next(g);else g.advanceRound();
   for(const p of g.party.players)assert.equal(p.hero.hp,n%5===0?p.hero.maxHp:21+p.index);
  }
 });
}
test("skipping past round 5 does not grant a team refill",()=>{
 const g=squad(true,2);
 g.wave=4;
 for(const p of g.party.players)p.hero.hp=12;
 next(g,3);
 assert.equal(g.wave,8);
 for(const p of g.party.players)assert.equal(p.hero.hp,12);
});
test("in a room of people a downed host rejoins with one quarter, full on a fifth victory",()=>{
 const g=squad(false,3,false);
 for(const wave of [4,5]){
  const h=g.active();
  g.wave=wave;
  g.kill(h);
  assert.equal(h.alive,false);
  g.advanceRound();
  assert.equal(h.alive,true);
  assert.equal(h.hp,wave===4?Math.ceil(h.maxHp*.25):h.maxHp);
 }
});
test("with bots a downed teammate rejoins with one quarter, and the player's own hero returns at full on a fifth victory",()=>{
 const g=squad(false,3),[own,mate]=g.party.players.map(p=>p.hero);
 g.wave=4;g.kill(own);g.kill(mate);g.advanceRound();
 assert.equal(own.alive,false,"it waits for the milestone round");
 assert.equal(mate.alive,true);assert.equal(mate.hp,Math.ceil(mate.maxHp*.25));
 assert.equal(g.wave,5);g.kill(mate);g.advanceRound();
 for(const hero of [own,mate]){assert.equal(hero.alive,true);assert.equal(hero.hp,hero.maxHp)}
});
test("solo adventure and power retain their respective healing rules",()=>{
 saved.clear();
 const g=run("warrior");
 g.active().hp=10;
 g.advanceRound();
 assert.equal(g.active().hp,10+Math.ceil(.2*g.active().maxHp));
 g.wave=5;g.advanceRound();assert.equal(g.active().hp,g.active().maxHp);
 g.startRun(false,false,false,0,"power1");
 const h=g.active();
 h.hp=10;g.wave=5;next(g);
 assert.equal(h.hp,10+h.maxHp*.18);
 g.wave=10;next(g);assert.equal(h.hp,h.maxHp);
});

test("co-op potion odds, two-bottle cap and critical help are shared, not multiplied by headcount",()=>{
 for(const count of [2,3,4]){
  const g=squad(true,count), party=g.party;
  const tally=extra=>{
   const total={heal:0,power:0,none:0};
   for(let i=0;i<1000;i++)total[party.potionDrop(extra,(i+.5)/1000)??"none"]++;
   return total;
  };
  assert.deepEqual(tally(false),{power:40,heal:100,none:860});
  assert.deepEqual(tally(true),{power:80,heal:200,none:720});
  const guest=party.players.at(-1).hero;
  guest.hp=guest.maxHp*.25;
  assert.deepEqual(tally(false),{power:40,heal:160,none:800});
  g.spawnPotion(guest.pos,"heal");
  assert.equal(party.potionDrop(false,.17),null);
  g.spawnPotion(guest.pos,"power");
  assert.equal(party.potionDrop(true,0),null);
  g.maybeDropPotion(guest.pos);
  assert.equal(g.potions.length,2);
  g.clearPotions();
  guest.alive=false;
  assert.equal(party.potionDrop(false,.17),null);
 }
});
test("a full teammate cannot waste a heal; most wounded nearby gets it, boosts stay available",()=>{
 const g=squad(false,3), [leader,guest,third]=g.party.players.map(x=>x.hero);
 guest.pos.copy(leader.pos);third.pos.copy(leader.pos);
 g.spawnPotion(leader.pos,"heal");
 g.updatePotions(.1);
 assert.equal(g.potions.length,1);
 leader.hp=leader.maxHp*.55;guest.hp=guest.maxHp*.4;
 third.hp=1;third.pos.x+=5;
 g.updatePotions(.1);
 assert.equal(g.potions.length,0);
 assert.equal(leader.hp,leader.maxHp*.55);
 assert.equal(guest.hp,guest.maxHp*.4+Math.round(guest.maxHp*.2));
 assert.equal(third.hp,1);
 leader.hp=leader.maxHp;
 g.spawnPotion(leader.pos,"power");
 g.updatePotions(.1);
 assert.equal(g.rageT,6);
 assert.equal(g.potions.length,0);
});

test("a moving ring can reach different teammates but never repeats damage on one fighter",()=>{
 const g=squad(false,3);
 g.clearCombat();g.phase="boss";
 const party=g.party.players;
 for(const [n,p] of party.entries()){
   p.hero.pos.set(n*2+1,0,0);p.hero.iFrame=n===1?1:0;
 }
 const center=party[0].hero.pos.clone().set(0,0,0);
 g.telegraphs.push({kind:"ring",t:0,dur:1,radius:7,pos:center,dmg:10,knock:0,visual:{set(){},dispose(){}}});
 for(let i=0;i<22;i++)g.updateTelegraphs(.05);
 assert.deepEqual(party.map(({hero})=>hero.maxHp-hero.hp),[10,0,10]);
});
test("group pressure and guard windows stay separate from solo play",()=>{
 const g=squad(true,4),h=g.active();
 assert.equal(g.killGoal,14);
 const position=h.pos.clone();
 g.hurtFriend(h,17,0,position);assert.equal(h.maxHp-h.hp,19);
 g.hurtFriend(h,17,0,position);assert.equal(h.maxHp-h.hp,19);
 const solo=run("warrior");
 solo.hurtFriend(solo.active(),17,0,position);
 assert.equal(solo.active().maxHp-solo.active().hp,17);
});
test("co-op swarmers finish marked attacks through light pokes but heavy hits interrupt",()=>{
 const g=squad(true,2);
 g.clearCombat();g.critChance=()=>0;
 const h=g.active(),u=g.spawnEnemy("swarmer",0,1.5,"squad");
 g.beginSwarmer(u);
 g.damage(u,1,h.pos,0,.15,1,0,h.accent,null,false,true,h);
 assert.equal(u.ai,"windup");
 assert.ok(g.telegraphs.some(x=>x.owner===u.uid&&!x.done));
 g.damage(u,1,h.pos,0,.15,3,0,h.accent,null,false,true,h);
 assert.equal(u.ai,"recover");assert.ok(u.stagger>0);
});
