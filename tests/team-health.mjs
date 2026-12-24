import test from "node:test";
import assert from "node:assert/strict";
import {run,saved} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {next} from "../assets/trials.js";

function squad(power,count=4){
 saved.clear();
 const g=run("warrior");
 new Party(g,partyAPI(g),["warrior","ninja","heavy","mage"].slice(0,count),0,true,false,[],power?"power1":null);
 return g;
}
for(const power of [false,true]){
 test((power?"Power":"Adventure")+" co-op carries individual health until clearing rounds 5, 10 and 15",()=>{
  const g=squad(power);
  for(let n=1;n<=16;n++){
   assert.equal(g.wave,n);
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
test("downed host rejoins with one quarter, full on a fifth victory",()=>{
 const g=squad(false,3);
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
test("solo adventure and power retain their respective healing rules",()=>{
 saved.clear();
 const g=run("warrior");
 g.active().hp=10;
 g.advanceRound();
 assert.equal(g.active().hp,g.active().maxHp);
 g.startRun(false,false,false,0,null,"power1");
 const h=g.active();
 h.hp=10;g.wave=5;next(g);
 assert.equal(h.hp,10+h.maxHp*.18);
 g.wave=10;next(g);assert.equal(h.hp,h.maxHp);
});
