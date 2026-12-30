// "Resume" means one thing: the saved run goes on exactly where it was.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,tick} from "./harness.mjs";

const source=async file=>(await readFile(new URL("../"+file,import.meta.url),"utf8")).replace(/\r\n/g,"\n");
const pairs=async()=>[...(await source("assets/words.js")).matchAll(/^"((?:[^"\\]|\\.)+)":"((?:[^"\\]|\\.)*)"/gm)].map(m=>[m[1],m[2]]);

test("only a saved run is called Resume, in both languages, and never the way on after a defeat",async()=>{
 const words=await pairs();assert.ok(words.length>500);
 for(const [ar,en] of words)assert.equal(/استئناف/.test(ar),/\bresumed?\b/i.test(en),ar+" / "+en);
 const table=Object.fromEntries(words);
 assert.equal(table["استئناف"],"Resume");assert.equal(table["استئناف الجولة المحفوظة"],"Resume Saved Run");
 assert.equal(table["العودة للعب"],"Back to Game","the pause menu");assert.equal(table["استكمال حر"],"Continue","after a defeat");
 assert.doesNotMatch(await source("index.html"),/متابعة اللعب|تابع اللعب/);
});
test("the card on the home screen exists only with a saved run, and shows its hero, mode and round",async()=>{
 const [menu,lobby,html]=await Promise.all(["assets/menu.js","assets/lobby.js","index.html"].map(source));
 assert.match(html,/id="continue" hidden/);assert.match(lobby,/const save = game\.checkpoint\(\);\n\s*resumeCard\(save,/);
 const card=menu.slice(menu.indexOf("export function resumeCard"),menu.indexOf("// The sun over"));
 assert.match(card,/btn\.hidden=!save;btn\.replaceChildren\(\);if\(!save\)return/);assert.match(card,/heroFace\(save\.job\)/);assert.match(card,/modeOf\("start"\)/);assert.match(card,/save\.wave/);
});
test("a new run asks before it writes over a saved one, and Back changes nothing",async()=>{
 const game=await source("assets/game.js"),ask=game.slice(game.indexOf("function confirmSolo("),game.indexOf("function resumeSolo("));
 assert.match(ask,/if\(!save\)return start\(\)/);assert.match(ask,/resumeSolo,\{icon:"play",hero:save\.job/);assert.match(ask,/\[tr\("رجوع"\),\(\)=>\{\}/);
 // Every way into a new solo run goes through it: the picker, Play Again, and Restart in the pause.
 assert.equal(game.match(/confirmSolo\(\(\)\s*=>/g).length,3);
});
test("the saved run stays as it was until the new one reaches round 2",()=>{
 const kept=new Map(),old=globalThis.localStorage;
 Object.defineProperty(globalThis,"localStorage",{configurable:true,writable:true,value:{getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}});
 try{
  const g=run(),key="wahaj-journey-v1";g.startRun();g.wave=7;g.applyRound(7);g.saveCheckpoint();const saved=kept.get(key);assert.equal(JSON.parse(saved).wave,7);
  g.startRun();tick(g,60);g.saveCheckpoint();assert.equal(kept.get(key),saved);
  for(const start of [()=>g.startRun(false,true),()=>g.startRun(false,false,true),()=>g.startRun(false,false,false,0,"survival")]){start();g.wave=3;g.saveCheckpoint();assert.equal(kept.get(key),saved,"another mode never touches it")}
  g.startRun();g.wave=2;g.applyRound(2);g.saveCheckpoint();assert.equal(JSON.parse(kept.get(key)).wave,2);
 }finally{Object.defineProperty(globalThis,"localStorage",{configurable:true,writable:true,value:old})}
});
