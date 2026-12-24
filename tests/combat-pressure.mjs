import {run,tick,idle,saved} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
// One deterministic approach/strafe/evade policy. No health changes or cooldown overrides.
const results=[];
for(const hero of Object.keys(classes)){
 let seed=217;
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 saved.clear();const g=run(hero);
 g.nextRunSeed=93;g.startRun(false,false,false,0,null,"rush");
 const h=g.active();assert.equal(h.job,hero);
 let steps=0,max=0;
 const rounds=[];
 while(g.mode==="playing" && g.wave<=4){
 const floor=g.wave,started=steps;max=0;
 while(g.mode==="playing"&&steps-started<60*60&&g.wave===floor&&g.phase==="boss"){
  const b=g.enemies.find(x=>x.enemyKind==="boss"&&x.alive);
  const m=g.nearestFoe(h.pos,18)||b;
  const d=Math.max(.01,h.pos.distanceTo(m.pos)),dx=(m.pos.x-h.pos.x)/d,dz=(m.pos.z-h.pos.z)/d;
  const ranged=["watar","wameed","roots","gunner","archer","ninja","mage"].includes(hero);
  const target=ranged?4.2:1.45;
  const push=Math.min(.95,Math.max(-.65,(d-target)*.82));
  const orbit=(steps%245<125?.34:-.34);
  const evasion=g.telegraphs.some(z=>z.dur-z.t<.2&&z.dmg>0&&
    (z.kind==="line"?g.playerInLine(z,h):z.kind==="circle"&&g.dist(h.pos,z.pos)<z.radius+.2));
  const right=dx*push+orbit*dz,down=dz*push-orbit*dx;
  // Project the world steering vector onto the classic isometric camera axes.
  tick(g,1,{...idle,lightHeld:true,light:steps%20===0,ult:g.ultCharge[0]>=100?0:-1,
    dodge:evasion,skill:steps%30===0&&d<4.4,x:(right-down)*Math.SQRT1_2,y:-(right+down)*Math.SQRT1_2});
  steps++;max=Math.max(max,1-b.hp/b.maxHp);
  assert.ok(Number.isFinite(h.hp+h.pos.x+h.pos.z+b.hp));
 }
 rounds.push({floor,seconds:+((steps-started)/60).toFixed(1),hp:Math.round(h.hp),cleared:g.phase==="celebrate"});
 if(g.mode!=="playing"||g.phase!=="celebrate")break;
 g.advanceRound();
 }
 results.push({hero,rounds,bossDamagePct:Math.min(100,Math.round(max*100)),seconds:+(steps/60).toFixed(1),
  hp:Math.round(h.hp),damageTaken:g.trial.damage,perfects:g.perfects,phase:g.phase});
}
assert.equal(results.length,18);
for(const x of results){
 assert.equal(x.rounds.length,4,x.hero);
 assert(x.rounds.every(r=>r.cleared),x.hero);
}
console.table(results.map(row=>[row.hero,row.seconds,row.damageTaken,row.perfects,row.phase]));
await writeFile('evidence/overhaul/pressure.json',JSON.stringify(results,null,2)+'\n');
