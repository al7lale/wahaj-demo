// Choosing heroes before a battle: the rules of both windows, and every mode asking for a hero.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,saved} from "./harness.mjs";
import {pickFlow,seats} from "../assets/picks.js";
import {bag} from "../assets/gear.js";
import {entry} from "../assets/rounds.js";
import {available} from "../assets/progression.js";

const source=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const jobs=["warrior","ninja","mage","lancer","falcon","madar"],closed=["falcon","madar"],open=job=>!closed.includes(job);
const team=lead=>pickFlow({team:true,open,lead});

test("a pick starts with nobody, and cannot start a battle until it is complete",()=>{
 const solo=pickFlow({open});assert.deepEqual([solo.state.lead,solo.step,solo.ready,solo.missing,solo.value()],[null,"lead",false,"lead",null]);
 solo.choose("ninja");assert.deepEqual(solo.value(),{lead:"ninja",allies:[]});solo.choose("mage");assert.equal(solo.value().lead,"mage","another portrait replaces");
 const duo=team();assert.deepEqual([duo.missing,duo.step,duo.team.length],["lead","lead",0]);
 duo.choose("warrior");assert.deepEqual([duo.missing,duo.step,duo.value()],["ally","ally",null]);
 duo.choose("mage");assert.deepEqual(duo.value(),{lead:"warrior",allies:["mage"]});
});
test("a closed hero never leads, but helps as a bot",()=>{
 const solo=pickFlow({open});assert.equal(solo.choose("falcon"),"locked");assert.equal(solo.value(),null);
 assert.equal(pickFlow({open,lead:"falcon"}).state.lead,null);
 const f=team();assert.equal(f.choose("madar"),"locked");f.choose("warrior");assert.equal(f.choose("madar"),"ally");assert.deepEqual(f.value().allies,["madar"]);
});
test("a tapped place is replaced by the next portrait, and nobody leaves before that",()=>{
 const f=team();for(const job of ["warrior","ninja","mage","falcon"])f.choose(job);
 assert.ok(f.full);assert.equal(f.team.length,seats);assert.equal(f.choose("lancer"),"full");
 f.focus(2);assert.deepEqual(f.team,["ninja","mage","falcon"]);assert.equal(f.choose("lancer"),"ally");assert.deepEqual(f.team,["ninja","lancer","falcon"]);
 f.focus(0);assert.equal(f.step,"lead");assert.equal(f.value().lead,"warrior");
 // An ally that becomes the player's own hero leaves the allies: nobody is in a team twice.
 f.choose("lancer");assert.deepEqual(f.value(),{lead:"lancer",allies:["ninja","falcon"]});assert.equal(f.state.at,2,"its place is the next one to fill");
 f.choose("mage");assert.deepEqual(f.team,["ninja","mage","falcon"]);
 assert.equal(f.choose("mage"),"out");assert.deepEqual(f.team,["ninja","falcon"]);assert.equal(f.state.at,2);
 assert.equal(f.choose("lancer"),"swap");assert.equal(f.step,"lead");
});
test("back goes one step and keeps every choice, clear all starts over",()=>{
 const f=team();f.choose("warrior");f.choose("mage");const before=JSON.stringify(f.value());
 assert.equal(f.back(),true);assert.equal(f.step,"lead");assert.equal(JSON.stringify(f.value()),before);assert.equal(f.back(),false,"the window closes");
 f.clear();assert.deepEqual([f.state.lead,f.team,f.step,f.ready],[null,[],"lead",false]);
 const asked=team("ninja");assert.deepEqual([asked.state.lead,asked.step],["ninja","ally"],"a mode that has asked for the hero goes on to the allies");
});
test("random never picks a closed lead or the same hero twice",()=>{
 for(let i=0;i<60;i++){
  let n=i;const rng=()=>(n=(n*7+3)%61)/61,f=team();
  f.random(jobs,rng);assert.ok(open(f.state.lead));assert.equal(f.step,"ally");
  f.random(jobs,rng);const {lead,allies}=f.value();assert.equal(allies.length,seats);assert.equal(new Set([lead,...allies]).size,seats+1);
  f.choose(allies[0]);f.random(jobs,rng);assert.equal(f.team.length,2,"rolls the same number again");
 }
});
test("a hero that has not come that far begins at its own floor, never silently at floor 1",()=>{
 saved.clear();const g=run();const b=bag(g.account.state,"warrior");b.checkpoint=11;b.highest=14;
 const at=n=>{g.trial={id:"power"+n};return entry(g)};
 assert.deepEqual([1,9,14,21,31].map(at),[1,9,14,14,14]);
 g.discipline="ninja";assert.equal(at(21),1,"nothing reached yet");
 saved.clear();
});
test("every battle mode asks for a hero, and only the big button saves it",async()=>{
 const [game,menu,loot,rooms,picker,picks]=await Promise.all(["game","floor-hub","loot","rooms","picker","picks"].map(f=>source("assets/"+f+".js")));
 for(const mode of ["tower","story","trials","dawn","start"])assert.match(game,new RegExp('pickHero\\(\\{\\s*mode:\\s*"'+mode+'"'),mode);
 assert.match(menu,/by\("power-mode"\)\.onclick=g\.pickPower=\(\)=>g\.openPower\(\)/);assert.match(menu,/launch\("power"\+n,hero\)/);assert.match(picker,/pickHero\(\{mode:"start",start:job=>game\.startSolo\(job\)\}/);
 assert.match(loot,/g\.quickHunt=\(job/);assert.match(rooms,/get\("open-room"\)\.onclick = \(\) => game\.pickBots\(\);/,"the menu hands over no earlier team");
 for(const file of [picker,picks])assert.doesNotMatch(file,/chooseHero|localStorage/,"a picker saves nothing");
 const begin=game.slice(game.indexOf("const begin = (job"),game.indexOf("a.chooseHero(job)")+20);assert.ok(begin.includes("a.chooseHero(job)"));
});
test("the results of a fight offer the same team again, and other heroes",async()=>{
 const html=await source("index.html"),end=html.slice(html.indexOf('id="end-actions"'),html.indexOf('id="end-actions"')+700);
 for(const id of ["home","change-heroes","again"])assert.ok(end.includes('id="'+id+'"'),id);
});
// A finished task opens its hero even when the unlock itself was lost, and nothing that was open is ever closed.
test("a save whose task is done always holds the hero, and refreshing keeps every older unlock",()=>{
 const key="wahaj-expedition-v1",of=state=>{saved.clear();saved.set(key,JSON.stringify({version:1,coins:0,gems:0,daily:{},unlocks:{},...state}));return run()};
 for(const [job,state] of [["tide",{peak:5}],["falcon",{peak:10}],["madar",{peak:30}],["mirror",{cleared:2}],["tayf",{cleared:3}],["roots",{cleared:4}],["wameed",{memories:15}]])assert.equal(available(of(state),job),true,job);
 for(const [job,state] of [["tide",{peak:4}],["falcon",{peak:9}],["madar",{peak:29}],["wameed",{memories:14}]])assert.equal(available(of(state),job),false,job);
 const g=of({unlocks:{shadow:true,archer:true}});g.account.refresh();assert.ok(available(g,"shadow")&&available(g,"archer")&&!available(g,"dragon"));
 // Won on another screen: the running game knows it after the refresh that opens the picker.
 saved.set(key,JSON.stringify({...g.account.state,unlocks:{...g.account.state.unlocks,dragon:true}}));assert.equal(available(g,"dragon"),false);g.account.refresh();assert.equal(available(g,"dragon"),true);
 saved.clear();
});
