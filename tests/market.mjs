import {run,tick,saved} from "./harness.mjs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {profile} from "../assets/progression.js";
import {wares,ware,rarities,sheet,totals,fitted,tidy,deals,dealPrice,wearOf,soften,stockLimit,rerollPrice} from "../assets/wares.js";
import {wareIcon,forgeIcon,garmentIcon,styleRarity} from "../assets/ware-art.js";
import {drink,pulseEvery} from "../assets/boons.js";
import {adorn,catalog} from "../assets/finery.js";
import {wardrobe} from "../assets/journey.js";

const key="wahaj-expedition-v1";
const base=(extra={})=>({version:1,coins:0,gems:0,unlocks:{},daily:{},...extra});
const store=state=>({raw:JSON.stringify(base(state)),getItem(){return this.raw},setItem(_,v){this.raw=v}});
const open=(state,day=()=>9)=>{const s=store(state);return [profile(s,day),s]};
const kit=(wear={},stock={})=>({own:Object.fromEntries([wear.weapon,wear.aura,...(wear.relics||[])].filter(Boolean).map(id=>[id,true])),wear:{weapon:"",aura:"",relics:["",""],...wear},stock});
// Each game reads its profile once per run, so write the save first.
function play(state,job="warrior"){
  saved.set(key,JSON.stringify(base(state)));
  const g=run(job);g.fillMobs=()=>{};
  for(const e of g.enemies)e.alive=false;
  g.enemies=[];return g;
}

test("every good has two names, a rarity, a gold price and its own drawing",()=>{
  const icons=new Set();
  for(const kind of ["weapon","relic","aura","potion"])assert.ok(wares.filter(w=>w.kind===kind).length>=5,kind);
  for(const w of wares){
    assert.match(w.ar,/[\u0600-\u06ff]/);assert.match(w.en,/^[A-Z]/);assert.ok(w.line[0]&&w.line[1]);
    assert.ok(rarities[w.rarity]&&Number.isSafeInteger(w.price)&&w.price>0,w.id);
    assert.ok(!("gems" in w)&&!("usd" in w)&&!("sku" in w),w.id);
    const svg=wareIcon(w.id);
    assert.match(svg,/^<svg [^]*<\/svg>$/);assert.doesNotMatch(svg,/NaN|undefined|PAINT_/,w.id);
    const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
    for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.has(ref),w.id+" missing paint "+ref);
    icons.add(svg.replace(/ware\d+_/g,""));
  }
  assert.equal(icons.size,wares.length);
  for(const item of catalog)assert.doesNotMatch(garmentIcon(item.slot,item,styleRarity(item.coins)),/NaN|undefined|PAINT_/);
  for(const item of wardrobe)assert.doesNotMatch(garmentIcon("suit",item,styleRarity(item.coins)),/NaN|undefined|PAINT_/);
  for(const id of ["weapon","skill"])for(let n=0;n<=5;n++)assert.doesNotMatch(forgeIcon(id,n),/NaN|undefined|PAINT_/);
});

test("gold buys once, equips at once, persists, and never touches gems",()=>{
  const [a,s]=open({coins:300,gems:777});
  assert.equal(a.market({type:"buy",id:"gale",quote:1}),false);
  assert.equal(a.market({type:"buy",id:"constructor",quote:0}),false);
  assert.equal(a.market({type:"equip",id:"gale"}),false);
  assert.ok(a.market({type:"buy",id:"gale",quote:150}));
  assert.equal(a.market({type:"buy",id:"gale",quote:150}),false);
  assert.equal(a.market({type:"buy",id:"verdict",quote:580}),false);
  const b=profile(s,()=>9);
  assert.deepEqual([b.state.coins,b.state.gems,wearOf(b.state).weapon],[150,777,"gale"]);
  assert.ok(b.market({type:"remove",id:"gale"}));assert.equal(wearOf(b.state).weapon,"");
  assert.ok(b.market({type:"equip",id:"gale"}));assert.equal(b.state.coins,150);
});

test("a failed save never charges or grants anything",()=>{
  const [a,s]=open({coins:500});
  s.setItem=()=>{throw Error("full")};
  assert.equal(a.market({type:"buy",id:"cinder",quote:60}),false);
  assert.equal(a.state.coins,500);assert.ok(!a.state.market?.own?.cinder);assert.ok(a.blocked);
});

test("two relic slots, the third replaces the oldest, and stats add up",()=>{
  const [a]=open({coins:2000});
  for(const id of ["heart","anklet","hawk"])assert.ok(a.market({type:"buy",id,quote:ware(id).price}));
  assert.deepEqual(wearOf(a.state).relics,["anklet","hawk"]);
  const t=totals(wearOf(a.state));
  assert.deepEqual([t.hp,t.speed,t.crit],[0,.06,.06]);
  assert.deepEqual(fitted(wearOf(a.state),"heart").relics,["hawk","heart"]);
  assert.deepEqual(wearOf(a.state).relics,["anklet","hawk"],"a preview never changes the loadout");
});

test("potions stack to a limit and are spent one at a time",()=>{
  const [a,s]=open({coins:1000});
  for(let i=0;i<stockLimit;i++)assert.ok(a.market({type:"buy",id:"draught",quote:18}));
  assert.equal(a.market({type:"buy",id:"draught",quote:18}),false);
  assert.ok(a.market({type:"drink",id:"draught"}));
  assert.equal(profile(s,()=>9).state.market.stock.draught,stockLimit-1);
  assert.equal(a.market({type:"drink",id:"fury"}),false);
  assert.equal(a.market({type:"drink",id:"cinder"}),false);
});

test("daily deals are stable for the day, discounted, single use, refreshable and rotate",()=>{
  let day=20;const [a,s]=open({coins:5000},()=>day);
  const list=structuredClone(deals(a.state).list);
  assert.deepEqual(deals(profile(s,()=>day).state).list,list);
  assert.equal(list.length,3);
  const i=list.findIndex(d=>ware(d.id).kind!=="potion"),d=list[i],cost=dealPrice(d);
  assert.ok(cost<ware(d.id).price*d.count);
  assert.equal(a.market({type:"deal",index:i,id:d.id,quote:cost-1}),false);
  assert.equal(a.market({type:"deal",index:i,id:"cinder"===d.id?"gale":"cinder",quote:cost}),false);
  assert.ok(a.market({type:"deal",index:i,id:d.id,quote:cost}));
  assert.equal(a.market({type:"deal",index:i,id:d.id,quote:cost}),false);
  assert.equal(a.state.coins,5000-cost);
  assert.ok(profile(s,()=>day).state.market.deals.list[i].sold);
  for(let n=1;n<=3;n++)assert.ok(a.market({type:"reroll",quote:rerollPrice}));
  assert.equal(a.market({type:"reroll",quote:rerollPrice}),false);
  day++;a.refresh();assert.equal(deals(a.state).roll,0);assert.equal(deals(a.state).day,21);
  // A finished collection still gets a full board.
  const all={own:Object.fromEntries(wares.filter(w=>w.kind!=="potion").map(w=>[w.id,true]))};
  const [full]=open({market:all});
  assert.ok(deals(full.state).list.every(x=>ware(x.id).kind==="potion"&&x.count===3));
});

test("old saves load untouched, damaged market data is dropped without losing progress",()=>{
  const [old,s]=open({coins:90,gems:12,weapon:3,wear:{mage:-1},owned:{"-1":true},unlockStyle:{summit:true},styles:{mage:{hat:"summit"}}});
  assert.equal(old.state.market,undefined);
  assert.ok(old.market({type:"buy",id:"cinder",quote:60}));
  const next=profile(s,()=>9).state;
  assert.deepEqual([next.coins,next.gems,next.weapon,next.wear.mage,next.styles.mage.hat],[30,12,3,-1,"summit"]);
  for(const bad of [null,7,"x",[],{own:5,wear:9,stock:"y",deals:{day:1,roll:0,list:[{id:"nope"}]}},{wear:{weapon:"verdict",relics:["heart"]},stock:{draught:-4,fury:1e9}}]){
    const [p]=open({coins:44,market:bad});
    assert.equal(p.blocked,false);assert.equal(p.state.coins,44);
    assert.equal(wearOf(p.state).weapon,"","an unowned weapon cannot be worn");
    assert.ok(!(p.state.market.stock.draught)&&(p.state.market.stock.fury||0)<=stockLimit);
  }
  assert.deepEqual(tidy({own:{heart:true},wear:{relics:["heart","heart"]}}).wear.relics,["heart",""]);
});

test("the stat sheet matches the hero that enters the arena",()=>{
  const market=kit({weapon:"verdict",aura:"royal",relics:["sunrise","sands"]});
  for(const job of ["warrior","mage","heavy"]){
    const g=play({weapon:2,skill:3,market},job),h=g.active();
    const view=sheet(g.account.state,job,{levels:g.progress.levels});
    assert.equal(h.maxHp,view.hp);assert.equal(h.hp,h.maxHp);
    assert.ok(Math.abs(h.speed-view.speed)<.006);assert.ok(Math.abs(h.cdMax-view.cd)<.006);
    const bare=play({weapon:2,skill:3},job).active();
    assert.ok(h.maxHp>bare.maxHp&&h.cdMax<bare.cdMax);
  }
});

test("a weapon raises real damage by the previewed amount, solo only",()=>{
  const hit=(market,setup)=>{
    const g=play({market});g.critChance=()=>-1;setup?.(g);
    const e=g.spawnEnemy("brute",1,1);e.hp=e.maxHp=9000;e.role=null;
    g.damage(e,100,g.active().pos,0,0,0,0,g.active().accent,null,true,true);
    return 9000-e.hp;
  };
  const plain=hit(),armed=hit(kit({weapon:"magma"}));
  assert.equal(plain,100);assert.equal(armed,114);
  assert.equal(hit(kit({weapon:"magma"}),g=>{g.authoritative=true}),100);
  assert.equal(soften(1.4),1.4);assert.ok(soften(2)<2);
});

test("aura burns only nearby foes on its beat; chalice heals; aegis softens",()=>{
  const g=play({market:kit({aura:"tempest",relics:["chalice","aegis"]})}),h=g.active();
  const near=g.spawnEnemy("brute",1.5,0),far=g.spawnEnemy("brute",9,0);
  for(const e of [near,far]){e.hp=e.maxHp=500;e.speed=0;e.stagger=99}
  h.iFrame=99;tick(g,2);
  assert.equal(500-near.hp,16);assert.equal(far.hp,500);
  tick(g,30);assert.equal(500-near.hp,16,"one pulse per beat");
  h.iFrame=99;tick(g,Math.ceil(pulseEvery*60));assert.equal(500-near.hp,32);
  h.hp=50;near.hp=0;g.kill(near,h);assert.equal(Math.round(h.hp),50+Math.round(h.maxHp*.02));
  h.iFrame=0;h.anim="idle";const before=h.hp;g.damage(h,40,far.pos,0,0,0,0,h.accent);
  assert.equal(before-h.hp,Math.round(40*.91));
});

test("belt potions heal, empower and protect; a wasted sip costs nothing",()=>{
  const g=play({market:kit({},{draught:2,fury:1,stone:1,zephyr:1,phoenix:1})}),h=g.active(),stock=()=>g.account.state.market.stock;
  assert.ok(drink(g,"draught"),"refused at full health");assert.equal(stock().draught,2);
  h.hp=10;assert.equal(drink(g,"draught"),"");
  assert.equal(h.hp,10+Math.round(h.maxHp*.35));assert.equal(stock().draught,1);
  assert.ok(drink(g,"fury"),"shared cooldown");g.simClock+=6;
  assert.equal(drink(g,"fury"),"");g.critChance=()=>-1;
  const e=g.spawnEnemy("brute",1,1);e.hp=e.maxHp=9000;e.role=null;
  g.damage(e,100,h.pos,0,0,0,0,h.accent,null,true,true);assert.equal(9000-e.hp,125);
  g.simClock+=6;h.cd=h.secondCd=4;assert.equal(drink(g,"zephyr"),"");assert.equal(h.cd+h.secondCd,0);
  g.simClock+=6;assert.equal(drink(g,"stone"),"");
  h.hp=h.maxHp;h.iFrame=0;g.damage(h,40,e.pos,0,0,0,0,h.accent);assert.equal(h.maxHp-h.hp,22);
  assert.equal(drink(g,"phoenix"),"unavailable","the feather is automatic");
  g.training=true;g.simClock+=6;h.hp=5;assert.equal(drink(g,"draught"),"unavailable");
});

test("the feather saves one lethal blow each run and is really spent",()=>{
  const g=play({market:kit({},{phoenix:2})}),h=g.active();
  const fall=()=>{h.iFrame=0;h.anim="idle";g.damage(h,9999,{x:1,z:0},0,0,0,0,h.accent)};
  fall();assert.ok(h.alive);assert.equal(h.hp,Math.round(h.maxHp*.5));assert.equal(g.account.state.market.stock.phoenix,1);
  fall();assert.equal(h.alive,false);assert.equal(g.account.state.market.stock.phoenix,1);
});

test("equipped goods are visible on the rig, recolour strikes, and clean up between runs",()=>{
  const g=play({market:kit({weapon:"umbra",aura:"eclipse"})}),h=g.active(),count=name=>{let n=0;h.root.traverse(o=>{if(o.name===name)n++});return n};
  assert.ok(count("ware-weapon")>=1);assert.equal(count("ware-aura"),1);
  assert.equal("#"+h.trail.getHexString(),ware("umbra").tint);
  tick(g,3);assert.ok(h.halo.material.uniforms.clock.value>0);
  g.startRun();assert.equal(count("ware-aura"),1);assert.equal(count("ware-weapon"),h.wareParts.length-1);
  g.account.market({type:"remove",id:"eclipse"});g.account.market({type:"remove",id:"umbra"});
  g.startRun();assert.equal(count("ware-aura")+count("ware-weapon"),0);assert.equal(h.trail,null);
  // Bought strike colours keep priority over the weapon tint.
  const styled=play({unlockStyle:{nova:true},styles:{warrior:{flash:"nova"}},market:kit({weapon:"umbra"})}).active();
  assert.equal("#"+styled.trail.getHexString(),"#ff8f36");adorn(styled,{});
});

test("no purchase path outside earned rewards, and every market file works offline",async()=>{
  const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
  const [worker,html]=await Promise.all([read("sw.js"),read("index.html")]);
  for(const file of ["market.js","market.css","wares.js","ware-art.js","boons.js","belt.js"])assert.ok(worker.includes('"./assets/'+file+'"'),file);
  assert.ok(html.includes("./assets/market.css"));
  for(const file of ["market.js","wares.js","boons.js","belt.js","store-service.js"])
    assert.doesNotMatch(await read("assets/"+file),/PaymentRequest|BillingClient|stripe|paypal|checkout|\bUSD\b|\$\d/i,file);
});
