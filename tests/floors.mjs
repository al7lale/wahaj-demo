import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,saved} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {bag,generate,loadout,operate,peek,strength} from "../assets/gear.js";
import {cleared,factors,isWon,might,openFloor,suggested,tidyFloors,winFloor} from "../assets/floors.js";
import {crowd,goal,mainBoss,miniBoss,spec} from "../assets/rounds.js";
import {profile} from "../assets/progression.js";
import {climb,memberPoints,packFloors,packKit,readFloors} from "../assets/raid.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";

const key="wahaj-expedition-v1",jobs=Object.keys(classes);
const store=()=>JSON.parse(saved.get(key)??"{}");
const load=state=>{saved.clear();if(state)saved.set(key,JSON.stringify({version:1,coins:0,gems:0,daily:{},unlocks:{},...state}));return run()};
const again=()=>run();
// Monsters that fight. The crystals and barrels of a task are things, not monsters.
const foes=g=>g.enemies.filter(u=>u.alive&&!u.node).length;
const enter=(g,n)=>g.startRun(false,false,false,0,"power"+n);
const win=(g,job,n,more={})=>assert.ok(g.account.gear(job,{type:"round",wave:n,cleared:true,...more}));
// Every piece at its strongest: the best gear there is.
const finest=()=>{const s={};for(let slot=0;slot<5;slot++)operate(s,"warrior",{type:"pickup",item:{...generate(5,()=>.1),slot,set:0,subs:[]}});const b=bag(s,"warrior");for(const p of b.items){p.level=10;b.wear[p.slot]=p.id}return strength(s,"warrior")};

// ---- Numbers ----
test("the curve is the table of the proposal, and every floor up to 10,000 is harder than the one before",()=>{
 const table={1:[0,100,20,1],5:[17,120,24,1.03],10:[36,141,28,1.07],20:[69,175,34,1.13],30:[97,204,39,1.19],50:[148,254,48,1.28],100:[259,365,67,1.47],200:[468,578,102,1.8]};
 for(const [n,[want,life,hit,blows]] of Object.entries(table)){
  const f=factors(+n),r=suggested(+n);
  assert.equal(Math.round(r),want,n);assert.equal(Math.round(100*f.life),life,n);assert.equal(Math.round(20*f.hit),hit,n);assert.ok(Math.abs(f.life/might(r)-blows)<.006,n);
 }
 const top=finest();
 for(const [name,points] of [["suggested",suggested],["finest gear",n=>top.sword+2*(n-1)],["no gear",n=>2*(n-1)]]){
  let last=[0,0];
  for(let n=1;n<=10000;n++){
   const f=factors(n),m=might(points(n)),now=[f.life/m,f.hit/m];
   assert.ok(now[0]>last[0]&&now[1]>last[1],name+" "+n);assert.ok(f.speed<=1.25);last=now;
  }
 }
});
test("the actual solo monsters and their attack warnings match the curve, even with a rare tint",()=>{
 const g=load();enter(g,1);
 for(const wave of [1,5,20,50,100,10000]){
   g.clearCombat();g.wave=wave;g.applyRound(wave);
   const {life,hit}=factors(wave);
   for(const roll of [0,.99])for(const kind of ["swarmer","caster","brute"]){
     g.compositionRoll=()=>roll;
     const u=g.spawnEnemy(kind,1,1);
     assert.equal(u.maxHp,Math.round(100*life),kind+" "+wave);
     assert.equal(g.threat(9,u),Math.round(20*hit));
     if(kind==="swarmer"){
       g.beginSwarmer(u);assert.equal(g.telegraphs.at(-1).dmg,Math.round(20*hit));
     }
   }
 }
});
test("bosses, counts and crowds: a main boss each ten floors, a small one on 25, 35, 45, fourteen monsters, six at once and four on weak phones",()=>{
 for(let n=1;n<=60;n++){
  const main=n%10===0,mini=n>=25&&n%10===5,s=spec(n,.9);
  assert.deepEqual([mainBoss(n),miniBoss(n),s.main,s.mini],[main,mini,main,mini],String(n));
  assert.equal(goal(n)+(main?10:mini?5:0),14);
  assert.equal(s.bossLife,Math.round(100*s.life*(mini?5:10)));
 }
 for(let n=1;n<99;n++){assert.ok(crowd(n,false)<=6);assert.ok(crowd(n,true)<=4);assert.ok(spec(n,0).speed<=1.25)}
 assert.equal(crowd(1,false),4,"the first floor starts gently");
});
test("sword and shield follow the pieces: weapon and gloves cut, crown and armour guard, boots do half of each",()=>{
 const with_=(slot,rank=3,level=0)=>{const s={};operate(s,"warrior",{type:"pickup",item:{slot,set:2,rank,subs:[],level:0,locked:false}});const b=bag(s,"warrior");b.items[0].level=level;b.wear[slot]=b.items[0].id;const {sword,shield}=loadout(b);return [sword,shield]};
 for(let rank=0;rank<6;rank++){
  const v=[3,5,7,9,11,14][rank];
  for(const slot of [2,4])assert.equal(with_(slot,rank)[0],2*v);
  for(const slot of [0,1])assert.ok(with_(slot,rank)[1]>=2*v);
  const [a,b]=with_(3,rank);assert.equal(a,v);assert.ok(b>=v&&b<=v*1.5);
 }
 assert.equal(with_(4,3,5)[0],9*1.3*2);
 assert.deepEqual(strength({gear:undefined},"warrior"),{sword:0,shield:0,best:0,open:1},"nothing yet is zero, zero, zero");
});
test("a point of sword raises the blow and a point of shield lowers the harm, in this mode only",()=>{
 const g=load();enter(g,1);
 assert.equal(g.active().bonus.atk,0);assert.equal(g.active().bonus.taken,1);
 for(let n=1;n<=25;n++)win(g,"warrior",n);
 enter(g,1);assert.ok(Math.abs(1+g.active().bonus.atk-Math.SQRT2)<1e-9,"50 points hit 41% harder");assert.ok(Math.abs(g.active().bonus.taken-1/Math.SQRT2)<1e-9);
 g.startRun();assert.equal(g.active().bonus?.atk||0,0,"the adventure keeps its own rules");
});

test("six monsters at once at the most, four on a weak phone, also while a task calls more of them",()=>{
 for(const calm of [false,true])for(const n of [3,5,8,12,29,60,487]){
  const g=load();enter(g,1);g.calmCrowd=calm;g.clearCombat();g.wave=n;g.killGoal=g.goalFor(n);g.applyRound(n);g.phase="hunt";g.fillMobs();
  let most=foes(g);
  for(let i=0;i<400&&g.phase==="hunt";i++){g.active().iFrame=9;g.active().hp=g.active().maxHp;tick(g,1);most=Math.max(most,foes(g))}
  assert.ok(most<=(calm?4:6),n+" "+calm+" "+most);
 }
});

// ---- Eighteen heroes ----
test("all 18 heroes start at zero, keep floors of their own and play their first floor",()=>{
 assert.equal(jobs.length,18);
 const g=load();
 for(const job of jobs)assert.deepEqual(strength(g.account.state,job),{sword:0,shield:0,best:0,open:1},job);
 assert.deepEqual(Object.keys(store()?.gear?.heroes||{}),[],"looking writes nothing");
 jobs.forEach((job,i)=>{for(let n=1;n<=i+1;n++)win(g,job,n)});
 const later=again();
 jobs.forEach((job,i)=>assert.deepEqual(strength(later.account.state,job),{sword:2*(i+1),shield:2*(i+1),best:i+2,open:i+2},job));
 for(const [i,job] of jobs.entries()){
  later.discipline=job;enter(later,i+2);assert.equal(later.wave,i+2,job);assert.equal(later.trial.id,"power"+(i+2));
  tick(later,30);assert.equal(later.mode,"playing");assert.ok(foes(later)>0&&foes(later)<=6,job);
 }
});

// ---- Every floor is kept ----
test("a floor is saved when it starts and when it is won, and the game goes on there after a restart",()=>{
 const g=load();enter(g,1);
 assert.equal(store().gear.heroes.warrior.best,1,"saved at the start");
 for(let n=1;n<9;n++){win(g,"warrior",n)}
 assert.deepEqual([bag(store(),"warrior").top,bag(store(),"warrior").best],[8,9]);
 const back=again();assert.equal(openFloor(bag(back.account.state,"warrior")),9);enter(back,9);assert.equal(back.wave,9,"floor 9, not floor 1");
 enter(back,4);assert.equal(back.wave,4,"a lower floor is free to choose");assert.equal(strength(back.account.state,"warrior").open,9,"and loses nothing");
 const prompts=[];back.openPower=(...args)=>prompts.push(args);
 assert.equal(enter(back,40),false);assert.equal(back.wave,4);
 back.discipline="ninja";assert.equal(enter(back,9),false);
 assert.deepEqual(prompts,[["warrior",40],["ninja",9]]);
 enter(back,1);assert.equal(back.wave,1,"another hero has a floor of its own");
});
test("floors far beyond 31 are kept as well",()=>{
 const g=load({gear:{heroes:{warrior:{items:[],wear:[0,0,0,0,0],tier:3,boxes:[],best:487,top:486,gaps:[],highest:487,checkpoint:31}},serial:0,keys:[0,0,0],dust:0,pity:[0,0]}});
 enter(g,487);assert.equal(g.wave,487);assert.ok(foes(g)<=6);win(g,"warrior",487);
 assert.equal(strength(again().account.state,"warrior").open,488);
});
test("repeats give coins and dust, the first win gives one chest bound to the hero and two points of each",()=>{
 const g=load(),s=()=>g.account.state,b=()=>bag(s(),"ninja");
 win(g,"ninja",1);assert.equal(b().boxes.length,1);assert.equal(b().boxes[0].source,"floor");assert.equal(bag(s(),"warrior").boxes.length,0);
 const coins=s().coins,dust=s().gear.dust;
 win(g,"ninja",1);assert.equal(b().boxes.length,1);assert.ok(s().coins>coins&&s().gear.dust>dust);assert.equal(strength(s(),"ninja").sword,2);
 for(let n=2;n<=10;n++)win(g,"ninja",n);
 assert.equal(b().picks.length,1);const boxes=b().boxes.length;win(g,"ninja",10);
 assert.equal(b().picks.length,1,"the chests of floor ten come once");assert.equal(b().boxes.length,boxes);
});
test("five chests in a row fill the five places, and a full bag keeps a chest closed and safe",()=>{
 const g=load(),b=()=>bag(g.account.state,"warrior");
 for(let n=1;n<=5;n++)win(g,"warrior",n);
 assert.ok(g.account.gear("warrior",{type:"unseal",ids:b().boxes.map(x=>x.id)}));
 assert.deepEqual(b().items.map(p=>p.slot).sort(),[0,1,2,3,4]);
 win(g,"warrior",6);
 for(let i=b().items.length;i<120;i++)assert.ok(g.account.gear("warrior",{type:"pickup",item:generate(0)}));
 assert.equal(g.account.gear("warrior",{type:"unseal",ids:[b().boxes[0].id]}),false);
 assert.equal(bag(again().account.state,"warrior").boxes.length,1);
});
test("a skipped floor opens the way but gives no strength until it is won",()=>{
 const b=tidyFloors({solo:4});assert.equal(cleared(b),4);
 assert.equal(winFloor(b,8),true);assert.deepEqual(b.gaps,[[5,7]]);assert.equal(cleared(b),5);assert.equal(isWon(b,6),false);
 assert.equal(winFloor(b,6),true);assert.equal(cleared(b),6);assert.equal(winFloor(b,6),false);
 assert.equal(winFloor(b,5),true);assert.equal(winFloor(b,7),true);assert.deepEqual(b.gaps,[]);assert.equal(cleared(b),8);
});
test("the chests of a tenth floor passed with a skip card are not given again by its win",()=>{
 const g=load(),b=()=>bag(g.account.state,"warrior");
 for(let n=1;n<=7;n++)win(g,"warrior",n);
 assert.ok(g.account.gear("warrior",{type:"reward",kind:"bonus",wave:7,tier:0,expected:0}));assert.ok(g.account.gear("warrior",{type:"skip",wave:7,receipt:0}));
 assert.equal(b().picks.length,1);assert.equal(openFloor(b()),11);assert.equal(cleared(b()),7);
 win(g,"warrior",10);assert.equal(b().picks.length,1);assert.equal(cleared(b()),8);win(g,"warrior",10);assert.equal(b().picks.length,1);
});

// ---- Help ----
test("two losses in a row on one floor raise the weaker side for free, a win or another floor starts the count again",()=>{
 const g=load(),b=()=>bag(g.account.state,"warrior"),lose=n=>assert.ok(g.account.gear("warrior",{type:"loss",wave:n}));
 lose(1);assert.equal(b().gift,undefined);lose(2);assert.equal(b().gift,undefined,"another floor");
 lose(2);assert.deepEqual(b().gift,{floor:2,kind:"piece",side:"sword"});assert.ok(strength(g.account.state,"warrior").sword>0);
 lose(2);win(g,"warrior",2);lose(2);assert.equal(b().gift,undefined,"a win forgets the losses");
 const before=strength(g.account.state,"warrior");assert.ok(before.shield<before.sword);
 lose(2);assert.equal(b().gift.side,"shield");assert.ok(strength(g.account.state,"warrior").shield>before.shield);
 // The same gift is there after a restart.
 assert.equal(strength(again().account.state,"warrior").shield,strength(g.account.state,"warrior").shield);
});
test("with everything at its highest the floor is 15% milder until it is won",()=>{
 const g=load(gear({warrior:old({items:[0,1,2,3,4].map(slot=>({id:slot+1,slot,rank:5,set:0,subs:[],level:10,locked:false})),wear:[1,2,3,4,5]})}));
 enter(g,1);const plain=[1+g.active().bonus.atk,g.active().bonus.taken];
 for(let i=0;i<2;i++)g.account.gear("warrior",{type:"loss",wave:1});
 assert.equal(bag(g.account.state,"warrior").gift.kind,"help");
 enter(g,1);assert.ok(Math.abs((1+g.active().bonus.atk)/plain[0]-1.15)<1e-9);assert.ok(Math.abs(plain[1]/g.active().bonus.taken-1.15)<1e-9);
 win(g,"warrior",1);assert.equal(bag(g.account.state,"warrior").help,undefined);
});
test("a real defeat counts once, and the end screen says what helped",()=>{
 const g=load();
 for(let i=0;i<2;i++){enter(g,1);const h=g.active();h.hp=0;g.defeatHero();assert.equal(g.mode,"defeat")}
 assert.equal(bag(store(),"warrior").gift.floor,1);assert.match(g.helpNote,/^هدية مساعدة/);
 enter(g,1);assert.equal(g.active().gearMeshes.length>0,true,"the new piece is worn");
});

// ---- Old saves ----
const gear=heroes=>({gear:{heroes,serial:40,keys:[1,2,3],dust:55,pity:[0,0],hunts:2,spent:1,soloBest:60,teamBest:12,onlineBest:9}});
const old=more=>({items:[],wear:[0,0,0,0,0],tier:0,...more});
test("fresh and old saves: every record becomes the hero's floor, and nothing is taken away",()=>{
 const items=[{id:7,slot:4,rank:4,set:1,subs:[2],level:6,locked:true}],boxes=[{id:3,rank:2,wave:9,source:"hunter"}],picks=[{id:1,wave:10,tier:0,left:2,deck:["gear","look","money"],won:[]}];
 const cases={
  warrior:[old({highest:60,checkpoint:31,solo:59,items,boxes,picks,wear:[0,0,0,0,7],reserve:[items[0]]}),60,59],
  ninja:[old({highest:9}),9,0],// started, nothing recorded as won
  mage:[old({highest:14,checkpoint:11}),14,10],
  lancer:[old({highest:24,checkpoint:21,team:26}),27,26],// a team win counts for its hero
  samurai:[{items:[],wear:[0,0,0,0],tier:0},0,0],// the oldest form, with four places
 };
 const g=load({coins:321,gems:12,...gear(Object.fromEntries(Object.entries(cases).map(([job,[b]])=>[job,b])))});
 const raw=JSON.parse(JSON.stringify(store()));
 for(const [job,[,open,won]] of Object.entries(cases)){
  const now=strength(g.account.state,job);assert.equal(Math.max(1,now.best),now.open===won+1&&now.best<now.open?now.best||1:now.open,job);
  assert.equal(now.open,Math.max(1,open),job);assert.equal(cleared(bag(g.account.state,job)),won,job);
 }
 assert.deepEqual(strength(g.account.state,"archer"),{sword:0,shield:0,best:0,open:1});
 enter(g,60);assert.equal(g.wave,60,"not 31");
 const s=store(),w=s.gear.heroes.warrior;
 assert.equal(s.version,1,"older versions of the app can still read it");assert.equal(s.coins,321);assert.equal(s.gems,12);
 for(const k of ["items","boxes","picks","wear","reserve","solo","checkpoint"])assert.deepEqual(w[k],raw.gear.heroes.warrior[k],k);
 for(const k of ["keys","dust","hunts","spent","soloBest","teamBest","onlineBest","serial"])assert.deepEqual(s.gear[k],raw.gear[k],k);
 // Old floors were paid long ago.
 const boxesNow=w.boxes.length;win(g,"warrior",10);assert.equal(bag(g.account.state,"warrior").boxes.length,boxesNow);assert.equal(bag(g.account.state,"warrior").picks.length,1);
});
test("an old skip across a milestone grants access without points or a second milestone payout",()=>{
 const g=load(gear({warrior:old({highest:11,checkpoint:11,solo:7})}));
 assert.deepEqual(strength(g.account.state,"warrior"),{sword:14,shield:14,best:11,open:11});
 enter(g,11);win(g,"warrior",11);
 assert.equal(strength(g.account.state,"warrior").shield,16);
 const back=again();enter(back,10);win(back,"warrior",10);
 const b=bag(store(),"warrior");
 assert.equal(cleared(b),9);assert.deepEqual(b.gaps,[[8,9]]);
 assert.deepEqual(b.boxes.map(x=>x.source),["floor","floor"]);assert.ok(!b.picks?.length);
});
test("chests of floors 40, 50 and 60 that an old skip has paid are not given again after the move",()=>{
 // The old checkpoint stops at 31, so only the furthest floor tells that a later tenth floor was passed.
 for(const [milestone,more] of [[40,{solo:37}],[50,{solo:47,team:20}],[60,{solo:57}],[40,{}]]){
  const g=load(gear({warrior:old({highest:milestone+1,checkpoint:31,...more})}));
  enter(g,milestone);win(g,"warrior",milestone);
  const b=bag(store(),"warrior");
  assert.ok(!b.picks?.length,String(milestone));assert.deepEqual(b.boxes.map(x=>x.source),["floor"]);
 }
 // A tenth floor that was only started has paid nothing yet.
 const g=load(gear({warrior:old({highest:40,checkpoint:31,solo:39})}));win(g,"warrior",40);
 assert.equal(bag(store(),"warrior").picks.length,1);
});
test("the move happens once: a second start, a refresh and an older app in between change only what was played",()=>{
 const g=load(gear({warrior:old({highest:14,checkpoint:11})}));enter(g,12);
 const first=store().gear.heroes.warrior;assert.deepEqual([first.best,first.top,first.gaps],[14,10,[]]);
 const twice=again();twice.account.refresh();twice.account.gear("warrior",{type:"seen"});assert.deepEqual([store().gear.heroes.warrior.best,store().gear.heroes.warrior.top],[14,10]);
 // The older app only knows its own fields and plays on to floor 17.
 const s=store();Object.assign(s.gear.heroes.warrior,{highest:18,solo:17});saved.set(key,JSON.stringify(s));
 const later=again();assert.deepEqual([bag(later.account.state,"warrior").best,bag(later.account.state,"warrior").top],[18,17]);
});
test("broken numbers in a save never break the climb, and the spare copy takes over a broken save",()=>{
 for(const bad of [{best:-3,top:"x",gaps:[[5,2],"y",[1,99]]},{best:1e99,top:4.5,gaps:null},{highest:NaN,checkpoint:"31"}]){
  const b=tidyFloors(old(bad));assert.ok(Number.isSafeInteger(b.best)&&Number.isSafeInteger(b.top)&&openFloor(b)>=1);assert.deepEqual(b.gaps,[]);
 }
 const g=load(gear({warrior:old({highest:14,checkpoint:11})}));enter(g,12);win(g,"warrior",12);
 const good=saved.get(key);if(!saved.get(key+"-backup"))saved.set(key+"-backup",good);saved.set(key,"{broken");
 assert.ok(strength(profile({getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)}).state,"warrior").open>=12);
});
test("all existing heroes migrate in a single v1 write, even with a wallet, and failure leaves both originals intact",()=>{
 const initial=JSON.stringify({version:1,daily:{},unlocks:{},wallet:{},coins:84,...gear({
  warrior:old({highest:37,solo:33}),mage:old({checkpoint:11}),ninja:old({highest:5})
 })});
 const copies=new Map([[key,initial],[key+"-backup",initial]]),writes=[];
 let full=true;
 const device={getItem:k=>copies.get(k)??null,setItem(k,v){if(full)throw Error("full");writes.push(k);copies.set(k,v)}};
 assert.ok(profile(device).blocked);assert.deepEqual([...copies.values()],[initial,initial]);
 full=false;profile(device);profile(device).refresh();
 assert.deepEqual(writes,[key,key+"-backup"]);assert.equal(copies.get(key),copies.get(key+"-backup"));
 const s=JSON.parse(copies.get(key));assert.equal(s.version,1);assert.equal(s.coins,84);
 assert.deepEqual(Object.values(s.gear.heroes).map(b=>[b.best,b.top]),[[37,33],[11,10],[5,0]]);
});
test("reading a hero without a record adds nothing to the save",()=>{
 const s={version:1};peek(s,"tide");assert.deepEqual(s,{version:1});
});

// ---- Team and rooms ----
test("bots carry 85% of the suggested strength, whatever they wear",()=>{
 const g=load(gear({warrior:old({highest:30,checkpoint:21,solo:29})}));
 const team=new Party(g,partyAPI(g),["warrior","mage"],0,true,false,[],"power30");
 assert.equal(g.wave,30);const m=might(.85*suggested(30));
 assert.ok(Math.abs(1+team.players[1].hero.bonus.atk-m)<1e-9);assert.ok(Math.abs(team.players[1].hero.bonus.taken-1/m)<1e-9);
 assert.ok(Math.abs(1+team.players[0].hero.bonus.atk-might(strength(g.account.state,"warrior").sword))<1e-9);team.close();
});
test("a room gets each player's floors as two checked numbers and counts on from there",()=>{
 const g=load();for(let n=1;n<=6;n++)win(g,"warrior",n);
 const two=packFloors(g);assert.deepEqual(two,[6,6]);assert.deepEqual(readFloors(two),[6,6]);
 for(const bad of [null,"6",[7,6],[-1,2],[1.5,2],[1,1e9],{}])assert.deepEqual(readFloors(bad),[0,0]);
 assert.deepEqual(climb([6,6],7),[7,7]);assert.deepEqual(climb([6,6],3),[6,6]);
 assert.equal(memberPoints({kit:packKit(g),floors:[6,6]}).sword,12);
});

test("one hero represents the player by reached floor, then highest win, then solo win",async()=>{
 const {powerRecord}=await import("../assets/podium.js");
 const heroes={warrior:old({highest:19,solo:18}),mage:old({highest:20,team:16}),ninja:old({highest:20,solo:17})};
 const record=()=>powerRecord({heroes,onlineBest:45});
 assert.deepEqual(record(),{leader:{job:"ninja",best:20,top:17,solo:17,sword:34,shield:34},earlier:45});
 heroes.mage.team=17;assert.equal(record().leader.job,"ninja");
 heroes.mage.team=18;assert.equal(record().leader.job,"mage");
 heroes.warrior.highest=21;assert.equal(record().leader.job,"warrior");
});
