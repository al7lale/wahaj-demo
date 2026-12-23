import {test} from "node:test";
import assert from "node:assert/strict";
import {profile,award} from "../assets/progression.js";
const make=()=>{let raw,day=1;const s={getItem:()=>raw,setItem:(k,v)=>raw=v};
return {s,load:()=>profile(s,()=>day),advance:()=>day++}};
test("seven consecutive rewards survive reload and never duplicate",()=>{
 const t=make();
 for(let i=1;i<=7;i++){
  assert.ok(t.load().login(i));assert.equal(t.load().login(i),false);
  assert.equal(!!t.load().state.unlocks.archer,i===7);
  t.advance();
 }
 assert.equal(t.load().state.coins,325);
});
test("quests, purchases and boss reward thresholds",()=>{
 const t=make(),p=t.load();
 for(let i=0;i<20;i++)p.event("kill");
 for(let i=0;i<4;i++)p.event("skill");
 assert.equal(p.state.coins,45);assert.ok(!p.buy("archer",150));
 p.event("boss",9);assert.ok(!p.state.unlocks.dragon);
 p.event("boss",10);assert.ok(p.state.unlocks.dragon);
 p.event("boss",15);assert.ok(p.state.unlocks.shadow);
 assert.equal(p.state.coins,100);assert.ok(!p.buy("weapon",-1));assert.ok(p.buy("weapon",50));assert.ok(!p.buy("weapon",50));
 assert.equal(t.load().state.weapon,1);
 t.advance();p.event("kill");assert.deepEqual(p.state.daily,{kill:1});
});
test("storage failure and training cannot grant rewards",()=>{
 const t=make(),account=t.load();account.event("boss",1);t.s.setItem=()=>{throw Error()};
 assert.equal(account.buy("weapon",50),false);assert.equal(account.state.weapon,0);
 award({account,training:true,mode:"playing"},"kill");assert.equal(account.state.daily.kill,undefined);
 const invalid=profile({getItem:()=>'{',setItem:()=>assert.fail()});assert.equal(invalid.login(1),false);
});
