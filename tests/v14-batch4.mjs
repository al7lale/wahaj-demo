// First lessons, Guardian Book, blessings, kind streaks, boss sounds, first-person aim, old saves and English text, without a browser.
import test from "node:test";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {readFile} from "node:fs/promises";
import {version,cleanOptions,guestProfile,resetGuest} from "../assets/guest-save.js";
import {wantsGuide} from "../assets/guide.js";
import {createCoach,lessonKey,lessons,shelter,softHit} from "../assets/coach.js";
import {blessings,blessAttack,blessCrit,blessSpeed,cleanBlessings,drawBlessings,dueAfter,mostStacks,takeBlessing,wantsCards} from "../assets/blessings.js";
import {bindBook,bookKey,bossFace,bossIds,guardianBook,pagesFrom,pagesOf,parseBook,provenRound,weekDots} from "../assets/guardian-book.js";
import {cues,pitchOf,playCue} from "../assets/boss-cues.js";
import {halfView,inSight,lookAngle,onScreen,sight} from "../assets/aim.js";
import {claim,claimedDays,claimGift,daily,nextDay} from "../assets/journey.js";
import {available,profile} from "../assets/progression.js";
import {classes,readProgress,saveProgress} from "../assets/embers.js";
import {castSecond} from "../assets/second.js";
import {pausable} from "../assets/music.js";
import {keyLabel,tuningDefaults} from "../assets/tuning.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {run,saved,tick} from "./harness.mjs";
const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
const device=(entries=[])=>{const m=new Map(entries);return {m,get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>void m.set(k,String(v)),removeItem:k=>void m.delete(k)}};
const q=t=>new URLSearchParams(t);

// What a player of the last release has on the device.
const old=()=>[
 ["wahaj-expedition-v1",JSON.stringify({version:1,coins:735,gems:42,daily:{},unlocks:{archer:true,tide:true},chapter:3,floor:7,cleared:2,memories:3,peak:6,weapon:2,skill:1,mastery:{mage:{rank:2,xp:15}}})],
 ["wahaj-ii-embers",JSON.stringify({unlocked:2,suit:1,lastDay:20100,streak:5,points:19,secret:true,levels:{heart:2,edge:1,bond:0,forge:0,echo:1}})],
 ["wahaj-best",JSON.stringify({round:9,kills:120})],
 ["wahaj-forge-v1","won"],
 ["wahaj-ii-options",JSON.stringify({splatter:true,music:false,voices:false,quality:"high",cap:60,exposure:120,joystick:110,"fps-toggle":true})],
 ["wahaj-profile",JSON.stringify({name:"Salem"})]
];

test("release 1.4.6-playtest is one number everywhere, with every new file on the device and no permission",async()=>{
 const [pack,gradle,sw,html,policy,xml]=await Promise.all(["package.json","android/build.gradle","sw.js","index.html","PRIVACY_1_6_DRAFT.html","android/src/main/AndroidManifest.xml"].map(source));
 assert.equal(version,"1.4.6-playtest");assert.equal(JSON.parse(pack).version,version);assert.match(gradle,/versionCode 15\b/);assert.match(sw,/CACHE = PREFIX \+ "1426"/);assert.ok(policy.includes(version));
 for(const f of ["aim.js","boss-cues.js","blessings.js","coach.js","guardian-book.js","guardian.css"])assert.ok(sw.includes('"./assets/'+f+'"'),f);
 assert.match(html,/assets\/guardian\.css/);assert.doesNotMatch(xml,/uses-permission/);
});

test("a save of 1.3.0 keeps every hero, coin, gift and choice, and never meets the first lessons",()=>{
 const s=device(old()),before=new Map(s.m),guest=guestProfile(s),account=profile(s,()=>20101),state=readProgress(s);
 assert.equal(guest.guide,true);assert.equal(guest.name,"Salem");assert.deepEqual(guest.best("solo"),{round:9,kills:120});
 assert.equal(wantsGuide(q(""),guest),false,"a returning player starts on the menu");
 assert.deepEqual([account.state.coins,account.state.gems,account.state.peak,account.state.cleared,account.state.weapon],[735,42,6,2,2]);
 const g={account};for(const job of ["archer","tide","gunner","warrior"])assert.ok(available(g,job),job);assert.ok(!available(g,"dragon"));
 assert.equal(account.mastery("mage").rank,2);
 assert.deepEqual([state.points,state.streak,state.unlocked,state.suit,state.secret,state.levels.heart],[19,5,2,1,true,2]);assert.equal(daily(state,20101).streak,6);
 // The wallet is added once at the first start. Everything that was in the record stays in it.
 const kept=JSON.parse(s.getItem("wahaj-expedition-v1"));for(const [k,v] of Object.entries(JSON.parse(before.get("wahaj-expedition-v1"))))if(k!=="unlocks")assert.deepEqual(kept[k],v,k);
 for(const k of ["wahaj-ii-embers","wahaj-forge-v1","wahaj-best"])assert.equal(s.getItem(k),before.get(k),k+" is untouched by reading");
 // The first change after the update writes a record that still holds everything.
 assert.ok(account.buy("shadow",350));assert.ok(saveProgress(state)!==false);
 const again=profile(s,()=>20101).state;assert.deepEqual([again.coins,again.unlocks.archer,again.unlocks.shadow,again.peak],[385,true,true,6]);
});
test("any trace of an earlier game counts as a returning player, an empty device does not",()=>{
 for(const [k,v] of old().slice(0,4))assert.equal(guestProfile(device([[k,v]])).guide,true,k);
 const fresh=guestProfile(device());assert.equal(fresh.guide,false);assert.equal(wantsGuide(q(""),fresh),true);
 fresh.finishGuide();assert.equal(wantsGuide(q(""),fresh),false,"skipped or finished: never again by itself");
});
test("old settings are kept without the retired one",()=>{
 const saved=JSON.parse(old().find(([k])=>k==="wahaj-ii-options")[1]),clean=cleanOptions(saved);
 assert.deepEqual(clean,{music:false,voices:false,quality:"high",cap:60,exposure:120,joystick:110,"fps-toggle":true});
 for(const odd of [null,undefined,[1],"x",3])assert.deepEqual(cleanOptions(odd),{});
});
test("the blood option is gone from the page, the code and both languages",async()=>{
 const files=["index.html","assets/game.js","assets/lobby.js","assets/locale.js","assets/words.js","assets/tuning.js"];
 for(const f of files)assert.doesNotMatch(await source(f),/splatter|droplets|رذاذ دم|[Ss]tylized blood/,f);
 const html=await source("index.html");for(const id of ["music","motion","spirit","voices","fps-toggle","quality"])assert.ok(html.includes('id="'+id+'"'),id);
});

test("one missed day costs nothing and a long break only steps back a little",()=>{
 const at=(streak,gap)=>daily({streak,lastDay:1000},1000+gap).streak;
 assert.equal(at(4,1),5);assert.equal(at(4,2),5,"the grace day");assert.equal(at(4,3),4);assert.equal(at(4,4),3);assert.equal(at(4,60),1);
 assert.equal(at(6,3),6,"a week in progress never slips past its own last prize");
 for(let streak=0;streak<40;streak++)for(let gap=1;gap<30;gap++){
  const next=nextDay(streak,gap-1);assert.ok(next>=1&&next<=streak+1);
  assert.ok(next>=streak+1-(streak%7),"a finished week is never taken back");
  if(streak&&streak%7===0)assert.equal((next-1)%7,0,"and its big prize is never paid twice");
 }
 assert.equal(claimedDays({streak:5,lastDay:1000},1002),5);assert.equal(daily({streak:0,lastDay:0},1000).streak,1);
 const s={streak:3,lastDay:1000,points:0};assert.ok(claim(s,1002));assert.deepEqual([s.streak,s.lastDay],[4,1002]);assert.ok(!claim(s,1002));assert.ok(!claim(s,1001),"a clock set back pays nothing");
});
test("the week survives the device and lights one sun per gift",()=>{
 const s=device();let day=500;const clock=()=>day,account=profile(s,clock),state=readProgress(s),save=x=>{s.setItem("wahaj-ii-embers",JSON.stringify(x));return true};
 for(const [at,want] of [[500,1],[501,2],[503,3],[504,4]]){day=at;assert.ok(claimGift(state,account,save,day,()=>true));assert.equal(readProgress(s).streak,want,"day "+at)}
 assert.deepEqual(weekDots(readProgress(s),504),["got","got","got","got","","",""]);assert.deepEqual(weekDots(readProgress(s),506),["got","got","got","got","today","",""]);
});

const boss=(body,master)=>({originBoss:body,master});
test("the book holds every hero and boss and remembers meeting, beating and playing",()=>{
 const jobs=Object.keys(classes),s=device(),book=guardianBook(s,jobs);
 assert.equal(bossIds.length,12);assert.deepEqual(book.totals(()=>false),{heroes:0,allHeroes:jobs.length,bosses:0,allBosses:12});
 assert.ok(book.meet(boss(3,1)));assert.deepEqual([book.count("met","g3"),book.count("met","m1"),book.count("beat","g3")],[1,1,0]);
 book.beat(boss(3,1));book.beat(boss(3,null));book.play("mage");assert.equal(book.play("nobody"),false);
 const again=guardianBook(s,jobs);assert.deepEqual([again.count("beat","g3"),again.count("beat","m1"),again.count("played","mage")],[2,1,1]);
 assert.equal(again.totals(j=>j==="mage").bosses,2);assert.equal(again.totals(j=>j==="mage").heroes,1);
 assert.deepEqual(pagesOf({originBoss:2,master:1,prize:true}),[],"a bonus guest is not a boss");assert.deepEqual(pagesOf({originBoss:2,master:3,spire:{}}),["g2"],"a tower boss is not the master it borrows from");
});
test("two tabs never lose a page, and a broken or refused book never stops the game",()=>{
 const jobs=Object.keys(classes),s=device(),a=guardianBook(s,jobs),b=guardianBook(s,jobs);
 a.beat(boss(0));b.beat(boss(1));const all=guardianBook(s,jobs);assert.deepEqual([all.count("beat","g0"),all.count("beat","g1")],[1,1]);
 for(const raw of ["{","null","[]",'{"v":2}'])assert.equal(parseBook(raw,jobs),null,raw);
 assert.deepEqual(parseBook('{"v":1,"met":{"g0":-2,"x":4,"g1":"3"},"beat":{"g2":2},"played":{"mage":1.5}}',jobs),{v:1,met:{g2:2},beat:{g2:2},played:{}});
 const shut={getItem(){throw Error("no")},setItem(){throw Error("full")}},c=guardianBook(shut,jobs);assert.equal(c.beat(boss(4)),false);assert.equal(c.count("beat","g4"),1,"kept until the page closes");
});
test("a player from 1.3.0 opens a book that already knows the old victories",()=>{
 const p=pagesFrom({round:9,peak:6,cleared:2,jobs:["mage"]});
 assert.deepEqual(["m0","m1","m2","m3"].map(k=>p.beat[k]),[1,1,1,1]);assert.ok(Object.keys(p.beat).filter(k=>k[0]==="g").length>=2);assert.equal(p.played.mage,1);
 assert.deepEqual(pagesFrom({}),{v:1,met:{},beat:{},played:{}});assert.deepEqual(Object.keys(pagesFrom({round:2}).beat),["m0"]);
 const s=device(),jobs=Object.keys(classes);guardianBook(s,jobs,()=>({round:3}));guardianBook(s,jobs,()=>({round:30}));assert.equal(guardianBook(s,jobs).totals().bosses,2,"filled in once only");
});
test("a real fight writes the book, and a reset clears it",()=>{
 saved.clear();const s=device(),g=run();g.book=guardianBook(s,Object.keys(classes));
 g.startRun();g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"),id="g"+b.originBoss;
 assert.deepEqual([g.book.count("played","warrior"),g.book.count("met",id),g.book.count("met","m0"),g.book.count("beat",id)],[1,1,1,0]);
 g.kill(b,g.active());assert.deepEqual([g.book.count("beat",id),g.book.count("beat","m0")],[1,1]);
 g.startPractice("mage");assert.equal(g.book.count("played","mage"),0,"practice is not a page");
 resetGuest(s);assert.equal(s.getItem(bookKey),null);
});
test("every boss has a face of its own",()=>{
 const kits=["pauldrons","runes","wind","halo","ice","crescent","sun","wings"].map(kit=>({kit,body:"#112233",trim:"#445566",glow:"#778899"}));
 const art=bossIds.map(id=>bossFace(id,kits).replace(/data-boss="[^"]+"/,""));assert.equal(new Set(art).size,12);for(const a of art)assert.doesNotMatch(a,/undefined|NaN/);
});

test("three different gifts after rounds 1, 3 and every fourth from there",()=>{
 assert.deepEqual(Array.from({length:16},(_,i)=>i).filter(dueAfter),[1,3,7,11,15]);
 const all=new Set();
 for(let seed=0;seed<60;seed++){const three=drawBlessings(seed,1);assert.equal(new Set(three).size,3);assert.deepEqual(drawBlessings(seed,1),three);three.forEach(k=>all.add(k))}
 assert.equal(all.size,Object.keys(blessings).length);
 const full=Object.fromEntries(["attack","life"].map(k=>[k,mostStacks]));for(let i=0;i<20;i++)assert.ok(drawBlessings(i,3,full).every(k=>!full[k]));
 assert.deepEqual(drawBlessings(1,3,{...full,crit:mostStacks}),[]);
 assert.deepEqual(cleanBlessings({attack:2,life:99,crit:-1,speed:1.5,evil:3}),{attack:2,life:mostStacks});
});
const clear=g=>{for(const e of g.enemies)e.alive=false;g.phase="celebrate";g.celebrateT=.01};
test("without a screen nobody waits for a choice",()=>{
 saved.clear();const g=run();clear(g);tick(g,3);assert.equal(g.wave,2);assert.equal(g.blessDue,0);assert.ok(!g.reading);const t=g.simClock;tick(g,5);assert.ok(g.simClock>t);
 assert.equal(wantsCards(q(""),true),false);assert.equal(wantsCards(q("bless"),true),true);assert.equal(wantsCards(q(""),false),true);
});
test("the fight stops for the choice, one gift is taken once, and it is kept with the run",()=>{
 saved.clear();const g=run();let offered=null,told=null;g.pickBlessing=l=>{offered=l;g.reading=true};g.onBlessed=id=>{told=id};
 clear(g);tick(g,3);assert.equal(offered.length,3);const frozen=g.simClock;tick(g,30);assert.equal(g.simClock,frozen);
 // Closing the game here must not cost the gift.
 const later=run();later.pickBlessing=l=>{later.again=l};assert.ok(later.resumeRun());assert.deepEqual(later.again,offered);
 const life=g.active().maxHp;g.reading=false;assert.ok(takeBlessing(g,"life"));assert.equal(told,"life");assert.equal(g.active().maxHp,Math.round(life*1.2));assert.equal(g.active().hp,g.active().maxHp);
 assert.equal(takeBlessing(g,"attack"),false,"one gift per round");tick(g,5);assert.ok(g.simClock>frozen);
 const back=run();back.pickBlessing=()=>assert.fail("already taken");assert.ok(back.resumeRun());assert.deepEqual(back.blessed,{life:1});assert.equal(back.active().maxHp,g.active().maxHp);
 back.startRun();assert.deepEqual(back.blessed,{});assert.equal(back.active().maxHp,life,"a new run starts clean");
});
test("each gift does what its card says, in solo adventures only",()=>{
 saved.clear();const g=run();assert.deepEqual([blessAttack(g),blessCrit(g),blessSpeed(g)],[1,0,1]);
 g.blessed={attack:2,crit:1,speed:1,shield:2};assert.deepEqual([blessAttack(g),blessCrit(g),blessSpeed(g)],[1.3,.08,1.08]);
 const hurt=on=>{const h=run();h.critChance=()=>0;h.blessed=on?{shield:2}:{};const a=h.active();a.iFrame=0;const hp=a.hp;h.damage(a,40,{x:3,z:0},0,0,0,0,a.accent);return hp-a.hp};
 assert.ok(hurt(true)<hurt(false));
 const hit=on=>{const h=run();h.critChance=()=>-1;h.blessed=on?{attack:3}:{};const f=h.spawnEnemy("brute",1,1);f.hp=f.maxHp=9999;h.damage(f,100,h.active().pos,0,0,0,0,f.accent,null,true,true);return 9999-f.hp};
 assert.ok(hit(true)>hit(false)*1.15);
 const wait=on=>{const h=run();h.enemies.forEach(e=>e.alive=false);h.blessed=on?{speed:4}:{};h.active().cd=3;tick(h,30);return h.active().cd};assert.ok(wait(true)<wait(false));
 const p=run();p.blessed={attack:4};new Party(p,partyAPI(p),["warrior","mage"],0,true);assert.equal(blessAttack(p),1);
});

const held={x:0,y:0,ult:-1};
test("four lessons are learned by doing them, in a fight that never stops",()=>{
 saved.clear();const g=run(),log=[],coach=createCoach(g,(event,lesson)=>log.push(event+":"+(lesson?.id??"")));
 assert.deepEqual(lessons.map(l=>l.id),["move","attack","dodge","ult"]);
 const play=(n,input=held)=>{for(let i=0;i<n;i++){tick(g,1,input);g.active().hp=Math.max(g.active().hp,50);coach.tick()}};
 coach.arm();play(2);assert.equal(coach.lesson,"move");assert.ok(g.coaching);play(30);assert.equal(coach.lesson,"move","standing still teaches nothing");
 play(60,{...held,x:1});assert.equal(coach.lesson,"attack");
 for(let i=0;i<8&&coach.lesson==="attack";i++){play(1,{...held,light:true});play(25)}assert.equal(coach.lesson,"dodge");
 // A hero who was just hit cannot dodge for a moment, so press again as a player would.
 for(let i=0;i<8&&coach.lesson==="dodge";i++){play(1,{...held,dodge:true});play(20)}assert.equal(coach.lesson,"ult");assert.equal(g.ultCharge[0],100,"the ultimate is ready for the lesson");
 play(30);play(1,{...held,ult:0});play(5);assert.ok(!coach.active);assert.ok(!g.coaching);assert.deepEqual(log,["lesson:move","lesson:attack","lesson:dodge","lesson:ult","done:"]);
});
test("skip, leaving and other modes end the lessons at once",()=>{
 saved.clear();const g=run(),coach=createCoach(g);
 coach.start();coach.skip();assert.ok(!coach.active&&!g.coaching);tick(g,3);coach.tick();assert.ok(!coach.active);
 coach.start();g.backToTitle();coach.tick();assert.ok(!g.coaching);
 coach.arm();g.startRun(false,false,true);coach.tick();assert.ok(!coach.active,"never in the tower");g.startRun();coach.tick();assert.ok(!coach.active,"and not saved up for later");
 coach.start();g.wave=2;coach.tick();assert.ok(!coach.active);
});
test("a learner is hit softly and never beaten",()=>{
 const h={hp:100,maxHp:100},g={coaching:true,pilot:()=>h};assert.equal(softHit(g,h,10),4);h.hp=36;assert.equal(softHit(g,h,50),1);h.hp=30;assert.equal(softHit(g,h,50),0);
 assert.equal(softHit(g,{},50),50);g.coaching=false;assert.equal(softHit(g,h,50),50);
 saved.clear();const f=run();f.coaching=true;const a=f.active();for(let i=0;i<60;i++){a.iFrame=0;f.damage(a,60,{x:2,z:0},0,0,0,0,a.accent)}assert.ok(a.alive&&a.hp>=a.maxHp*.34);
});

const foe=(x,z,more={})=>({alive:true,team:"foe",pos:{x,z},radius:.5,...more});
test("first person aims where the camera looks",()=>{
 const p={x:0,z:0};
 for(const yaw of [0,.8,2.5,-2,Math.PI]){
  const a=lookAngle(yaw),at=(turn,d)=>foe(Math.sin(a+turn)*d,Math.cos(a+turn)*d);
  assert.ok(Math.abs(Math.sin(a)+Math.sin(yaw))<1e-9&&Math.abs(Math.cos(a)+Math.cos(yaw))<1e-9);
  const ahead=at(0,6),behind=at(Math.PI,1.5),side=at(Math.PI/2,2);
  assert.equal(inSight([behind,side,ahead],p,10,yaw),ahead);assert.equal(inSight([behind,side],p,10,yaw),null);assert.equal(inSight([ahead],p,5,yaw),null,"range still counts");
  const edge=at(.8,4);assert.equal(inSight([edge,at(.05,5)],p,10,yaw)===edge,false,"the middle of the view wins");
 }
 const look=lookAngle(0),x=Math.sin(look)*3,z=Math.cos(look)*3;
 for(const bad of [{alive:false},{team:"ally"},{shields:2},{buried:true}])assert.equal(inSight([foe(x,z,bad)],p,10,0),null);assert.ok(sight>.7&&sight<1.2);
});
test("in a real fight only the local player's first-person hero uses the view",()=>{
 saved.clear();const g=run("mage"),h=g.active();g.enemies.forEach(e=>e.alive=false);h.pos.set(0,0,0);
 const near=g.spawnEnemy("swarmer",0,2),far=g.spawnEnemy("swarmer",0,-6);near.pos.set(0,0,2);far.pos.set(0,0,-6);
 g.viewYaw=0;assert.equal(g.foeFor(h,10),near,"third person: the nearest, as before");g.aimAssist(h,.05,false);assert.ok(Math.cos(h.yaw)>.99);
 g.viewFirst=true;assert.equal(g.foeFor(h,10),far);g.aimAssist(h,.05,false);assert.ok(Math.cos(h.yaw)<-.99);
 const shots=g.projectiles.length;g.throwMissile(h,{range:10,dmg:5,knock:0,power:0},0);assert.ok(g.projectiles[shots].vel.z<0);
 far.alive=false;h.yaw=0;g.aimAssist(h,.05,false);assert.ok(Math.cos(h.yaw)<-.99,"nobody in view: straight ahead");g.throwMissile(h,{range:10,dmg:5,knock:0,power:0},0);assert.ok(g.projectiles.at(-1).vel.z<0);
 const party=new Party(g,partyAPI(g),["mage","ninja"],0,true),mate=party.players[1];assert.ok(g.looks(party.players[0].hero));
 assert.ok(!mate.controller.looks(mate.hero),"a bot beside a first-person player aims as always");g.authoritative=true;assert.ok(!g.looks(h));
});

test("each heavy attack has its own warning and silence never breaks a fight",()=>{
 const play=kind=>{const out=[];assert.ok(playCue(kind,1,{ready:()=>true,tone:(...a)=>out.push(a),noise:(...a)=>out.push(a)}));return JSON.stringify(out)};
 const kinds=Object.keys(cues);assert.deepEqual(kinds.sort(),["area","cast","cleave","leap","line","rage","ring","seals"].sort());assert.equal(new Set(kinds.map(play)).size,kinds.length);
 for(const list of Object.values(cues))for(const c of list){const level=c[0]==="tone"?c[5]:c[5];assert.ok(level>0&&level<=.3);assert.ok(c.at(-1)<.6)}
 assert.equal(playCue("rage",1,{ready:()=>false,tone:()=>assert.fail("muted"),noise:()=>assert.fail("muted")}),false);
 assert.equal(playCue("rage",1,{ready:()=>true,tone(){throw Error("context closed")},noise(){}}),false);assert.equal(playCue("constructor",1,{}),false);assert.equal(playCue("ring",1,{}),false);
 assert.equal(new Set([0,1,2,3,4,5,6,7].map(n=>pitchOf({originBoss:n}))).size,8);assert.ok(pitchOf({})>0);
});
test("the boss itself asks for the right warning, also in its last 15%",()=>{
 saved.clear();const g=run();g.beginBoss();const b=g.enemies.find(u=>u.enemyKind==="boss"),heard=[];g.clampAll();
 for(let i=0;i<40;i++){g.simClock+=1;b.ai="chase";g.startBossAttack(b,g.active());assert.equal(g.cue.kind,b.attack);heard.push(g.cue.kind);g.cancelThreats(b.uid)}assert.ok(new Set(heard).size>=3);
 g.simClock+=1;g.warnArea(b,b.pos,1,1,5);assert.equal(g.cue.kind,"area");g.simClock+=1;g.warnLine(b,b.pos,g.active().pos.clone().setX(4),1,1,5);assert.equal(g.cue.kind,"line");
 g.cue=null;b.hp=b.maxHp*.16;g.tickEnrage(b);assert.equal(g.cue,null);b.hp=b.maxHp*.15;g.tickEnrage(b);assert.equal(g.cue.kind,"rage");
 g.cue=null;const m=g.spawnEnemy("swarmer",2,2);g.warnArea(m,m.pos,1,1,3);assert.equal(g.cue,null,"ordinary monsters keep the small sound");
});

test("the pause card starts with five big buttons",async()=>{
 const [html,game]=await Promise.all(["index.html","assets/game.js"].map(source)),card=html.slice(html.indexOf('class="pause-main"')),row=card.slice(0,card.indexOf("</div>"));
 assert.deepEqual([...row.matchAll(/<button id="([\w-]+)"/g)].map(m=>m[1]),["resume","pause-sound","pause-voice","restart","retitle"]);
 assert.match(game,/if \(held\) \{ hushVoices\(\)/);assert.match(game,/s\.paused !== held\) \{\s*held = s\.paused;\s*e\.releaseAll\(\)/);
});
test("a paused run stands still and goes on exactly where it was",()=>{
 saved.clear();const g=run();tick(g,20);g.paused=true;const was=[g.simClock,g.fightTime,g.active().pos.x,g.ultCharge[0]];tick(g,120,{...held,x:1,light:true});
 assert.deepEqual([g.simClock,g.fightTime,g.active().pos.x,g.ultCharge[0]],was);g.paused=false;tick(g,10);assert.ok(g.simClock>was[0]);
});

test("a whole journey in English shows no Arabic letter",async()=>{
 const out=await new Promise((ok,no)=>execFile(process.execPath,[new URL("english-run.mjs",import.meta.url).pathname.replace(/^\/(\w:)/,"$1")],{timeout:60000},(e,text)=>e?no(e):ok(JSON.parse(text))));
 assert.ok(out.seen>250,"really looked: "+out.seen);assert.deepEqual(out.leaks,[]);
});
test("the Arabic page mixes in no English label",async()=>{
 const html=await source("index.html");assert.doesNotMatch(html,/· (Camera|Ultra|Retry)</);assert.doesNotMatch(await source("assets/tuning.js"),/"[^"]*[ء-ي][^"]* · [A-Z][a-z]+/);
});

// ---- Review round: one test for each finding ----
const english=(code)=>new Promise((ok,no)=>execFile(process.execPath,["--input-type=module","-e",'globalThis.document={documentElement:{dataset:{startLanguage:"en"}}};'+code],{cwd:new URL("..",import.meta.url).pathname.replace(/^\/(\w:)/,"$1"),timeout:60000},(e,text)=>e?no(e):ok(JSON.parse(text))));
const lane=(g,...places)=>{g.fillMobs=()=>{};g.enemies.forEach(e=>e.alive=false);const h=g.active();h.pos.set(0,0,0);h.vel.set(0,0,0);h.anim="idle";return places.map(([x,z,kind="brute"])=>{const f=g.spawnEnemy(kind,x,z);f.pos.set(x,0,z);f.hp=f.maxHp=9999;f.shields=0;return f})};
const hurt=f=>f.hp<f.maxHp;

test("P1-01 the soft hits of the lessons end with the run and with the clock",()=>{
 saved.clear();
 const pain=g=>{const h=g.pilot();h.hp=h.maxHp*.36;h.iFrame=0;return softHit(g,h,200)};
 for(const [name,leave] of Object.entries({
  home:g=>g.backToTitle(),restart:g=>g.startRun(),tower:g=>g.startRun(false,false,true),story:g=>g.startRun(false,true,false,1),
  practice:g=>g.startPractice("warrior"),resume:g=>{g.wave=2;g.saveCheckpoint();assert.ok(g.resumeRun())}
 })){
  const g=run(),coach=createCoach(g);coach.start();assert.ok(pain(g)<200,name);
  leave(g);assert.equal(g.coaching,false,name+": at once, before the next tick");assert.ok(!coach.active,name);if(g.active())assert.equal(pain(g),200,name);
 }
 // Lessons asked for on the way out are forgotten; lessons asked for just before a run still begin with it.
 const g=run(),coach=createCoach(g);coach.arm();g.backToTitle();g.startRun();coach.tick();assert.ok(!coach.active);
 coach.arm();g.startRun();coach.tick();assert.ok(coach.active&&g.coaching);
 // The player may learn slowly, the protection does not wait.
 g.fightTime=g.coachUntil-.01;coach.tick();assert.ok(pain(g)<200);g.fightTime=g.coachUntil;assert.equal(pain(g),200,"exactly on time, whoever looks first");
 coach.tick();assert.equal(g.coaching,false);assert.equal(coach.lesson,"move","the lesson itself stays");assert.ok(shelter>=30&&shelter<=120);
});
test("P2-01 a guest record without the guide mark still belongs to an old player",()=>{
 const record=more=>{const s=device();guestProfile(s);const key=[...s.m.keys()].find(k=>{try{return JSON.parse(s.m.get(k)).ref}catch{}}),data={...JSON.parse(s.m.get(key)),guide:false,...more};for(const [k,v] of [...s.m])if(v.includes(data.ref))s.m.set(k,JSON.stringify(data));return s};
 assert.equal(guestProfile(record()).guide,false,"a new guest who only opened the page");
 for(const more of [{solo:{round:3,kills:9}},{team:{round:2,kills:0}},{solo:{round:0,kills:4}}]){const guest=guestProfile(record(more));assert.equal(guest.guide,true,JSON.stringify(more));assert.equal(wantsGuide(q(""),guest),false)}
 for(const [k,v] of old().slice(0,4)){const s=record();s.setItem(k,v);assert.equal(wantsGuide(q(""),guestProfile(s)),false,k);assert.equal(guestProfile(s).guide,true,"and it is written down")}
});
test("P2-02 a push is not a step: only the stick finishes the first lesson",()=>{
 saved.clear();const g=run(),coach=createCoach(g);g.fillMobs=()=>{};g.enemies.forEach(e=>e.alive=false);coach.start();coach.tick();
 const h=g.active(),from=h.pos.clone();
 for(let i=0;i<90;i++){h.vel.x=9;h.iFrame=1;tick(g,1);coach.tick()}
 assert.ok(h.pos.distanceTo(from)>1.6,"really pushed: "+h.pos.distanceTo(from));assert.equal(coach.lesson,"move");
 // Holding the stick against a wall is not a step either.
 for(let i=0;i<90;i++){const x=h.pos.x,z=h.pos.z;tick(g,1,{...held,x:1});h.pos.x=x;h.pos.z=z;coach.tick()}assert.equal(coach.lesson,"move");
 for(let i=0;i<90&&coach.lesson==="move";i++){tick(g,1,{...held,x:-1});coach.tick()}assert.equal(coach.lesson,"attack");
});
test("P2-03 the lessons and the guide show the player's own keys",async()=>{
 const by=id=>lessons.find(l=>l.id===id),mine={...tuningDefaults,attackKey:"KeyX",dodgeKey:"KeyL",ultimateKey:"KeyH",skillKey:"KeyR"};
 assert.deepEqual(lessons.map(l=>lessonKey(l)),["WASD","J","K","Q"]);assert.deepEqual(lessons.map(l=>lessonKey(l,mine)),["WASD","X","L","H"]);
 mine.attackKey="KeyZ";assert.equal(lessonKey(by("attack"),mine),"Z","read when it is shown");assert.equal(keyLabel(mine,"skillKey"),"R");assert.equal(keyLabel({},"skillKey"),"E");
 const [game,guide]=await Promise.all(["assets/game.js","assets/guide.js"].map(source));
 assert.match(game,/bindCoach\(a,[^\n]+,preferences\)/);assert.match(game,/bindGuide\(a[\s\S]{0,900}?,preferences\);/);assert.match(guide,/keyLabel\(keys,"attackKey"\)[\s\S]+keyLabel\(keys,"skillKey"\)/);
});
test("P2-04 not one frame of the fight runs behind the gift window",()=>{
 saved.clear();const g=run();let shown=0;g.pickBlessing=()=>{shown++;g.reading=true};clear(g);
 const h=g.active();g.buf="light";g.bufT=.3;const at=[h.pos.x,h.pos.z];let fought=0;const old=g.fillMobs;g.fillMobs=function(...a){if(g.reading)fought++;return old?.apply(this,a)};
 let clock=null;const pick=g.pickBlessing;g.pickBlessing=l=>{pick(l);clock=[g.simClock,g.fightTime]};
 tick(g,2,{...held,light:true,x:1});assert.equal(shown,1);assert.deepEqual([g.simClock,g.fightTime],clock,"the opening frame stops too");assert.equal(fought,0);
 assert.deepEqual([g.buf,g.bufT],[null,0]);g.buf="skill";g.bufT=.3;tick(g,20,{...held,light:true,x:1});assert.deepEqual([g.simClock,g.buf,g.bufT],[clock[0],null,0]);
 assert.ok(!h.swing);g.reading=false;takeBlessing(g,"life");tick(g,3);assert.ok(!g.active().swing,"nothing lands when it closes");assert.ok(g.simClock>clock[0]);
});
test("P2-05 a friend made in peace is met, not beaten",()=>{
 for(const peace of [true,false]){
  saved.clear();const g=run();g.book=guardianBook(device(),Object.keys(classes));g.account.dawnWin(1);g.startRun(false,true,false,2);if(!g.enemies.some(u=>u.enemyKind==="boss"))g.beginBoss();
  const b=g.enemies.find(u=>u.enemyKind==="boss");assert.ok(b&&g.shard);g.shard.peace=peace;g.recruitBoss(b);
  for(const id of pagesOf(b)){assert.equal(g.book.count("beat",id),peace?0:1,id+" peace="+peace);assert.ok(g.book.count("met",id)>=1,id)}
 }
 const beat=(...a)=>Object.keys(pagesFrom(...a).beat).sort();
 assert.deepEqual(beat({cleared:1}),[],"the first duel can be left out");assert.deepEqual(beat({cleared:2}),[],"nobody knows");assert.deepEqual(beat({cleared:2,fought:true}),["g5","m1"]);
 assert.deepEqual(beat({cleared:3,fought:true}),["g5","m1"],"the third too");assert.deepEqual(beat({cleared:4,fought:false}),["g3","m3"]);
 // The shared best round proves nothing the other modes could have reached.
 assert.equal(provenRound({best:9,others:[7,3]}),9);assert.equal(provenRound({best:9,others:[12]}),0);assert.equal(provenRound({best:4}),0);assert.equal(provenRound({best:9,others:[12],saved:5}),5);assert.equal(provenRound(),0);
});
const duo=()=>{
 saved.clear();const host=run("warrior"),guest=run("mage"),jobs=["warrior","mage"],lead=new Party(host,partyAPI(host),jobs,0),mate=new Party(guest,partyAPI(guest),jobs,1);
 for(const p of lead.players)p.hero.hp=p.hero.maxHp=99999;guest.book=guardianBook(device(),Object.keys(classes));
 const pack=()=>JSON.parse(JSON.stringify(lead.snapshot()));return {host,guest,lead,mate,pack,send:()=>mate.receive(pack())};
};
test("P2-06 a joined player gets the page for the boss the team beat, once",()=>{
 const {host,guest,mate,pack,send}=duo();send();host.beginBoss();send();const b=host.enemies.find(u=>u.enemyKind==="boss"),id="g"+b.originBoss,n=()=>guest.book.count("beat",id);
 assert.equal(n(),0);host.kill(b,host.active());const frame=pack();assert.equal(frame.fallen.n,1);
 mate.receive(frame);assert.equal(n(),1);mate.receive(frame);send();assert.equal(n(),1,"the same news twice is one victory");
 if(Number.isInteger(b.master))assert.equal(guest.book.count("beat","m"+b.master),1);
 // Someone who joins later was not there, and nonsense from the wire changes nothing.
 const late=duo();late.mate.receive(frame);assert.equal(late.guest.book.count("beat",id),0);
 for(const bad of [undefined,null,{n:"9",list:[]},{n:9,list:"x"},{n:9,list:Array(50).fill([9,0,0])},{n:3,list:[[2,99,77],"x",[NaN,1,1]]}])mate.receive({...pack(),fallen:bad});
 assert.equal(n(),1);assert.equal(guest.party.fallen.n,0,"a guest sends no news of its own");
});
test("P2-07 a stale tab never writes a book into a new guest's device",()=>{
 const s=device(),jobs=Object.keys(classes),guest=guestProfile(s),book=guardianBook(s,jobs,()=>({}),()=>guest.current);
 assert.equal(guest.current,true);assert.ok(book.beat(boss(1)));assert.ok(s.getItem(bookKey));
 resetGuest(s);assert.equal(guest.current,false);assert.equal(book.beat(boss(2)),false);assert.equal(s.getItem(bookKey),null,"not brought back");
 const next=guestProfile(s),fresh=guardianBook(s,jobs,()=>({}),()=>next.current);fresh.beat(boss(4));const raw=s.getItem(bookKey);
 assert.equal(guest.current,false);assert.equal(book.beat(boss(2)),false);assert.equal(s.getItem(bookKey),raw,"and never mixed into another");assert.equal(book.count("beat","g4"),0);
});
test("P2-08 Falcon and Wameed strike the foe in view first and nobody behind",()=>{
 saved.clear();
 for(const job of ["falcon","wameed"]){
  const g=run(job),h=g.active(),[behind,ahead,side]=lane(g,[0,2],[0,-4.5],[1,-5]);h.yaw=0;g.viewYaw=0;h.secondCd=0;
  g.viewFirst=true;assert.ok(castSecond(g,h),job);assert.ok(hurt(ahead),job);assert.ok(hurt(side),job+" goes on to the next one in view");assert.ok(!hurt(behind),job+" leaves the one behind alone");assert.ok(Math.cos(h.yaw)<-.9);
  const c=run(job),me=c.active(),[near]=lane(c,[0,2],[0,-4.5]);c.viewYaw=0;me.secondCd=0;assert.ok(castSecond(c,me));assert.ok(hurt(near),job+": the other cameras are as before");
  const none=run(job),alone=none.active(),[back]=lane(none,[0,2]);none.viewYaw=0;none.viewFirst=true;alone.secondCd=0;assert.equal(castSecond(none,alone),false,job+" keeps its charge");assert.ok(!hurt(back));
 }
 // The first art of Falcon leaps the same way.
 const g=run("falcon"),h=g.active(),[behind,ahead]=lane(g,[0,2],[0,-4]);g.viewYaw=0;g.viewFirst=true;h.yaw=0;h.cd=0;tick(g,1,{...held,skill:true});
 for(let i=0;i<40;i++){for(const f of [behind,ahead])f.vel.set(0,0,0);tick(g,1)}assert.ok(hurt(ahead));assert.ok(!hurt(behind));
 // A foe that no strike may hit is never the aim.
 const w=run("wameed"),me=w.active(),[a,b]=lane(w,[0,-3],[.5,-5]);a.shields=2;w.viewYaw=0;w.viewFirst=true;me.secondCd=0;assert.ok(castSecond(w,me));assert.ok(!hurt(a));assert.ok(hurt(b));
});
test("P2-09 aim help ends at the edge of the screen, and an empty view still shoots straight",()=>{
 const wide=halfView(75,16/9),tall=halfView(75,9/19.5);assert.ok(wide>.85&&tall<.4);
 const g=run("mage"),h=g.active(),[foe1]=lane(g,[Math.sin(Math.PI+.7)*8,Math.cos(Math.PI+.7)*8]);g.viewYaw=0;g.viewFirst=true;
 g.viewHalf=wide;assert.equal(g.foeFor(h,12),foe1);assert.ok(g.sees(h,foe1));g.viewHalf=tall;assert.equal(g.foeFor(h,12),null,"off a narrow phone screen");assert.ok(!g.sees(h,foe1));
 g.viewHalf=3;assert.ok(g.viewReach()<=sight);assert.ok(!onScreen(foe(0,3),{x:0,z:0},0,sight));
 // The body still faces elsewhere: the shot follows the eyes.
 for(const yaw of [0,1.1,-2.4]){
  foe1.alive=false;g.viewYaw=yaw;h.yaw=lookAngle(yaw)+2;g.throwMissile(h,{range:10,dmg:5,knock:0,power:0},0);const v=g.projectiles.at(-1).vel,to=lookAngle(yaw);
  assert.ok((v.x*Math.sin(to)+v.z*Math.cos(to))/Math.hypot(v.x,v.z)>.99);
 }
 g.viewFirst=false;h.yaw=1;g.throwMissile(h,{range:10,dmg:5,knock:0,power:0},0);const v=g.projectiles.at(-1).vel;assert.ok((v.x*Math.sin(1)+v.z*Math.cos(1))/Math.hypot(v.x,v.z)>.99,"other cameras: where the body faces");
});
test("P2-10 a joined player hears each heavy attack of the boss once",()=>{
 const {host,guest,mate,pack,send}=duo(),heard=[];host.beginBoss();const b=host.enemies.find(u=>u.enemyKind==="boss");send();
 const cue=guest.bossCue;guest.bossCue=function(who,kind){heard.push([who.originBoss,kind]);return cue.call(this,who,kind)};
 host.simClock+=1;host.bossCue(b,"leap");const frame=pack();mate.receive(frame);mate.receive(frame);send();assert.deepEqual(heard,[[b.originBoss,"leap"]]);assert.equal(guest.cue.kind,"leap");
 // A lost frame loses nothing while the warning is fresh. An old one is not played late.
 host.simClock+=1;host.bossCue(b,"ring");host.simClock+=.2;host.bossCue(b,"line");send();assert.deepEqual(heard.slice(1).map(x=>x[1]),["ring","line"]);
 host.simClock+=1;host.bossCue(b,"cast");host.simClock+=3;send();assert.equal(heard.length,3);
 host.simClock+=1;host.bossCue(b,"rage");send();assert.equal(heard.length,3,"rage already sounds from the boss's own state");
 for(const list of [[[99,"constructor",1]],[[99,"leap",44]],[[99,7,1]],"x"])mate.receive({...pack(),cues:{n:99,list}});assert.equal(heard.length,3);
 assert.equal(playCue("leap",1,{ready:()=>false,tone:()=>assert.fail("muted"),noise:()=>assert.fail("muted")}),false);
});
test("P2-10 the replicated cue asks the same mute switch",async()=>{
 const game=await source("assets/game.js"),body=game.slice(game.indexOf("  bossCue(b,kind){"));assert.match(body.slice(0,body.indexOf("\n  }")),/ready:\(\)=>!!nn&&!!Xn&&!Ti&&/);
});
test("P2-11 pause silences the fight and leaves the menu its clicks",async()=>{
 let now=0;const made=[],node=()=>{const n={off:0,gain:{value:1,to:null,cancelScheduledValues(){},setTargetAtTime(v){this.to=v}},disconnect(){this.off++}};made.push(n);return n};
 const p=pausable({now:()=>now,bus:node}),first=p.out();assert.equal(p.out(),first);p.hold(false);assert.equal(first.off,0);
 p.hold(true);assert.ok(p.held);assert.equal(first.gain.to,0);assert.equal(p.out(),first,"what starts during the pause is silent too");
 p.hold(false);assert.equal(first.off,1,"the tail of an old roar does not return");const next=p.out();assert.notEqual(next,first);assert.equal(next.gain.value,1);
 const quiet=pausable({now:()=>0,bus:node});quiet.hold(true);assert.equal(quiet.out().gain.value,0);
 const game=await source("assets/game.js");
 assert.match(game,/score\(a\);\s*fightBus\.hold\(halted\(a\)\)/);assert.match(game,/u\.releaseAll\(\);\s*fightBus\.hold\(halted\(a\)\);\s*nn\?\.suspend/);
 assert.match(game,/ui\(\) \{\s*menuTone\(/);assert.match(game,/const menuTone = [^\n]+ Xn\);/);assert.match(game,/bindChests\(a,pageTone,Mr\)/);
 assert.doesNotMatch(game,/(mouth|out)\.connect\(Xn\)/,"no voice goes round the bus");
});
test("P2-12 a look at the lessons and a drawn label cost no new objects",async()=>{
 const text=await source("assets/coach.js"),from=text.indexOf("const passed="),rules=text.slice(from,text.indexOf("  attack(h)",from));assert.doesNotMatch(rules.replace(/^const passed=\{/,""),/[=(,:]\s*\{|\bnew\b|\[|=>/);
 const loop=text.slice(text.indexOf("  tick(){"),text.indexOf("// Light hits"));assert.doesNotMatch(loop.replace("tick(){",""),/=>|\bnew\b|[=(,:]\s*[{[]|\.\.\./);
 const out=await english('const {tr}=await import("./assets/locale.js");const list=["الجولة 7 · نار","الزعيم: سلطان الكثبان","الجولة 1"];const first=list.map(tr);let n=0;const split=String.prototype.split,replace=String.prototype.replace;String.prototype.split=function(...a){n++;return split.apply(this,a)};String.prototype.replace=function(...a){n++;return replace.apply(this,a)};for(let i=0;i<1000;i++)list.forEach(tr);const same=list.every((t,i)=>tr(t)===first[i]);const work=n;for(let i=0;i<5000;i++)tr("الجولة "+i);console.log(JSON.stringify({first,same,work,after:tr("الجولة 4999")}))');
 assert.equal(out.work,0);assert.ok(out.same);assert.equal(out.first[2],"Round 1");assert.equal(out.after,"Round 4999","a full list starts over");
});
test("P3-01 the message after wearing a gift is one language",async()=>{
 const out=await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(["تم التجهيز · شاهد الزي في ساحة التدريب","شفاء الفريق بعد الجولة 5","عافية كاملة"].map(tr)))');
 for(const t of out)assert.doesNotMatch(t,/[\u0600-\u06ff]/);assert.match(out[0],/^Equipped · /);assert.deepEqual(out.slice(1),["Team heals after round 5","Full health"]);
});
test("P3-02 timers are Arabic, and a reward carries no language to a joined screen",()=>{
 saved.clear();const g=run();g.trial={id:"rush",time:12.7,damage:3};g.syncHud();assert.match(g.hud.waveLabel,/ · 12 ث$/);assert.match(g.hud.endSub,/ · 12 ث · ♥ −3/);assert.doesNotMatch(g.hud.waveLabel+g.hud.endSub,/\ds\b/);
 const {host,guest,mate,pack}=duo();host.equipLegend("fire",3);host.syncHud();const f=pack();assert.deepEqual([f.banner.kicker,f.banner.big,f.banner.sub],["","",""]);assert.deepEqual(f.banner.reward,["legend","fire",3]);
 mate.receive(f);guest.syncHud();assert.equal(guest.hud.banner.kicker,guest.legendTitle({element:"fire",tier:3}));assert.equal(guest.hud.banner.big,"تم التجهيز");
 mate.receive({...f,banner:{...f.banner,reward:["legend","<b>",99]}});assert.equal(guest.bannerK,"");
 host.banner("أ","ب","ج",1);host.syncHud();assert.equal(host.hud.banner.reward,undefined,"an ordinary banner is not a reward");
 // What the round banner says reaches the wire in the shared language.
 for(let w=2;w<12;w++)assert.doesNotMatch(host.modName(w)||"",/[A-Za-z]/);
});
test("P3-03 the open book follows a purchase at once",async()=>{
 const had=Object.getOwnPropertyDescriptor(globalThis,"document");
 try{
  const bosses=Array.from({length:8},(_,i)=>({kit:["pauldrons","runes","wind","halo","ice","crescent","sun","wings"][i],name:"b"+i,body:"#112233",trim:"#445566",glow:"#778899"}));
  (await import("./dom.mjs")).page();
  const s=device([["wahaj-expedition-v1",JSON.stringify({version:1,coins:900,gems:0,daily:{},unlocks:{}})]]),g={account:profile(s,()=>20101),progress:readProgress(s)};
  bindBook(g,{classes,bosses,storage:s});document.getElementById("open-book").click();const box=document.getElementById("guardian-book");assert.ok(box.open);
  document.querySelectorAll("#book-tabs button")[1].click();const list=document.getElementById("book-list"),card=()=>list.children.find(c=>c.dataset.id==="shadow"),total=()=>document.querySelectorAll("#book-tabs strong")[1].textContent;
  const before=total();assert.ok(card().classList.contains("shut"));list.scrollTop=77;assert.ok(g.account.buy("shadow",350));g.paintBook();
  assert.ok(card().classList.contains("open"),"the card opens");assert.notEqual(total(),before);assert.equal(list.scrollTop,77,"and the page stays where it was");
 }finally{if(had)Object.defineProperty(globalThis,"document",had);else delete globalThis.document}
});
