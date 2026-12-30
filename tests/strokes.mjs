// Every weapon strikes in its own way, the balance stays what it was, and the look costs nothing extra to draw.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {run,tick} from "./harness.mjs";
import {strokes,strokeOf,ribbonOf,strokeShapes,strikeMark,shed} from "../assets/strokes.js";
import {combos,moveOf,strikePose,swingFor} from "../assets/combos.js";
import {classes} from "../assets/embers.js";
import {energy} from "../assets/impact.js";
import {Qe as Group,ie as Color} from "../assets/three-runtime.js";
const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const jobs=Object.keys(classes),shooters=jobs.filter(j=>strokes[j].shot);
const pool=()=>{const list=[];return {list,emit(...a){list.push(a)}}};
test("every hero's weapon has a name in both languages, a motion, a trail and a mark that no other weapon has",()=>{
 assert.deepEqual(Object.keys(strokes).sort(),jobs.slice().sort());assert.equal(jobs.length,18);
 for(const key of ["ar","en"])assert.equal(new Set(jobs.map(j=>strokes[j][key])).size,18,key);
 for(const j of jobs){assert.match(strokes[j].ar,/^[\u0600-\u06ff ]+$/);assert.match(strokes[j].en,/^[A-Za-z ]+$/)}
 for(const key of ["body","mark"])assert.equal(new Set(jobs.map(j=>JSON.stringify(strokes[j][key]))).size,18,key);
 const looks=jobs.map(j=>(ribbonOf(j,2)??energy.sweep).uuid);assert.equal(new Set(looks).size,18,"one shape each");
 assert.equal(new Set(shooters.map(j=>JSON.stringify(strokes[j].shot.shed))).size,7);
 for(const wrong of [null,undefined,"","boss","toString","__proto__",7,{}]){assert.equal(strokeOf(wrong),null);assert.equal(ribbonOf(wrong,2),null);assert.equal(strikeMark(pool(),0,0,0,0,wrong,new Color()),0)}
});
test("the shapes are small, finite and fixed",()=>{
 for(const g of strokeShapes()){
  const {position,uv,layer}=g.attributes;assert.equal(uv.count,position.count);assert.equal(layer.count,position.count);
  assert.ok([...position.array,...uv.array].every(Number.isFinite));assert.ok(g.index.count/3<1000,"triangles "+g.index.count/3);
  assert.ok(Math.max(...g.index.array)<position.count);assert.ok(g.boundingSphere.radius>.2&&g.boundingSphere.radius<2.2);
 }
 for(const j of jobs)for(let s=0;s<5;s++)assert.equal(ribbonOf(j,moveOf(j,s).arc),ribbonOf(j,moveOf(j,s).arc));
});
test("damage, timing, reach, push and cooldowns are untouched",()=>{
 // Taken from the build before the weapons had looks of their own.
 const facts=Object.fromEntries(Object.entries(combos).map(([j,c])=>[j,[c.gain,...c.moves.map(m=>[m.dmg,m.wind,m.active,m.end,m.range,m.arc,m.knock,m.stagger,m.power,m.push,m.drift,m.shots,m.converge,m.edge,m.follow,m.pierce,m.breaksGuard])]]));
 const kit=Object.fromEntries(jobs.map(j=>[j,[classes[j].hp,classes[j].speed,classes[j].cd]]));
 assert.equal(createHash("sha256").update(JSON.stringify([facts,kit])).digest("hex").slice(0,16),"a02a8808ab3be516");
});
test("a strike starts and ends at rest, stays close to the body, and every weapon moves differently",()=>{
 const seen=new Set();
 for(const j of jobs)for(let s=0;s<5;s++){
  const g=new Group(),w=swingFor(j,s),trace=[];
  for(let i=0;i<=40;i++){
   w.t=w.end*i/40;strikePose(g,w,j);const v=[g.rotation.x,g.rotation.y,g.rotation.z,g.position.x,g.position.y,g.position.z];
   assert.ok(v.every(Number.isFinite),j+s);assert.ok(Math.hypot(...v.slice(3))<1.1,j+s+" "+v);trace.push(...v.map(n=>n.toFixed(3)));
   if(i===0||i===40){const turn=2*Math.PI*w.spin*(i?1:0),off=v.map((n,k)=>k===1?Math.abs(n)-turn:n); // a spin ends on the turns it always had
   assert.ok(off.every(n=>Math.abs(n)<1e-6),j+s+" rest "+v)}
  }
  if(s===0)seen.add(trace.join());
 }
 assert.equal(seen.size,18);
});
test("a mark never costs more than a handful of sparks, and calm effects keep only the still ones",()=>{
 for(const j of jobs){
  const full=pool(),calm=pool();strikeMark(full,1,0,2,.7,j,new Color("#ff0000"),{heavy:true});strikeMark(calm,1,0,2,.7,j,new Color("#ff0000"),{calm:true});
  assert.ok(full.list.length>=3&&full.list.length<=9,j+" "+full.list.length);assert.ok(calm.list.length<=1,j);
  for(const a of full.list)assert.ok(a.slice(0,11).every(Number.isFinite),j);
 }
});
test("a shot sheds by time, not by frame",()=>{
 for(const j of shooters){
  const count=fps=>{const p=pool(),shot={pos:{x:0,z:0},vel:{x:10,z:0},accent:new Color()};for(let i=0;i<fps;i++)shed(p,shot,j,1,1/fps);return p.list.length};
  assert.ok(Math.abs(count(60)-count(120))<=1,j);assert.ok(count(60)<=36,j+" fewer than one a frame");
 }
});
test("only normal strikes carry the weapon, to the ribbon, the shot and the one struck",()=>{
 for(const job of jobs){
  const g=run(job),h=g.active(),cuts=[],hits=[];g.clearCombat();g.fillMobs=()=>{};g.updateEnemies=()=>{};
  g.vfx=new Proxy({slash:(...a)=>cuts.push(a[7]??null),impact:(...a)=>hits.push(a[5]??null)},{get:(o,k)=>o[k]??(()=>({dispose(){},update(){},set(){}}))});
  h.pos.set(0,0,0);h.yaw=0;const f=g.spawnEnemy("brute",0,strokes[job].shot?4:1.7);f.hp=f.maxHp=1e6;
  g.startLight();for(let i=0;i<60&&!hits.length;i++)tick(g,1);
  assert.ok(cuts.includes(job)&&cuts.every(w=>w===job),job+" "+cuts);assert.equal(hits[0],job,job);assert.equal(g.strikeWeapon??null,null,job+" is let go of");
  tick(g,60);g.projectiles.length=0;cuts.length=hits.length=0;f.pos.set(0,0,2);h.pos.set(0,0,0);h.yaw=0;h.cd=0;g.startSkill();tick(g,80);
  assert.ok(cuts.concat(hits).every(w=>w===null),job+" skill "+cuts+" "+hits);
 }
});
test("a joined screen gets the weapon too, and the module ships with the game",async()=>{
 const [party,server,sw,game]=await Promise.all(["assets/party.js","coop-server.cjs","sw.js","assets/game.js"].map(read));
 assert.match(party,/number\(roll\), weapon\)/);assert.match(server,/range, roll, weapon\)/);assert.match(server,/kind,tint,weapon\)\}/);
 assert.match(sw,/"\.\/assets\/strokes\.js"/);assert.match(game,/\.\.\.strokeShapes\(\)/,"released with the drawing surface");
 assert.doesNotMatch(await read("assets/strokes.js"),/new Shader|ShaderMaterial|gl_/,"no program of its own");
});
