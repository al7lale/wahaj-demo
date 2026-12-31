// Rewards must never disappear quietly: refused saves, chests at every tier, and what "wear" really wears.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {page} from "./dom.mjs";
import {run,tick,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {bag,generate,loadout} from "../assets/gear.js";
import {waiting,openPick} from "../assets/prizes.js";
import {catalog,worn} from "../assets/finery.js";
import {bindPower} from "../assets/power-menu.js";
import {bindChestPick,wearPrizes} from "../assets/chest-pick.js";
import {bindChests,batchState} from "../assets/coffers.js";
import {bindPodium} from "../assets/podium.js";
import {finishWave} from "../assets/trials.js";
import {raidView} from "../assets/raid-play.js";
import {rich} from "../assets/chest-art.js";
import {daily,claim,claimedDays,dayNumber} from "../assets/journey.js";
import {unlockPlan} from "../assets/menu.js";

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const store=localStorage.setItem;
const full=()=>{localStorage.setItem=()=>{throw Error("quota")}},room=()=>{localStorage.setItem=store};
function menus(){
 saved.clear();room();const $=page(),g=run();g.bonusRandom=()=>1;let left=0;
 document.getElementById("wave");document.getElementById("gift-toast");document.getElementById("retitle").onclick=()=>{left++;g.mode="title"};
 bindPower(g,()=>{});bindChestPick(g,()=>{});
 return {$,g,get left(){return left}};
}
function win(g){
 for(let i=0;i<40&&g.phase==="hunt";i++){g.fillMobs();const foe=g.enemies.find(f=>f.alive&&!f.node&&!f.hunter);if(foe)g.kill(foe)}
 if(g.phase==="boss")g.kill(g.enemies.find(u=>u.alive&&u.enemyKind==="boss"));
 assert.equal(g.phase,"celebrate");
}
function at(g,n,bots=0){
 if(bots)new Party(g,partyAPI(g),["warrior","ninja","mage"].slice(0,bots+1),0,true,false,[],"power1");
 else g.startRun(false,false,false,0,"power1");
 g.clearCombat();g.wave=n;g.killGoal=g.goalFor(n);g.applyRound(n);g.fillMobs();g.active().iFrame=99;
}
async function openAll($,g){
 for(let i=0;i<3&&waiting(bag(g.account.state,g.discipline));i++){
   $("tier-chests").querySelectorAll(".pick-chest").find(c=>!c.disabled).click();await sleep(90);
 }
 await sleep(20);assert.ok($("pick-wear"),"the chests are open");
}

// ------------------------------------------------------------------ solo milestone
for(const bots of [0,2])test("a refused milestone save keeps the player there until it is saved · bots "+bots,async()=>{
 const ui=menus(),{$,g}=ui;at(g,10,bots);
 full();finishWave(g);assert.equal(g.trial.owed,10);assert.equal(g.trial.saved,false);
 g.advanceRound();
 assert.ok($("round-loot").open&&g.reading);assert.equal(g.wave,10);assert.equal(ui.left,0,"the run is not thrown away");
 assert.ok($("round-loot").fire("cancel").prevented,"the back button cannot skip the warning");
 $("save-retry").click();assert.ok($("round-loot").open&&$("save-retry"));assert.equal(ui.left,0);
 room();$("save-retry").click();await sleep(0);
 assert.ok(!$("round-loot").open&&$("tier-chests").open,"the chests follow the save");
 const b=bag(g.account.state,"warrior");assert.equal(b.checkpoint,11);assert.equal(b.picks.length,1);
 assert.notEqual(g.trial.saved,false);assert.equal(g.trial.owed,0);
 assert.equal(g.account.state.gear[bots?"teamBest":"soloBest"],10);
 g.party?.close();
});
test("a refused ordinary floor waits too, then credits its chest and points once before a skip",async()=>{
 const {$,g}=menus();at(g,3);
 assert.ok(g.account.gear("warrior",{type:"reward",kind:"bonus",wave:3,tier:0,expected:0}));
 g.trial.skip=true;
 try{
   full();finishWave(g);g.advanceRound();$("save-retry").click();
   assert.ok(g.reading&&$("round-loot").open);assert.equal(g.wave,3);
   assert.equal(g.account.state.gear.spent,undefined);
 }finally{room()}
 $("save-retry").click();await sleep(0);
 assert.equal(g.wave,7);assert.equal(g.reading,false);assert.equal(g.account.state.gear.spent,1);
 const b=bag(run().account.state,"warrior");
 assert.deepEqual(b.boxes.map(x=>x.wave),[3]);assert.equal(b.top,3);assert.deepEqual(b.gaps,[[1,2]]);
});
test("leaving without the save is the player's own choice",async()=>{
 const ui=menus(),{$,g}=ui;at(g,10);full();win(g);g.advanceRound();
 $("save-leave").click();await sleep(0);
 assert.equal(ui.left,1);assert.ok(!$("round-loot").open);assert.ok($("power-hub").open);room();
});

// ------------------------------------------------------------------ online rooms
function live(){
 const ui=menus(),{g}=ui,sent=[],run="a".repeat(24);let seq=0;
 g.authoritative=true;g.party={players:[]};
 const view=raidView(g,{sound(){}},{run,start:1,slot:0},p=>sent.push(p));
 const clear=wave=>({run,seq:++seq,wave,tier:Math.min(3,Math.floor((wave-1)/10)),kind:"clear"});
 const frame=(wave,deliveries,waiting=true,ready=[false,false])=>{
   g.wave=wave;view.receive({wave,deliveries,connected:[true,true],power:{mod:"",left:0,stones:[],kits:[],waiting,ready}});
 };
 return Object.assign(ui,{view,sent,clear,frame,asks:()=>sent.filter(p=>p.type==="advance").length});
}
test("online: a refused reward says so, stops asking to advance, and goes on after a retry",async()=>{
 const ui=live(),{$,view,clear,frame,asks}=ui,due=[clear(3)];
 full();for(let i=0;i<4;i++)frame(3,due);
 assert.ok($("round-loot").open&&$("save-retry")&&$("save-leave"));assert.equal(asks(),0,"no advance the server would refuse");
 $("save-retry").click();assert.ok($("round-loot").open);
 room();$("save-retry").click();await sleep(0);assert.ok(!$("round-loot").open);
 assert.deepEqual(ui.sent.at(-1),{type:"receipt",run:"a".repeat(24),seq:1});
 frame(3,[]);assert.equal(asks(),1);
 // The next refusal clears by itself as soon as the device saves again.
 frame(4,[],false);const next=[clear(4)];full();frame(4,next);assert.ok($("save-retry"));
 room();frame(4,next);await sleep(0);assert.ok(!$("round-loot").open);
 assert.equal(ui.g.account.state.gear.onlineBest,4,"paid once");
 full();frame(5,[],false);frame(5,[clear(5)]);$("save-leave").click();await sleep(0);
 assert.equal(ui.left,1);assert.ok(!$("round-loot").open);room();view.close();
});
test("online: a teammate who is already through learns why the round does not start",async()=>{
 const {frame,view}=live();frame(3,[],true,[true,false]);assert.equal(view.notice,"","short waits stay quiet");
 await sleep(1550);frame(3,[],true,[true,false]);assert.match(view.notice,/1/);
 frame(4,[],false);assert.equal(view.notice,"");
});
test("online: the chests open at rounds 10, 20 and 30 of one room, once each",async()=>{
 const {$,g,clear,frame}=live(),trial=g.trial;
 for(const wave of [10,20,30]){
   for(let n=wave-9;n<wave;n++)g.account.gear("warrior",{type:"round",wave:n});
   const due=[clear(wave)];if(wave===20)full();
   frame(wave,due);
   if(wave===20){assert.ok($("save-retry")&&!$("tier-chests").open);room();frame(wave,due);await sleep(0)}
   assert.equal(g.trial,trial);assert.ok($("tier-chests").open,"round "+wave);
   await openAll($,g);$("pick-done").click();await sleep(0);assert.ok(!$("tier-chests").open);
   for(let i=0;i<3;i++)frame(wave,[]);
   assert.ok(!$("tier-chests").open,"not twice at "+wave);assert.ok($("round-loot").open&&$("route-next"));
   frame(wave+1,[],false);await sleep(0);assert.ok(!$("round-loot").open);
 }
});

// ------------------------------------------------------------------ wearing prizes
const award=(g,wave=10)=>{assert.ok(g.account.gear("warrior",{type:"round",wave,cleared:true}));return bag(g.account.state,"warrior").picks.at(-1).id};
const openSet=(g,id)=>{while(waiting(bag(g.account.state,"warrior"))?.id===id)assert.ok(g.account.pickChest("warrior",id));return bag(g.account.state,"warrior").picks.find(s=>s.id===id)};
test("wear new puts on the awarded piece and leaves every other slot alone",()=>{
 const {g}=menus(),op=a=>g.account.gear("warrior",a);
 for(let slot=0;slot<5;slot++)for(const rank of [5,0])op({type:"pickup",item:{...generate(rank),slot}});
 for(const p of bag(g.account.state,"warrior").items)if(!p.rank)op({type:"equip",id:p.id});
 const before=bag(g.account.state,"warrior").wear.slice(),set=openSet(g,award(g)),{item}=set.won.find(p=>p.kind==="gear");
 const result=wearPrizes(g.account,"warrior",set);assert.equal(result.failed+result.reserved+result.gone,0);assert.ok(result.worn);
 before[item.slot]=item.id;assert.deepEqual(bag(g.account.state,"warrior").wear,before);
 full();assert.ok(wearPrizes(g.account,"warrior",set).failed>0);room();
});
test("a full bag keeps the awarded piece in reserve, and it can be worn once there is room",()=>{
 const {g}=menus(),op=a=>g.account.gear("warrior",a);
 for(let i=0;i<120;i++)op({type:"pickup",item:generate(0)});
 op({type:"best"});const wear=bag(g.account.state,"warrior").wear.slice(),set=openSet(g,award(g));
 assert.equal(wearPrizes(g.account,"warrior",set).reserved,1);assert.deepEqual(bag(g.account.state,"warrior").wear,wear);
 assert.ok(op({type:"bulk"}));assert.equal(wearPrizes(g.account,"warrior",set).reserved,0);
 const b=bag(g.account.state,"warrior"),piece=b.items.find(p=>p.pick===set.id);assert.ok(b.wear.includes(piece.id));
 op({type:"remove",id:piece.id});op({type:"sell",id:piece.id});assert.equal(wearPrizes(g.account,"warrior",set).gone,1);
});
test("wear new says done only when the save accepted it",async()=>{
 const {$,g}=menus();award(g);g.openPicks({menu(){}});await openAll($,g);
 full();$("pick-wear").click();assert.ok(!$("pick-wear").disabled&&!$("pick-note").hidden);
 room();$("pick-wear").click();assert.ok($("pick-wear").disabled&&$("pick-note").hidden);
});
test("eclipse: what was put on at the chests is on the hero when the run goes deeper",async()=>{
 const {$,g}=menus();at(g,40);win(g);
 // Fix the prizes: one mythic breastplate and one hat.
 g.account.gear("warrior",{type:"pickup",item:{slot:1,set:1,rank:5,subs:[0,2,3],level:0,locked:false}});
 g.advanceRound();assert.ok($("tier-chests").open);
 const h=g.active(),bare=h.maxHp;assert.ok(!h.gearMeshes.length&&!h.hatted);
 await openAll($,g);
 const b=bag(g.account.state,"warrior"),set=b.picks.find(s=>s.id===b.picks.at(-1).id),hat=catalog.find(x=>x.slot==="hat");
 g.account.state.unlockStyle={...g.account.state.unlockStyle,[hat.id]:true};
 set.won=[{kind:"gear",item:{...b.items.find(p=>p.slot===1&&p.rank===5)}},{kind:"style",slot:"hat",id:hat.id},{kind:"suit",id:-11}];
 g.account.state.owned[-11]=true;saved.set("wahaj-expedition-v1",JSON.stringify(g.account.state));
 $("tier-chests").close();await sleep(0);
 assert.equal(wearPrizes(g.account,"warrior",set).worn,3);assert.equal(worn(g.account.state,"warrior","hat"),hat.id);
 assert.ok(!h.gearMeshes.length,"still the old look on the field");
 $("pick-deeper").click();
 assert.equal(g.wave,41);assert.ok(h.gearMeshes.some(m=>m.name==="gear-1"));assert.ok(h.hatted);assert.equal(h.suit,-11);
 assert.ok(h.maxHp>bare);assert.equal(h.hp,h.maxHp);assert.equal(h.bonus.score,loadout(bag(g.account.state,"warrior")).power);
 // Dressing twice gives the same cloth as dressing once.
 const cloth=[];h.rig.traverse(m=>{if(m.isSkinnedMesh&&/Body/.test(m.name))cloth.push(m.material)});
 const tint=cloth.map(m=>m.color.getHex());g.refreshLook();assert.deepEqual(cloth.map(m=>m.color.getHex()),tint);
});
test("a batch with two pieces for one slot always shows which one is worn",()=>{
 const {$,g}=menus(),op=a=>g.account.gear("warrior",a);
 for(const rank of [2,4])op({type:"pickup",item:{...generate(rank),slot:1}});op({type:"pickup",item:{...generate(3),slot:3}});
 const prizes=bag(g.account.state,"warrior").items.slice(),state=()=>batchState(bag(g.account.state,"warrior"),prizes);
 op({type:"equip",id:prizes[0].id});assert.deepEqual(state().map(p=>p.worn),[true,false,false]);const gain=state()[1].gain;
 op({type:"equip",id:prizes[1].id});assert.deepEqual(state().map(p=>p.worn),[false,true,false]);
 assert.ok(gain>0);assert.equal(state()[0].gain,-gain,"gains follow the new outfit");
 // The same through the real window.
 bindChests(g,()=>{},()=>{});document.getElementById("chest-close");
 const v=g.account.state.gear;v.boxSerial=8;bag(g.account.state,"warrior").boxes=Array.from({length:8},(_,i)=>({id:i+1,rank:5,wave:30,source:"checkpoint"}));
 saved.set("wahaj-expedition-v1",JSON.stringify(g.account.state));
 g.showBoxes("warrior","vault");$("open-batch").click();
 const cards=$("coffers").querySelectorAll(".won"),items=bag(g.account.state,"warrior").items.slice(-8),wear=i=>cards[i].querySelector("button");
 assert.equal(cards.length,8);
 const first=items.findIndex((p,i)=>items.some((q,j)=>j>i&&q.slot===p.slot)),second=items.findIndex((p,i)=>i>first&&p.slot===items[first].slot);
 assert.ok(second>first,"eight pieces over five slots always repeat one");
 wear(first).click();assert.ok(wear(first).disabled&&!wear(second).disabled);
 wear(second).click();assert.ok(!wear(first).disabled&&wear(second).disabled);
 full();wear(first).click();assert.ok(!wear(first).disabled&&wear(second).disabled,"a refused save changes nothing");
 room();wear(first).click();assert.ok(wear(first).disabled&&!wear(second).disabled);
});

// ------------------------------------------------------------------ home menu
test("the gift button keeps its gold and gem amounts however often the lobby is drawn",async()=>{
 page();const btn=document.createElement("button"),label="Claim 4 embers + 100 :coin: + 50 :gem:";
 for(let i=0;i<3;i++){rich(btn,label);assert.match(btn.textContent,/4.*100.*50/);assert.equal(btn.querySelectorAll("svg").length,2)}
 rich(btn,"Claimed today");assert.equal(btn.textContent,"Claimed today");rich(btn,label);assert.match(btn.textContent,/100.*50/);
 const code=await readFile(new URL("../assets/lobby.js",import.meta.url),"utf8");
 assert.doesNotMatch(code,/get\("claim"\)\.(textContent|innerHTML)/,"only rich() writes the label");
});
test("kept gift days count exactly like the next gift, and a missed day takes no star back",()=>{
 saved.clear();const g=run(),today=dayNumber(),state=(streak,lastDay)=>Object.assign(g.progress,{streak,lastDay});
 const have=()=>claimedDays(g.progress);
 state(6,today);assert.equal(have(),6);state(6,today-1);assert.equal(have(),6);
 state(6,today-2);assert.equal(have(),6,"one missed day is free");assert.equal(daily(g.progress).streak,7);
 state(5,today-4);assert.equal(have(),3);assert.equal(daily(g.progress).streak,4,"two more days step back two");claim(g.progress);assert.equal(have(),4);
 state(0,0);assert.equal(have(),0);assert.equal(claimedDays({streak:3,lastDay:9},10),3);
 assert.ok(g.account.login(1));assert.equal(unlockPlan(g,"archer").have,1);state(0,0);assert.equal(unlockPlan(g,"archer").have,1);
});
test("the leaderboard marks only the row the server calls ours, and still has no name form",async()=>{
 const {$,g}=menus(),fetched=globalThis.fetch,place=globalThis.location;
 g.account.gear("warrior",{type:"round",wave:7,cleared:true});
 const meta=document.createElement("meta");document.body.append(meta);
 document.querySelector=s=>s.startsWith("meta")?{content:"playtest"}:null;
 globalThis.location={href:"http://127.0.0.1/x/"};let reply;
 globalThis.fetch=async()=>({ok:true,json:async()=>reply});
 try{
   const twin=g.heroName,row=own=>({name:twin,job:"warrior",best:8,sword:2,shield:2,...(own?{own}:{})});
   reply={power:[row(),row(true)]};bindPodium(g);await sleep(5);
   const marks=()=>$("podium").querySelectorAll(".podium-row").map(r=>r.classList.contains("self"));
   assert.deepEqual(marks(),[false,true]);
   reply={power:[row(),row()]};g.notifyScore();await sleep(5);assert.deepEqual(marks(),[false,false],"no guess");
   assert.equal($("podium").querySelectorAll("input,form").length,0);
 }finally{globalThis.fetch=fetched;globalThis.location=place}
});
