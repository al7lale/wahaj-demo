import {test} from "node:test";
import assert from "node:assert/strict";
import {profile,award} from "../assets/progression.js";
const make=()=>{let raw,day=1;const s={getItem:()=>raw,setItem:(k,v)=>raw=v};
return {s,load:()=>profile(s,()=>day),advance:()=>day++}};
test("seven consecutive rewards survive reload and never duplicate",()=>{
 const t=make();
 for(let i=1;i<=7;i++){
  assert.ok(t.load().login(i));assert.equal(t.load().login(i),false);
  assert.equal(t.load().state.wallet.stars.earned,i);
  t.advance();
 }
 assert.equal(t.load().state.coins,325);
 assert.ok(!t.load().state.unlocks.archer);assert.ok(t.load().unlock("archer",7));assert.ok(t.load().state.unlocks.archer);
});
test("quests, purchases and boss reward thresholds",()=>{
 const t=make(),p=t.load();
 for(let i=0;i<20;i++)p.event("kill");
 for(let i=0;i<4;i++)p.event("skill");
 assert.equal(p.state.coins,45);assert.ok(!p.buy("archer",150));
 p.event("boss",9);p.event("boss",10);p.event("boss",15);assert.deepEqual(p.state.unlocks,{},"no round opens a hero by itself");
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
test("outfits migrate legacy saves, unlock once and equip per class",()=>{
 const t=make(),legacy={suit:2,unlocked:3};
 t.s.setItem("",JSON.stringify({version:1,coins:100,unlocks:{},daily:{}}));
 const a=t.load();
 assert.equal(a.equipped('mage',legacy),2);
 assert.ok(a.welcome());assert.ok(!t.load().welcome());
 assert.ok(!a.wear("mage",-1,3,1));
 assert.ok(a.wear("mage",-1,3,80));
 assert.ok(a.wear("ninja",-1,3));assert.equal(a.state.coins,20);
 assert.ok(a.wear("mage",-4,3,250));assert.equal(t.load().state.gems,250);
 assert.equal(t.load().equipped("ninja",legacy),-1);
 assert.equal(t.load().equipped("mage",legacy),-4);
 assert.ok(a.wear("mage",0,3));assert.equal(t.load().equipped("mage",legacy),0);
 assert.ok(!a.wear("mage",4,3));assert.ok(!a.wear("mage",-7,3));
 assert.ok(!a.wear("ninja",-2,3,120));
 t.s.setItem=()=>{throw Error()};assert.ok(!a.wear("mage",-3,3,150));
 assert.equal(a.state.gems,250);
});
test("weekly gems and wearing all outfits across classes",async()=>{
 const t=make(),a=t.load();
 for(let i=1;i<=7;i++){assert.ok(a.login(i));t.advance()}
 assert.equal(a.state.gems,50);
 const {classes}=await import('../assets/embers.js');
 const {wardrobe}=await import('../assets/journey.js');
 for(const item of wardrobe){
 const p=make().load();p.welcome();for(let i=0;i<8;i++)p.event("boss",1,true);
 for(const job of Object.keys(classes)){
 assert.ok(p.wear(job,item.id,0,item.gems||item.coins));
 assert.equal(p.equipped(job,{suit:0,unlocked:0}),item.id);
 }
 assert.equal(p.state.gems,500-(item.gems||0));
 }
});
test("shards, daily gems, pacifist costume and tower unlocks are idempotent",()=>{
 const t=make(),a=t.load();
 assert.equal(a.dawnWin(3),false);
 for(let n=1;n<=4;n++){
   assert.ok(a.memory(n));assert.equal(a.memory(n),false);
   assert.ok(a.dawnWin(n,n===4?"watch":n===2?"peace":"fight"));
 }
 assert.equal(a.state.gems,140);assert.ok(a.state.owned[-5]);
 assert.ok(a.dawnWin(4,"share"));assert.equal(t.load().state.gems,140);
 assert.equal(t.load().state.ending,"share");
 assert.deepEqual(a.state.unlocks,{});assert.equal(a.state.wallet.stars.earned,4*3+4*3+3,"a memory pays once, a chapter for every win");
 for(let i=0;i<10;i++){a.event("kill");a.event("skill")}
 for(let lap=0;lap<2;lap++)for(let floor=1;floor<=30;floor++)assert.ok(a.towerWin(floor));
 assert.ok(a.state.daily.bonus);assert.equal(a.state.wallet.flags.earned,60);assert.equal(a.state.gems,260);
 assert.equal(t.load().state.floor,1);assert.equal(a.towerWin(30),false);
});
test("new classes, replay-safe chapter coins and shared wardrobe persist",()=>{
 const t=make(),p=t.load();
 assert.equal(p.dawnWin(4,"share"),false);
 for(let i=1;i<=4;i++)assert.ok(p.dawnWin(i,"share"));
 assert.ok(p.dawnWin(4,"watch"));assert.equal(p.state.coins,160);
 for(let i=1;i<=5;i++)assert.ok(p.towerWin(i));
 const before=p.state.coins;
 assert.equal(p.wear("ninja",-3,0,1,"coins"),false);
 assert.ok(p.wear("ninja",-3,0,180,"coins"));assert.ok(p.wear("mage",-3,0,180,"coins"));
 const s=t.load().state;
 assert.equal(s.coins,before-180);assert.equal(s.wear.ninja,-3);assert.equal(s.wear.mage,-3);
 assert.deepEqual([s.wallet.stars.earned,s.wallet.flags.earned],[15,5]);
});
