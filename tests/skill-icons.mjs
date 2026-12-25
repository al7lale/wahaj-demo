import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {classes} from "../assets/embers.js";
import {secondSkills} from "../assets/second.js";
import {seals} from "../assets/marks.js";
import {sigil,elementSigil} from "../assets/sigils.js";
const plain=svg=>svg.replace(/enamel\d+_/g,"").replace(/data-art="[^"]*"/,"");
function check(svg,name){
  assert.match(svg,/^<svg [^]*<\/svg>$/,name);
  assert.doesNotMatch(svg,/NaN|undefined|PAINT_/,name);
  const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
  for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.has(ref),name+" missing paint "+ref);
}
test("every hero has a distinct drawing for attack, dodge, both skills and the ultimate",()=>{
  const heroes=Object.keys(classes),seen=new Set();
  assert.equal(heroes.length,18);
  for(const job of heroes){
    assert.ok(secondSkills[job]&&seals[job],job);
    for(const slot of ["attack","dodge",0,1,2]){
      const svg=sigil(job,slot);check(svg,job+"-"+slot);seen.add(plain(svg));
    }
  }
  assert.equal(seen.size,heroes.length*5);
});
test("all eight collectable ultimates are drawn and gradient ids never collide",()=>{
  const list=["bolt","wind","fire","ice","gravity","dark","quake","volcano"].map(elementSigil);
  list.forEach((svg,i)=>check(svg,"element "+i));
  assert.equal(new Set(list.map(plain)).size,8);
  assert.notEqual(sigil("mage",0),sigil("mage",0));
});
test("the HUD modules and stylesheet are available offline",async()=>{
  const worker=await readFile(new URL("../sw.js",import.meta.url),"utf8");
  for(const file of ["skill-art.js","sigils.js","action-hud.js","hud.css"])assert.ok(worker.includes('"./assets/'+file+'"'),file);
});
