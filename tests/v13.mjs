// Living sun, next hero, wider camera, worn piece adjustments and the boss theme.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,tick,saved} from "./harness.mjs";
import {profile} from "../assets/progression.js";
import {catalog,adorn,refit,fitOf,tendFinery} from "../assets/finery.js";
import {weaponSeats,cleanFit,plainFit} from "../assets/seats.js";
import {classes} from "../assets/embers.js";
import {trackFor,conductor,hold,bossNotes,bossLength,bossStep,bossSting} from "../assets/music.js";
import {spec,isRoute} from "../assets/rounds.js";
import {startTrial} from "../assets/trials.js";
import {sunArt,cleared,guardians} from "../assets/sun.js";
import {nextHero,unlockPlan,unlocks,entries} from "../assets/menu.js";
import {wideView} from "../assets/camera.js";

const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
const device=()=>({m:new Map(),getItem(k){return this.m.get(k)??null},setItem(k,v){this.m.set(k,v)}});

test("sizes and angles are clamped, kept per hero and per piece, and one tap restores the original",()=>{
 const s=device(),a=profile(s,()=>7),piece=slot=>catalog.find(x=>x.slot===slot).id,hat=piece("hat");
 assert.ok(a.fit("mage",hat,{size:900,tilt:-400,turn:999}));
 assert.deepEqual(fitOf(a.state,"mage",hat),{size:140,tilt:-15,turn:45});
 assert.ok(a.fit("mage",piece("blade"),{size:1,tilt:999,turn:-999}));
 const again=profile(s,()=>7);
 assert.deepEqual(fitOf(again.state,"mage",piece("blade")),{size:70,tilt:25,turn:-180});
 assert.deepEqual(fitOf(again.state,"mage",hat),{size:140,tilt:-15,turn:45});
 assert.deepEqual(fitOf(again.state,"warrior",hat),plainFit,"another hero keeps the original");
 assert.ok(again.fit("mage",hat,null));assert.ok(again.fit("mage",piece("blade"),null));
 assert.deepEqual(profile(s,()=>7).state.fits,{});
 assert.equal(a.fit("mage",piece("flash"),{size:120}),false,"strike effects are not worn");
 assert.equal(a.fit("mage","nothing",{size:120}),false);assert.equal(a.fit("constructor",hat,{size:120}),false);
 s.setItem=()=>{throw Error("full")};assert.equal(again.fit("mage",hat,{size:120}),false);assert.deepEqual(fitOf(again.state,"mage",hat),plainFit);
});
test("a damaged record of sizes is repaired without losing the profile",()=>{
 const hat=catalog.find(x=>x.slot==="hat").id,flash=catalog.find(x=>x.slot==="flash").id;
 for(const fits of [7,"x",null,[],{mage:null},{mage:{[hat]:"big"}},{mage:{[flash]:{size:120},[hat]:{size:1e9,tilt:"5",turn:null},ghost:{size:90}},nobody:{[hat]:{size:90}}}]){
  const s=device(),a=profile(s,()=>7);a.login(1);const coins=a.state.coins;a.fit("mage",hat,{size:120});
  for(const [k,v] of s.m){const d=JSON.parse(v);if(d.fits){d.fits=fits;s.m.set(k,JSON.stringify(d))}}
  const b=profile(s,()=>7);assert.equal(b.state.coins,coins);
  for(const job of Object.keys(b.state.fits||{})){assert.equal(job,"mage");for(const [id,fit] of Object.entries(b.state.fits[job])){assert.equal(id,hat);assert.deepEqual(fit,cleanFit("hat",fit))}}
  if(fits?.mage?.[flash])assert.deepEqual(fitOf(b.state,"mage",hat),{size:140,tilt:0,turn:0});
 }
});
test("weapon pieces sit inside the drawn weapon of every hero, and adjusting them changes no number",()=>{
 const blade=catalog.find(x=>x.slot==="blade"),hat=catalog.find(x=>x.slot==="hat");
 for(const job of Object.keys(classes)){
  saved.clear();const g=run(job),h=g.active();
  adorn(h,{},blade);assert.ok(h.finishing.length,job);
  for(const part of h.finishing){
   const seat=part.parent;assert.equal(seat.name,"weapon-seat",job);assert.equal(seat.parent.parent.name,"chosen-weapon",job);
   const [x,y,z,size]=weaponSeats[seat.parent.name]??weaponSeats.sword;
   assert.deepEqual([...seat.position.toArray(),seat.scale.x],[x,y,z,size],job);
  }
  const numbers=()=>JSON.stringify([h.hp,h.maxHp,h.radius,h.bonus,h.pos,h.speed,h.stats]),before=numbers();
  for(const item of [blade,hat]){
   adorn(h,{},item);const part=h.finishing[0],home=part.parent;
   refit(h,item.id,{size:140,tilt:5,turn:20});
   const hold=part.parent;assert.equal(hold.name,"style-fit",job);assert.ok(Math.abs(hold.scale.x-1.4)<1e-9);
   const kept=[...hold.position,...hold.quaternion,hold.scale.x];
   for(let i=0;i<30;i++)tendFinery(h,1/60);
   assert.ok(h.sway.t>.45,"the sway really ran");
   if(item===hat)assert.notEqual(part.rotation.z,0,"the hat moves inside its holder");
   assert.deepEqual([...hold.position,...hold.quaternion,hold.scale.x],kept,"the sway leaves the choice alone");
   refit(h,item.id,null);assert.equal(hold.scale.x,1);assert.ok(hold.position.length()<1e-9);
   adorn(h,{});assert.ok(!home.children.some(x=>x.name.startsWith("style-")),"nothing is left behind");
  }
  assert.equal(numbers(),before,job);
 }
});
test("the boss theme covers every boss round and leaves every other round alone",()=>{
 const at=o=>trackFor({mode:"playing",phase:"hunt",wave:1,...o});
 for(let wave=1;wave<=40;wave++)assert.equal(at({wave}),wave%5?"round":"boss",String(wave));
 assert.equal(at({wave:3,phase:"boss"}),"boss");assert.equal(at({wave:5,phase:"celebrate"}),"round");
 assert.equal(at({tower:true,wave:3}),"boss");assert.equal(at({training:true,wave:5}),"round");assert.equal(at({dawn:{},wave:5}),"round");
 assert.equal(at({mode:"title",phase:"boss"}),"");assert.equal(at({mode:"over",wave:5}),"");assert.equal(trackFor(null),"");
 saved.clear();const g=run();assert.equal(trackFor(g),"round");
 g.wave=5;g.startWave?.();assert.equal(trackFor(g),"boss");
});
const orchestra=()=>{
 let now=0;const buses=[],played=[];
 const kit={now:()=>now,bus(){const b={level:0,gain:{cancelScheduledValues(){},setTargetAtTime(v){b.level=v}}};buses.push(b);return b},
  play(note,delay,bus){assert.ok(delay>=0&&note.every(x=>typeof x==="string"||Number.isFinite(x)));played.push({at:now+delay,time:note[1],bus})},round(){return .25}};
 return {kit,buses,played,go(c,want,time){for(let t=0;t<time;t+=1/60){now+=1/60;c.play(want)}},skip(t){now+=t}};
};
test("a team client picks the boss theme of a Power Round from its number alone, as the host does",()=>{
 for(let wave=1;wave<=90;wave++){
  const {main,mini}=spec(wave,.9),want=main||mini?"boss":"round",id="power"+[1,11,21,31][Math.min(3,Math.floor((wave-1)/10))];
  assert.ok(isRoute(id));
  const at=extra=>trackFor({mode:"playing",phase:"hunt",wave,trial:{...startTrial(id),...extra}});
  assert.equal(at({}),want,"client "+wave);assert.equal(at({main,mini}),want,"host "+wave);
  // Team play without Power Rounds has no trial at all.
  assert.equal(trackFor({mode:"playing",phase:"hunt",wave,party:{}}),wave%5?"round":"boss");
 }
 for(const wave of [10,25,30,35])assert.equal(trackFor({mode:"playing",phase:"hunt",wave,trial:startTrial("power1")}),"boss");
});
test("pausing or muting again and again never leaves an old opening or note behind",()=>{
 let now=0;const all=[],gains=[];
 const make=(bus,at,time,sting)=>{
  const s={at,end:at+time,on:true,sting,bus,stop(t=now){s.end=Math.min(s.end,Math.max(t,now))},disconnect(){s.on=false}};
  hold(bus,s,{disconnect(){s.on=false}});all.push(s);
 };
 const stings=new Set(bossSting.map(n=>n.slice(0,5).join()));
 const kit={now:()=>now,bus(){const b={gain:{cancelScheduledValues(){},setTargetAtTime(){}}};gains.push(b);return b},
  play(note,delay,bus){make(bus,now+delay,note[1],stings.has(note.join()))},round(step,delay,bus){make(bus,now+delay,1.4);return .32}};
 const c=conductor(kit),pass=time=>{now+=time;for(const s of all)if(s.on&&s.end<=now)s.onended?.()};
 const live=()=>all.filter(s=>s.on&&s.end>now);
 for(const want of ["boss","round"])for(const gap of [.004,1/60,.05,.2])for(let i=0;i<25;i++){
  c.play(want);const mark=all.length;
  assert.ok(live().filter(s=>s.sting).length<=bossSting.length,"one opening at a time");
  pass(gap);c.play(want);
  c.hush();assert.equal(c.track,"");
  assert.ok(live().every(s=>s.end<=now+.0601),"everything stops right after the fade");
  pass(gap);const old=live();
  c.play(want);assert.ok(old.every(s=>!s.on),"the last take is cut before its gain opens again");
  assert.ok(all.slice(mark).length>0);assert.equal(c.voices,live().length);c.hush();pass(gap);
 }
 // Pausing in the middle of a crossfade stops both themes.
 c.play("round");pass(.05);c.play("boss");pass(.02);c.hush();pass(.07);
 assert.equal(live().length,0);assert.equal(c.voices,0);assert.equal(gains.length,2);
});
test("themes cross over on their own gains, never both at full, and stop scheduling when hushed",()=>{
 const o=orchestra(),c=conductor(o.kit);
 o.go(c,"round",1);assert.equal(c.track,"round");assert.equal(o.played.length,0);
 o.go(c,"boss",2);assert.equal(c.track,"boss");assert.deepEqual(o.buses.map(b=>b.level),[0,1]);assert.ok(o.played.length>40);
 o.go(c,"round",1);assert.deepEqual(o.buses.map(b=>b.level),[1,0]);
 let n=o.played.length;o.go(c,"round",1);assert.equal(o.played.length,n,"no boss note after the round");
 for(let i=0;i<20;i++){o.go(c,"boss",.2);o.go(c,"round",.2)}assert.equal(o.buses.length,2,"gains are reused");
 o.go(c,"boss",1);c.hush();n=o.played.length;assert.equal(c.track,"");assert.deepEqual(o.buses.map(b=>b.level),[0,0]);
 o.go(c,"",2);assert.equal(o.played.length,n);
 // A tab that slept ten minutes does not replay them.
 o.go(c,"boss",.5);n=o.played.length;o.skip(600);c.play("boss");assert.ok(o.played.length-n<40);
});
test("the theme is one fixed loop of short notes",()=>{
 let most=0;
 for(let i=0;i<bossLength;i++){
  const notes=bossNotes(i);assert.deepEqual(notes,bossNotes(i+bossLength));most=Math.max(most,notes.length);
  for(const [,time,from,to,level] of notes)assert.ok(time<=.35&&from>20&&to>20&&level>0&&level<=.35);
 }
 assert.ok(most<=12);assert.ok(bossStep*bossLength>10);
});
test("only Story chapters light the sun",()=>{
 const g={account:{state:{cleared:0,peak:99}},progress:{chapters:3}};
 assert.equal(cleared(g),0);g.account.state.cleared=9;assert.equal(cleared(g),4);assert.equal(guardians.length,4);
 for(let n=0;n<=4;n++){
  const svg=sunArt(n);assert.equal(svg.split('sun-part lit').length-1,n);assert.equal(svg.split(" next").length-1,n<4?1:0);assert.equal(svg.includes("sun-awake lit"),n===4);
 }
});
test("the next hero is a closed one, the nearest first, and has a home button to open",()=>{
 const s=device(),account=profile(s,()=>7),g={account,progress:{}};
 const first=nextHero(g);assert.ok(first&&unlocks[first.key]);assert.deepEqual(first.text,unlockPlan(g,first.key).text);
 for(let i=1;i<=4;i++){
  const n=nextHero(g);assert.ok(n.have<n.goal);assert.ok(entries[n.target]||n.target==="story"||n.target==="start",n.target);
  for(const key of Object.keys(unlocks))if(unlockPlan(g,key).have<unlockPlan(g,key).goal)assert.ok(n.have/n.goal>=unlockPlan(g,key).have/unlockPlan(g,key).goal-1e-9,key);
  account.dawnWin(i,"share");
 }
});
test("the pause panel names its buttons and nothing finds them by position",async()=>{
 const [html,game]=await Promise.all(["index.html","assets/game.js"].map(source));
 const pause=html.slice(html.indexOf('id="pause"')),row=pause.slice(pause.indexOf("zoom-panel"),pause.indexOf('id="resume"'));
 assert.deepEqual([...row.matchAll(/data-action="([\w-]+)"/g)].map(m=>m[1]),["zoom-default","zoom-resume","zoom-save"]);
 assert.equal(html.split('data-action="zoom-resume"').length,2,"the home panel stays as it was");
 assert.doesNotMatch(game,/button:(last|first|nth)-child/);
 assert.ok(wideView>13&&wideView<=26);
});
