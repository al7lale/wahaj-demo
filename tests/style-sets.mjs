import {test} from "node:test";
import assert from "node:assert/strict";
import {run} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {adorn,catalog} from "../assets/finery.js";
import {profile} from "../assets/progression.js";
import {
 SHIP_STYLE_SETS,styleSetsOn,styleSetShelf,styleSetItems,styleSetSlots,styleSet,
 ownsStyleSet,wearsStyleSet,wornStyleSets,tidyStyleSets,recordStyleMissions,missionGoal
} from "../assets/style-sets.js";
import {styleSetGeometry} from "../assets/style-set-art.js";

const styles=["sunknight","ninja","ice","samurai"];
const key="wahaj-expedition-v1";
const base=(extra={})=>({version:1,coins:0,gems:0,unlocks:{},daily:{},...extra});
const store=state=>({raw:JSON.stringify(base(state)),getItem(){return this.raw},setItem(_,value){this.raw=value}});
const open=(state={})=>{const storage=store(state);return [profile(storage,()=>9),storage]};
const preview=fn=>{globalThis.__wahjPreviewStyleSets=true;try{return fn()}finally{delete globalThis.__wahjPreviewStyleSets;delete globalThis.location}};

test("style sets are off by default and only the explicit preview reveals them",()=>{
 assert.equal(SHIP_STYLE_SETS,false);
 delete globalThis.__wahjPreviewStyleSets;delete globalThis.location;
 assert.equal(styleSetsOn(),false);assert.deepEqual(styleSetShelf(),[]);
 const state=base({styleSets:{own:{"ninja-face-01":true},wear:{warrior:{face:"ninja-face-01"}},missions:{}}});
 assert.deepEqual(wornStyleSets(state,"warrior"),[]);
 const [account]=open({coins:100});assert.equal(account.styleSet("warrior",{type:"buy",id:"ninja-face-01",quote:30}),false);
 assert.equal(account.state.coins,100);assert.equal(account.state.styleSets,undefined);
 globalThis.location={search:"?previewStyleSets=1"};assert.equal(styleSetsOn(),true);assert.equal(styleSetShelf().length,240);
 delete globalThis.location;assert.equal(styleSetsOn(),false);
});

test("exactly four data-driven styles contain sixty bilingual items, ten in every slot",()=>{
 assert.equal(styleSetItems.length,240);assert.equal(new Set(styleSetItems.map(item=>item.id)).size,240);
 for(const style of styles){
  assert.equal(styleSetItems.filter(item=>item.style===style).length,60,style);
  for(const slot of styleSetSlots)assert.equal(styleSetItems.filter(item=>item.style===style&&item.slot===slot).length,10,style+" "+slot);
 }
 assert.equal(styleSetItems.filter(item=>item.unlock.type==="coins").length,191);
 assert.equal(styleSetItems.filter(item=>item.unlock.type==="mission").length,49);
 for(const item of styleSetItems){
  assert.ok(styles.includes(item.style));assert.ok(styleSetSlots.includes(item.slot));
  assert.match(item.name_ar,/[\u0600-\u06ff]/,item.id);assert.match(item.name_en,/^[A-Z]/,item.id);
  assert.ok(item.geometry.parts.length>0,item.id);assert.ok(item.bones.length>0,item.id);
  assert.ok(item.materials.length>=1&&item.materials.length<=2,item.id);
  for(const material of item.materials){
   assert.equal(material.type,"MeshStandardMaterial",item.id);
   assert.ok(Number.isFinite(material.roughness)&&material.roughness>=0&&material.roughness<=1,item.id);
   assert.ok(Number.isFinite(material.metalness)&&material.metalness>=0&&material.metalness<=1,item.id);
   assert.ok(Number.isFinite(material.emissive_intensity)&&material.emissive_intensity>=0,item.id);
  }
  if(item.unlock.type==="coins")assert.ok(Number.isSafeInteger(item.unlock.price)&&item.unlock.price>0,item.id);
  else assert.match(item.unlock.mission_id,/^m\d+$/,item.id);
  for(const group of ["standard","broad","adorned","flowing"]){
   const rule=item.anti_clipping[group];
   if(typeof rule==="string")assert.match(rule,/offset\s*\[[^\]]+\].*scale\s*[\d.]+/,item.id+" "+group);
   else{
    assert.equal(rule.offset.length,3,item.id+" "+group);
    assert.ok(rule.offset.every(Number.isFinite)&&Number.isFinite(rule.scale)&&rule.scale>0,item.id+" "+group);
   }
  }
 }
});

test("cached merged geometry stays within both-side triangle and per-anchor draw-call budgets",()=>preview(()=>{
 const silhouettes=new Set();
 for(const item of styleSetItems){
  const built=styleSetGeometry(item);assert.equal(styleSetGeometry(item),built,item.id+" cache");
  assert.ok(built.geometries.length>=1&&built.geometries.length<=2,item.id);
  assert.ok(built.triangles>0&&built.triangles<=Math.min(600,item.triangle_budget),item.id+" "+built.triangles);
  assert.ok(built.drawCalls<=2,item.id);
  for(const geometry of built.geometries){
   assert.ok(geometry.attributes.position.count>0,item.id);
   assert.ok([...geometry.attributes.position.array,...geometry.attributes.normal.array].every(Number.isFinite),item.id);
   assert.equal(geometry.index.count%3,0,item.id);
  }
  silhouettes.add(item.geometry.parts.map(part=>part.primitive+part.dims+part.count+part.pos+part.rot).join("|"));
 }
 assert.equal(silhouettes.size,240,"every specified geometry description remains distinct");
}));

test("gold purchases, per-hero equipment, safe migration and old cosmetics coexist",()=>preview(()=>{
 const item=styleSet("sunknight-head-01"),other=styleSet("ninja-head-01"),mission=styleSetItems.find(entry=>entry.unlock.type==="mission");
 const [account,storage]=open({coins:1000,gems:77,unlockStyle:{summit:true},styles:{warrior:{hat:"summit"}},cosmetics:{own:{"wind-scarf":true},wear:{warrior:{neck:"wind-scarf"}}}});
 assert.equal(account.styleSet("warrior",{type:"buy",id:item.id,quote:item.unlock.price-1}),false);
 assert.equal(account.styleSet("nobody",{type:"buy",id:item.id,quote:item.unlock.price}),false);
 assert.equal(account.styleSet("warrior",{type:"buy",id:mission.id,quote:999}),false);
 assert.equal(account.styleSet("warrior",{type:"buy",id:"unknown",quote:1}),false);
 assert.ok(account.styleSet("warrior",{type:"buy",id:item.id,quote:item.unlock.price}));
 assert.equal(account.styleSet("warrior",{type:"buy",id:item.id,quote:item.unlock.price}),false);
 assert.equal(account.state.coins,950);assert.equal(account.state.gems,77);
 assert.ok(wearsStyleSet(account.state,"warrior",item.id));assert.equal(wearsStyleSet(account.state,"ninja",item.id),false);
 assert.ok(account.styleSet("ninja",{type:"equip",id:item.id}));
 assert.ok(account.styleSet("ninja",{type:"buy",id:other.id,quote:other.unlock.price}));
 assert.ok(wearsStyleSet(account.state,"warrior",item.id));assert.ok(wearsStyleSet(account.state,"ninja",other.id));
 assert.ok(account.styleSet("warrior",{type:"remove",id:item.id}));
 assert.equal(account.styleSet("warrior",{type:"remove",id:item.id}),false);
 const loaded=profile(storage,()=>9).state;
 assert.equal(loaded.coins,915);assert.equal(loaded.gems,77);assert.ok(ownsStyleSet(loaded,item.id));
 assert.equal(loaded.styleSets.wear.ninja.head,other.id);assert.equal(loaded.styleSets.wear.warrior,undefined);
 assert.equal(loaded.styles.warrior.hat,"summit");assert.equal(loaded.unlockStyle.summit,true);
 assert.equal(loaded.cosmetics.wear.warrior.neck,"wind-scarf");assert.equal(catalog.length,20);
 const damaged=tidyStyleSets({own:{[item.id]:true,nope:true},wear:{nope:{head:item.id},warrior:{face:item.id,head:"nope"}},missions:{m1:-3,m2:10.5}},classes);
 assert.deepEqual(damaged,{own:{[item.id]:true},wear:{},missions:{}});
 const off=open({styleSets:loaded.styleSets})[0].state;assert.ok(ownsStyleSet(off,other.id));
 globalThis.__wahjPreviewStyleSets=false;assert.deepEqual(wornStyleSets(off,"ninja"),[]);globalThis.__wahjPreviewStyleSets=true;
}));

test("all forty-nine catalog missions unlock through existing kill, skill and boss events",()=>preview(()=>{
 const [account,storage]=open();
 const missions=styleSetItems.filter(item=>item.unlock.type==="mission");
 for(const type of ["kill","skill","boss"]){
  const goal=type==="kill"?25:type==="skill"?10:3;
  for(let n=0;n<goal;n++)assert.equal(account.event(type),true,type+" "+n);
 }
 for(const item of missions){
  assert.ok(ownsStyleSet(account.state,item.id),item.id);
  assert.equal(account.state.styleSets.missions[item.unlock.mission_id],missionGoal(item.unlock.mission_id).goal,item.id);
  assert.equal(account.styleSet("warrior",{type:"buy",id:item.id,quote:0}),false,item.id);
 }
 assert.equal(Object.keys(account.state.styleSets.own).length,49);
 assert.ok(account.styleSet("shadow",{type:"equip",id:missions[0].id}));
 assert.ok(wearsStyleSet(profile(storage,()=>9).state,"shadow",missions[0].id));
 const before=JSON.stringify(account.state);recordStyleMissions(account.state,"kill");assert.equal(JSON.stringify(account.state),before);
}));

test("representative pieces attach to all eighteen rigs and every weapon seat without scaling the hero",()=>preview(()=>{
 const seen=new Set();
 for(const [n,job] of Object.keys(classes).entries()){
  const game=run(job),hero=game.active(),original=hero.root.scale.toArray();seen.add(classes[job].weapon);
  for(const [s,slot] of styleSetSlots.entries()){
   const list=styleSetItems.filter(item=>item.slot===slot&&item.style===styles[n%styles.length]),item=list[s%list.length];
   adorn(hero,game.account.state,{styleSet:item.id});
   const piece=hero.styleSetPieces?.at(-1);assert.equal(piece?.item.id,item.id,job+" "+item.id);
   assert.ok(piece.groups.length>0&&piece.groups.length<=item.bones.length,job+" "+item.id);
   if(slot!=="weapon")assert.equal(piece.groups.length,item.bones.length,job+" "+item.id);
   const built=styleSetGeometry(item);
   for(const [a,group] of piece.groups.entries()){
    assert.ok([...group.position.toArray(),...group.scale.toArray()].every(Number.isFinite),job+" "+item.id);
    assert.ok(group.scale.x!==0&&group.scale.y>0&&group.scale.z>0,job+" "+item.id);
    assert.equal(group.children.length,built.drawCalls,job+" "+item.id);
    if(slot==="weapon")assert.equal(group.parent.name,"weapon-seat",job+" "+item.id);
    if(slot==="hands"||slot==="feet")assert.equal(Math.sign(group.scale.x),a===0?-1:1,job+" "+item.id);
   }
   for(const [m,material] of piece.materials.entries()){
    const spec=item.materials[Math.min(m,item.materials.length-1)];
    assert.equal(material.roughness,spec.roughness,item.id);assert.equal(material.metalness,spec.metalness,item.id);
    assert.equal(material.emissiveIntensity,Math.min(.35,spec.emissive_intensity||0),item.id);
    assert.ok(material.onBeforeCompile?.edge,item.id+" rim");
   }
  }
  assert.deepEqual(hero.root.scale.toArray(),original,job+" proportions");
  adorn(hero,game.account.state);assert.equal(hero.styleSetPieces,null,job+" removal");
 }
 assert.ok(seen.has("sword")&&seen.has("katana")&&seen.has("bow")&&seen.has("bazooka")&&seen.has("fists"));
 const game=run("shadow"),hero=game.active();adorn(hero,game.account.state,{styleSet:"sunknight-face-01"});
 assert.equal(hero.hatted,false);assert.ok(hero.rig.getObjectByName("head")?.getObjectByName("guild-locks")?.visible,"the dark hood remains in place");
}));
test("a cape piece takes the place of the hero's own cape and gives it back; a collar leaves it alone",()=>preview(()=>{
 const game=run("warrior"),hero=game.active();assert.equal(hero.cape.visible,true);
 adorn(hero,game.account.state,{styleSet:"ice-neck_back-01"});assert.equal(hero.cape.visible,false);
 adorn(hero,game.account.state,{styleSet:"samurai-neck_back-01"});assert.equal(hero.cape.visible,false,"one cape after another");
 adorn(hero,game.account.state,{styleSet:"ninja-neck_back-07"});assert.equal(hero.cape.visible,true);
 adorn(hero,game.account.state);assert.equal(hero.cape.visible,true);
}));
test("every hat has its rim at the brow or stands on the hair, never far above the head",()=>preview(()=>{
 for(const job of ["warrior","mage","heavy","shadow"]){
  const game=run(job),hero=game.active(),top=job==="shadow"?.83:1.07;
  for(const item of styleSetItems.filter(item=>item.slot==="head")){
   adorn(hero,game.account.state,{styleSet:item.id});
   const group=hero.styleSetPieces[0].groups[0],low=styleSetGeometry(item).bounds.min.y*group.scale.y+group.position.y;
   assert.ok(low<top+.02,job+" "+item.id+" starts at "+low.toFixed(2));
  }
 }
}));
test("no shipped script uses a lookbehind: older tablets refuse the whole file",async()=>{
 const {readdir,readFile}=await import("node:fs/promises");
 for(const file of (await readdir("assets")).filter(f=>f.endsWith(".js")))assert.ok(!/\(\?<[!=]/.test(await readFile("assets/"+file,"utf8")),file);
});
