import {test} from "node:test";
import assert from "node:assert/strict";
import {Wx} from "../assets/game.js";
function planner(seed) {
  const g=Object.create(Wx.prototype);
  g.nextRunSeed=seed;
  g.rollRun();
  return g;
}
function entry(g,wave){
  g.growRun(wave);
  const i=g.planIndex(wave);
  return [g.runBiomes[i],g.bossIndex(wave),g.runWaves[i],g.runMods[i]];
}
test("seeded schedule can jump to any window, avoiding repeats at bag and window boundaries",()=>{
  const g=planner(2026);
  let prev;
  for(let n=1;n<=3032;n++){
    const now=entry(g,n);
    if(prev) for(let i=0;i<3;i++)assert.notEqual(prev[i],now[i]);
    if(n%53===0||n%1000<2)assert.deepEqual(now,entry(planner(2026),n));
    prev=now;
  }
  assert.deepEqual(entry(g,1_000_000),entry(planner(2026),1_000_000));
  for(const arr of [g.runBiomes,g.runBosses,g.runWaves,g.runMods])assert.ok(arr.length<=1000);
  assert.notDeepEqual(entry(g,1),entry(planner(2027),1));
});
