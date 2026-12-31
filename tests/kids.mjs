// The second round of phone playtest notes: chests and keys, the leaderboard, the ten-round
// challenge, story mode and the picture menu. Everything a child must read from pictures.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir,access} from "node:fs/promises";
import {run,tick,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {classes} from "../assets/embers.js";
import {boost,boosts} from "../assets/boost-art.js";
import {chestArt,chestKinds,chestKind,tierChest,keyArt,coin,gemIcon} from "../assets/chest-art.js";
import {bag,pickCount} from "../assets/gear.js";
import {chestsShown,openPick,waiting} from "../assets/prizes.js";
import {spec,teamSpec} from "../assets/rounds.js";
import {records,powerRecord,boardTitle} from "../assets/podium.js";
import {guideOf} from "../assets/trail.js";
import {chapters} from "../assets/dawn.js";
import {plate} from "../assets/dawn-scenes.js";
import {buildWorld} from "../assets/trail-world.js";
import {entries,unlocks,unlockPlan} from "../assets/menu.js";
import {heroPrice} from "../assets/tokens.js";
import {prices} from "../assets/progression.js";

const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const modules=async()=>(await readdir(new URL("../assets/",import.meta.url))).filter(f=>/\.(js|css)$/.test(f)&&!/^(index-|wahaj-|three-runtime|peerjs)/.test(f));
const svgOk=(svg,name)=>{
 assert.match(svg,/^<svg [^]*<\/svg>$/,name);assert.doesNotMatch(svg,/NaN|undefined|PAINT_/,name);
 const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,name+" repeats an id");
 for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(ref),name+" missing paint "+ref);
};
const challenge=(bots=0,n=1)=>{
 saved.clear();const g=run();g.bonusRandom=()=>1;
 if(bots)new Party(g,partyAPI(g),["warrior","ninja","mage","heavy"].slice(0,bots+1),0,true,false,[],"power1");
 else g.startRun(false,false,false,0,"power1");
 if(n!==1){g.clearCombat();g.wave=n;g.killGoal=g.goalFor(n);g.applyRound(n);g.fillMobs()}
 g.active().iFrame=99;return g;
};
function finishRound(g){
 for(let i=0;i<40&&g.phase==="hunt";i++){g.fillMobs();const foe=g.enemies.find(f=>f.alive&&!f.node&&!f.hunter);if(foe)g.kill(foe)}
 if(g.phase==="boss")g.kill(g.enemies.find(u=>u.alive&&u.enemyKind==="boss"));
}

// ------------------------------------------------------------------ 7 chests, coins, keys
test("each better chest has its own outline, more detail and a brighter aura",()=>{
 const size=[],shapes=new Set();
 for(const kind of ["epic","unique","mythic"]){
   for(const open of [false,true])svgOk(chestArt(kind,open),kind);
   const art=chestArt(kind);size.push((art.match(/<(path|circle)/g)||[]).length);shapes.add([...art.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]).join());
 }
 assert.ok(size[0]<size[1]&&size[1]<size[2],"detail grows: "+size);assert.equal(shapes.size,3);
 for(const kind of chestKinds)svgOk(chestArt(kind),kind);
 assert.deepEqual([2,3,4,5].map(chestKind),["epic","unique","mythic","mythic"]);
 assert.equal(new Set([0,1,2].map(i=>keyArt(i).replace(/hoard\d+_/g,""))).size,3);
 for(const i of [0,1,2])svgOk(keyArt(i),"key "+i);
});
test("gold and gems are drawings everywhere, never a tiny diamond glyph",async()=>{
 for(const art of [coin,gemIcon])svgOk(typeof art==="function"?art():art,"money");
 for(const file of ["index.html",...(await modules()).map(f=>"assets/"+f)])assert.doesNotMatch(await read(file),/[◈◆♦⬥]/,file);
});

// ------------------------------------------------------------------ 8 leaderboard
test("the leaderboard is a single Power ranking with separate Adventure scores and no name form",async()=>{
 assert.ok(["لوحة الصدارة","Leaderboard"].includes(boardTitle));
 const code=await read("assets/podium.js");assert.doesNotMatch(code,/"(form|input)"|<input|Save score/);
 for(const file of ["index.html","assets/podium.js","assets/power-menu.js"])assert.doesNotMatch(await read(file),/صدارة الراوندات|Round leaders/,file);
 assert.deepEqual(records({soloBest:12,teamBest:4,onlineBest:9}),{solo:12,team:9});
 assert.deepEqual(records({teamBest:15,onlineBest:9}),{solo:0,team:15});assert.deepEqual(records(null),{solo:0,team:0});
 const board=powerRecord({soloBest:20,teamBest:7,heroes:{warrior:{solo:9,team:7},ninja:{solo:20},nobody:{solo:99}}});
 assert.equal(board.leader.job,"ninja");assert.equal(board.earlier,0);
 assert.deepEqual(powerRecord({soloBest:5,heroes:{}}),{leader:null,earlier:5});
});
test("runs with bots land in the team lane, runs alone in the solo lane",()=>{
 for(const bots of [0,2]){
   const g=challenge(bots,3);finishRound(g);g.advanceRound();
   const lanes=records(g.account.state.gear);
   assert.equal(lanes[bots?"team":"solo"]>=3,true);assert.equal(lanes[bots?"solo":"team"],0);
   g.party?.close();
 }
});

// ------------------------------------------------------------------ 9 power challenge
test("ten rounds run without a stop, then the reward chests open once",()=>{
 const g=challenge();let opened=0,go;g.tierReward=fn=>{opened++;go=fn};
 for(let n=1;n<=10;n++){
   assert.equal(g.wave,n);finishRound(g);const h=g.active();h.pos.set(1.5,0,1);
   g.advanceRound();assert.equal(!!g.reading,n===10,"round "+n);assert.equal(opened,n===10?1:0);
   if(n<10)assert.ok(Math.hypot(g.active().pos.x-1.5,g.active().pos.z-1)<.01,"the hero is not pulled back to the middle");
 }
 const b=bag(g.account.state,"warrior");assert.equal(b.checkpoint,11);assert.equal(waiting(b).left,3);
 assert.equal(go(),true);assert.equal(g.wave,11);assert.equal(go(),false);
});
test("three chests in bronze, silver and gold, two in eclipse, with mixed prizes that are really paid",()=>{
 assert.deepEqual([0,1,2,3].map(pickCount),[3,3,3,2]);
 for(const tier of [0,1,2,3]){
   assert.ok(chestsShown(tier)>pickCount(tier));
   saved.clear();const g=run(),acc=g.account;
   for(let i=0;i<=tier;i++)acc.gear("warrior",{type:"round",wave:(i+1)*10,cleared:true});
   const s=acc.state,b=bag(s,"warrior"),set=b.picks.at(-1);
   assert.equal(set.tier,tier);assert.equal(set.left,pickCount(tier));
   b.picks=[set];const purse=s.coins+s.gems,kinds=new Set();
   for(let i=0;i<pickCount(tier);i++){assert.ok(openPick(s,"warrior",set.id,()=>.4));kinds.add(set.won.at(-1).kind)}
   assert.ok(!openPick(s,"warrior",set.id,()=>.4),"no extra chest");
   assert.ok(kinds.has("gear")||kinds.has("style")||kinds.has("suit"));assert.equal(kinds.size,pickCount(tier));
   assert.ok(s.coins+s.gems>purse,"gold or gems were paid");
 }
});
test("every tier is a clear step up and a squad always meets more than one hero does",()=>{
 for(const n of [11,21,31])for(const key of ["life","hit","speed","bossLife"]){
   assert.ok(spec(n,1)[key]>spec(n-10,1)[key],n+" "+key);assert.ok(spec(n,1)[key]>spec(n-1,1)[key]||key==="bossLife");
 }
 for(const [a,b] of [[1,11],[11,21],[21,31]])assert.ok(spec(b,1).life/spec(a,1).life>=1.15);
 for(let n=1;n<4;n++)for(const key of ["mob","boss","hit","quota"])assert.ok(teamSpec(n)[key]>teamSpec(n-1)[key]);
 const alone=challenge(0,12),squad=challenge(3,12);
 alone.compositionRoll=squad.compositionRoll=()=>.99;
 assert.equal(squad.killGoal,alone.killGoal,"fourteen on every floor");assert.ok(squad.threat(100)>alone.threat(100)*1.2);
 assert.ok(squad.spawnEnemy("swarmer",1,1).maxHp>alone.spawnEnemy("swarmer",1,1).maxHp*2);squad.party.close();
});

// ------------------------------------------------------------------ 10 story mode
test("every story stop has a picture, a short name in both languages and a place in the world",async()=>{
 const source=await read("assets/trail.js"),stops=[...source.matchAll(/\[(\d+),(-?[\d.]+),"([\w-]+)","(\w+)",tr\("([^"]+)"\)\]/g)],{words}=await import("../assets/words.js");
 assert.equal(stops.length,20);
 for(const [,,x,icon,,ar] of stops){
   const eng=words[ar];assert.ok(eng,ar);
   assert.ok(boosts.includes(icon),icon);assert.ok(Math.abs(x)<4.5);assert.match(ar,/[\u0600-\u06ff]/);
   assert.ok(eng.split(" ").length<=3&&ar.split(" ").length<=3,eng);
 }
 for(const wave of [1,2,3,4]){
   assert.equal(guideOf(wave).length,5);
   const g=(saved.clear(),run());for(let i=1;i<wave;i++)g.account.dawnWin(i,"fight");
   g.startRun(false,true,false,wave);const s=g.shard,art=s.art;
   assert.ok(g.scene.children.includes(art.root));assert.ok(art.triangles>6000&&art.triangles<40000,wave+" "+art.triangles);
   let calls=0;art.root.traverse(m=>{if(!m.isMesh)return;calls++;for(const v of m.geometry.attributes.position.array)if(!Number.isFinite(v))assert.fail("bad vertex")});
   assert.ok(calls<60,"draw calls "+calls);
 }
});
test("arrows and a light point at the next stop and the village brightens as the child helps",()=>{
 saved.clear();const g=run();g.startRun(false,true,false,1);
 const s=g.shard,art=s.art,h=g.pilot();h.iFrame=99;tick(g,2);
 const marks=art.root.children.at(-1);assert.ok(marks.visible);
 const arrows=marks.children.filter(m=>m.visible);assert.ok(arrows.length>=4,"path, pillar, arrow and ring");
 const lit=()=>art.layers.reduce((n,l)=>n+l.level,0),before=lit();
 for(let i=0;i<5;i++){h.pos.copy(s.steps[i].p);tick(g,45)}
 assert.ok(lit()>before+2);assert.ok(s.road&&!marks.visible&&art.beam.visible,"the last light gets its moment");
 tick(g,150);assert.ok(!s.road);
});
test("story pictures are valid and can share one page",()=>{
 const all=[1,2,3,4].map(n=>plate(n));all.push(plate(4,"share"));
 all.forEach((svg,i)=>svgOk(svg,"plate "+i));
 svgOk('<svg x="0">'+all.join("")+"</svg>","page");assert.equal(chapters.length,4);
});
test("the old names are gone from every screen",async()=>{
 for(const file of ["index.html",...(await modules()).map(f=>"assets/"+f)])
   assert.doesNotMatch(await read(file),/شظايا الفجر|Dawn shards|Dawn Shards|قصة المسبك|Forge story/,file);
 assert.deepEqual(entries.dawn.slice(2),["طور القصّة"]);assert.equal((await import("../assets/words.js")).words[entries.dawn[2]],"Story Mode");
});

// ------------------------------------------------------------------ 11 menu and closed heroes
test("each home button is one picture and one short name",async()=>{
 const html=await read("index.html"),icons=new Set(),{words}=await import("../assets/words.js"),menu=await read("assets/menu.js");
 for(const [id,[,icon,ar]] of Object.entries(entries)){
   // The English is the form that this very button asks for.
   const form=menu.match(new RegExp('"'+icon+'",tr\\("'+ar+'"(?:,"(\\w+)")?\\)'))?.[1],eng=words[form?ar+"#"+form:ar];assert.ok(eng,id);
   assert.ok(html.includes('id="'+id+'"'),id);svgOk(boost(icon),icon);icons.add(icon);
   assert.match(ar,/[\u0600-\u06ff]/);assert.ok(ar.length<=(id==="open-tree"?17:14)&&eng.length<=(["power-mode","highscores","open-tree"].includes(id)?17:13),id);
 }
 assert.equal(icons.size,Object.keys(entries).length,"no two buttons share a picture");
});
test("every closed hero shows a task, a price, honest progress and a button to a real mode",async()=>{
 const html=await read("index.html");saved.clear();const g=run();
 const closed=["falcon","archer","dragon","shadow","gunner","tayf","wameed","madar","roots","tide","mirror"];
 assert.deepEqual(Object.keys(unlocks).sort(),closed.sort());assert.deepEqual(Object.keys(heroPrice).sort(),closed);
 assert.equal(new Set(closed.map(key=>unlockPlan(g,key).text)).size,11,"eleven different tasks");
 for(const key of closed){
   assert.ok(classes[key]);const plan=unlockPlan(g,key);
   assert.ok(boosts.includes(plan.icon));assert.ok(html.includes('id="'+plan.target+'"'),plan.target);
   assert.deepEqual([plan.kind,plan.goal],heroPrice[key]);assert.ok(plan.have<plan.goal&&!plan.ready,key);assert.equal(plan.price,prices[key]||0);assert.ok(plan.mode&&plan.text);
 }
 g.account.dawnWin(1,"fight");assert.equal(unlockPlan(g,"mirror").have,3);
 g.account.memory(1);assert.equal(unlockPlan(g,"wameed").have,6);assert.ok(unlockPlan(g,"mirror").ready);
});
test("new files are linked, precached and free of paid prompts",async()=>{
 const [worker,html]=await Promise.all([read("sw.js"),read("index.html")]);
 for(const file of ["chest-art.js","chest-pick.js","prizes.js","portraits.js","trail-world.js","quest.js","menu.js","treasure.css","story.css","menu.css"]){
   assert.ok(worker.includes('"./assets/'+file+'"'),file);await access(new URL("../assets/"+file,import.meta.url));
   if(file.endsWith(".css"))assert.ok(html.includes("./assets/"+file),file);
   assert.doesNotMatch(await read("assets/"+file),/checkout|billing|\$\d|USD/i,file);
 }
 assert.ok(Number(worker.match(/PREFIX \+ "(\d+)"/)[1])>=75);
});
