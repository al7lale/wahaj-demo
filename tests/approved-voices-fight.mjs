// The approved voices inside a real fight: who calls, who encourages, which boss speaks, and never two voices at once.
import test from "node:test";
import assert from "node:assert/strict";
import {run,tick} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {courage,extraTalk,helpLines,spokenLines,talkOf} from "../assets/voice-extra.js";
import {bossLines} from "../assets/hype.js";
const team=()=>{
 const g=run("warrior"),party=new Party(g,partyAPI(g),["warrior","mage","archer","ninja"],0,true),said=[];
 for(const p of party.players){p.hero.hp=p.hero.maxHp=99999;p.controller.ultCharge.fill(0)}
 g.onHype=x=>said.push({...x,at:g.simClock,until:g.floor});g.fillMobs=()=>{};for(const e of g.enemies){e.alive=false;e.remove=true}g.kills=0;g.killGoal=1e9;g.nextBoast=1e9;
 return {g,party,said};
};
const away=party=>party.players.forEach((p,i)=>{p.hero.pos.x=i%2?9:-9;p.hero.pos.z=i>1?9:-9;p.bot=false}); // people who stand still
test("a fallen teammate calls in their own voice and stops when somebody helps",()=>{
 const {g,party,said}=team();away(party);const down=party.players[1];down.hero.alive=false;down.hero.hp=0;
 tick(g,40);assert.equal(said.length,0);tick(g,20);assert.equal(said.length,1);assert.equal(said[0].unit,down.hero);assert.ok(helpLines.some(l=>l[0]===said[0].text));
 tick(g,60*30);assert.equal(said.length,3);assert.ok(said[1].at-said[0].at>=12&&said[2].at-said[1].at>=12);
 tick(g,60*20);assert.equal(said.length,3,"three times for one fall");
 down.hero.alive=true;tick(g,2);down.hero.alive=false;down.rescued=true;tick(g,120);assert.equal(said.length,3,"nobody can help up a second time");
});
test("the nearest teammate encourages a player in the red, once",()=>{
 const {g,party,said}=team();away(party);const me=party.players[0].hero,near=party.players[2].hero;near.pos.x=me.pos.x+4;near.pos.z=me.pos.z;
 me.hp=me.maxHp*.29;tick(g,60);assert.equal(said.length,1);assert.equal(said[0].unit,near);assert.ok(courage.archer.some(l=>l[0]===said[0].text));
 tick(g,60*25);assert.equal(said.length,1);me.hp=me.maxHp;tick(g,2);me.hp=me.maxHp*.2;tick(g,5);assert.equal(said.length,2);
 const other=run("mage");let alone=0;other.onHype=()=>alone++;other.active().hp=1;tick(other,2);assert.equal(alone,0,"nobody answers a player who is alone");
});
test("calls wait for the boss, and the boss has words of its own at both ends",()=>{
 const {g,party,said}=team(),boss=[];g.onBossLine=x=>boss.push({...x,at:g.simClock});g.phase="hunt";g.beginBoss();
 const b=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);b.hp=b.maxHp=1e7;const id="g"+b.originBoss;assert.equal(boss[0].job,id);assert.equal(boss[0].text,spokenLines(id,"enter")[boss[0].take][0]);
 away(party);party.players[3].hero.alive=false;tick(g,100);assert.equal(said.length,0,"the boss still speaks");for(const p of party.players)if(p.hero.alive)p.hero.hp=99999;
 tick(g,120);const call=said.find(x=>helpLines.some(l=>l[0]===x.text));assert.ok(call&&call.at>=boss[0].at+extraTalk.enter-.02);
 b.hp=b.maxHp*.2;tick(g,300);const low=boss.find(x=>x.moment==="low");assert.equal(low.job,"boss");assert.ok(bossLines.low.some(l=>l[0]===low.text));
 g.kill(b,g.active());const fall=boss.at(-1);assert.equal(fall.moment,"fall");assert.equal(fall.job,id);assert.equal(fall.text,spokenLines(id,"fall")[fall.take][0]);
});
test("on a joined screen the boss keeps its voice, also when it is gone at once",()=>{
 const host=run("warrior"),party=new Party(host,partyAPI(host),["warrior","mage"],0),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage"],1),heard=[],told=[];
 host.onBossLine=x=>told.push(x.job+" "+x.moment);guest.onBossLine=x=>heard.push(x.job+" "+x.moment);
 const send=()=>mate.receive(JSON.parse(JSON.stringify(party.snapshot())));send();host.beginBoss();send();
 for(let i=0;i<220;i++)mate.render(1/60);host.kill(host.enemies.find(e=>e.enemyKind==="boss"&&e.alive),host.active());send();
 assert.equal(told.length,2);assert.match(told[0],/^g\d enter$/);assert.deepEqual(heard,told);
});
test("a long fight with everything in it never has two spoken turns at once",()=>{
 const {g,party}=team(),turns=[];g.nextBoast=0;const add=(who,from,length,rank)=>{for(const t of turns)if(t.to>from&&(t.rank<rank||rank===3&&t.rank===3))t.to=from;turns.push({who,from,to:from+length,rank})};
 g.onHype=x=>add(x.unit.job+" "+x.text,g.simClock,g.floor-g.simClock,1);g.onBossLine=x=>{if(!x.wait)add(x.job+" "+x.moment,g.simClock,talkOf(x.job,x.moment),x.moment==="fall"?4:2)};
 g.nameUlt=(h,spoken)=>add(h.job+" "+spoken,g.simClock,talkOf(h.job,spoken),3);
 let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647,me=party.players[0].hero;
 for(let i=0;i<60*60&&g.mode==="playing";i++){
  if(i%60===0){for(const p of party.players)p.hero.iFrame=9;me.hp=me.maxHp*(random()<.3?.2:.9);if(random()<.12){const p=party.players[1+Math.floor(random()*3)];p.hero.alive=false;p.rescued=false}if(random()<.15){g.offerId=null;g.ultCharge[0]=100;g.stormT=0;g.loadout[0]=["fire","bolt","ice"][Math.floor(random()*3)];g.tryUlt(0)}}
  tick(g,1);
 }
 assert.ok(turns.length>8,"spoken "+turns.length);turns.sort((a,b)=>a.from-b.from);
 turns.slice(1).forEach((t,i)=>assert.ok(turns[i].to<=t.from+.03,turns[i].who+" and "+t.who));
});
