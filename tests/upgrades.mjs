// One upgrade system per mode: the All-Hero Upgrades for damage and health rest in Power & Challenge and work as before elsewhere.
import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {run,saved} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {bag,strength} from "../assets/gear.js";
import {might,suggested} from "../assets/floors.js";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {words} from "../assets/words.js";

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

test("the new names and notes are on the screens in both languages",async()=>{
 const texts={
  "ترقيات كل الأبطال":"All-Hero Upgrades","عتاد البطل":"Hero Gear",
  "هنا يقوّيك سيف بطلك ودرعه فقط.":"Here, only your hero's Sword and Shield make you stronger.",
  "لا تعمل في القوة والتحدي ولا في اللعب الجماعي":"Doesn't work in Power & Challenge or team play",
  "لا تعمل في اللعب الجماعي":"Doesn't work in team play",
  "قلب الجمرة وحدّ النصل لا يعملان في القوة والتحدي. وفي اللعب الجماعي تعمل ترقيات المضيف فقط.":"Ember Heart and Keen Edge don't work in Power & Challenge. In team play, only the host's upgrades work.",
 };
 for(const [ar,en] of Object.entries(texts))assert.equal(words[ar],en);
 const [ar]=Object.keys(texts),[,gear,rule,shop,team,tree]=Object.keys(texts);
 const [html,menu,market,hub]=await Promise.all(["index.html","assets/menu.js","assets/market.js","assets/floor-hub.js"].map(read));
 assert.ok(html.includes("<h2>"+ar+"</h2>")&&html.indexOf(tree)>0&&html.indexOf(tree)<html.indexOf('id="branches"'),"the note stands above the prices");
 assert.ok(menu.includes('"open-tree":["kit","ember",tr("'+ar+'")]')&&menu.includes('"open-gear":["kit","bag",tr("'+gear+'")]'));
 assert.ok([ar,shop,team].every(t=>market.includes('tr("'+t+'")')));assert.ok(hub.includes('tr("'+rule+'")'));
 const {stdout}=await promisify(execFile)(process.execPath,["--input-type=module","-e",'globalThis.document={documentElement:{dataset:{startLanguage:"en"}}};const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).map(t=>tr(t))))',JSON.stringify(Object.keys(texts))],{cwd:fileURLToPath(root)});
 assert.deepEqual(JSON.parse(stdout),Object.values(texts));
});
