// The name of an ultimate, written and spoken, always belongs to the power that is really fired.
import test from "node:test";
import assert from "node:assert/strict";
import {run,tick} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {classes} from "../assets/embers.js";
import {impacts,linesOf} from "../assets/hype.js";
import {seals} from "../assets/marks.js";
import {spokenLines} from "../assets/voice-extra.js";

const kinds=Object.keys(impacts),names=Object.values(seals).flatMap(s=>s.slice(0,2));
const listen=g=>{
 const said=[],shown=[],bubbles=[];
 // What reaches the voice: "ult" is the recording with the special name of the hero's own power, "ult-fire" the plain name of a power.
 g.nameUlt=(hero,spoken)=>said.push([hero.job,spoken]);g.onUltimate=u=>shown.push(u);g.onHype=t=>bubbles.push(t);
 return {said,shown,bubbles};
};
const fire=(g,kind,slot)=>{g.loadout[slot]=kind;g.ultCharge[slot]=100;g.stormT=0;g.mode="playing";g.active().hp=g.active().maxHp=99999;g.tryUlt(slot)};
for(const job of Object.keys(classes))test(job+": every ultimate is written and called by its own name",()=>{
 const g=run(job),own=classes[job].ult,{said,shown}=listen(g);
 fire(g,own,0);assert.deepEqual(said,[[job,"ult"]]);assert.equal(shown[0].name,seals[job][0]);
 const plain=new Set();
 for(const kind of kinds)for(const slot of [0,1]){
  if(kind===own&&slot===0)continue;
  said.length=shown.length=0;fire(g,kind,slot);
  assert.deepEqual(said,[[job,"ult-"+kind]],kind+" in place "+slot);assert.equal(shown[0].name,spokenLines(job,"ult-"+kind)[0][0],"heard as it is written");assert.equal(shown.length,1);assert.equal(shown[0].kind,kind);assert.equal(shown[0].native,false);
  assert.ok(shown[0].name&&shown[0].name!==seals[job][0],"the name on the screen is not that of "+own);plain.add(shown[0].name);
 }
 assert.equal(plain.size,kinds.length,"each power has a name of its own");
 // The line for a power without a recording names no power of anybody.
 for(const line of linesOf(job,"hype"))for(const words of line)for(const name of [...names,...plain])assert.ok(!words.toLowerCase().includes(name.toLowerCase()));
});
const squad=()=>{const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","ninja","mage","archer"],0,true);for(const p of party.players)p.hero.hp=p.hero.maxHp=99999;return {g,party}};
test("a teammate names the power, whichever it is, and then says one line that the bubble shows",()=>{
 const {g,party}=squad(),{bubbles}=listen(g);g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kills=0;g.killGoal=1e9;
 const ninja=party.players[1],lines=linesOf("ninja","hype").flat();
 g.floor=g.nextBoast=0;g.announceUlt(1,"fire",1);assert.ok(g.boast&&g.boast.at>g.simClock,"its name comes first");assert.equal(bubbles.length,0);tick(g,130);
 assert.equal(bubbles.length,1);assert.equal(bubbles[0].unit,ninja.hero);assert.ok(lines.includes(bubbles[0].text));
 g.floor=g.nextBoast=0;g.boast=null;g.hypes=[];g.announceUlt(1,"from-a-newer-version",1);assert.ok(g.boast&&g.boast.at<=g.simClock,"an unknown power is not named");
});
test("a joined screen hears of the power that was fired, and an older host still works",()=>{
 const {g,party}=squad(),guest=run("ninja"),mate=new Party(guest,partyAPI(guest),["warrior","ninja","mage","archer"],1),{shown,said}=listen(guest);
 const send=cut=>{const f=JSON.parse(JSON.stringify(party.snapshot()));if(cut)for(const p of f.players)delete p.art;mate.receive(f)};
 const storm=(c,kind,slot)=>{c.loadout[slot]=kind;c.ultCharge[slot]=100;c.stormT=0;c.tryUlt(slot)};
 listen(g);send();assert.equal(shown.length,0);
 storm(g,"ice",0);storm(party.players[1].controller,"volcano",0);send();send();
 assert.deepEqual(shown.map(u=>[u.index,u.kind,u.native]),[[0,"ice",false],[1,"volcano",false]]);assert.deepEqual(said,[["ninja","ult-volcano"]]);
 shown.length=0;const old=run("ninja"),late=new Party(old,partyAPI(old),["warrior","ninja","mage","archer"],1),seen=listen(old);
 const f=JSON.parse(JSON.stringify(party.snapshot()));for(const p of f.players)p.storm=0;late.receive(f);
 const h=JSON.parse(JSON.stringify(party.snapshot()));for(const p of h.players)delete p.art;late.receive(h);
 assert.equal(seen.shown[0].kind,classes.warrior.ult);
});
test("the queue keeps the kind of the line while the last scream of a boss is heard",()=>{
 const g=run("ninja"),{said}=listen(g);g.screamT=g.held=g.simClock+1;fire(g,"fire",0);
 assert.deepEqual(said,[]);assert.equal(g.lines.find(x=>x.hero)?.spoken,"ult-fire");
 g.fillMobs=()=>{};tick(g,90);assert.deepEqual(said,[["ninja","ult-fire"]]);
});
