// The programs of a fight are linked behind the title screen, and a drop in quality never links them again.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {linked,warmup} from "../assets/warmup.js";
import {restShadows} from "../assets/steady.js";
import {ie as Color,Nr as Sun} from "../assets/three-runtime.js";

const program=(ready=true)=>({ready,uses:0,isReady(){return this.ready},getUniforms(){this.uses++}});
const setup=(made,extra={})=>{
 const log=[],programs=[],renderer={info:{programs}},keep=()=>log.push("keep");
 const steps=()=>made.map((list,k)=>({build:()=>(log.push("build"+k),"piece"+k),compile:piece=>{log.push("compile"+k+piece);programs.push(...list)},
  draw:()=>log.push("draw"+k),free:piece=>log.push("free"+k+piece),...extra[k]}));
 const work=warmup({renderer:()=>renderer,keep,steps,patience:1000,pause:50});work.restart();
 return {log,programs,work,calls:()=>log.filter(x=>x!=="keep")};
};
test("a piece is drawn only after the driver has linked it, one program is opened per frame, and it is freed",()=>{
 const slow=program(false),quick=program(),{work,calls,programs}=setup([[slow,quick]]);
 assert.equal(work.tick(0),true);assert.deepEqual(calls(),["build0","compile0piece0"]);
 for(let t=16;t<200;t+=16)work.tick(t);
 assert.ok(!calls().includes("draw0"),"nothing waits for the driver and nothing is drawn too early");assert.equal(linked({info:{programs}}),false);
 slow.ready=true;work.tick(200);assert.deepEqual([slow.uses,quick.uses],[1,0]);work.tick(216);assert.deepEqual([slow.uses,quick.uses],[1,1]);
 assert.ok(!calls().includes("draw0"));assert.equal(work.tick(232),false);assert.deepEqual(calls(),["build0","compile0piece0","draw0","free0piece0"]);assert.ok(work.done);
 assert.equal(work.tick(999),false);
});
test("a silent driver, a failing piece and an interrupted warm-up never hold the rest",()=>{
 const {work,calls}=setup([[program(false)],[program()]]);
 let t=0;for(;t<1100&&!calls().includes("draw0");t+=16)work.tick(t);assert.ok(calls().includes("draw0"),"patience ends");
 const warn=console.warn;console.warn=()=>{};
 try{const bad=setup([[program()],[program()]],{0:{compile(){throw Error("no")}}});for(let n=0;n<40;n++)bad.work.tick(n*16);
  assert.deepEqual(bad.calls(),["build0","free0piece0","build1","compile1piece1","draw1","free1piece1"]);}finally{console.warn=warn}
 const cut=setup([[program(false)],[program()]]);cut.work.tick(0);cut.work.stop();cut.work.stop();
 assert.deepEqual(cut.calls(),["build0","compile0piece0","free0piece0"],"a battle that starts early takes the piece away once");assert.ok(cut.work.done);
 cut.work.restart();assert.ok(!cut.work.done);cut.work.tick(0);assert.equal(cut.calls().filter(x=>x==="build0").length,2);
});
test("resting shadows keep the programs: the sun still casts, nothing is drawn, and every point lies outside its map",()=>{
 const sun=new Sun(new Color(1,1,1),1);sun.castShadow=true;const renderer={shadowMap:{enabled:true,autoUpdate:true,needsUpdate:false}},maps=renderer.shadowMap;
 restShadows(renderer,sun,false);assert.deepEqual(maps,{enabled:true,autoUpdate:true,needsUpdate:false});
 restShadows(renderer,sun,true);assert.ok(maps.enabled&&sun.castShadow,"the number of shadows in every program is the same");assert.equal(maps.autoUpdate,false);
 for(const [x,y,z] of [[0,0,0],[20,3,-20],[-33,1,33]]){const m=sun.shadow.matrix.elements,at=k=>m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12];assert.ok(at(0)/at(3)>1&&at(1)/at(3)>1)}
 restShadows(renderer,sun,false);assert.deepEqual([maps.autoUpdate,maps.needsUpdate],[true,true]);
});
test("quality changes in game.js rest the shadows instead of switching them off",async()=>{
 const code=await readFile(new URL("../assets/game.js",import.meta.url),"utf8");
 assert.match(code,/restShadows\(e, i\.sun, !shaded\)/);assert.doesNotMatch(code,/shadowMap\.enabled = level/);
});
test("the quality chosen before the first fight already limits the crowd of Power & Challenge",async()=>{
 // applyQuality() runs while the title screen loads, when no fight exists yet, so it must tell the game itself.
 const code=await readFile(new URL("../assets/game.js",import.meta.url),"utf8");
 assert.match(code,/\n\s*a\.calmCrowd=level==="low";/);assert.doesNotMatch(code,/fight\.calmCrowd/);
});
