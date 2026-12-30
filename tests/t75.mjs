// Line variety, teammates who announce their ultimates, the three moments of a boss, and pickers that open empty.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {run,tick} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {boastGap,boasts,bossLines,calls,cheers,lineOf,linesOf,lowHealth,shuffler,takesOf,talk} from "../assets/hype.js";
import {clipPath,clipPlayer,clipsOf,heroes,langs,manifest,voiceRank,voiceTurns} from "../assets/voice-clips.js";
const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
const settle=async()=>{for(let i=0;i<150;i++)await Promise.resolve()};
// A repeatable random source.
const seeded=(n=7)=>()=>(n=n*16807%2147483647)/2147483647;

test("every pool is bilingual, short, free of doubles, and every hero has three callouts, three cheers and two hype lines",()=>{
 for(const pool of [calls,cheers,boasts]){
  assert.ok(pool.length>=8);for(const i of [0,1])assert.equal(new Set(pool.map(x=>x[i])).size,pool.length);
  for(const [ar,en] of pool){assert.match(ar,/^[\u0600-\u06ff ]+!$/);assert.match(en,/^[A-Z' ]+!$/);assert.ok(en.length<=16&&ar.length<=16)}
 }
 for(const rows of Object.values(bossLines))for(const [ar,en] of rows){assert.match(ar,/^[\u0600-\u06ff !]+!$/);assert.match(en,/^[A-Z' !]+!$/)}
 for(const job of heroes)assert.deepEqual(["call","cheer","hype","ult"].map(m=>takesOf(job,m)),[3,3,2,1],job);
 assert.ok(bossLines.enter.length>=2&&bossLines.enter.length<=3);
});
test("each line has its own file in both languages, and the worker keeps them all",async()=>{
 const sw=await source("sw.js"),listed=[...sw.matchAll(/"(\.\/assets\/vc-[^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual([...listed].sort(),[...manifest].sort(),"nothing missing, nothing twice, nothing left over");
 assert.equal(clipPath("mage","call","ar"),"./assets/vc-mage-call-ar.mp3");assert.equal(clipPath("mage","call","ar",2),"./assets/vc-mage-call-ar-3.mp3");
 for(const lang of langs)assert.deepEqual(clipsOf("boss",lang).length,7);
});

test("a bag gives every line once before any comes back, and never the same line twice in a row",()=>{
 for(let seed=1;seed<60;seed++){
  const bag=shuffler("ar",seeded(seed));
  for(const [job,mood] of [["mage","call"],["mage","cheer"],["tide","hype"],["boss","enter"],["boss","low"]]){
   const n=takesOf(job,mood),got=Array.from({length:n*8},()=>bag.next(job,mood));
   for(let i=0;i<got.length;i+=n)assert.deepEqual(got.slice(i,i+n).sort(),[...Array(n).keys()],job+mood);
   for(let i=1;i<got.length;i++)assert.notEqual(got[i],got[i-1],job+mood+" "+got);
  }
 }
 const a=shuffler("en",seeded(3)),b=shuffler("en",seeded(3)),draw=s=>Array.from({length:12},()=>s.next("ninja","call"));assert.deepEqual(draw(a),draw(b),"the same random gives the same lines");
 for(const edge of [()=>0,()=>.999999,()=>1]){const s=shuffler("ar",edge);for(let i=0;i<9;i++){const k=s.next("roots","cheer");assert.ok(k>=0&&k<3)}}
});
test("words somebody else just said wait for another turn",()=>{
 const s=shuffler("ar",()=>0),first=lineOf("warrior","call",0),said=linesOf("warrior","call").slice(0,2);
 assert.notEqual(lineOf("warrior","call",s.next("warrior","call",[first])),first);
 assert.equal(shuffler("ar",()=>0).next("warrior","call",linesOf("warrior","call"),true),-1,"strict: better quiet than the same again");
 assert.equal(s.next("warrior","call",said,true),2);
 assert.ok(s.next("warrior","call",linesOf("warrior","call"))>=0,"otherwise words are repeated");
});

const team=(jobs=["warrior","mage","archer","ninja"],bots=true)=>{
 const g=run(jobs[0]),party=new Party(g,partyAPI(g),jobs,0,bots),said=[],boss=[];
 for(const p of party.players)p.hero.hp=p.hero.maxHp=99999;
 g.onHype=x=>said.push({...x,at:g.simClock});g.onBossLine=x=>boss.push({...x,at:g.simClock});
 for(const p of party.players.slice(1))p.controller.tryBot=p.controller.tryUlt;
 // Only the ultimates asked for here are fired.
 const fire=i=>{const c=party.players[i].controller;c.stormT=0;c.ultCharge[0]=100;c.tryBot(0)};
 for(const p of party.players.slice(1))p.controller.tryUlt=()=>{};
 return {g,party,said,boss,fire};
};
const calm=g=>{g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kills=0;g.killGoal=1e9};
test("a teammate the game plays announces an ultimate with a line of their own",()=>{
 const {g,party,said,fire}=team();calm(g);tick(g,2);fire(2);
 assert.equal(g.boast.unit,party.players[2].hero);assert.equal(g.boast.mood,"hype");assert.ok(g.boast.at>=g.simClock+talk.ult-.001,"after the name of the ultimate");
 assert.equal(said.length,0);tick(g,110);assert.equal(said.length,1);assert.equal(said[0].unit,party.players[2].hero);assert.ok(linesOf("archer","hype").flat().includes(said[0].text));
});
test("teammates shout one at a time, with a pause between, and never into the player's own ultimate",()=>{
 const {g,party,said,fire}=team();calm(g);tick(g,2);
 fire(1);const first=g.boast;fire(2);fire(3);assert.equal(g.boast,first,"the others stay quiet");
 tick(g,150);assert.equal(said.length,1);fire(2);assert.equal(g.boast,null,"too soon");
 while(g.simClock<g.nextBoast)tick(g,10);assert.ok(g.simClock>=boastGap);fire(2);assert.equal(g.boast.unit,party.players[2].hero);
 // The player's own ultimate cuts in and the teammate gives up the line.
 g.nextHype=1e9;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);assert.equal(g.boast,null);
 g.nextBoast=0;fire(3);assert.equal(g.boast,null,"nobody talks over the player");tick(g,200);assert.equal(said.length,1);
 g.nextBoast=0;g.floor=0;fire(3);assert.equal(g.boast.unit,party.players[3].hero);party.players[3].hero.alive=false;tick(g,120);assert.equal(said.length,1,"the fallen stay quiet");
});
test("teammates wait while callouts or cheers are still to come",()=>{
 const {g,fire}=team();calm(g);tick(g,2);g.cheerFor(0);assert.equal(g.hypes.length,3);g.floor=0;fire(1);assert.equal(g.boast,null);
});
test("a new fight forgets what was about to be said",()=>{
 const {g,party,fire}=team();calm(g);tick(g,2);fire(1);assert.ok(g.boast);party.close();g.startRun();assert.deepEqual([g.boast,g.faint,g.hypes.length,g.floor,g.bossWarned],[null,null,0,0,false]);
});
test("people in a room are never spoken for",()=>{
 const {g,fire}=team(["warrior","mage"],false);calm(g);tick(g,2);fire(1);assert.equal(g.boast,null);
});

const fight=(job="warrior")=>{const g=run(job),said=[];g.onBossLine=x=>said.push({...x,at:g.simClock});g.active().hp=g.active().maxHp=99999;calm(g);tick(g,2);g.beginBoss();const boss=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);boss.hp=boss.maxHp=1000;return {g,said,boss}};
const moments=said=>said.map(x=>x.moment);
test("a boss laughs once on arrival, is defiant once when nearly beaten, and screams once at the end",()=>{
 const {g,said,boss}=fight();assert.deepEqual(moments(said),["enter"]);
 tick(g,130);boss.hp=1000*lowHealth+5;tick(g,30);assert.deepEqual(moments(said),["enter"],"not yet");
 boss.hp=1000*lowHealth;tick(g,3);assert.deepEqual(moments(said),["enter","low"]);
 boss.hp=900;tick(g,5);boss.hp=100;tick(g,200);assert.deepEqual(moments(said),["enter","low"],"once, even after healing");
 g.kill(boss,g.active());assert.deepEqual(moments(said),["enter","low","fall"]);
 for(const x of said){assert.match(x.text,/^[\u0600-\u06ff !]+$/,"only the language of the page");assert.equal(x.text,lineOf("boss",x.moment,x.take)[0])}
});
test("the next boss has all three moments again, with another laugh",()=>{
 const {g,said,boss}=fight();tick(g,130);boss.hp=200;tick(g,3);g.kill(boss,g.active());
 g.phase="hunt";calm(g);g.beginBoss();assert.ok(said.at(-1).wait>0,"the laugh waits for the scream");assert.notEqual(said.at(-1).take,said[0].take);
 const next=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe");next.hp=next.maxHp=1000;tick(g,300);next.hp=100;tick(g,3);
 assert.deepEqual(moments(said),["enter","low","fall","enter","low"]);
});
test("a boss beaten in one blow never says the low-health line",()=>{
 const {g,said,boss}=fight();boss.hp=10;g.watchBoss(boss);assert.equal(g.faint,boss,"waits for the laugh to end");g.kill(boss,g.active());tick(g,200);assert.deepEqual(moments(said),["enter","fall"]);
});
test("the boss waits for the player's ultimate, and the cheers wait for the scream",()=>{
 const {g,boss,said}=team();calm(g);tick(g,2);g.beginBoss();const e=g.enemies.find(x=>x.enemyKind==="boss"&&x.alive);tick(g,150);
 g.nextHype=1e9;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);g.kill(e,g.active());
 const fall=boss.at(-1);assert.equal(fall.moment,"fall");assert.ok(Math.abs(fall.wait-talk.ult)<.01);
 assert.equal(g.hypes.length,3);for(const h of g.hypes)assert.ok(h.at>=g.simClock+fall.wait+talk.fall);
 tick(g,560);assert.equal(said.filter(x=>x.proud).length,3);
});
test("every realm and every way to fight a boss has the three moments",()=>{
 const seen=new Set();
 for(let wave=1;wave<=14;wave++){
  const g=run(),said=[];g.onBossLine=x=>said.push(x.moment);g.wave=wave;g.applyRound(wave);seen.add(g.realm);g.active().hp=g.active().maxHp=99999;calm(g);g.beginBoss();
  const boss=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe");tick(g,130);boss.hp=boss.maxHp*.1;tick(g,3);g.kill(boss,g.active());assert.deepEqual(said,["enter","low","fall"],g.realm+" "+wave);
 }
 assert.ok(seen.size>=5,[...seen].join());
});
test("a joined screen hears the same three moments from the host's frames",()=>{
 const host=run(),party=new Party(host,partyAPI(host),["warrior","mage"],0),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage"],1),said=[];
 guest.onBossLine=x=>said.push(x.moment);const send=()=>{mate.receive(JSON.parse(JSON.stringify(party.snapshot())));for(let i=0;i<140;i++)mate.render(1/60)};
 send();calm(host);host.beginBoss();send();assert.deepEqual(said,["enter"]);
 const boss=host.enemies.find(e=>e.enemyKind==="boss"&&e.alive);boss.hp=boss.maxHp*.2;send();send();assert.deepEqual(said,["enter","low"]);
 host.kill(boss,host.active());send();assert.deepEqual(said,["enter","low","fall"]);
});

// Everything that is said, with the time it takes: no two turns may touch, whoever speaks.
const turns=g=>{
 const list=[],ult=g.onUltimate,boss=g.onBossLine,speak=g.speak;
 g.onUltimate=u=>{ult(u);if(u.own)list.push({who:"own ult",from:g.simClock,to:g.simClock+talk.ult})};
 g.onBossLine=x=>{boss(x);list.push({who:"boss "+x.moment,from:g.simClock+x.wait,to:g.simClock+x.wait+talk[x.moment]})};
 g.speak=function(x){list.push({who:x.mood,job:x.unit.job,take:x.take,from:g.simClock,to:g.simClock+talk[x.mood]});return speak.call(this,x)};
 return list;
};
const apart=list=>list.slice(1).forEach((x,i)=>assert.ok(x.from>=list[i].to-1e-6,JSON.stringify([list[i],x])));
test("callouts wait for the player's ultimate and for each other",()=>{
 const {g,said}=team();calm(g);tick(g,2);const list=turns(g);g.hypeRandom=()=>0;g.nextHype=0;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);assert.equal(g.hypes.length,2);
 tick(g,600);assert.deepEqual(list.map(x=>x.who),["own ult","call","call"]);apart(list);assert.equal(said.length,2);
});
test("cheers take turns after the scream, and the player's next ultimate pushes the rest back",()=>{
 const {g}=team();calm(g);tick(g,2);g.beginBoss();const e=g.enemies.find(x=>x.enemyKind==="boss"&&x.alive);tick(g,150);const list=turns(g);g.nextHype=1e9;
 g.kill(e,g.active());while(list.length<2)tick(g,1);assert.deepEqual(list.map(x=>x.who),["boss fall","cheer"]);apart(list);
 while(g.simClock<list[1].to)tick(g,1);tick(g,1);g.nextBoast=1e9;g.offerId=null;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);tick(g,560);
 assert.deepEqual(list.slice(-2).map(x=>x.who).filter(x=>x!=="cheer"&&x!=="own ult"),[]);assert.equal(list.filter(x=>x.who==="cheer").length,3);
 const at=list.findIndex(x=>x.who==="own ult");assert.ok(at>0);apart(list.slice(at));
});
test("a nearly beaten boss speaks before callouts that have not begun",()=>{
 const {g}=team();calm(g);tick(g,2);g.beginBoss();const e=g.enemies.find(x=>x.enemyKind==="boss"&&x.alive);e.hp=e.maxHp=1e6;tick(g,150);const list=turns(g);
 g.nextHype=0;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);assert.ok(g.hypes.length);e.hp=1e5;tick(g,400);assert.deepEqual(list.slice(0,2).map(x=>x.who),["own ult","boss low"]);apart(list);
});
test("nobody speaks while the fight is paused, and the turn is kept",()=>{
 const {g,said}=team();calm(g);tick(g,2);g.cheerFor(0);g.floor=0;g.paused=true;for(let i=0;i<200;i++)g.tickHype();assert.equal(said.length,0);g.paused=false;tick(g,400);assert.equal(said.length,3);
});
test("Dragon and Shadow name their ultimate before its first blow, so the scream of a boss it beats is waited for",()=>{
 for(const job of ["dragon","shadow","warrior"]){
  const {g,boss}=fight(job);tick(g,130);const list=turns(g),hero=g.active();
  boss.hp=1;boss.shields=0;hero.yaw=0;g.forward(0,boss.pos);boss.pos.multiplyScalar(1.6).add(hero.pos);
  g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);if(job!=="warrior")assert.equal(g.phase,"celebrate",job+" beats it at once");else tick(g,200);
  assert.equal(list[0].who,"own ult",job);assert.deepEqual(list.map(x=>x.who),["own ult","boss fall"],job);apart(list);
  if(job!=="warrior"){assert.ok(Math.abs(list[1].from-list[0].to)<1e-6);assert.equal(g.activeSlot,0);assert.equal(g.stormT,3)}
 }
});
test("a line that was called off is not used up, so the one before it does not come again",()=>{
 for(let seed=1;seed<30;seed++){
  const {g,party,fire}=team();g.hypeRandom=seeded(seed);calm(g);tick(g,2);g.nextHype=1e9;const list=turns(g),free=()=>{g.nextBoast=g.floor=g.held=0;g.hypes=[]};
  fire(2);tick(g,150);const first=list.find(x=>x.who==="hype").take;
  free();fire(2);const planned=g.boast.take;assert.notEqual(planned,first);g.stormT=0;g.ultCharge[0]=100;g.tryUlt(0);assert.equal(g.boast,null);
  free();fire(2);assert.equal(g.boast.take,planned,"the line nobody heard comes back");tick(g,150);assert.deepEqual(list.filter(x=>x.who==="hype").map(x=>x.take),[first,planned]);party.close();
 }
 const s=shuffler("ar",()=>0),a=s.peek("mage","call");assert.equal(s.peek("mage","call"),a);assert.equal(s.next("mage","call"),a);assert.notEqual(s.peek("mage","call"),a);
});
const joined=()=>{
 const host=run(),party=new Party(host,partyAPI(host),["warrior","mage"],0),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage"],1);guest.onUltimate=()=>{};guest.onBossLine=()=>{};
 const frame=(over={})=>mate.receive({...JSON.parse(JSON.stringify(party.snapshot())),...over}),wait=n=>{for(let i=0;i<n;i++)mate.render(1/60)};
 frame();calm(host);return {host,party,guest,mate,frame,wait,list:turns(guest)};
};
test("one frame ends the bonus boss and brings the next: scream, laugh, then the cheer, and the new boss still has its low line",()=>{
 const {host,guest,frame,wait,list}=joined();guest.bossWarned=true;guest.nextHype=1e9;
 host.beginBoss();frame({events:[["cry",[0,0]]],cheer:[1,1]});assert.deepEqual(list.map(x=>x.who),["boss fall","boss enter"]);assert.equal(guest.bossWarned,false);assert.equal(guest.hypes.length,1);
 wait(420);assert.deepEqual(list.map(x=>x.who),["boss fall","boss enter","cheer"]);apart(list);
 const boss=host.enemies.find(e=>e.enemyKind==="boss"&&e.alive);boss.hp=boss.maxHp*.2;frame({cheer:[1,1]});wait(140);assert.equal(list.at(-1).who,"boss low");apart(list);
});
test("on a joined screen the cheer for a bonus boss waits for its scream",()=>{
 const {frame,wait,list,guest}=joined();guest.nextHype=1e9;frame({events:[["laugh",[0,0]]]});wait(130);frame({events:[["cry",[0,0]]],cheer:[1,1]});wait(200);assert.deepEqual(list.map(x=>x.who),["boss enter","boss fall","cheer"]);apart(list);
});
test("on a joined screen an ultimate that beats the boss in the same frame is heard first",()=>{
 const {host,party,frame,wait,list,guest}=joined();host.beginBoss();frame();wait(140);const boss=host.enemies.find(e=>e.enemyKind==="boss"&&e.alive),c=party.players[1].controller;
 guest.nextHype=1e9;c.ultCharge[0]=100;c.tryUlt(0);host.kill(boss,party.players[1].hero);frame();assert.deepEqual(list.map(x=>x.who),["boss enter","own ult","boss fall"]);apart(list);
});

const desk=(over={})=>{
 const log={starts:[],stops:0,backs:0},audio={currentTime:0,decodeAudioData:async()=>({duration:1,getChannelData:()=>new Float32Array([.9])}),
  createBufferSource:()=>({playbackRate:{},connect:n=>n,start(at){log.starts.push(at)},stop(){log.stops++}}),createGain:()=>({gain:{setTargetAtTime(){}},connect:n=>n,disconnect(){}})};
 const reads=[];return {log,audio,reads,voice:clipPlayer({audio,lang:"en",out:()=>({}),volume:()=>1,allowed:()=>true,duck(){},unduck:()=>log.backs++,get:async f=>{reads.push(f);return "ok"},...over})};
};
test("the boss and every take are played from their own file, in the page's language only",async()=>{
 const {log,reads,voice}=desk();voice.preload(["boss"]);await settle();assert.deepEqual([...reads].sort(),clipsOf("boss","en").sort());assert.ok(reads.every(f=>/-en(-\d)?\.mp3$/.test(f)));
 voice.play("boss","enter",{take:2,delay:.5});assert.deepEqual(log.starts,[.5]);voice.play("mage","hype",{take:1});await settle();assert.equal(reads.at(-1),"./assets/vc-mage-hype-en-2.mp3");
 let drawn=0;for(const [job,mood,take] of [["boss","call",0],["mage","fall",0],["mage","call",9]])voice.play(job,mood,{take,synth:()=>drawn++});assert.equal(drawn,3);
});
test("one group can be cut without the others",async()=>{
 const {log,voice}=desk();voice.preload(["mage"]);await settle();voice.play("mage","ult");voice.play("mage","call",{tag:"team"});voice.stop("team");assert.deepEqual([log.stops,log.backs],[1,0],"the music stays down for the other voice");
 voice.play("ninja","call",{tag:"team"});voice.play("ninja","ult");voice.stop("team");await settle();assert.equal(log.starts.length,3,"a loading shout of that group is forgotten, the other is not");
 voice.stop();assert.deepEqual([log.stops,log.backs],[3,1]);
});

test("the player knows who still speaks, and a planned shout is not late before its moment",async()=>{
 const {log,audio,voice}=desk();assert.equal(voice.busy(),false);
 voice.play("boss","enter",{delay:2});assert.equal(voice.busy(),true,"loading");audio.currentTime=1.5;await settle();assert.deepEqual(log.starts,[2],"read 1.5 s later, still on time");
 audio.currentTime=2.9;assert.equal(voice.busy(),true);audio.currentTime=3.1;assert.equal(voice.busy(),false);
 // A normal shout is dropped after .6 s; the opening laugh may ask for more.
 for(const [late,n] of [[undefined,1],[1.5,2]]){const d=desk();d.voice.play("boss","low",{late});d.audio.currentTime=1;assert.equal(d.voice.busy(),late===1.5);await settle();assert.equal(d.log.starts.length,n-1)}
 // On the fight's clock a long stall of the page does not count, a fight that went on does.
 for(const moved of [.1,2]){let sim=5;const d=desk();d.voice.play("boss","enter",{clock:()=>sim});d.audio.currentTime=4;sim+=moved;await settle();assert.equal(d.log.starts.length,moved<1?1:0)}
});
test("a group can be asked alone, and a shout may bring its own rule for a late file",async()=>{
 const {log,audio,voice}=desk({allowed:()=>false});let open=false;voice.play("boss","fall",{tag:"scream",allowed:()=>open});voice.play("mage","ult");
 assert.deepEqual([voice.waiting("scream"),voice.waiting("team"),voice.busy("scream"),voice.busy("team")],[true,false,true,false]);open=true;await settle();
 assert.deepEqual(log.starts,[0],"only the scream");assert.deepEqual([voice.waiting(),voice.busy("scream"),voice.busy("")],[false,true,false]);audio.currentTime=1.1;assert.equal(voice.busy(),false);
});
test("planned takes are reserved: two teammates with one hero never say the same line one after the other",()=>{
 for(let seed=1;seed<60;seed++){
  const s=shuffler("en",seeded(seed));s.next("mage","cheer");const before=s.next("mage","cheer");
  const a=s.reserve("mage","cheer"),b=s.reserve("mage","cheer");assert.notEqual(a,before);assert.notEqual(a,b);
  // Called off: the first of them comes back first.
  s.release("mage","cheer",b);s.release("mage","cheer",a);assert.equal(s.peek("mage","cheer"),a);
  const got=[before];for(let i=0;i<20;i++){const x=s.reserve("mage","cheer"),y=s.reserve("mage","cheer");if(i%3===0){s.release("mage","cheer",y);s.spend("mage","cheer",x);got.push(x)}else{s.spend("mage","cheer",x);s.spend("mage","cheer",y);got.push(x,y)}}
  for(let i=1;i<got.length;i++)assert.notEqual(got[i],got[i-1],got.join());
 }
 for(let seed=1;seed<25;seed++){
  const {g,said}=team(["warrior","mage","mage","mage"],false);g.hypeRandom=seeded(seed);calm(g);tick(g,2);
  for(let i=0;i<3;i++){g.cheerFor(0);tick(g,330)}assert.equal(said.length,9);said.slice(1).forEach((x,i)=>assert.notEqual(x.text,said[i].text,seed+" "+said.map(x=>x.text)));
 }
});
test("callouts wait behind the low-health line and are then spoken, but not by the fallen",()=>{
 for(const lost of [false,true]){
  const {g,said,boss}=team();calm(g);tick(g,2);g.beginBoss();const e=g.enemies.find(x=>x.enemyKind==="boss"&&x.alive);e.hp=e.maxHp=1e6;tick(g,150);const list=turns(g);
  g.nextBoast=1e9;g.hypeRandom=()=>0;g.nextHype=0;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);const planned=[...g.hypes];assert.equal(planned.length,2);e.hp=1e5;while(boss.at(-1).moment!=="low")tick(g,1);
  assert.deepEqual(g.hypes,planned);if(lost)planned[0].unit.alive=false;tick(g,420);
  assert.deepEqual(said.map(x=>x.text),planned.slice(lost?1:0).map(x=>x.text[0]));assert.deepEqual(list.map(x=>x.who),["own ult","boss low",...said.map(()=>"call")]);apart(list);
 }
});
test("an ultimate during the last scream lets it end, and a new fight or the home screen forgets who was waiting",()=>{
 const {g,boss}=fight();tick(g,130);g.kill(boss,g.active());assert.ok(g.screaming());const end=g.held;tick(g,20);g.offerId=null;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);
 assert.equal(g.lines.length,1);assert.equal(g.lines[0].hero,g.active());assert.ok(Math.abs(g.simClock+g.lines[0].left-end)<1e-6);assert.ok(Math.abs(g.held-end-talk.ult)<1e-6,"nobody else before the shout has ended");
 g.bossSays("enter");assert.deepEqual(g.lines.map(x=>x.moment??"ult"),["ult","enter"]);g.startRun();assert.equal(g.lines.length,0);assert.ok(!g.screaming());
 g.bossSays("fall");g.bossSays("enter");assert.equal(g.lines.length,1);g.backToTitle();assert.equal(g.lines.length,0);
});
test("a boss's laugh is always followed by an order",()=>{
 assert.deepEqual(bossLines.enter.map(x=>x[1]),["HAHAHA! ATTACK!","HAHAHA! CRUSH THEM!","HAHAHA! TO BATTLE!"]);for(const [ar] of bossLines.enter)assert.match(ar,/^هاهاها! (اهجموا|اسحقوهم|إلى المعركة)!$/);
});
test("a room of friends needs a chosen hero",async()=>{
 const rooms=await source("assets/rooms.js");assert.match(rooms,/get\("pick-friends"\)\.disabled = !lead/);assert.match(rooms,/get\("pick-friends"\)\.onclick = \(\) => \{\s*if \(cleared \|\| locked\(game\.discipline\)\) return;/);
});

test("neither picker reads a saved choice, and both start buttons wait for one",async()=>{
 const [picker,rooms,html,words]=await Promise.all(["assets/picker.js","assets/rooms.js","index.html","assets/words.js"].map(source));
 assert.doesNotMatch(picker+rooms,/localStorage[^;\n]*bots|wahaj-(power-)?bots|savedAllies/);
 assert.match(picker,/go\.disabled=!picked/);assert.match(picker,/picked=null;draw\(\);\s*box\.showModal\(\)/);
 const open=rooms.slice(rooms.indexOf("game.pickBots="),rooms.indexOf("picker.showModal()"));assert.match(open,/cleared = true;\s*chosen = \[\];/);
 for(const [file,ar,eng] of [[picker,"اختر بطلك أولاً","Pick your hero first"],[rooms,"والآن اختر حليفاً واحداً على الأقل","Now pick at least one ally"]])assert.ok(file.includes('tr("'+ar+'")')&&words.includes(JSON.stringify(ar)+":"+JSON.stringify(eng)),ar);
 assert.match(html,/id="hero-hint"/);assert.match(html,/id="pick-hint"/);
 const css=await source("assets/picker.css");assert.match(css,/prefers-reduced-motion:reduce\)\{\.pick-hint\{animation:none\}\}/);assert.match(css,/body\.calm \.pick-hint\{animation:none\}/);
});

test("an ultimate in the last scream keeps the laugh of the next boss, in a tower and in a rush",()=>{
 for(const way of ["tower","rush"]){
  const g=run(),said=[];g.onBossLine=x=>said.push(x.moment);g.startRun(false,false,way==="tower",0,way==="rush"?"rush":null);const foe=()=>g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe"),first=foe();
  g.active().hp=g.active().maxHp=99999;tick(g,130);g.kill(first,g.active());for(let i=0;i<300&&(!foe()||foe()===first);i++)tick(g,1);
  assert.ok(foe()&&foe()!==first,way);assert.deepEqual(said,["enter","fall","enter"],way);assert.ok(g.screaming(),way);foe().hp=foe().maxHp=1e6;
  const laugh=g.lines.find(x=>x.moment==="enter");assert.ok(laugh,way);
  // Twice: the second one does not lose it either, and the name of the power is said once.
  for(let i=0;i<2;i++){g.offerId=null;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0)}
  assert.deepEqual(g.lines.map(x=>x.moment??"ult"),["ult","enter"],way);assert.deepEqual([g.lines[1].take,g.lines[1].wave],[laugh.take,laugh.wave]);
  assert.ok(Math.abs(g.lines[1].left-g.lines[0].left-talk.ult)<1e-6,"after the name of the power");assert.ok(Math.abs(g.floor-g.held-talk.enter)<1e-6,"the team waits for the laugh");
  g.active().hp=g.active().maxHp=99999;const order=[];for(let i=0;i<600&&g.lines.length;i++){const next=g.lines[0];tick(g,1);if(g.lines[0]!==next)order.push(next.moment??"ult")}assert.deepEqual(order,["ult","enter"],way);
 }
});
test("a joined screen opens its sound with the frame that goes on, before anybody speaks, and keeps a boss that comes with the pause",()=>{
 const host=run(),api=partyAPI(host),party=new Party(host,api,["warrior","mage"],0),guest=run("mage"),heard=[],own=partyAPI(guest);assert.equal(typeof own.hearing,"function");
 const mate=new Party(guest,{...own,hearing(){heard.push(mate.frozen?"shut":"open");own.hearing()},bossVoice(x){heard.push(x?"fall":"enter");own.bossVoice(x)}},["warrior","mage"],1),send=over=>mate.receive({...JSON.parse(JSON.stringify(party.snapshot())),...over});
 send();calm(host);send({paused:true});heard.length=0;host.beginBoss();send();assert.deepEqual(heard,["open","enter"]);assert.equal(guest.lines.length,0,"said at once");
 for(let i=0;i<140;i++)mate.render(1/60);host.kill(host.enemies.find(e=>e.enemyKind==="boss"&&e.alive),host.active());send({paused:true});
 for(let i=0;i<300;i++)mate.render(1/60);assert.deepEqual(guest.lines.map(x=>x.moment),["fall"],"kept through the pause");send();mate.render(1/60);assert.equal(guest.lines.length,0);assert.ok(guest.screaming());
});
test("results open on time and in silence, also when a scream still waits its turn",()=>{
 const g=run();g.startRun(false,false,false,0,"rush");tick(g,130);
 // The last boss falls right after an ultimate, so its scream waits in line.
 g.wave=4;g.active().hp=g.active().maxHp=99999;g.held=g.simClock+talk.ult;g.kill(g.enemies.find(e=>e.enemyKind==="boss"&&e.alive&&e.team==="foe"),g.active());assert.equal(g.mode,"victory");assert.equal(g.lines.length,1);
 for(let i=0;i<90&&!g.hud.showEnd;i++)tick(g,1);assert.equal(g.hud.showEnd,true);assert.equal(g.lines.length,0,"nothing is left to start behind them");
 for(let i=0;i<200;i++){tick(g,1);assert.equal(g.hud.showEnd,true);assert.equal(g.lines.length,0)}
 g.startRun(false,false,false,0,"rush");tick(g,130);assert.equal(g.hud.showEnd,false,"the next fight starts afresh");
});
test("a defeat calls off every teammate, boast and boss line before its results are shown",()=>{
 const {g,said}=team();calm(g);tick(g,2);let hushed=0;const silence=g.silence;g.silence=function(){hushed++;return silence.call(this)};
 g.cheerFor(0);assert.ok(g.hypes.length);g.boast=g.saying(g.party.players[1].hero,"hype",g.chatter.reserve(g.party.players[1].hero.job,"hype"),g.simClock+9);g.faint={alive:true};
 const before=said.length;g.mode="defeat";g.endDelay=0;g.syncHud();
 assert.equal(g.hud.showEnd,true);assert.deepEqual([g.hypes.length,g.lines.length,g.boast,g.faint,hushed],[0,0,null,null,1]);
 for(let i=0;i<300;i++)tick(g,1);assert.equal(said.length,before);assert.equal(hushed,1,"once, not on every frame");
});
// A stage with one voice per group, that notes who begins and who is cut.
const stage=()=>{
 const on=new Set(),log=[];let turns;
 const hush=tag=>{turns.clear(tag);if(on.delete(tag))log.push("cut "+tag)};
 turns=voiceTurns({sounding:tag=>on.has(tag),hush});
 const say=(tag,name,options)=>turns.ask(tag,()=>{assert.equal(on.size,0,name+" talks over "+[...on]);on.add(tag);log.push(name)},options);
 return {on,log,turns,say,end:tag=>on.delete(tag)};
};
test("a spoken line waits for its equals and betters, and takes the place of lesser ones",()=>{
 const {log,turns,say,end}=stage();
 assert.equal(say("team","cheer"),true);assert.equal(say("team","second cheer"),false);assert.ok(turns.waiting("team"));
 assert.equal(say("boss","laugh"),true,"the boss cuts in");assert.deepEqual(log,["cheer","cut team","laugh"]);assert.equal(turns.waiting(),false,"and the lesser queue goes with it");
 assert.equal(say("team","late cheer"),false);assert.equal(say("boss","low line"),false);assert.equal(say("","ultimate"),true);assert.equal(say("scream","scream"),true);
 assert.equal(say("","second ultimate"),false);assert.equal(say("scream","second scream"),false);turns.tick(.1);assert.equal(log.at(-1),"scream","still speaking");
 end("scream");turns.tick(.1);assert.equal(log.at(-1),"second scream","the more important first");end("scream");turns.tick(.1);assert.equal(log.at(-1),"second ultimate");
});
test("a line that waited too long, or whose moment is over, is given up and told so once",()=>{
 const {log,turns,say,end}=stage();let gone=[];const dropped=name=>({dropped:()=>gone.push(name)});let open=true;
 say("","ultimate");say("team","short",{late:.5,...dropped("short")});say("team","closed",{late:9,allowed:()=>open,...dropped("closed")});say("team","cleared",{late:9,...dropped("cleared")});
 turns.tick(.4);assert.deepEqual(gone,[]);turns.tick(.2);assert.deepEqual(gone,["short"]);
 open=false;end("");turns.clear("boss");turns.tick(.1);assert.deepEqual(gone,["short","closed"]);assert.equal(log.at(-1),"cleared");
 say("team","never",dropped("never"));turns.clear();end("team");turns.tick(.1);assert.deepEqual(gone,["short","closed","never"]);
});
test("whatever is asked in whatever order, two voices are never on together",()=>{
 const random=seeded(11),{on,turns,say,end}=stage(),tags=Object.keys(voiceRank);
 for(let i=0;i<4000;i++){const tag=tags[Math.floor(random()*4)];if(random()<.5)say(tag,tag);else{end(tag);turns.tick(.05)}assert.ok(on.size<=1)}
});
test("every voice of the game passes the one door",async()=>{
 const game=await source("assets/game.js");
 assert.equal(game.match(/voiceClips\(\)\.play\(/g).length,2);assert.equal(game.match(/turns\.ask\([^]{0,12}\(\) => voiceClips\(\)\.play\(/g).length,2);
 assert.equal(game.match(/\bdrawnVoice\(/g).length,2);assert.equal(game.match(/\bbossRoar\(/g).length,2);
});
test("when planned speakers fall, the next one still does not repeat what this hero said last",()=>{
 for(let seed=1;seed<16;seed++)for(const lost of [[0],[1],[0,1]]){
  const {g,said}=team(["warrior","mage","mage","mage"],false);g.hypeRandom=seeded(seed);calm(g);tick(g,2);
  for(let i=0;i<4;i++){g.cheerFor(0);const out=i%2?lost.map(k=>g.hypes[k].unit):[];for(const u of out)u.alive=false;tick(g,330);for(const u of out)u.alive=true}
  assert.equal(said.length,12-2*lost.length);said.slice(1).forEach((x,i)=>assert.notEqual(x.text,said[i].text,seed+" "+said.map(x=>x.text)));for(const x of said)assert.ok(linesOf("mage","cheer").flat().includes(x.text));
 }
 // The plan itself repeats the last take: another is said and the planned one comes back.
 const s=shuffler("en",()=>0),last=s.next("mage","cheer"),plan=[0,1,2].map(()=>s.reserve("mage","cheer")),at=plan.indexOf(last);assert.ok(at>0);for(const x of plan.slice(0,at).reverse())s.release("mage","cheer",x);
 const now=s.spend("mage","cheer",last);assert.notEqual(now,last);assert.notEqual(s.next("mage","cheer"),now);
});
test("teammates of different heroes never repeat each other's cheer, also when their lists are the same",()=>{
 for(const jobs of [["ninja","warrior","watar"],["ninja","warrior","watar","madar"],["mage","warrior","watar","falcon"]])for(let seed=1;seed<16;seed++){
  const {g,said}=team(jobs,false);g.hypeRandom=seeded(seed);calm(g);tick(g,2);
  for(let i=0;i<5;i++){g.cheerFor(0);const out=i===3&&g.hypes[1].unit;if(out)out.alive=false;tick(g,330);if(out)out.alive=true}
  said.slice(1).forEach((x,i)=>assert.notEqual(x.text,said[i].text,seed+" "+said.map(x=>x.text)));
 }
});

test("a late close of the hero picker leaves a reopened one empty",async()=>{
 const card=()=>({dataset:{key:"warrior"},attrs:{},setAttribute(k,v){this.attrs[k]=v},focus(){}}),nodes={},cards=[card()];
 const node=()=>({style:{},children:[],classList:{toggle(){}},append(){},addEventListener(type,f){this["on"+type]=f},close(){this.open=false},showModal(){this.open=true}});
 const old=globalThis.document;globalThis.document={getElementById:id=>nodes[id]??=node(),createElement:node};
 try{
  const {bindSoloPicker}=await import("../assets/picker.js"),game={discipline:"warrior",chooseHero(){},account:{state:{unlocks:{}}}},box=globalThis.document.getElementById("hero-picker");
  nodes.classes={children:cards,firstElementChild:cards[0]};nodes["modes-sheet"]=node();
  bindSoloPicker(game);nodes.start.onclick();box.close();nodes.start.onclick();box.onclose();assert.equal(cards[0].attrs["aria-pressed"],"false","open again: still nobody");
  box.close();box.onclose();assert.equal(cards[0].attrs["aria-pressed"],"true","closed: the hero of the home screen");
 }finally{globalThis.document=old}
});
test("a shout nobody heard is reported once: called off, too late or not allowed, never when it sounds or is drawn",async()=>{
 const {audio,voice}=desk();let n=0;const dropped=()=>n++;
 voice.play("mage","hype",{tag:"team",dropped});voice.stop("boss");assert.equal(n,0);voice.stop("team");assert.equal(n,1);await settle();assert.equal(n,1);
 voice.play("mage","hype",{dropped});voice.stop();assert.equal(n,1,"it had begun");
 voice.play("ninja","hype",{dropped});audio.currentTime=5;assert.equal(voice.busy(),false);assert.equal(n,2,"known as soon as its moment has passed");await settle();assert.equal(n,2);
 const shut=desk({allowed:()=>false});shut.voice.play("mage","ult",{dropped});await settle();assert.equal(n,3);
 const gone=desk({get:async()=>{throw Error("no file")}});let drawn=0;gone.voice.play("mage","ult",{dropped,synth:()=>drawn++});await settle();assert.deepEqual([n,drawn],[3,1]);
});
test("a take that was called off while loading is the next one, and the one heard before it does not come again",()=>{
 for(let seed=1;seed<40;seed++)for(const [job,mood] of [["warrior","hype"],["boss","low"],["mage","cheer"]]){
  const s=shuffler("en",seeded(seed)),heard=[];for(let i=0;i<24;i++){const take=s.next(job,mood);if(i%3===1){s.unsay(job,mood,take);assert.equal(s.peek(job,mood),take)}else heard.push(take)}
  for(let i=1;i<heard.length;i++)assert.notEqual(heard[i],heard[i-1],job+" "+heard);
 }
});
test("an ultimate keeps the laugh of a boss that is still loading, and the low-health line is said after it",()=>{
 // Loading: the line has begun, its file is not there. Hushing it gives the take back, as the player does.
 const loading=g=>{g.bossLoading=()=>{delete g.bossLoading;const x=g.bossLine;g.chatter.unsay("boss",x.moment,x.take);return x}},ult=g=>{g.offerId=null;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0)};
 const {g,said,boss}=fight();boss.hp=boss.maxHp=1e6;const laugh=g.bossLine;assert.equal(laugh.moment,"enter");loading(g);ult(g);
 assert.deepEqual(g.lines.map(x=>[x.moment,x.take,x.wave]),[["enter",laugh.take,laugh.wave]]);assert.ok(Math.abs(g.lines[0].left-talk.ult)<1e-6);assert.ok(Math.abs(g.floor-g.simClock-talk.ult-talk.enter)<1e-6);
 g.bossLine=null;tick(g,240);assert.equal(g.lines.length,0);assert.equal(g.bossLine.moment,"enter","said after the power");assert.deepEqual(moments(said),["enter"]);
 boss.hp=1e5;while(said.length<2)tick(g,1);const low=said[1].take;loading(g);ult(g);assert.equal(g.bossWarned,false);tick(g,240);assert.deepEqual(moments(said),["enter","low","low"]);assert.equal(said[2].take,low);
 ult(g);tick(g,240);assert.equal(said.length,3,"one that was heard is not said again");
});
test("a teammate does not repeat the words of the one just before, even when only their own last line is left",()=>{
 const s=shuffler("en",()=>0),words=(job,take)=>lineOf(job,"hype",take),same=boasts[0],full=boasts[3];
 let take=s.next("warrior","hype");while(words("warrior",take)!==full)take=s.next("warrior","hype");
 assert.equal(words("warrior",s.spend("warrior","hype",s.reserve("warrior","hype"),same)),full);
});
