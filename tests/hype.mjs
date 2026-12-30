// Ultimate announcements, team callouts, hero voices and the cheer for a beaten boss.
import test from "node:test";
import assert from "node:assert/strict";
import {run,tick,idle} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {classes} from "../assets/embers.js";
import {answers,boastGap,callGap,calls,cast,cheers,impacts,linesOf,lineOf,praise,voiceNotes,women} from "../assets/hype.js";
import {partyAPI} from "../assets/game.js";

// Record the announcements and the bubbles here.
const watch=(g,vfx=g.vfx)=>{
 const shown=[],texts=[];g.onUltimate=u=>shown.push(u);g.onHype=t=>texts.push(t);
 // A callout is never a number over the arena.
 g.vfx=new Proxy({spawnText:(p,text,cls)=>assert.ok(!String(cls).includes("hype"))},{get:(o,k)=>k in o?o[k]:vfx[k],set:(o,k,v)=>{vfx[k]=v;return true}});
 return {shown,texts};
};
const ready=g=>{g.ultCharge[0]=100;g.stormT=0;g.active().hp=g.active().maxHp=99999};
const team=()=>{
 const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","archer","ninja"],0,true);
 g.account.state.unlocks.archer=true; // only heroes the player owns can be taken over
 for(const p of party.players)p.hero.hp=p.hero.maxHp=99999;
 return {g,party,...watch(g)};
};
const hype=t=>t.filter(x=>!x.proud),wins=t=>t.filter(x=>x.proud);

test("one ultimate is announced once, and never when it is refused",()=>{
 const g=run("mage"),{shown,texts}=watch(g);
 g.ultCharge[0]=40;g.tryUlt(0);assert.equal(shown.length,0,"not charged");
 ready(g);g.bannerT=1.5;g.bannerB="round";g.tryUlt(0);
 assert.deepEqual([shown.length,shown[0].own,shown[0].job,shown[0].kind,shown[0].native],[1,true,"mage",classes.mage.ult,true]);assert.ok(shown[0].name);
 assert.equal(g.bannerB,"round","the running banner is not replaced");assert.ok(g.cutT>.7&&g.cutT<1);
 g.tryUlt(0);tick(g,120);assert.equal(shown.length,1,"damage waves announce nothing");
 assert.equal(hype(texts).length,0,"nobody to answer alone");
 g.active().alive=false;ready(g);g.tryUlt(0);assert.equal(shown.length,1);
});
test("a waiting banner keeps its full time under the strip",()=>{
 const g=run();ready(g);g.tryUlt(0);g.banner=()=>{};g.bannerT=1;const before=g.bannerT;tick(g,30);assert.equal(g.bannerT,before);tick(g,40);assert.ok(g.bannerT<before);
});
test("teammates answer the player once per gap, over their own heads, and a bot's ultimate moves neither the strip nor the callouts",()=>{
 const {g,party,shown,texts}=team();
 // No boss may arrive in between: teammates make way for it.
 g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kills=0;g.killGoal=1e9;
 ready(g);g.tryUlt(0);assert.equal(hype(texts).length,0,"answers are staggered");
 g.hypeRandom=()=>0;g.nextBoast=1e9;tick(g,400);const first=hype(texts).length;assert.ok(first>=1&&first<=2);
 for(const t of hype(texts)){assert.ok(t.unit!==g.active()&&party.players.some(p=>p.hero===t.unit));assert.ok(calls.some(c=>c.includes(t.text)))}
 const own=()=>shown.filter(u=>u.own).length;assert.equal(own(),1);
 g.nextHype=g.simClock+5;ready(g);g.tryUlt(0);tick(g,90);assert.equal(hype(texts).length,first,"quiet inside the gap");assert.equal(own(),2);
 g.nextHype=g.nextBoast=0;g.floor=g.simClock;const n=shown.length,bot=party.players[2].controller,cut=g.cutT;
 bot.stormT=0;bot.ultCharge[0]=100;bot.tryUlt(0);
 assert.equal(shown.length,n+1);assert.deepEqual([shown[n].own,shown[n].index,shown[n].job],[false,2,"archer"]);assert.equal(g.cutT,cut);assert.equal(g.hypes.length,0);
 for(const p of party.players.slice(1))p.hero.alive=false;
 ready(g);g.nextHype=0;g.tryUlt(0);assert.equal(g.hypes.length,0,"the fallen stay quiet");
});
test("on a joined screen the storm in the host's frames announces each ultimate once",()=>{
 const {g,party}=team(),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage","archer","ninja"],1),seen=watch(guest);
 const send=()=>mate.receive(JSON.parse(JSON.stringify(party.snapshot())));
 send();assert.equal(seen.shown.length,0);
 ready(g);g.tryUlt(0);send();send();
 const c=party.players[1].controller;c.ultCharge[0]=100;c.tryUlt(0);send();send();
 assert.deepEqual(seen.shown.map(u=>[u.own,u.index,u.job]),[[false,0,"warrior"],[true,1,"mage"]]);
});
const beaten=(g,by)=>{g.beginBoss();const boss=g.enemies.find(u=>u.enemyKind==="boss");for(const u of g.enemies)if(u!==boss)u.alive=false;boss.hp=1;by(boss)};
const finish=(g,by,source)=>beaten(g,boss=>{for(let i=0;i<40&&boss.hp>0&&g.phase!=="celebrate";i++)by.damage(boss,99999,source.pos,0,0,3,0,source.accent,null,true,true)});
test("teammates cheer a boss beaten by the player, each with the line they were recorded with",()=>{
 const {g,party,texts}=team();
 finish(g,g,g.active());assert.deepEqual(g.bossKill,{index:0,human:true});
 assert.equal(wins(texts).length,0,"the cheers are staggered");assert.equal(g.hypes.length,3);assert.ok(g.hypes.every(h=>h.at>=g.floor));tick(g,480);
 const seen=wins(texts);assert.equal(seen.length,3);for(const t of seen)assert.ok(linesOf(t.unit.job,"cheer").flat().includes(t.text));assert.equal(new Set(seen.map(t=>t.text)).size,3,"three different words");assert.equal(new Set(seen.map(t=>t.unit)).size,3);
 for(const t of seen){assert.ok(t.unit!==g.active()&&party.players.some(p=>p.hero===t.unit),"never the player's own hero");assert.ok(cheers.some(c=>c.includes(t.text)))}
});
test("only the living cheer",()=>{
 const {g,party,texts}=team();party.players[1].hero.alive=party.players[3].hero.alive=false;for(const p of party.players)p.rescued=true;
 g.beginBoss();g.kill(g.enemies.find(u=>u.enemyKind==="boss"),g.active());assert.equal(g.hypes.length,1);assert.equal(g.hypes[0].unit,party.players[2].hero);
});
test("nobody cheers when a bot, a spirit or the arena finishes the boss",()=>{
 for(const who of [1,2,3]){
  const {g,party,texts}=team(),{hero,controller}=party.players[who];
  finish(g,controller,hero);assert.deepEqual(g.bossKill,{index:who,human:false});assert.equal(g.hypes.length,0);tick(g,190);assert.equal(wins(texts).length,0);
 }
 const {g,texts}=team();g.beginBoss();g.kill(g.enemies.find(u=>u.enemyKind==="boss"),null);tick(g,190);assert.equal(wins(texts).length,0);assert.equal(g.bossKill.human,false);
});
test("a boss beaten by the bot the player is steering counts as the player's",()=>{
 const {g,party,texts}=team();g.active().alive=false;party.players[0].rescued=true;assert.ok(party.take(2));
 finish(g,party.lead.controller,party.lead.hero);assert.deepEqual(g.bossKill,{index:2,human:true});
 assert.ok(g.hypes.length>=2&&g.hypes.every(h=>h.unit!==party.players[2].hero));tick(g,480);assert.ok(wins(texts).length>=2);
});
test("alone there is no team to cheer, and a joined screen hears the host's cheer once",()=>{
 const g=run(),{texts}=watch(g);g.beginBoss();g.kill(g.enemies.find(u=>u.enemyKind==="boss"),g.active());tick(g,190);assert.equal(wins(texts).length,0);
 const host=team(),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage","archer","ninja"],1);
 const send=()=>mate.receive(JSON.parse(JSON.stringify(host.party.snapshot())));
 send();host.g.beginBoss();host.g.kill(host.g.enemies.find(u=>u.enemyKind==="boss"),host.g.active());send();
 assert.equal(guest.hypes.length,3);assert.ok(guest.hypes.every(h=>h.unit!==mate.players[0].hero));guest.hypes=[];send();assert.equal(guest.hypes.length,0);
});
test("every hero has a voice of their own in every mood, inside the range of a small speaker",()=>{
 const seen=new Set();
 for(const job of Object.keys(classes)){
  assert.ok(cast[job],job);seen.add(JSON.stringify(cast[job]));
  for(const mood of ["ult","call","cheer","hype"])for(const girl of [false,true]){
   const notes=voiceNotes(job,mood,girl);assert.ok(notes.length);
   for(const n of notes){assert.ok(n.from>=80&&n.peak<1000&&n.to>60&&n.level<=.73&&n.time>.05&&n.over>1&&n.shine>0,job);assert.ok(n.mouth.every(f=>f>200&&f<4000),job)}
   assert.ok(notes.at(-1).at+notes.at(-1).time<1.5,job+" "+mood);
  }
  if(!women.includes(job))assert.notDeepEqual(voiceNotes(job,"ult",true),voiceNotes(job,"ult",false));
 }
 assert.equal(seen.size,Object.keys(classes).length);
});
test("heroines and heroes never sound alike, and no two of either share a pitch",()=>{
 const jobs=Object.keys(classes),men=jobs.filter(j=>!women.includes(j));assert.equal(jobs.length,18);assert.deepEqual(women.filter(j=>!jobs.includes(j)),[]);assert.equal(women.length,5);
 const pitch=j=>voiceNotes(j,"call")[0].from,first=j=>cast[j][1];
 assert.ok(Math.min(...women.map(pitch))-Math.max(...men.map(pitch))>=25,"a clear gap in pitch");
 assert.ok(Math.min(...women.map(first))-Math.max(...men.map(first))>=.1,"and in mouth size, which moves the formants");
 const all=jobs.map(pitch).sort((a,b)=>a-b);all.slice(1).forEach((p,i)=>assert.ok(p-all[i]>=5,p+" is too close"));
 for(const [a,x] of jobs.entries())for(const y of jobs.slice(a+1)){let off=0;[1,2,3,8,9].forEach(k=>{if(cast[x][k]!==cast[y][k])off++});assert.ok(off>=2,x+" and "+y)}
 for(const j of men)assert.ok(voiceNotes(j,"call",true)[0].from>200,j+" played as the girl");
});
test("the oldest callouts keep their places, in both languages",()=>{
 assert.deepEqual(calls.slice(0,4),[["كفو!","NICE!"],["يلا!","LET'S GO!"],["أشعلها!","ON FIRE!"],["رائع!","AWESOME!"]]);
 assert.deepEqual(cheers.slice(0,4),[["وحش!","BEAST!"],["بطل!","CHAMPION!"],["كفو عليك!","LEGEND!"],["زعيم!","BOSS!"]]);
 for(const n of [0,1,2,3])assert.deepEqual(praise(n).map(x=>x[0]),[0,1,2].slice(0,n));
});
test("one or two different answers, both languages for every line",()=>{
 assert.deepEqual(answers([]),[]);const jobs=Object.keys(classes);
 for(let i=0;i<900;i++){const team=[0,1,2].slice(0,1+i%3).map(k=>jobs[(i+k*7)%18]),a=answers(team);assert.ok(a.length>=1&&a.length<=Math.min(2,team.length));if(a[1]){assert.notEqual(lineOf(team[a[0][0]],"call",a[0][2]),lineOf(team[a[1][0]],"call",a[1][2]));assert.ok(a[1][1]>a[0][1])}}
 for(const [ar,en] of [...calls,...cheers,...Object.values(impacts)]){assert.match(ar,/[\u0600-\u06ff]/);assert.match(en,/^[A-Z' ]+!$/)}
 for(const c of Object.values(classes))assert.ok(impacts[c.ult]);assert.ok(callGap>=4&&boastGap>=callGap);
});
