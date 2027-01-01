// Computes what the balance numbers do, without reading the numbers themselves: formulas, prices, rewards and
// seeded fights in every mode. tests/balance.mjs compares the result with tests/fixtures/balance-before.json, which
// was written by this same file on the code from before assets/balance.js existed (main, af2aa2d). On 1 January 2027 the
// fights were recorded again on the unchanged game code of 993fa1b, with own dice for object numbers (own-ids.mjs).
//   node --import ./tests/own-ids.mjs tests/balance-probe.mjs <file>   writes a new reference. Only after an approved change of balance.
//   node tests/balance-probe.mjs --values <file>   writes the copy of every number, for the same occasion.
import {run,tick,idle,saved} from "./harness.mjs";
import {classes,difficulty,tree,price} from "../assets/embers.js";
import {combos,sustained} from "../assets/combos.js";
import {factors,suggested,might,points} from "../assets/floors.js";
import {spec,goal,crowd,teamSpec,botPressure} from "../assets/rounds.js";
import * as gear from "../assets/gear.js";
import * as wares from "../assets/wares.js";
import * as store from "../assets/store-service.js";
import * as tokens from "../assets/tokens.js";
import * as blessings from "../assets/blessings.js";
import {claim,grade} from "../assets/trials.js";
import {odds} from "../assets/bonus.js";
import {spire} from "../assets/spire.js";
import {profile,quests,prices,dailyCoins} from "../assets/progression.js";
import {openPick} from "../assets/prizes.js";
import {wardrobe} from "../assets/journey.js";
import {catalog} from "../assets/finery.js";
import {cosmetics} from "../assets/cosmetics.js";
import {secondSkills} from "../assets/second.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";

const seeded=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const to=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const round=n=>typeof n==="number"?Math.round(n*1e6)/1e6:n;

function formulas(){
 const jobs=Object.keys(classes);
 return {
  heroes:jobs.map(j=>[j,classes[j].hp,classes[j].speed,classes[j].cd]),
  strikes:jobs.map(j=>[j,round(sustained(j)),round(combos[j].gain),combos[j].moves.map(m=>m.dmg)]),
  seconds:jobs.map(j=>[j,secondSkills[j].cd]),
  tree:Object.keys(tree).map(k=>[k,to(4,n=>price({levels:{heart:1,edge:1,bond:1,forge:1,echo:1,[k]:n}},k))]),
  adventure:[1,2,3,5,6,8,10,15,20,30,50,100,500].map(n=>[n,...Object.values(difficulty(n)).map(round)]),
  floors:[1,2,5,10,20,25,30,50,100,1000,1e6].map(n=>[n,round(suggested(n)),round(might(n)),...Object.values(factors(n)).map(round),goal(n),crowd(n,false),crowd(n,true),...[0,.1,.17,.2,.34,.4,.9].map(r=>{const s=spec(n,r);return [s.mod,round(s.speed),s.bossLife]})]),
  points:points({sword:12.4,shield:7.6},9),
  team:to(4,n=>[teamSpec(n),...[1,2,9,25,60].map(w=>Object.values(botPressure(w,n)).map(round))]),
  tower:to(30,i=>{const p=spire(i+1);return [p.hp,round(p.speed),round(p.windScale)]}),
  gear:to(6,rank=>to(5,slot=>[0,4,10].map(level=>{const p={id:1,rank,slot,set:slot%3,level,subs:rank?[(slot===4?3:slot+1)]:[]};return [gear.stats(p),gear.cost(p),gear.salvage(p),gear.resale(p),round(gear.plateGuard(p))]}))),
  kits:to(6,rank=>to(3,set=>{const k=gear.loadout({items:to(5,slot=>({id:slot+1,slot,set,rank,level:rank*2,subs:[]})),wear:[1,2,3,4,5]});return [k.power,round(k.sword),round(k.shield),k.mods.map(round)]})),
  boxes:[1,9,10,19,20,29,30,40].map(n=>[gear.boxRank(n),gear.roundGold(n)]),drops:gear.drops,
  wares:wares.wares.map(({id,kind,rarity,price,stats,heal,time,speed,atk,guard})=>({id,kind,rarity,price,stats,heal,time,speed,atk,guard})),
  shop:[wares.stockLimit,wares.rerollLimit,wares.rerollPrice,wares.baseCrit,...[1,1.55,1.8,3].map(n=>round(wares.soften(n)))],
  deals:to(12,day=>wares.deals({day,coins:0}).list.map(d=>[d.id,d.off,d.count,wares.dealPrice(d)])),
  sheets:jobs.map(j=>wares.sheet({weapon:3,skill:2},j,{levels:{heart:2,edge:1,echo:3},mastery:4})),
  chests:[store.productCatalog,store.guaranteed,...[[0,0],[9,0],[0,29],[12,31]].map(p=>store.productCatalog.map(x=>store.nextOdds(x,p)))],
  tokens:[tokens.heroPrice,tokens.pays,tokens.dodgesNeeded,tokens.skillsNeeded],
  blessings:[blessings.mostStacks,to(12,blessings.dueAfter),...[0,1,2,4].map(n=>{const h={},g={soloAdventure:()=>true,active:()=>h,blessed:{attack:n,crit:n,speed:n,shield:n}};return [blessings.blessAttack(g),blessings.blessCrit(g),blessings.blessSpeed(g),blessings.blessGuard(g,h,100)].map(round)})],
  trials:[[80,0],[105,1],[140,40],[160,0],[239,2],[300,100]].map(([t,h])=>grade(t,h)),
  hunter:[[0,0,14],[5,0,14],[20,30,14],[60,200,14]].map(a=>round(odds(...a))),
  goods:[quests,prices,dailyCoins,wardrobe.map(x=>[x.id,x.coins,x.gems]),catalog.map(x=>[x.id,x.coins]),cosmetics.map(x=>[x.id,x.price])]
 };
}

// Every way an account can earn or spend, in one save. What the purse holds after each step is the record.
function economy(){
 const log=[],random=Math.random;Math.random=seeded(77);
 try{
  const box=new Map(),a=profile({getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v)},()=>5);
  const note=(name,ok)=>{const s=a.state,v=s.gear;log.push([name,ok,s.coins,s.gems,v?.dust,v?.keys?.slice(),v?.hunts,Object.values(s.wallet).map(w=>w.earned-w.spent),v?.heroes?.warrior?.items.length,v?.heroes?.warrior?.boxes?.length])};
  note("welcome",a.welcome());
  for(let n=1;n<=14;n++)note("login "+n,(a.state.login=0,a.login(n,3)));
  for(let n=0;n<9;n++){note("kill",a.event("kill"));note("skill",a.event("skill"))}
  note("boss",a.event("boss"));note("tower boss",a.event("boss",7,true));
  for(const k of ["dodge","break","rank"])for(let n=0;n<5;n++)note(k,a.bounty(k));
  for(const n of [2,3,7,12])note("survival "+n,a.survived(n));
  for(const r of ["B","S"])note("rush "+r,a.rushWin(r));
  for(let n=1;n<=30;n++)note("tower "+n,a.towerWin(n));
  for(let n=1;n<=4;n++){note("memory "+n,a.memory(n));note("chapter "+n,a.dawnWin(n,n===4?"share":""))}
  for(let n=1;n<=45;n++)note("floor "+n,a.gear("warrior",{type:"round",wave:n,cleared:true,double:n%7===0}));
  for(const tier of [0,1,2,3])for(const kind of ["hunter","boss","bonus"])note(kind+tier,a.gear("warrior",{type:"reward",kind,wave:tier*10+3,tier,expected:a.state.gear.hunts||0}));
  note("skip",a.gear("warrior",{type:"skip",wave:45,receipt:0}));
  for(let n=0;n<11;n++){const b=a.state.gear.heroes.warrior,set=b.picks?.find(p=>p.left>0);if(set)note("pick",a.pickChest("warrior",set.id))}
  for(let n=0;n<40;n++){const b=a.state.gear.heroes.warrior;if(b.boxes.length)note("open",a.gear("warrior",{type:"unseal",ids:[b.boxes[0].id]}))}
  a.gear("warrior",{type:"best"});
  for(const p of a.state.gear.heroes.warrior.items.slice(0,6))for(let n=0;n<3;n++)note("upgrade",a.gear("warrior",{type:"upgrade",id:p.id}));
  note("sell",a.gear("warrior",{type:"duplicates"}));note("salvage",a.gear("warrior",{type:"bulk"}));
  for(const id of ["weapon","skill"])for(let n=0;n<6;n++)note(id,a.buy(id,50+25*n));
  for(const productId of ["knight","elite","eclipse","onyx-epic","onyx-unique"])for(const useKey of [false,true])note(productId,a.openChests("warrior",{productId,count:1,useKey}));
  for(const [job,[,cost]] of Object.entries(tokens.heroPrice))note("hero "+job,a.unlock(job,cost));
  for(let n=0;n<12;n++){note("xp",a.grantXP("mage",40));note("train",a.train("mage"))}
  for(let n=1;n<=6;n++)note("loss "+n,a.gear("mage",{type:"loss",wave:1}));
  // The four levels of reward chests, on purses of their own.
  for(let tier=0;tier<4;tier++){const s={coins:0,gems:0,gear:{heroes:{},serial:0,keys:[0,0,0],dust:0,pity:[0,0]}},b=gear.bag(s,"warrior"),rand=seeded(tier+3);
   b.picks=[{id:1,wave:10*(tier+1),tier,left:3,deck:["gear","look","money"],won:[]}];while(openPick(s,"warrior",1,rand));log.push([tier,s.coins,s.gems,b.picks[0].won.map(p=>[p.kind,p.id,p.item?.rank,p.amount])])}
 }finally{Math.random=random}
 return log;
}

// A fight with fixed dice and a fixed player. The hero never falls, so every fight has the same length.
function fight(job,start,{frames=600,seed=217,bots=false,full=false}={}){
 const random=Math.random;Math.random=seeded(seed);
 try{
  saved.clear();
  if(full)saved.set("wahaj-ii-embers",JSON.stringify({points:0,unlocked:0,suit:0,lastDay:0,streak:0,levels:{heart:3,edge:2,bond:1,forge:1,echo:2}}));
  if(full)saved.set("wahaj-expedition-v1",JSON.stringify({version:1,coins:0,gems:0,weapon:4,skill:3,daily:{},unlocks:{},mastery:{[job]:{rank:3,xp:0}},wallet:{},
   market:{own:{magma:true,aegis:true,chalice:true,royal:true},wear:{weapon:"magma",aura:"royal",relics:["aegis","chalice"]},stock:{fury:2}}}));
  const g=run(job);g.boxRandom=()=>.1;g.bonusRandom=()=>.99;g.nextRunSeed=93;
  if(bots)new Party(g,partyAPI(g),[job,"mage","falcon","heavy"],0,true,false,[],start[4]||undefined);
  else g.startRun(...start);
  if(full)g.blessed={attack:1,crit:1,speed:1,shield:1};
  const h=g.active(),log=[[h.maxHp,round(h.speed),round(h.cdMax)]];let dealt=0,taken=0;
  const last=new Map();
  for(let i=0;i<frames&&g.mode==="playing";i++){
   if(g.trial?.choices){claim(g,g.trial.choices[0]);continue}
   if(g.phase==="celebrate"||g.reading){tick(g,1);continue}
   const foe=g.nearestFoe(h.pos,30),d=foe?Math.max(.01,g.dist(h.pos,foe.pos)):1,x=foe?(foe.pos.x-h.pos.x)/d:0,z=foe?(foe.pos.z-h.pos.z)/d:0,push=d>1.4?.9:0;
   if(i%150===149)g.ultCharge[0]=100;
   const hp=h.hp;
   tick(g,1,{...idle,lightHeld:true,light:i%20===0,skill:i%90===40,second:i%90===80,dodge:i%200===120,ult:i%150===149?0:-1,x:(x-z)*push*Math.SQRT1_2,y:-(x+z)*push*Math.SQRT1_2});
   taken+=Math.max(0,hp-h.hp);
   for(const u of g.enemies){const was=last.get(u);if(was===undefined)log.push([i,u.enemyKind,u.maxHp,round(u.speed),u.poise]);else dealt+=Math.max(0,was-u.hp);last.set(u,u.hp)}
   if(h.hp<h.maxHp*.4)h.hp=h.maxHp;
   if(i%60===59)log.push([i,g.wave,g.phase,round(h.hp),round(dealt),round(taken),g.kills,g.killGoal,round(g.ultCharge[0]),...g.enemies.map(u=>round(u.hp))]);
  }
  const s=g.account.state;log.push([g.wave,g.kills,s.coins,s.gems,s.gear?.dust,g.progress.points]);
  return log;
 }finally{Math.random=random}
}
const trial=id=>[false,false,false,0,id];
export function probe(){
 const fights={};
 for(const job of Object.keys(classes))fights[job]=fight(job,[]);
 fights.upgraded=fight("shadow",[],{full:true,frames:900});
 fights.upgradedPower=fight("shadow",trial("power1"),{full:true});
 fights.tower=fight("mage",[false,false,true],{frames:900});
 fights.story=fight("warrior",[false,true,false,0],{frames:900});
 for(const id of ["rush","survival","farm0","power1"])fights[id]=fight("samurai",trial(id),{frames:900});
 fights.bots=fight("warrior",[],{bots:true,frames:900});
 fights.botsPower=fight("warrior",trial("power1"),{bots:true,frames:900});
 // Later waves, where scaling, squads, elites and fury count. Entered as the debug preview does.
 for(const wave of [5,10,26]){
  const random=Math.random;Math.random=seeded(wave);
  try{
   saved.clear();const g=run("heavy");g.nextRunSeed=93;g.startRun();g.clearCombat();g.wave=wave;g.killGoal=g.goalFor(wave);g.applyRound(wave);g.fillMobs();
   const log=[g.killGoal,g.threat(10),...g.enemies.map(u=>[u.enemyKind,u.maxHp,round(u.speed),u.role])];
   g.clearCombat();g.phase="hunt";g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"&&u.alive);
   if(b){log.push([b.maxHp,round(b.speed),b.elite,b.poise]);g.active().iFrame=99;tick(g,120);b.hp=Math.round(b.maxHp*.14);tick(g,20);log.push([!!b.enraged,g.threat(10,b)]);b.iFrame=0;g.recruitBoss(b);log.push(...g.allies.map(u=>[u.maxHp,round(u.speed)]))}
   fights["wave"+wave]=log;
  }finally{Math.random=random}
 }
 return JSON.parse(JSON.stringify({formulas:formulas(),economy:economy(),fights}));
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("tests/balance-probe.mjs")){
 const {writeFile}=await import("node:fs/promises"),t=Date.now();
 const lines=o=>"{\n"+Object.entries(o).map(([k,v])=>JSON.stringify(k)+":"+JSON.stringify(v)).join(",\n")+"\n}";
 if(process.argv[2]==="--values")await writeFile(process.argv[3],lines(await import("../assets/balance.js"))+"\n");
 else{const data=probe();await writeFile(process.argv[2],"{\n\"formulas\":"+lines(data.formulas)+",\n\"economy\":[\n"+data.economy.map(x=>JSON.stringify(x)).join(",\n")+"\n],\n\"fights\":"+lines(data.fights)+"\n}\n")}
 console.log("written in",Date.now()-t,"ms");
}
