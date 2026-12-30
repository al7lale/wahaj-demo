import {test} from "node:test";
import assert from "node:assert/strict";
import {run,saved,tick} from "./harness.mjs";
import {SHIP_COSMETICS_BATCH1,cosmetics,cosmeticsOn,shelf,wornCosmetics,wearsCosmetic,tidyCosmetics} from "../assets/cosmetics.js";
import {profile} from "../assets/progression.js";
import {catalog} from "../assets/finery.js";
import {wardrobe} from "../assets/journey.js";
import {deals,sheet} from "../assets/wares.js";
import {cosmeticIcon} from "../assets/ware-art.js";
import {words} from "../assets/words.js";

const key="wahaj-expedition-v1";
const base=(extra={})=>({version:1,coins:0,gems:0,unlocks:{},daily:{},...extra});
const store=state=>({raw:JSON.stringify(base(state)),getItem(){return this.raw},setItem(_,v){this.raw=v}});
const open=(state={})=>{const s=store(state);return [profile(s),s]};
const allOwned=Object.fromEntries(cosmetics.map(item=>[item.id,true]));
const english={
 "ember-wisp":"Ember Wisp","star-halo":"Star Halo","wind-scarf":"Wind Scarf",
 "crescent-crown":"Crescent Crown","glow-steps":"Glowing Footprints","spark-gloves":"Spark Gloves"
};

test("the first batch is off by default and hidden even when an old save owns it",()=>{
 assert.equal(SHIP_COSMETICS_BATCH1,false);
 delete globalThis.__wahjPreviewCosmetics;delete globalThis.location;
 assert.equal(cosmeticsOn(),false);assert.deepEqual(shelf(),[]);
 const state=base({coins:999,cosmetics:{own:allOwned,wear:{warrior:{side:"ember-wisp"}}}});
 assert.deepEqual(wornCosmetics(state,"warrior"),[]);
 assert.equal(wearsCosmetic(state,"warrior","ember-wisp"),false);
 const [account]=open(state);
 assert.equal(account.cosmetic("warrior",{type:"equip",id:"ember-wisp"}),false);
 assert.equal(account.state.coins,999);
});

test("all six pieces have bilingual names and descriptions, gold prices, empty stats and distinct drawings",()=>{
 assert.deepEqual(cosmetics.map(item=>english[item.id]),["Ember Wisp","Star Halo","Wind Scarf","Crescent Crown","Glowing Footprints","Spark Gloves"]);
 const icons=new Set();
 for(const item of cosmetics){
  assert.match(item.name,/[\u0600-\u06ff]/);assert.match(item.line,/[\u0600-\u06ff]/);
  assert.equal(words[item.name],english[item.id]);assert.match(words[item.line],/^[A-Z]/);
  assert.ok(Number.isSafeInteger(item.price)&&item.price>0);assert.deepEqual(item.stats,{});
  assert.ok(Object.isFrozen(item));assert.ok(!("gems" in item)&&!("usd" in item)&&!("sku" in item));
  const icon=cosmeticIcon(item);assert.doesNotMatch(icon,/NaN|undefined|PAINT_/);icons.add(icon.replace(/ware\d+_/g,""));
 }
 assert.equal(icons.size,6);
});

test("preview shows exactly the six new pieces, including through the address flag",()=>{
 globalThis.__wahjPreviewCosmetics=true;
 try{assert.equal(cosmeticsOn(),true);assert.deepEqual(shelf().map(item=>item.id),Object.keys(english))}
 finally{delete globalThis.__wahjPreviewCosmetics}
 globalThis.location={search:"?previewCosmetics=1"};
 try{assert.equal(cosmeticsOn(),true);assert.equal(shelf().length,6)}finally{delete globalThis.location}
});

test("gold buys once, equipment is independent per hero, and saves survive a reload",()=>{
 globalThis.__wahjPreviewCosmetics=true;
 try{
  const total=cosmetics.reduce((sum,item)=>sum+item.price,0),[account,s]=open({coins:total+50,gems:77});
  for(const item of cosmetics)assert.ok(account.cosmetic("warrior",{type:"buy",id:item.id,quote:item.price}),item.id);
  assert.equal(account.state.coins,50);assert.equal(account.state.gems,77);
  assert.equal(account.cosmetic("warrior",{type:"buy",id:"ember-wisp",quote:150}),false);
  assert.equal(account.cosmetic("warrior",{type:"buy",id:"crescent-crown",quote:1}),false);
  for(const item of cosmetics)assert.ok(account.cosmetic("mage",{type:"equip",id:item.id}),item.id);
  assert.equal(wearsCosmetic(account.state,"warrior","star-halo"),false,"the crown replaces the halo in their shared slot");
  assert.equal(wearsCosmetic(account.state,"mage","star-halo"),false);
  assert.ok(account.cosmetic("mage",{type:"remove",id:"wind-scarf"}));
  assert.equal(wearsCosmetic(account.state,"warrior","wind-scarf"),true);
  const loaded=profile(s).state;
  assert.equal(loaded.cosmetics.wear.warrior.neck,"wind-scarf");assert.equal(loaded.cosmetics.wear.mage.neck,undefined);
  assert.deepEqual(tidyCosmetics({own:{"ember-wisp":true,nope:true},wear:{nope:{side:"ember-wisp"}}},{warrior:{}}),{own:{"ember-wisp":true},wear:{}});
 }finally{delete globalThis.__wahjPreviewCosmetics}
});

test("chests, gifts, wardrobe rewards and daily deals never contain this separate shelf",()=>{
 globalThis.__wahjPreviewCosmetics=true;
 try{
  const ids=new Set(cosmetics.map(item=>item.id)),[account]=open({coins:1000});
  assert.ok(deals(account.state).list.every(offer=>!ids.has(offer.id)));
  assert.ok(catalog.every(item=>!ids.has(item.id)));assert.ok(wardrobe.every(item=>!ids.has(String(item.id))));
  assert.ok(account.welcome());assert.equal(account.state.cosmetics,undefined);
 }finally{delete globalThis.__wahjPreviewCosmetics}
});

test("wearing the whole batch leaves combat stats and the stat sheet unchanged",()=>{
 globalThis.__wahjPreviewCosmetics=true;
 try{
  const wear=Object.fromEntries(cosmetics.map(item=>[item.spot,item.id]));wear.top="crescent-crown";
  const cosmeticState={own:allOwned,wear:{warrior:wear}};
  const plain=base(),dressed=base({cosmetics:cosmeticState});
  assert.deepEqual(sheet(dressed,"warrior"),sheet(plain,"warrior"));
  saved.set(key,JSON.stringify(dressed));const game=run("warrior"),hero=game.active();
  assert.deepEqual([hero.maxHp,hero.hp,hero.speed,hero.cdMax],[132,132,7,3.4]);
  assert.equal(hero.flair.items.length,5);
  for(let i=0;i<12;i++)tick(game,1);
  assert.equal(hero.flair.items.length,5);
 }finally{delete globalThis.__wahjPreviewCosmetics}
});
