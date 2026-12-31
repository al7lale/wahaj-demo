// Fixes that came out of playing on a phone: fitted cosmetics, language pills, allies that keep
// their own body, the retired mirror trace mode, picture cards and the gear bag.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir,access} from "node:fs/promises";
import {run,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {ringColors} from "../assets/rings.js";
import {bonds} from "../assets/shadow.js";
import {catalog,shapeOf,adorn,tendFinery} from "../assets/finery.js";
import {shape,attach} from "../assets/regalia.js";
import {boost,boosts,boostTint} from "../assets/boost-art.js";
import {gearIcon,slotMark} from "../assets/gear-art.js";
import {cards,draw,startTrial,choose} from "../assets/trials.js";
import {vault,bag,operate,unseen,loadout,quality} from "../assets/gear.js";
import {classes} from "../assets/embers.js";
import {profile,available} from "../assets/progression.js";
import {tr} from "../assets/locale.js";

const read=file=>readFile(new URL("../"+file,import.meta.url),"utf8");
const shapeKey=unit=>{const list=[];unit.rig.traverseVisible(m=>{if(m.isMesh&&!/^gear-|crown|crest|shadow-eyes/.test(m.name))list.push(m.geometry.attributes.position.count)});return list.sort((a,b)=>a-b).join()};
const svgOk=(svg,name)=>{
  assert.match(svg,/^<svg [^]*<\/svg>$/,name);assert.doesNotMatch(svg,/NaN|undefined|PAINT_/,name);
  const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
  for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.has(ref),name+" missing paint "+ref);
};
const plain=svg=>svg.replace(/(boost|ware)\d+_/g,"").replace(/data-(boost|ware)="[^"]*"/,"");

// ------------------------------------------------------------------ 1 cosmetics
test("glasses stay on the face and hats stay on the head",()=>{
  const h=partyAPI(run()).hero("warrior",false);
  for(const item of catalog){
    if(item.slot!=="lens"&&item.slot!=="hat")continue;
    const shaped=shapeOf(item);shaped.computeBoundingBox();const {min,max}=shaped.boundingBox;
    if(item.slot==="lens"){
      // Head-bone units: the skull is .54 wide to each side, eyes at .38, face at about .5.
      assert.ok(max.x<=.66&&min.x>=-.66,item.id+" width "+max.x);
      assert.ok(max.z<=.75&&max.z>=.45,item.id+" sits "+max.z+" from the centre");
      assert.ok(min.y>-.15&&max.y<.75,item.id+" height"); // the monocle chain hangs to the cheek
    }else{
      adorn(h,{},item);
      const size=h.finishing[0].scale.x;
      assert.ok(max.x*size<=1.1&&min.x*size>=-1.1,item.id+" brim "+max.x*size);
      assert.ok(min.y*size+h.finishing[0].position.y<.75,item.id+" reaches the head");
    }
  }
});
test("every hero wears hats and glasses on the head bone; the sway is small, bounded and settles",()=>{
  for(const job of Object.keys(classes)){
    const h=partyAPI(run()).hero(job,false);
    const state={unlockStyle:{summit:true,aviator:true},styles:{[job]:{hat:"summit",lens:"aviator"}}};
    adorn(h,state);
    assert.equal(h.hatted,true,job);
    for(const id of ["style-summit","style-aviator"]){
      const part=h.finishing.find(m=>m.name===id);
      assert.equal(part?.parent?.name,"head",job+" "+id);
      assert.ok(part.scale.x<=1.35,job+" "+id+" scale "+part.scale.x);
    }
    const hat=h.finishing.find(m=>m.name==="style-summit"),rest=hat.userData.rest;
    for(let i=0;i<240;i++){
      h.yaw+=i<120?.12:0;h.vel.set(i<120?7:0,0,0);h.walk=(h.walk||0)+.2;tendFinery(h,1/60);
      assert.ok(Math.abs(hat.rotation.z)<.3&&Math.abs(hat.rotation.x-rest.x)<.3&&Math.abs(hat.position.y-rest.y)<.03,job);
    }
    assert.ok(Math.abs(hat.rotation.z)<.03,job+" settles");
    tendFinery(h,1/60,true);
  }
});
test("trying a piece on sparkles once, a battle start does not",()=>{
  const h=partyAPI(run()).hero("mage",false),pick={slot:"lens",id:"aviator"};
  adorn(h,{},pick,true);assert.equal(h.twinkles.length,5);
  for(let i=0;i<70;i++)tendFinery(h,1/60);
  assert.equal(h.twinkles.length,0);
  adorn(h,{},pick);assert.equal(h.twinkles.length,0);
});
test("a gear helm clears the eyes and turns into temple jewels under a cosmetic hat",()=>{
  const h=partyAPI(run()).hero("warrior",false),helm={slot:0,set:2,rank:4,level:0};
  adorn(h,{});attach(h,[helm]);
  const worn=h.gearMeshes.find(m=>m.name==="gear-0");
  assert.equal(worn.geometry,shape(helm));assert.ok(worn.position.y>.05);
  adorn(h,{unlockStyle:{hare:true},styles:{warrior:{hat:"hare"}}});attach(h,[helm]);
  const slim=h.gearMeshes.find(m=>m.name==="gear-0").geometry;
  assert.equal(slim,shape(helm,true));assert.notEqual(slim,shape(helm));
  slim.computeBoundingBox();assert.ok(slim.boundingBox.max.y<.4,"nothing pokes through the hat");
});

// ------------------------------------------------------------------ 2 language pills
test("journey settings offer Arabic and English as two pills, not a list",async()=>{
  const html=await read("index.html"),group=html.match(/<div[^>]*id="language"[^>]*>[^]*?<\/div>/)[0];
  assert.doesNotMatch(html,/<select[^>]*id="language"/);
  assert.match(group,/role="group"/);
  assert.deepEqual([...group.matchAll(/<button[^>]*class="pick"[^>]*data-language="(\w+)"[^>]*>([^<]+)</g)].map(m=>[m[1],m[2].trim()]),[["ar","العربية"],["en","English"]]);
});

// ------------------------------------------------------------------ 3 allies keep their body
function beat(g,wave=1){
  g.wave=wave;g.applyRound(wave);g.beginBoss();
  const boss=g.enemies.find(e=>e.enemyKind==="boss"&&e.alive);
  const before={look:shapeKey(boss),scale:boss.scale,name:boss.name,rig:boss.rig,root:boss.root,accent:boss.accent.getHex(),body:boss.originBoss};
  g.kill(boss,g.active());
  return {boss,before};
}
// Every recruit wears the Shadow Summon look: dark body, coloured edge, burning eyes on the head.
function summoned(ally,slot,label){
  assert.equal(ally.shadowSlot,slot,label+" slot");assert.equal(ally.shadow.amount.value,1,label+" shroud");
  assert.equal(ally.shadow.accent.value.getHex(),bonds[slot].accent,label+" edge");
  let eyes=0;
  ally.rig.traverse(m=>{
    if(!m.isMesh||m.name==="shadow-eyes")return void(m.name==="shadow-eyes"&&(eyes++,assert.equal(m.parent,ally.rig.getObjectByName("head"),label)));
    if(/Eyes/.test(m.name)){eyes++;assert.ok(m.visible&&m.material.emissiveIntensity>=2,label+" eyes");return}
    if(m.material.isMeshStandardMaterial)assert.equal(m.material.shadowLook,ally.shadow,label+" "+m.name);
  });
  assert.equal(eyes,1,label+" one pair of eyes");assert.equal(ally.root.getObjectByName("eye-glow").visible,false,label);
}
function sameBody(ally,before,label){
  assert.equal(ally.rig,before.rig,label);assert.equal(ally.root,before.root,label);
  assert.ok(ally.rig.visible&&ally.pose.visible,label);
  assert.equal(ally.root.getObjectByName("oath-spirit"),undefined,label);
  assert.equal(ally.scale,before.scale,label+" scale");assert.equal(ally.name,before.name,label);
  assert.equal(ally.accent.getHex(),before.accent,label);assert.equal(shapeKey(ally),before.look,label+" model");
}
test("a recruited boss keeps its model, size and name in solo, with a blue ring and a blue health bar",()=>{
  const looks=new Set();
  for(const wave of [1,2,3,4,5,6]){
    saved.clear();const g=run("warrior");
    const {boss,before}=beat(g,wave);
    assert.ok(g.allies.includes(boss)&&boss.team==="ally","wave "+wave);
    boss.joinLeft=0; // the red ring fades to blue during the join animation
    g.poseAll(.016);sameBody(boss,before,"wave "+wave);
    assert.equal(boss.marker.material.color.getHex(),ringColors.ally);summoned(boss,0,"wave "+wave);
    const bar=g.enemyViews().find(v=>v.ally);
    assert.ok(bar&&bar.max===boss.maxHp);assert.ok(g.enemyViews().every(v=>v.ally||!v.teammate));
    looks.add(before.look+"/"+before.accent+"/"+before.name);
  }
  assert.ok(looks.size>=3,"different bosses make different allies: "+looks.size);
});
test("the same holds for a squad",()=>{
  saved.clear();const g=run("warrior");
  new Party(g,partyAPI(g),["warrior","mage"],0,true,false,[],null);
  const {boss,before}=beat(g,2);
  assert.ok(g.allies.includes(boss));boss.joinLeft=0;g.poseAll(.016);sameBody(boss,before,"squad");
  assert.equal(boss.marker.material.color.getHex(),ringColors.ally);summoned(boss,0,"squad");
  const view=g.party.snapshot().units.find(u=>u.id===boss.uid);
  assert.equal(view.team,"ally");assert.ok(Math.abs(view.scale-before.scale)<.02,"guests draw it at full size");
});
test("a saved run brings back the same ally",()=>{
  saved.clear();const g=run("warrior"),{boss}=beat(g,1);
  const look=shapeKey(boss),scale=boss.scale,name=boss.name;
  g.advanceRound();
  const again=run("warrior");
  assert.ok(again.resumeRun(again.checkpoint())!==false);
  const ally=again.allies.find(a=>a.enemyKind==="boss"||a.originBoss===boss.originBoss);
  assert.ok(ally);assert.equal(ally.name,name);assert.equal(ally.scale,scale);assert.equal(shapeKey(ally),look);
  again.poseAll(.016);summoned(ally,0,"resumed");assert.ok(!ally.joinShown,"no second celebration");
});

// ------------------------------------------------------------------ 4 the mirror trace mode is gone
test("no trace of the removed mirror trace mode in menus, modules or the offline cache",async()=>{
  const files=(await readdir(new URL("../assets/",import.meta.url))).filter(f=>f.endsWith(".js")&&!/^(index-|wahaj-stability|three-runtime)/.test(f));
  assert.ok(!files.includes("echo.js"));
  for(const file of ["index.html","sw.js",...files.map(f=>"assets/"+f)]){
    const code=await read(file);
    assert.doesNotMatch(code,/["#]trace"|echo\.js|echoWin|تحد[ّ]?ي المرآة|Mirror challenge/i,file);
  }
});
test("story chapters pay for the Mirror hero, and only the player opens him",()=>{
  const box=new Map(),a=profile({getItem:k=>box.get(k),setItem:(k,v)=>box.set(k,v)});
  const open=()=>available({account:a,progress:{unlocked:0}},"mirror");
  assert.ok(!open());a.dawnWin(1,"fight");assert.equal(a.unlock("mirror",6),false);a.dawnWin(2,"peace");assert.ok(!open());assert.ok(a.unlock("mirror",6));assert.ok(open());
});

// ------------------------------------------------------------------ 5 picture cards
test("every boost picture is valid, distinct and has its own colour",()=>{
  const seen=new Set();
  for(const name of boosts){const svg=boost(name);svgOk(svg,name);seen.add(plain(svg));assert.match(boostTint(name),/^#[0-9a-f]{6}$/)}
  assert.equal(seen.size,boosts.length);
  assert.notEqual(boost("heart"),boost("heart"));
});
test("each blessing leads with a picture and a short number, in both languages",()=>{
  const used=new Set();
  for(const [key,[icon,number,ar,en,longAr,longEn]] of Object.entries(cards)){
    assert.ok(boosts.includes(icon),key);used.add(icon);
    assert.ok(number.length<=5,key);
    assert.ok(/[؀-ۿ]/.test(ar)&&/^[\x20-\x7e]+$/.test(en),key);
    assert.ok(ar.length<=22&&en.length<=20,key+" stays short");
    assert.ok(longAr&&longEn);
  }
  assert.equal(used.size,Object.keys(cards).length);
});
test("the blessing window hands pictures to the dialog and keeps the first choice as the way back",()=>{
  saved.clear();const g=run("warrior");g.trial=startTrial("survival");
  let page;g.narrate=(...args)=>{page=args};
  choose(g);
  const [title,,goal,options]=page;
  assert.ok(title&&Array.isArray(goal)&&options.length===3);
  for(const [label,act,look] of options){assert.ok(label&&act&&boosts.includes(look.icon))}
  assert.equal(draw(startTrial("survival"),()=>0).length,3);
  page[5]();assert.equal(g.trial.choices,null);
});
test("the recovery banner carries a heart and stays short",()=>{
  saved.clear();const g=run("warrior");g.advanceRound();g.syncHud();
  assert.equal(g.hud.banner.icon,"mend");assert.match(g.hud.banner.big,/20%/);assert.ok(g.hud.banner.big.length<16);
});

// ------------------------------------------------------------------ 6 gear bag
const piece=(slot,rank,set=0)=>({slot,rank,set,level:0,locked:false,subs:[0,3,4,6].filter(i=>i!==(slot===4?2:slot)).slice(0,Math.min(3,rank))});
test("every slot, set and rarity has its own framed picture; weapons follow the hero",()=>{
  const seen=new Set();
  for(let slot=0;slot<5;slot++)for(let set=0;set<3;set++)for(let rank=0;rank<6;rank++){
    const svg=gearIcon({slot,set,rank});svgOk(svg,[slot,set,rank].join());seen.add(plain(svg));
  }
  assert.equal(seen.size,90);
  const weapons=new Set(Object.keys(classes).map(job=>plain(gearIcon({slot:4,set:0,rank:2},job))));
  assert.equal(weapons.size,Object.keys(classes).length);
  for(let i=0;i<5;i++)assert.match(slotMark(i),/^<svg/);
});
test("a drop is marked new until the bag is opened, per hero, and survives a save",()=>{
  const s={},job="mage";
  assert.ok(operate(s,job,{type:"pickup",item:piece(0,2)}));
  assert.ok(operate(s,job,{type:"pickup",item:piece(4,3)}));
  assert.equal(unseen(bag(s,job)).length,2);
  assert.ok(operate(s,job,{type:"seen"}));assert.equal(unseen(bag(s,job)).length,0);
  assert.ok(operate(s,"ninja",{type:"pickup",item:piece(1,1)}));
  assert.equal(unseen(bag(s,"ninja")).length,1);assert.equal(unseen(bag(s,job)).length,0);
  operate(s,job,{type:"pickup",item:piece(3,5)});
  const copy=JSON.parse(JSON.stringify(s));
  assert.deepEqual(unseen(bag(copy,job)).map(p=>p.rank),[5]);
});
test("box prizes land in the bag as new pieces and are worn on the body at once",()=>{
  saved.clear();const g=run("warrior"),job=g.discipline,gear=a=>g.account.gear(job,a);
  assert.ok(gear({type:"reward",kind:"hunter",tier:0,wave:10}));
  const box=bag(g.account.state,job).boxes[0];
  assert.ok(gear({type:"unseal",ids:[box.id]}));
  const b=bag(g.account.state,job);
  assert.equal(b.boxes.length,0);assert.equal(unseen(b).length,1);
  for(let slot=0;slot<5;slot++)gear({type:"pickup",item:piece(slot,4,1)});
  const kit=loadout(b).power;
  for(const p of bag(g.account.state,job).items)gear({type:"equip",id:p.id});
  const now=loadout(bag(g.account.state,job));
  assert.ok(now.power>kit);assert.ok(now.parts.every(Boolean));
  const h=g.active();attach(h,now.parts);
  const names=h.gearMeshes.map(m=>m.name);
  for(const slot of [0,1,2,3,4])assert.ok(names.includes("gear-"+slot),"slot "+slot+" is visible");
  assert.equal(h.gearMeshes.find(m=>m.name==="gear-0").parent.name,"head");
  assert.equal(vault(g.account.state).heroes[job].wear.length,5);
});
test("new files are served offline and linked, with a fresh cache name",async()=>{
  const [worker,html]=await Promise.all([read("sw.js"),read("index.html")]);
  for(const file of ["boost-art.js","gear-art.js","cards.css","gear.css"]){
    assert.ok(worker.includes('"./assets/'+file+'"'),file);await access(new URL("../assets/"+file,import.meta.url));
  }
  for(const file of ["cards.css","gear.css"])assert.ok(html.includes("./assets/"+file),file);
  assert.ok(Number(worker.match(/PREFIX \+ "(\d+)"/)[1])>=74);
  assert.equal(quality.length,6);assert.ok(tr);
});
