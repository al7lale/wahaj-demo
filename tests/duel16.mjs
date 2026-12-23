import {run,tick,idle,saved} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import assert from "node:assert/strict";
const initial=Math.random;
function duel(job,seed,active){
 const rotation=seed%10; saved.clear();Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const g=run(job),h=g.active();g.clearCombat();g.fillMobs=()=>{};g.poseAll=()=>{};g.killGoal=50;h.pos.set(0,0,0);h.iFrame=0;
 g.note(idle,.016);
 const team=["brute","swarmer","caster","swarmer","caster","brute"].map((type,i)=>{
 const a=i*Math.PI/3+rotation;const r=type==="caster"?7:3.25;
 const f=g.spawnEnemy(type,r*Math.sin(a),r*Math.cos(a));f.hp=f.maxHp=type==="brute"?170:100;return f;});
 let loss=0,steps=0,dodges=0;
 for(;steps<900&&h.alive&&team.some(e=>e.alive);steps++){
 const f=g.nearestFoe(h.pos,30);if(!f)break;
 const d=Math.max(.01,g.dist(f.pos,h.pos)),dx=(f.pos.x-h.pos.x)/d,dz=(f.pos.z-h.pos.z)/d;
 const reach=["ninja","archer","mage","roots","gunner","wameed","nada"].includes(job)?5:job==="lancer"||job==="shadow"||job==="tide"?3:1.45;
 const k=d>reach+.3?1:d<reach-.45?-.55:0,side=.5*Math.cos(steps/70);
 const x=k*dx-side*dz,z=k*dz+side*dx;
 const hp=h.hp,prev=h.anim;
 tick(g,1,{x:active?(x-z)*.707:0,y:active?-(x+z)*.707:0,light:true,lightHeld:true,dodge:active&&steps%121===90,skill:steps%9===3&&h.cd<=0&&d<4.7,ult:-1});
 if(prev!=="dodge"&&h.anim==="dodge")dodges++;
 loss+=Math.max(0,hp-h.hp);
 }
 assert.ok(Number.isFinite(loss));g.clearCombat();return [team.filter(f=>!f.alive).length,loss,steps/60,dodges];
}
try{for(const job of process.argv.length>2?process.argv.slice(2):Object.keys(classes)){
 const row=[false,true].map(active=>{
 const cases=[4,25,67].map(seed=>duel(job,seed,active));
 return cases[0].map((_,i)=>+(cases.reduce((a,b)=>a+b[i],0)/cases.length).toFixed(1)).join(" ");
 });console.log(job,row.join(" | "));
}}finally{Math.random=initial}
