import test from "node:test";
import assert from "node:assert/strict";
import {run,own} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";

const weapons={lancer:"spear",shadow:"eclipse-scythe",watar:"sunset-lyre"};
test("three distinct head meshes with the same identity across live and preview rigs",()=>{
 const hats=new Set();
 for(const [job,weapon] of Object.entries(weapons)){
  const g=run(job),unit=g.active(),api=partyAPI(g),preview=api.hero(job,false);
  for(const h of [unit,preview]){
   assert.equal(h.rig.getObjectByName("chosen-weapon").children[0].name,weapon);
   assert.ok(h.rig.getObjectByName("guild-locks").visible);
   assert.equal(h.rig.getObjectByName("crest").visible,false);
   assert.equal(h.radius,.46);
  }
  assert.equal(preview.rig.getObjectByName("guild-locks").geometry,unit.rig.getObjectByName("guild-locks").geometry);
  hats.add(unit.rig.getObjectByName("guild-locks").geometry);
  api.dispose(preview);
 }
 assert.equal(hats.size,3);
});
test("a Watar appearance change does not leak into the next practice session",()=>{
 const g=run("watar");
 for(const [job,rig,radius] of [["watar","noura",.46],["mage","noura",.44],["shadow","rashid",.46],["lancer","rashid",.46],["watar","noura",.46]]){
  own(g,job).startPractice(job,true);
  const h=g.active();
  assert.equal(h.heroId,rig);assert.equal(h.radius,radius);
  const names=[];h.rig.traverse(o=>names.push(o.name));
  for(const name of ["guild-collar","guild-locks","chosen-weapon"])assert.equal(names.filter(n=>n===name).length,1);
 }
});
