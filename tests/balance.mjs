import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as balance from "../assets/balance.js";
// The hook has to stand before the library is loaded, so the probe is imported after it.
import "./own-ids.mjs";
const {probe}=await import("./balance-probe.mjs");

const read=async name=>JSON.parse(await readFile(new URL("./fixtures/"+name,import.meta.url),"utf8"));
const plain=x=>JSON.parse(JSON.stringify(x));
// Which numbers differ, by name, so a red test says what was changed.
function differences(now,was,path="",list=[]){
 if(now&&was&&typeof now==="object"&&typeof was==="object"){
  for(const k of new Set([...Object.keys(now),...Object.keys(was)]))differences(now[k],was[k],path?path+"."+k:k,list);
 }else if(!Object.is(now,was))list.push(path+": "+JSON.stringify(was)+" -> "+JSON.stringify(now));
 return list;
}

test("every balance number is the approved one",async()=>{
 assert.deepEqual(differences(plain(balance),await read("balance-values.json")),[]);
});
test("the numbers are data only, frozen, and offline in the precache list",async()=>{
 const text=await readFile(new URL("../assets/balance.js",import.meta.url),"utf8"),sw=await readFile(new URL("../sw.js",import.meta.url),"utf8");
 assert.doesNotMatch(text,/^import |document|window|localStorage/m);assert.ok(sw.includes('"./assets/balance.js"'));
 const walk=(o,path)=>{if(o&&typeof o==="object"){assert.ok(Object.isFrozen(o),path);for(const [k,v] of Object.entries(o))walk(v,path+"."+k)}else assert.ok(["number","string"].includes(typeof o)&&!Number.isNaN(o),path)};
 for(const [k,v] of Object.entries(balance))walk(v,k);
});
test("formulas, prices, rewards and seeded fights give what main gave before the numbers moved",async()=>{
 const was=await read("balance-before.json"),now=probe();
 for(const part of ["formulas","economy","fights"])assert.deepEqual(differences(now[part],was[part],part).slice(0,12),[]);
});
