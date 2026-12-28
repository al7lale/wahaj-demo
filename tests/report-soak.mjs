// Read JSON lines emitted by tests/endurance.cjs. Never infer GPU memory or
// assume a fixed interval between samples. Older reports have fewer fields.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const lines=await readFile(process.argv[2]||"evidence/soak-initial.jsonl","utf8");
const data=lines.replace(/^\uFEFF/,"").trim().split(/\r?\n/).map(line=>JSON.parse(line));
const final=data.at(-1);
let previous={frames:0,seconds:0};
for(const sample of data){
  assert(sample.frames>previous.frames && sample.seconds>previous.seconds,"non-advancing sample");
  assert(sample.drift<1e-6,"camera deviation");
  previous=sample;
}
const round=n=>Math.round(n*100)/100;
const ranges={};
for(const k of ["heapMB","textures","geometries","calls","triangles","low1","worst"]){
  const values=data.map(s=>s[k]).filter(Number.isFinite);
  if(values.length)ranges[k]=[Math.min(...values),Math.max(...values)].map(round);
}
const span=Math.min(10,Math.floor(data.length/2));
const period=(a,b)=>({
  seconds:b.seconds-a.seconds,
  callbacksPerSecond:round((b.frames-a.frames)/(b.seconds-a.seconds)),
  over100ms:b.long-a.long
});
const zero={frames:0,seconds:0,long:0};
const {stages,bosses,swaps,drift,watchdogs,defeats,loops,worlds,objectives,shapes}=final;
console.log(JSON.stringify({
  samples:data.length,whole:period(zero,final),
  first:span?period(zero,data[span-1]):undefined,
  last:span?period(data.at(-1-span),final):undefined,
  stages,bosses,swaps,drift,watchdogs,defeats,loops,ranges,
  finalHeapMiB:final.heapMB,worlds,objectives,shapes
},null,2));
if(process.argv[3])assert(final.seconds>=Number(process.argv[3]),"incomplete duration");
assert.equal(watchdogs??0,0,"at least one stage required a watchdog reset");
