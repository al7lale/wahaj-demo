// Hero unlocks: prices, what every deed pays, the move from older saves, and the window that asks before it spends.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {page} from "./dom.mjs";
import {run,tick,saved,own} from "./harness.mjs";
import {available,backupKey,prices,profile} from "../assets/progression.js";
import {battleReward,balance,freshFight,heroPrice,kinds,pays,rivals,tidyWallet} from "../assets/tokens.js";
import {nextHero,unlockPlan} from "../assets/menu.js";
import {amount,bindUnlock} from "../assets/unlock-card.js";
import {classes} from "../assets/embers.js";
import {fillIn} from "../assets/locale.js";

const key="wahaj-expedition-v1",today=20101;
const device=(entries={})=>{const m=new Map(Object.entries(entries).map(([k,v])=>[k,typeof v==="string"?v:JSON.stringify(v)]));
 return {m,writes:0,full:false,getItem:k=>m.get(k)??null,setItem(k,v){if(this.full)throw Error("quota");this.writes++;m.set(k,String(v))},removeItem:k=>void m.delete(k)}};
const save=(more={})=>({version:1,coins:0,gems:0,daily:{},unlocks:{},...more});
const open=s=>profile(s,()=>today);
const wallet=a=>kinds.map(kind=>balance(a.state,kind));
const opened=a=>Object.keys(heroPrice).filter(job=>a.state.unlocks[job]).sort();
const jobs=Object.keys(heroPrice).sort();

// ------------------------------------------------------------------ the table of the approved proposal
test("prices, rewards and gold prices are the approved ones, and seven heroes are free",()=>{
 assert.deepEqual(heroPrice,{tide:["flags",5],falcon:["flags",10],madar:["flags",20],dragon:["skulls",10],gunner:["skulls",12],shadow:["skulls",15],
  mirror:["stars",6],archer:["stars",7],tayf:["stars",9],roots:["stars",12],wameed:["stars",12]});
 assert.deepEqual(pays,{tower:{flags:1},hunt:{flags:2},team:{flags:2},round:{skulls:1},boss:{skulls:3},dodge:{skulls:1},forge:{skulls:4},
  chapter:{stars:3},memory:{stars:3},chest:{stars:1},skill:{stars:1},gift:{stars:1}});
 assert.deepEqual(prices,{archer:150,shadow:350});
 const a=open(device());assert.equal(Object.keys(classes).filter(job=>available({account:a},job)).length,7);assert.equal(Object.keys(classes).length,18);
});

// ------------------------------------------------------------------ moving in
test("a fresh device starts with nothing, and nothing is credited later as old progress",()=>{
 const s=device(),a=open(s);assert.deepEqual([wallet(a),opened(a)],[[0,0,0],[]]);
 for(let i=1;i<=6;i++)assert.ok(a.towerWin(i));
 s.setItem("wahaj-best",JSON.stringify({round:14}));
 const b=open(s);assert.deepEqual([wallet(b),opened(b)],[[6,0,0],[]],"floor six opens nobody and the round is not counted again");
});
test("a save at floor 7 keeps Tide Dancer and starts with 7 flags towards Eclipse Falcon",()=>{
 const s=device({[key]:save({peak:7})}),a=open(s);
 assert.deepEqual([opened(a),wallet(a)],[["tide"],[7,0,0]]);
 assert.deepEqual(JSON.parse(s.getItem(key)).wallet.flags,{earned:7,spent:0},"written at the first start");assert.equal(s.getItem(key),s.getItem(backupKey));
});
test("every hero that was open stays open, and only progress towards closed heroes is credited",()=>{
 const full=device({[key]:save({peak:30,cleared:4,memories:15,unlocks:{archer:true,dragon:true,shadow:true}}),"wahaj-forge-v1":"won","wahaj-best":{round:22}});
 const a=open(full);assert.deepEqual([opened(a),wallet(a)],[jobs,[0,0,0]]);
 const half=device({[key]:save({peak:12,cleared:3,memories:0b0101}),"wahaj-best":{round:13},"wahaj-ii-embers":{streak:5,lastDay:today}});
 const b=open(half);
 assert.deepEqual(opened(b),["falcon","mirror","tayf","tide"]);
 assert.deepEqual(wallet(b),[12,13,3*3+3*2+5],"a flag for each floor, a skull for each round, stars for chapters, memories and gift days");
 const days=open(device({[key]:save(),"wahaj-ii-embers":{streak:40,lastDay:today}}));assert.deepEqual(wallet(days),[0,0,7],"gift days count up to seven");
});
test("a device with records but no save moves in once as well",()=>{
 const s=device({"wahaj-best":{round:9},"wahaj-forge-v1":"won"}),a=open(s);
 assert.deepEqual([opened(a),wallet(a)],[["gunner"],[0,9,0]]);assert.deepEqual(wallet(open(s)),[0,9,0]);
});
test("moving in happens once: a second start, a reload in the middle and a full device never pay twice",()=>{
 const s=device({[key]:save({peak:9,floor:10})});s.full=true;
 const a=open(s);assert.deepEqual(wallet(a),[9,0,0]);assert.equal(JSON.parse(s.getItem(key)).wallet,undefined,"nothing was written");
 s.full=false;const b=open(s);assert.deepEqual(wallet(b),[9,0,0]);
 assert.ok(b.towerWin(10));assert.deepEqual([wallet(open(s)),opened(open(s))],[[10,0,0],["tide"]],"floor ten pays a flag and opens nobody by itself");
 // Closed between the main record and its copy: the copy still has no wallet, the main record wins.
 s.m.set(backupKey,JSON.stringify(save({peak:9})));assert.deepEqual(wallet(open(s)),[10,0,0]);
});
test("an older release that opens heroes by its own rules loses nothing and changes no balance",()=>{
 const s=device(),a=open(s);for(let i=1;i<=5;i++)a.towerWin(i);
 const back=JSON.parse(s.getItem(key));back.unlocks.tide=true;s.setItem(key,JSON.stringify(back));
 const b=open(s);assert.deepEqual([opened(b),wallet(b)],[["tide"],[5,0,0]]);assert.equal(b.unlock("tide",5),false,"an open hero is never paid for");
 // It also keeps the note of the gunner, which only an open gunner writes.
 b.earn({skulls:12});assert.ok(b.unlock("gunner",12));assert.equal(s.getItem("wahaj-forge-v1"),"won");
});
test("a damaged wallet can never spend more than it earned",()=>{
 for(const bad of [null,7,[],{flags:{earned:4,spent:9}},{flags:{earned:-3,spent:1},skulls:{earned:"9"},stars:{earned:1.5}}]){
  const t=tidyWallet(bad);for(const kind of kinds)assert.ok(t[kind].spent<=t[kind].earned&&t[kind].earned>=0);
 }
 const a=open(device({[key]:save({peak:30,wallet:{flags:{earned:4,spent:9}}})}));assert.deepEqual([wallet(a),opened(a)],[[0,0,0],[]],"with a wallet the old rules are over");
});

// ------------------------------------------------------------------ paying
test("ten flags open Falcon first or Tide first, and the rest is what the window promised",()=>{
 const rich=()=>{const s=device(),a=open(s);a.earn({flags:10});return [s,a]};
 {const [s,a]=rich();assert.ok(a.unlock("falcon",10));assert.equal(a.unlock("tide",5),false);assert.deepEqual([wallet(open(s)),opened(open(s))],[[0,0,0],["falcon"]])}
 {const [s,a]=rich();assert.deepEqual(rivals(a.state,"tide"),["falcon"]);assert.ok(a.unlock("tide",5));assert.equal(a.unlock("falcon",10),false);assert.deepEqual([wallet(open(s)),opened(open(s))],[[5,0,0],["tide"]])}
 const [,a]=rich();assert.deepEqual(rivals(a.state,"falcon"),["tide"]);a.earn({flags:5});assert.deepEqual(rivals(a.state,"falcon"),[],"enough for both is no choice");
});
test("a second tap, a second window and a full device pay at most once",()=>{
 const s=device(),a=open(s),b=open(s);a.earn({flags:12});b.refresh();
 assert.ok(a.unlock("tide",5));assert.equal(a.unlock("tide",5),false);assert.equal(b.unlock("tide",5),false);assert.deepEqual(wallet(b),[7,0,0]);
 s.full=true;b.earn({flags:9});assert.equal(b.unlock("falcon",10),false);s.full=false;b.earn({flags:3});
 s.full=true;assert.equal(b.unlock("falcon",10),false);assert.ok(b.blocked);s.full=false;b.refresh();
 assert.deepEqual([wallet(b),opened(b)],[[10,0,0],["tide"]],"a refused save spends nothing and opens nobody");
 assert.equal(b.unlock("falcon",9),false,"a price that is not the real one is refused");assert.equal(b.unlock("mage",0),false);
});
test("gold opens Archer and the Dark Knight and spends no token",()=>{
 const s=device({[key]:save({coins:510})}),a=open(s);a.earn({stars:7,skulls:15});
 assert.ok(a.buy("archer",150));assert.ok(a.buy("shadow",350));assert.deepEqual([a.state.coins,wallet(a)],[10,[0,15,7]]);assert.equal(a.buy("archer",150),false);
});
test("milestones are never spent",()=>{
 const s=device(),a=open(s);for(let i=1;i<=5;i++)a.towerWin(i);a.dawnWin(1,"fight");a.memory(1);
 assert.ok(a.unlock("tide",5)&&a.unlock("mirror",6));assert.deepEqual([a.state.peak,a.state.cleared,a.state.memories],[5,1,1]);
});

// ------------------------------------------------------------------ what a battle pays
test("each kind of battle pays its own token, bosses in a row only once",()=>{
 const pay=(g,fight={})=>battleReward({wave:1,...g,fight:{...freshFight(),...fight}});
 assert.deepEqual(pay({}),{skulls:3},"a round of the adventure ends with its boss");assert.deepEqual(pay({trial:{id:"survival"}}),{skulls:1});assert.deepEqual(pay({trial:{id:"survival"},wave:3}),{skulls:3});assert.deepEqual(pay({tower:true}),{flags:1});assert.deepEqual(pay({party:{}}),{flags:2});
 assert.deepEqual(pay({story:true}),{skulls:4});assert.deepEqual(pay({dawn:true}),{stars:3});
 assert.deepEqual(pay({},{dodges:1,skills:2}),{skulls:3});assert.deepEqual(pay({},{dodges:2,skills:3}),{skulls:4,stars:1});
 assert.deepEqual(pay({trial:{id:"farm0"},wave:3}),{flags:2});assert.equal(pay({trial:{id:"farm0"},wave:2}),null);
 assert.deepEqual(pay({trial:{id:"power1",power:true}},{hunts:1}),{skulls:1,flags:2});assert.deepEqual(pay({trial:{id:"power1",power:true,main:true}}),{skulls:3});
});
// The round as it ends: its last monsters are gone and the boss falls.
const win=g=>{g.clearCombat();if(g.phase!=="boss")g.beginBoss();const boss=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");boss.shields=0;g.kill(boss,g.active());assert.equal(g.phase,"celebrate")};
test("a won round pays in the running game, leaving it pays nothing",()=>{
 saved.clear();const g=run(),a=g.account;assert.deepEqual(wallet(a),[0,0,0]);
 g.noteDeed("skills");g.noteDeed("skills");g.startRun();assert.deepEqual([g.fight.skills,wallet(a)],[0,[0,0,0]],"a new start forgets the unfinished battle");
 win(g);assert.deepEqual(wallet(a),[0,3,0]);g.advanceRound();
 g.noteDeed("skills");g.noteDeed("skills");g.noteDeed("skills");win(g);assert.deepEqual(wallet(a),[0,6,1]);
 tick(g,10);assert.deepEqual(wallet(a),[0,6,1],"paid once");assert.deepEqual(wallet(run().account),[0,6,1],"and kept");
});
test("tokens won while the device refuses to save arrive with the next win",()=>{
 saved.clear();const g=run(),store=localStorage.setItem;
 localStorage.setItem=()=>{throw Error("quota")};win(g);assert.deepEqual(wallet(g.account),[0,0,0]);
 localStorage.setItem=store;g.advanceRound();win(g);assert.deepEqual(wallet(run().account),[0,6,0]);
});
test("the training ground pays nothing",()=>{
 saved.clear();const g=run();g.training=true;g.noteDeed("dodges");g.payTokens({skulls:5});assert.deepEqual([g.fight.dodges,wallet(g.account)],[0,[0,0,0]]);
});

// ------------------------------------------------------------------ the window
const bosses=()=>document.createElement("i");
function board(a){
 const $=page(),log=[],g={account:a,mode:"title"};document.getElementById("unlock-card");
 const show=bindUnlock(g,{plan:job=>unlockPlan(g,job),classes,sigil:()=>"",face:bosses,changed:()=>log.push("changed"),go:job=>log.push("go "+job),play:job=>log.push("play "+job)});
 return {$,g,log,show,card:$("unlock-card"),has:id=>document.querySelectorAll("#"+id).length>0};
}
const wait=ms=>new Promise(done=>setTimeout(done,ms));
test("looking at a closed hero and Play now spend nothing",async()=>{
 const a=open(device());a.earn({flags:3});const {$,log,show,card,has}=board(a);
 show("tide");assert.ok(card.open);assert.equal(card.dataset.step,"look");assert.ok(!has("lock-open"),"not enough: no unlock button");
 assert.match($("lock-goal").textContent,/اهزم زعيمًا في برج الزعماء.*3\/5/);
 $("lock-go").click();await 0;assert.deepEqual(log,["go tide"]);assert.deepEqual(wallet(a),[3,0,0]);assert.ok(!card.open);
});
test("the question names the cost, the rest and the other hero, and a double tap cannot answer it",async()=>{
 const s=device(),a=open(s);a.earn({flags:10});const {$,g,log,show,card}=board(a);
 show("tide");$("lock-open").click();assert.equal(card.dataset.step,"ask");
 assert.match(card.textContent,/هل تفتح راقصة المدّ؟/);assert.match(card.textContent,/ستصرف 5 أعلام، ويبقى معك 5/);assert.match(card.textContent,/الأعلام نفسها تفتح صقر الكسوف أيضًا\. اختر واحدًا!/);
 $("lock-yes").click();$("lock-yes").click();assert.deepEqual([wallet(a),card.dataset.step],[[10,0,0],"ask"],"the second tap of a double tap does nothing");
 $("lock-back").click();assert.equal(card.dataset.step,"ask","not even on Back");await wait(560);$("lock-back").click();assert.equal(card.dataset.step,"look");assert.deepEqual(wallet(a),[10,0,0]);
 $("lock-open").click();await wait(560);const yes=$("lock-yes");yes.click();yes.click();
 assert.equal(card.dataset.step,"done");assert.deepEqual([wallet(a),wallet(open(s))],[[5,0,0],[5,0,0]]);assert.ok(available(g,"tide"));
 $("lock-play").click();assert.ok(card.open,"nor does it leave the welcome");await wait(560);$("lock-play").click();await 0;
 assert.deepEqual(log,["changed","play tide"]);assert.ok(!card.open);show("tide");assert.ok(!card.open,"an open hero has no such window");
});
test("a refused save is said in the window, spends nothing and can be tried again",async()=>{
 const s=device(),a=open(s);a.earn({stars:7});const {$,show,card}=board(a);
 show("archer");$("lock-open").click();await wait(560);s.full=true;$("lock-yes").click();
 assert.equal(card.dataset.step,"ask");assert.match(card.textContent,/تعذّر الحفظ\. حاول مرة أخرى\./);s.full=false;assert.deepEqual(wallet(open(s)),[0,0,7]);
 await wait(560);$("lock-yes").click();assert.equal(card.dataset.step,"done");assert.deepEqual(wallet(open(s)),[0,0,0]);
});
test("gold asks the same way, and tokens spent in another window lead back to the price",async()=>{
 const s=device({[key]:save({coins:200})}),a=open(s);a.earn({flags:10});const {$,show,card}=board(a);
 show("archer");assert.ok(!$("lock-buy").disabled);$("lock-buy").click();assert.match(card.textContent,/ستصرف 150 قطعة ذهب، ويبقى معك 50/);await wait(560);$("lock-yes").click();
 assert.equal(card.dataset.step,"done");assert.equal(open(s).state.coins,50);card.close();
 show("falcon");$("lock-open").click();await wait(560);open(s).unlock("tide",5);$("lock-yes").click();
 assert.equal(card.dataset.step,"look");assert.deepEqual([wallet(a),opened(a)],[[5,0,0],["archer","tide"]]);
});
test("Arabic counts one, two, few and many, and a filled sentence keeps the rest",()=>{
 assert.deepEqual([1,2,3,10,11,20].map(n=>amount("flags",n)),["علمًا واحدًا","علمين","3 أعلام","10 أعلام","11 علمًا","20 علمًا"]);
 assert.equal(amount("skulls",12),"12 جمجمة");assert.equal(amount("stars",7),"7 نجوم");assert.equal(fillIn("a {n} {x}",{n:0}),"a 0 {x}");
});
test("the next hero is the nearest price, and one that can be opened comes first",()=>{
 const a=open(device()),g={account:a};a.earn({flags:4});assert.equal(nextHero(g).key,"tide");
 a.earn({stars:12});assert.ok(nextHero(g).ready);assert.equal(nextHero(g).key,"mirror");
 for(const job of jobs)a.state.unlocks[job]=true;assert.equal(nextHero(g),null);
});
test("no code opens a hero outside the profile, and the new files are kept offline",async()=>{
 const read=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
 assert.doesNotMatch(await read("assets/game.js"),/gunnerUnlocked/);
 const worker=await read("sw.js");for(const f of ["tokens.js","unlock-card.js"])assert.ok(worker.includes('"./assets/'+f+'"'),f);
});
