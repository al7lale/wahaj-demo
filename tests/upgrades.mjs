// One upgrade system per mode: every account bonus rests in Power & Challenge and works as before elsewhere.
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {run,saved,tick} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {bag,strength} from "../assets/gear.js";
import {might,suggested} from "../assets/floors.js";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {words} from "../assets/words.js";
import {drink,brewSpeed} from "../assets/boons.js";
import {ware} from "../assets/wares.js";

const key="wahaj-expedition-v1",root=new URL("../",import.meta.url),read=f=>readFile(new URL(f,root),"utf8");
const levels={heart:3,edge:3,bond:0,forge:0,echo:0},none={heart:0,edge:0,bond:0,forge:0,echo:0};
const hero={items:[{id:1,slot:4,set:0,rank:3,level:2,subs:[],locked:false},{id:2,slot:1,set:0,rank:2,level:1,subs:[],locked:false}],wear:[0,2,0,0,1],tier:0,boxes:[],best:12,top:11,gaps:[],highest:12};
const open=(rich,job="warrior",geared=true)=>{
 saved.clear();
 saved.set(key,JSON.stringify({version:1,coins:900,gems:5,daily:{},unlocks:{},weapon:rich?5:0,skill:0,...(geared?{gear:{heroes:{[job]:hero},serial:2,keys:[0,0,0],dust:0,pity:[0,0]}}:{})}));
 const g=run(job);g.progress.levels={...(rich?levels:none)};g.critChance=()=>-1;return g;
};
const hit=(g,source=g.active(),via=g)=>{
 const e=g.spawnEnemy("brute",1,1);e.hp=e.maxHp=1e6;e.role=null;
 via.damage(e,1000,source.pos,0,0,0,0,source.accent,null,true,true,source);return 1e6-e.hp;
};
const hurt=g=>{const h=g.active();h.iFrame=0;h.anim="idle";h.swing=null;h.hp=h.maxHp;g.damage(h,40,{x:1,z:0},0,0,0,0,h.accent);return h.maxHp-h.hp};
const power=(g,n=5)=>{assert.notEqual(g.startRun(false,false,false,0,"power"+n),false);return g};

test("full All-Hero Upgrades change neither a blow, nor health, nor harm in Power & Challenge, for every hero",()=>{
 for(const job of Object.keys(classes)){
  const line=rich=>{const g=power(open(rich,job));return [g.active().maxHp,g.active().hp,hit(g),hurt(g)]};
  assert.deepEqual(line(true),line(false),job);
 }
});
test("there the blow is the hero's own Sword, on the first floor and after the next one begins",()=>{
 const g=power(open(true)),{sword,shield}=strength(g.account.state,"warrior");
 assert.ok(sword>0&&shield>0);
 for(const floor of [5,6]){
  g.wave=floor;g.applyRound(floor);
  assert.ok(Math.abs(hit(g)-1000*might(sword))<=1);assert.ok(Math.abs(g.active().bonus.taken-1/might(shield))<1e-9);
 }
});
test("a team of bots in Power & Challenge follows the same rule",()=>{
 const line=rich=>{
  const g=open(rich),party=new Party(g,partyAPI(g),["warrior","mage","heavy"],0,true,false,[],"power5");
  assert.ok(g.trial.power);
  const bot=party.players[1];
  const out=[...party.players.map(p=>p.hero.maxHp),hit(g),hit(g,bot.hero,bot.controller)];
  assert.ok(Math.abs(out.at(-1)-1000*might(.85*suggested(5)))<=1);party.close();return out;
 };
 assert.deepEqual(line(true),line(false));
});
test("an online Power room carries no player's upgrades",()=>{
 const power=createRequire(import.meta.url)("../power-room.cjs"),g=open(true);
 g.authoritative=true;g.gearStudio=null;
 const room={game:g,members:["warrior","mage"].map(job=>({job,start:5,token:null,kit:[null,null,null,null]}))};
 const route=power.prepare(room,g);assert.equal(g.account.state.weapon,0);
 const party=new Party(g,partyAPI(g),["warrior","mage"],0,false,false,room.members,route);
 power.equip(room);
 assert.deepEqual(party.players.map(p=>p.hero.maxHp),[classes.warrior.hp,classes.mage.hp]);
 assert.ok(Math.abs(hit(g)-1000*(1+party.players[0].hero.bonus.atk))<=1);
});
test("everywhere else they work exactly as before",()=>{
 const ways={
  adventure:g=>g.startRun(),tower:g=>g.startRun(false,false,true),story:g=>g.startRun(false,true),training:g=>g.startRun(true),
  loot:g=>g.startRun(false,false,false,0,"farm0"),rush:g=>g.startRun(false,false,false,0,"rush"),
 };
 for(const [name,go] of Object.entries(ways)){
  const line=rich=>{const g=open(rich,"warrior",false);go(g);return [g.active().maxHp,hit(g)]},plain=line(false),full=line(true);
  assert.equal(full[0],Math.round(classes.warrior.hp*1.24),name);
  const stack=1.35*1.21,want=name==="adventure"?1.55+(stack-1.55)*.36:stack;
  assert.ok(Math.abs(full[1]/plain[1]-want)<.003,name+" "+full[1]/plain[1]);
 }
 // A friendly or bot team keeps its own rule: the host's tree counts, the shop's damage does not.
 const team=rich=>{const g=open(rich,"warrior",false),party=new Party(g,partyAPI(g),["warrior","mage"],0,true);const out=[party.players[1].hero.maxHp,hit(g)];party.close();return out};
 const plain=team(false),full=team(true);
 assert.equal(full[0],Math.round(classes.mage.hp*1.24));assert.ok(Math.abs(full[1]/plain[1]-1.21)<.003);
});
test("a fight in Power & Challenge leaves purchases and tree levels alone, and the next adventure has them again",()=>{
 const g=power(open(true));hit(g);
 assert.deepEqual(g.progress.levels,levels);assert.equal(g.account.state.weapon,5);assert.equal(JSON.parse(saved.get(key)).weapon,5);
 assert.deepEqual(bag(JSON.parse(saved.get(key)),"warrior").items,hero.items);
 g.startRun();assert.equal(g.active().maxHp,Math.round(classes.warrior.hp*1.24));
});

// Everything an account can own at once: shop ranks, wares, the whole ember tree, its hidden talent and skill training.
const full={heart:3,edge:3,bond:3,forge:3,echo:3},wear={weapon:"verdict",aura:"royal",relics:["sunrise","chalice"]};
const account=(rich,job="warrior")=>{
 saved.clear();
 saved.set(key,JSON.stringify({version:1,coins:900,gems:5,daily:{},unlocks:{},weapon:rich?5:0,skill:rich?5:0,mastery:rich?{[job]:{rank:5,xp:0}}:{},
  market:{own:Object.fromEntries(rich?[wear.weapon,wear.aura,...wear.relics].map(id=>[id,true]):[]),wear:rich?wear:{weapon:"",aura:"",relics:["",""]},stock:{draught:3,zephyr:3,fury:3,stone:3,phoenix:3}},
  gear:{heroes:{[job]:hero},serial:2,keys:[0,0,0],dust:0,pity:[0,0]}}));
 const g=run(job);g.progress.levels={...(rich?full:none)};g.progress.secret=rich;return g;
};
const stats=g=>{
 const h=g.active(),n=h.boons,out={hp:h.maxHp,now:h.hp,speed:h.speed,cd:h.cdMax,rank:h.masteryRank,bonus:{...h.bonus},...n};
 // The critical roll is read from both sides of the real chance of this hero without any ware.
 const chance=g.critChance,random=Math.random;
 g.critChance=()=>0;Math.random=()=>h.bonus.crit+1e-6;out.plain=hit(g);Math.random=random;g.critChance=()=>-1;
 const foe=g.spawnEnemy("brute",1,1);foe.hp=foe.maxHp=1e6;g.damage(foe,1000,h.pos,0,0,0,0,h.accent,null,true,true,h,true);out.skill=1e6-foe.hp;
 out.hurt=hurt(g);
 h.hp=10;const weak=g.spawnEnemy("swarmer",1,1);weak.hp=1;weak.role=null;g.damage(weak,50,h.pos,0,0,0,0,h.accent,null,true,true,h);out.leech=h.hp;
 h.cd=h.secondCd=2;g.buffT=0;g.onPerfect(h.pos);out.talent=[h.cd,h.secondCd,g.buffT];g.counterTime=0;
 const ally=g.spawnEnemy("brute",2,2);g.fitAlly(ally);out.ally=ally.maxHp;
 g.legendDrops=0;let tier;const scene=g.equipLegend;g.dropLegend(h.pos);tier=g.drops?.at(-1)?.tier;out.legend=tier;g.clearDrops();g.legendDrops=0;
 g.critChance=chance;return out;
};
test("nothing the account owns changes any number of a hero in Power & Challenge, for every hero",()=>{
 for(const job of Object.keys(classes)){
  const line=rich=>stats(power(account(rich,job)));
  const rich=line(true);assert.ok(rich.legend>0,"the relic of the boss was read");
  assert.deepEqual(rich,line(false),job);
 }
});
test("the same bonuses do count in the adventure, and come back right after Power & Challenge",()=>{
 const g=account(true),h=()=>g.active();g.startRun();
 const read=()=>[h().maxHp,h().speed,h().cdMax,h().masteryRank,h().boons.aura,h().boons.leech],before=read();
 const bare=account(false);bare.startRun();const poor=[bare.active().maxHp,bare.active().speed,bare.active().cdMax];
 assert.ok(before[0]>poor[0]&&before[1]===poor[1]&&before[2]<poor[2]*.5&&before[3]===5&&before[4]===22&&before[5]===.02,JSON.stringify([before,poor]));
 const again=account(true),raw=JSON.parse(saved.get(key));
 again.startRun();power(again);assert.ok(again.active().cdMax>before[2]);again.startRun();
 assert.deepEqual([again.active().maxHp,again.active().cdMax,again.active().masteryRank,again.active().boons.aura],[before[0],before[2],5,22]);
 again.active().cd=2;again.onPerfect(again.active().pos);assert.equal(again.active().cd,0);
 const now=JSON.parse(saved.get(key));
 for(const part of ["weapon","skill","mastery"])assert.deepEqual(now[part],raw[part]);
 assert.deepEqual([now.market.own,now.market.wear,now.gear.heroes.warrior.items,now.gear.heroes.warrior.wear],[raw.market.own,raw.market.wear,hero.items,hero.wear]);
});
test("the numbers stay the hero's own on the next floor and after a gear change",()=>{
 const line=rich=>{const g=power(account(rich)),h=g.active();g.wave=6;g.applyRound(6);g.refreshLook();g.fitBotGear(h);return [h.maxHp,h.speed,h.cdMax,h.bonus.atk,h.bonus.taken,h.boons.guard,hit(g)&&0]};
 assert.deepEqual(line(true),line(false));
});
test("worn wares keep their look in Power & Challenge, and the aura burns nobody",()=>{
 const g=power(account(true)),h=g.active();
 assert.ok(h.halo&&h.wareParts.some(p=>p.name==="ware-aura"));
 g.enemies=[];const foe=g.spawnEnemy("brute",1,0);foe.pos.copy(h.pos).x+=1;const life=foe.hp;
 g.fillMobs=()=>{};h.iFrame=99;foe.ai="recover";foe.aiT=-99;tick(g,170);assert.equal(foe.hp,life);
});
test("every potion works in Power & Challenge and is spent from the belt",()=>{
 const g=power(account(true)),h=g.active(),left=id=>g.account.state.market.stock[id]||0,ready=()=>{g.sipReady=0};
 g.critChance=()=>-1;
 h.hp=1;assert.equal(drink(g,"draught"),"");assert.equal(h.hp,1+Math.round(h.maxHp*.35));assert.equal(left("draught"),2);
 ready();const calm=hit(g);assert.equal(drink(g,"fury"),"");assert.ok(Math.abs(hit(g)/calm-1.25)<.01);
 ready();const sore=hurt(g);assert.equal(drink(g,"stone"),"");const soft=hurt(g);assert.ok(Math.abs(soft-sore*(1-ware("stone").guard))<=1,sore+" "+soft);
 ready();h.cd=h.secondCd=3;assert.equal(drink(g,"zephyr"),"");assert.deepEqual([h.cd,h.secondCd,brewSpeed(g)],[0,0,1.25]);
 h.iFrame=0;h.hp=1;g.brews={};g.damage(h,9999,{x:1,z:0},0,0,0,0,h.accent);
 assert.ok(h.alive&&h.hp===Math.round(h.maxHp*.5));assert.equal(left("phoenix"),2);
});
test("bots of a Power team and heroes of an online Power room start without account bonuses too",()=>{
 const bots=rich=>{const g=account(rich),party=new Party(g,partyAPI(g),["warrior","mage"],0,true,false,[],"power5"),out=party.players.map(p=>[p.hero.maxHp,p.hero.hp,p.hero.cdMax,p.hero.speed]);party.close();return out};
 assert.deepEqual(bots(true),bots(false));
 const joined=room=>{
  const g=account(true);g.discipline="mage";g.authoritative=true;g.powerRoom=room;
  const party=new Party(g,partyAPI(g),["warrior","mage"],1,false,true,[{},{}]);g.powerRoom=false;
  return party.players.map(p=>[p.hero.hp,p.hero.maxHp,p.hero.cdMax]);
 };
 assert.deepEqual(joined(true),["warrior","mage"].map(job=>[classes[job].hp,classes[job].hp,classes[job].cd]));
 // Any other online room draws its heroes as it always did.
 assert.equal(joined(false)[0][1],Math.round(classes.warrior.hp*1.24));
});
test("an online client applies the rule before it builds the team",async()=>{
 const coop=await read("assets/coop.js"),on=coop.indexOf("game.powerRoom = !!msg.power"),build=coop.indexOf("new Party(game, api, msg.roster"),off=coop.indexOf("game.powerRoom = false");
 assert.ok(on>0&&on<build&&build<off);
});

test("the new names and notes are on the screens in both languages",async()=>{
 const texts={
  "ترقيات كل الأبطال":"All-Hero Upgrades","عتاد البطل":"Hero Gear",
  "\u0647\u0646\u064a \u0628\u0633 \u0633\u064a\u0641 \u0628\u0637\u0644\u0643 \u0648\u062f\u0631\u0639\u0647 \u064a\u0642\u0648\u0651\u0648\u0646\u0643\u060c \u0648\u0627\u0644\u062c\u0631\u0639\u0627\u062a \u062a\u0633\u0627\u0639\u062f\u0643":"Here, only your hero's Sword and Shield make you stronger, and potions help you.",
  "لا تعمل في القوة والتحدي ولا في اللعب الجماعي":"Doesn't work in Power & Challenge or team play",
  "لا تقوّيك في القوة والتحدي ولا في اللعب الجماعي":"No boost in Power & Challenge or team play",
  "لا شيء هنا يقوّيك في القوة والتحدي. وفي اللعب الجماعي تعمل ترقيات الجمر عند المضيف فقط.":"Nothing here makes you stronger in Power & Challenge. In team play, only the host's Ember upgrades work.",
  "تعمل في اللعب الفردي وفي القوة والتحدي وحدك، لا في اللعب الجماعي":"They work in solo play and solo Power & Challenge, not in team play",
 };
 for(const [ar,en] of Object.entries(texts))assert.equal(words[ar],en);
 const [ar,gear,rule,shop,goods,tree,potions]=Object.keys(texts);
 const [html,menu,market,hub,rooms]=await Promise.all(["index.html","assets/menu.js","assets/market.js","assets/floor-hub.js","assets/rooms.js"].map(read));
 assert.ok(html.includes("<h2>"+ar+"</h2>")&&html.indexOf(tree)>0&&html.indexOf(tree)<html.indexOf('id="branches"'),"the note stands above the prices");
 assert.ok(menu.includes('"open-tree":["kit","ember",tr("'+ar+'")]')&&menu.includes('"open-gear":["kit","bag",tr("'+gear+'")]'));
 assert.ok([ar,shop,goods,potions].every(t=>market.includes('tr("'+t+'")')));assert.ok(hub.includes('powerRule=tr("'+rule+'")'));
 assert.ok(rooms.includes("rule: route ? powerRule")&&html.includes('id="pick-rule"'),"the team picker carries the same line");
 const {stdout}=await promisify(execFile)(process.execPath,["--input-type=module","-e",'globalThis.document={documentElement:{dataset:{startLanguage:"en"}}};const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).map(t=>tr(t))))',JSON.stringify(Object.keys(texts))],{cwd:fileURLToPath(root)});
 assert.deepEqual(JSON.parse(stdout),Object.values(texts));
});
