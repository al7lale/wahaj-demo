// First lessons, Guardian Book, blessings, kind streaks, boss sounds, first-person aim, old saves and English text, without a browser.
import test from "node:test";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {readFile} from "node:fs/promises";
import {version,cleanOptions,guestProfile,resetGuest} from "../assets/guest-save.js";
import {wantsGuide} from "../assets/guide.js";
import {createCoach,lessons,softHit} from "../assets/coach.js";
import {blessings,blessAttack,blessCrit,blessSpeed,cleanBlessings,drawBlessings,dueAfter,mostStacks,takeBlessing,wantsCards} from "../assets/blessings.js";
import {bookKey,bossFace,bossIds,guardianBook,pagesFrom,pagesOf,parseBook,weekDots} from "../assets/guardian-book.js";
import {cues,pitchOf,playCue} from "../assets/boss-cues.js";
import {inSight,lookAngle,sight} from "../assets/aim.js";
import {claim,claimedDays,claimGift,daily,nextDay} from "../assets/journey.js";
import {available,profile} from "../assets/progression.js";
import {classes,readProgress,saveProgress} from "../assets/embers.js";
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

test("release 1.4.0 is one number everywhere, with every new file on the device and no permission",async()=>{
 const [pack,gradle,sw,html,policy,xml]=await Promise.all(["package.json","android/build.gradle","sw.js","index.html","PRIVACY_1_6_DRAFT.html","android/src/main/AndroidManifest.xml"].map(source));
 assert.equal(version,"1.4.0");assert.equal(JSON.parse(pack).version,version);assert.match(gradle,/versionCode 9\b/);assert.match(sw,/CACHE = PREFIX \+ "140"/);assert.ok(policy.includes(version));
 for(const f of ["aim.js","boss-cues.js","blessings.js","coach.js","guardian-book.js","guardian.css"])assert.ok(sw.includes('"./assets/'+f+'"'),f);
 assert.match(html,/assets\/guardian\.css/);assert.doesNotMatch(xml,/uses-permission/);
});

test("a save of 1.3.0 keeps every hero, coin, gift and choice, and never meets the first lessons",()=>{
 const s=device(old()),before=new Map(s.m),guest=guestProfile(s),account=profile(s,()=>20101),state=readProgress(s);
 assert.equal(guest.guide,true);assert.equal(guest.name,"Salem");assert.deepEqual(guest.best("solo"),{round:9,kills:120});
 assert.equal(wantsGuide(q(""),guest),false,"a returning player starts on the menu");
 assert.deepEqual([account.state.coins,account.state.gems,account.state.peak,account.state.cleared,account.state.weapon],[735,42,6,2,2]);
 const g={account,gunnerUnlocked:true};for(const job of ["archer","tide","gunner","warrior"])assert.ok(available(g,job),job);assert.ok(!available(g,"dragon"));
 assert.equal(account.mastery("mage").rank,2);
 assert.deepEqual([state.points,state.streak,state.unlocked,state.suit,state.secret,state.levels.heart],[19,5,2,1,true,2]);assert.equal(daily(state,20101).streak,6);
 for(const k of ["wahaj-expedition-v1","wahaj-ii-embers","wahaj-forge-v1","wahaj-best"])assert.equal(s.getItem(k),before.get(k),k+" is untouched by reading");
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
 const files=["index.html","assets/game.js","assets/lobby.js","assets/locale.js","assets/tuning.js"];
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
