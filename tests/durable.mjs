// Saves and rewards that must survive a broken record, a refused write and an interrupted claim.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {page} from "./dom.mjs";
import {run,tick,saved} from "./harness.mjs";
import {profile,backupKey} from "../assets/progression.js";
import {readProgress,saveProgress,syncProgress} from "../assets/embers.js";
import {claimGift,settleGift,giftOwed,daily} from "../assets/journey.js";
import {bindPower} from "../assets/power-menu.js";
import {resetGuest,accountAdapter,version} from "../assets/guest-save.js";
import {continueGame,showContinue,ledger} from "../assets/season.js";
import {productCatalog,openChests} from "../assets/store-service.js";
import {goBack} from "../assets/back.js";
import {errorLog,errorKey,errorLimit,describe,scrub} from "../assets/errlog.js";
import {failureText} from "../assets/failure.js";

const main="wahaj-expedition-v1",embers="wahaj-ii-embers";
function device(){
 const m=new Map(),refuse=new Set();
 return {m,refuse,getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size},
  setItem(k,v){if(refuse.has(k)||refuse.has("*"))throw Error("quota");m.set(k,String(v))}};
}
const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");

// ------------------------------------------------------------------ backup slot
test("a damaged main record falls back to the last good save and heals on the next one",()=>{
 for(const junk of ["{\"version\":1,\"coi","null","[]","7","{\"version\":1}","\u0000\u0000"]){
  const s=device(),p=profile(s,()=>5);assert.ok(p.welcome());assert.ok(p.towerWin(1));
  assert.equal(s.m.get(backupKey),s.m.get(main));
  s.m.set(main,junk);
  const again=profile(s,()=>5);
  assert.equal(again.blocked,false,junk);assert.equal(again.state.gems,500);assert.equal(again.state.floor,2);
  assert.ok(again.towerWin(2),"saving still works");
  assert.equal(JSON.parse(s.m.get(main)).floor,3);assert.equal(s.m.get(backupKey),s.m.get(main));
 }
});
test("no good copy keeps saves locked, and a newer release's save is never replaced by the spare",()=>{
 const s=device(),p=profile(s);p.welcome();
 s.m.set(main,"{");s.m.set(backupKey,"{");
 const lost=profile(s);assert.ok(lost.blocked);assert.equal(lost.towerWin(1),false);assert.equal(s.m.get(main),"{");
 const newer=JSON.stringify({version:2,coins:9});s.m.set(main,newer);s.m.set(backupKey,JSON.stringify({version:1,daily:{},unlocks:{}}));
 const old=profile(s);assert.ok(old.blocked);assert.equal(old.welcome(),false);assert.equal(s.m.get(main),newer);
});
test("a missing or empty main record comes back from the backup, never as a fresh profile",()=>{
 for(const lose of [s=>s.m.delete(main),s=>s.m.set(main,"")]){
  const s=device();profile(s).welcome();lose(s);
  const p=profile(s);assert.equal(p.blocked,false);assert.equal(p.state.gems,500);
  assert.equal(p.welcome(),false,"the one-time gift stays claimed");assert.ok(p.towerWin(1));
  for(const k of [main,backupKey])assert.equal(JSON.parse(s.m.get(k)).gems,500);
  // The same loss while the game is open.
  lose(s);assert.ok(p.towerWin(2));assert.equal(JSON.parse(s.m.get(backupKey)).gems,500);
  resetGuest(s);const clean=profile(s);assert.equal(clean.state.gems,0);assert.ok(clean.welcome(),"a reset starts over");
 }
});
test("a lost main record with a damaged spare starts fresh, but a newer release's spare is protected",()=>{
 const s=device();s.m.set(backupKey,"{");const p=profile(s);assert.equal(p.blocked,false);assert.ok(p.welcome());
 const newer=JSON.stringify({version:2,coins:9});s.m.delete(main);s.m.set(backupKey,newer);
 const old=profile(s);assert.ok(old.blocked);assert.equal(old.welcome(),false);assert.equal(s.m.get(backupKey),newer);
});
test("only a finished save reaches the backup, and a refused backup does not fail the save",()=>{
 const s=device(),p=profile(s);p.welcome();const good=s.m.get(backupKey);
 s.refuse.add(main);assert.equal(p.towerWin(1),false);assert.equal(s.m.get(backupKey),good);
 s.refuse.clear();s.refuse.add(backupKey);assert.ok(p.towerWin(1));assert.equal(p.blocked,false);assert.equal(s.m.get(backupKey),good);
});
test("a reset also erases the backup and the error list; a cloud save replaces the backup",async()=>{
 const s=device();profile(s).welcome();errorLog(s).add("x");resetGuest(s);assert.equal(s.m.size,0);
 profile(s).welcome();const cloud=JSON.stringify({version:1,coins:3,daily:{},unlocks:{}});
 const records={...accountAdapter(s).snapshot().records,[main]:cloud};
 const a=accountAdapter(s,{link:async()=>"u",read:async()=>({revision:1,snapshot:{schema:1,records}})});await a.link();
 assert.equal(await a.sync(()=>"cloud"),"reload");assert.equal(s.m.get(backupKey),cloud);
});

// ------------------------------------------------------------------ daily gift
function gift(){
 const s=device();let day=100;
 const save=state=>saveProgress(state,s),sync=state=>syncProgress(state,s);
 const open=()=>{const account=profile(s,()=>day),state=readProgress(s);
  return {account,state,claim:()=>claimGift(state,account,save,day,sync),settle:()=>settleGift(state,account,save,sync)}};
 return {s,open,next:(n=1)=>{day+=n},get day(){return day}};
}
test("a refused gift is not claimed, loses nothing and is paid exactly once afterwards",()=>{
 for(const refused of [["*"],[main],[embers]]){
  const t=gift();let g=t.open();refused.forEach(k=>t.s.refuse.add(k));
  for(let i=0;i<3;i++)assert.equal(g.claim(),false);
  assert.deepEqual([g.state.points,g.state.streak,g.state.lastDay],[0,0,0]);assert.equal(daily(g.state,t.day).claimed,false);
  assert.ok(!t.s.m.has(embers));
  if(refused[0]===embers)g=t.open(); // the app was closed in between
  t.s.refuse.clear();assert.ok(g.claim());assert.ok(g.claim());
  const after=t.open();
  assert.deepEqual([after.state.points,after.state.streak,after.state.lastDay,after.account.state.coins],[1,1,t.day,25],refused[0]);
  assert.equal(giftOwed(after.state,after.account),null);
 }
});
test("embers owed from yesterday arrive today, and the seven day streak with its gems is unbroken",()=>{
 const t=gift();
 for(let i=1;i<=7;i++){
  let g=t.open();
  if(i%2){t.s.refuse.add(embers);assert.equal(g.claim(),false);t.s.refuse.clear()}else assert.ok(g.claim());
  t.next();g=t.open();assert.ok(g.settle());assert.equal(g.state.streak,i);
 }
 const g=t.open();assert.equal(g.state.points,13);assert.equal(g.account.state.coins,325);assert.equal(g.account.state.gems,50);assert.equal(g.account.state.wallet.stars.earned,7,"a gift that had to wait pays its star once");
});
test("a gift half paid by an older release still gives its embers, without paying gold twice",()=>{
 const t=gift(),g=t.open();g.account.login(1);assert.equal(giftOwed(g.state,g.account),null);
 t.s.refuse.add(embers);assert.equal(g.claim(),false);assert.equal(g.state.points,0);t.s.refuse.clear();
 assert.ok(g.claim());assert.equal(g.state.points,1);assert.equal(g.account.state.coins,25);
});
test("a damaged gift note is ignored",()=>{
 const t=gift();for(const bad of [{day:"x"},7,null,{day:101,streak:1}]){
  t.s.m.set(main,JSON.stringify({version:1,daily:{},unlocks:{},gift:bad}));const g=t.open();assert.equal(giftOwed(g.state,g.account),null);assert.equal(g.account.blocked,false);
 }
});

test("a stale tab never settles a paid gift over newer embers",()=>{
 for(const act of ["settle","claim"]){
  const t=gift(),stale=t.open();
  t.s.refuse.add(embers);assert.equal(stale.claim(),false);t.s.refuse.clear(); // the note is waiting
  const live=t.open();assert.ok(live.claim());live.state.points+=12;live.state.levels.heart=1;assert.ok(saveProgress(live.state,t.s));
  assert.equal(live.state.points,13);const stored=t.s.m.get(embers);
  assert.ok(stale[act]());assert.equal(t.s.m.get(embers),stored,act);
  assert.deepEqual([stale.state.points,stale.state.lastDay,stale.state.levels.heart],[13,t.day,1],"the stale tab catches up");
  assert.equal(t.open().account.state.coins,25);
 }
});
test("a note still owed is added to the newest embers, and a tab sees gold claimed elsewhere",()=>{
 const t=gift(),stale=t.open(),live=t.open();
 live.state.points=12;assert.ok(saveProgress(live.state,t.s));
 t.s.refuse.add(embers);assert.equal(live.claim(),false);t.s.refuse.clear();
 assert.ok(stale.settle());const now=t.open();assert.deepEqual([now.state.points,now.state.streak,now.state.lastDay],[13,1,t.day]);
 assert.ok(live.claim());assert.equal(t.open().state.points,13);assert.equal(t.open().account.state.coins,25);
});
test("embers the device refused stay in memory, and unreadable embers are never settled",()=>{
 const t=gift(),g=t.open();assert.ok(g.claim());t.next();
 t.s.refuse.add(embers);g.state.points+=5;assert.equal(saveProgress(g.state,t.s),false);t.s.refuse.clear();
 assert.ok(g.claim());assert.equal(t.open().state.points,7);
 const u=gift(),h=u.open();u.s.refuse.add(embers);assert.equal(h.claim(),false);u.s.refuse.clear();
 const read=u.s.getItem;u.s.getItem=k=>{if(k===embers)throw Error("denied");return read(k)};
 assert.equal(h.settle(),false);assert.ok(!u.s.m.has(embers));
 u.s.getItem=read;assert.ok(h.settle());assert.equal(u.open().state.points,1);
});
test("a gift note obeys the same limits as the ember record",()=>{
 for(const [note,kept] of [[{day:1e6,streak:1,embers:1},true],[{day:1000001,streak:1,embers:1},false],[{day:101,streak:1000001,embers:1},false],[{day:101,streak:1,embers:1000001},false]]){
  const t=gift();t.s.m.set(main,JSON.stringify({version:1,daily:{},unlocks:{},gift:note}));
  for(let i=0;i<3;i++)assert.ok(t.open().settle()); // three restarts
  assert.equal(t.open().state.points,kept?1:0,JSON.stringify(note));
 }
});

// ------------------------------------------------------------------ tower
const store=localStorage.setItem;
const full=()=>{localStorage.setItem=()=>{throw Error("quota")}},room=()=>{localStorage.setItem=store};
function tower(floor=1){
 saved.clear();room();const $=page();
 for(const id of ["wave","gift-toast"])document.getElementById(id);
 if(floor>1)saved.set(main,JSON.stringify({version:1,daily:{},unlocks:{},floor}));
 const g=run();let left=0;document.getElementById("retitle").onclick=()=>{left++;g.backToTitle()};
 bindPower(g,()=>{});g.startRun(false,false,true);assert.equal(g.wave,floor);
 return {$,g,win(){g.active().iFrame=99;g.kill(g.enemies.find(u=>u.alive&&u.enemyKind==="boss"));assert.equal(g.phase,"celebrate")},get left(){return left}};
}
test("tower: a refused save holds the floor until it is saved, then climbs once",async()=>{
 const t=tower(),{$,g}=t;full();t.win();tick(g,240);
 assert.equal(g.towerSaved,false);assert.equal(g.wave,1);assert.ok(g.reading&&$("round-loot").open);
 assert.ok($("round-loot").fire("cancel").prevented);
 $("save-retry").click();assert.ok($("round-loot").open);assert.equal(g.wave,1);
 room();$("save-retry").click();await 0;
 assert.ok(!$("round-loot").open&&!g.reading);assert.equal(g.wave,2);assert.equal(g.phase,"boss");
 assert.equal(g.account.refresh().floor,2);assert.equal(g.account.state.coins,15+40);
 t.win();tick(g,120);assert.equal(g.wave,3,"the next floor saves and climbs by itself");
});
test("tower: leaving without the save keeps the old floor, and the last floor waits for its reward",async()=>{
 const t=tower(7);full();t.win();tick(t.g,120);t.$("save-leave").click();await 0;
 assert.equal(t.left,1);assert.equal(t.g.mode,"title");room();assert.equal(t.g.account.refresh().floor,7);
 const top=tower(30);full();top.win();tick(top.g,120);assert.equal(top.g.mode,"playing");
 room();top.$("save-retry").click();assert.equal(top.g.mode,"victory");assert.deepEqual([top.g.account.refresh().peak,top.g.account.state.wallet.flags.earned],[30,1]);
});

// ------------------------------------------------------------------ two balances, no paid stub
test("Revival Stars look and read differently from Shop Gems and old balances still count",async()=>{
 saved.clear();const $=page(),g=run();
 saved.set("wahaj-season-1",JSON.stringify({...ledger(),free:0,gems:2}));
 const b=document.getElementById("rally");b.hidden=true;showContinue(g);
 assert.match(b.textContent,/نجمة إنقاذ/);assert.doesNotMatch(b.textContent,/جوهرة/);
 assert.equal(b.querySelector("svg").dataset.money??b.querySelector("svg").getAttribute("data-money"),"star");
 g.mode="defeat";assert.ok(continueGame(g));assert.equal(ledger().gems,1);
 const [season,market,words]=await Promise.all([source("assets/season.js"),source("assets/market.js"),source("assets/words.js")]);
 assert.doesNotMatch(season,/:gem:|جوهرة/);assert.match(words,/Revival Stars/);assert.match(season,/نجوم الإنقاذ/);
 assert.match(market,/جواهر المتجر/);assert.match(words,/Shop Gems/);assert.doesNotMatch(market,/:star:/);
});
test("the store holds earned currencies only",async()=>{
 assert.deepEqual([...new Set(productCatalog.map(p=>p.currencyType))].sort(),["gems","soft"]);
 assert.equal(openChests({coins:1e6,gems:1e6},"mage",{productId:"reserve",count:1,useKey:false}),false);
 for(const f of ["store-service","coffers","market","progression"])assert.doesNotMatch(await source("assets/"+f+".js"),/future_iap/);
});
test("the policy is finished and the parent summary is reachable from Settings",async()=>{
 const policy=await source("PRIVACY_1_6_DRAFT.html");
 for(const word of ["Wahj Studio","al7lale@gmail.com","December 25, 2026",version])assert.ok(policy.includes(word),word);
 assert.doesNotMatch(policy,/مسودة|المرآة|mirror|1\.0\.0|\[[^\]]+\]/i);
 assert.match(await source("index.html"),/id="privacy-settings"/);
 // Suggestions & Complaints shows the address the policy already publishes, and no other.
 const shown=[...new Set((await source("assets/player-panel.js")).match(/[\w.+-]+@[\w-]+\.\w+/g))];
 assert.equal(shown.length,1);assert.ok(policy.includes(shown[0]));
});

// ------------------------------------------------------------------ Android Back
function screen(){
 const $=page(),pressed=[],by=id=>document.getElementById(id);
 for(const id of ["nowebgl","help","end","pause","helpClose","home","resume","btn-pause","leave-practice","layout-cancel"])by(id).onclick=()=>pressed.push(id);
 const doc={getElementById:by,body:document.body,activeElement:null,querySelectorAll:()=>document.body.querySelectorAll("dialog").filter(d=>d.open)};
 const dialog=(id,cancel)=>{const d=document.createElement("dialog");d.id=id;d.dispatchEvent=e=>{cancel?.(e);return !e.defaultPrevented};document.body.append(d);d.showModal();return d};
 return {by,doc,pressed,dialog,back:()=>{pressed.length=0;const used=goBack(doc);return used?pressed[0]??"dialog":"exit"}};
}
test("Back closes what is on top, one step at a time, and only the title leaves the app",()=>{
 const s=screen(),{by,back}=s,body=document.body.classList;
 assert.equal(back(),"exit");
 body.add("playing");assert.equal(back(),"btn-pause");
 by("pause").classList.add("on");assert.equal(back(),"resume");
 by("pause").classList.add("adjusting");assert.equal(back(),"dialog");assert.equal(back(),"resume");
 body.add("placing");assert.equal(back(),"layout-cancel");body.remove("placing");
 by("help").classList.add("on");assert.equal(back(),"helpClose");by("help").classList.remove("on");by("pause").classList.remove("on");
 by("end").classList.add("on");assert.equal(back(),"home");by("end").classList.remove("on");
 body.add("training");assert.equal(back(),"leave-practice");
 by("nowebgl").classList.add("on");assert.equal(back(),"exit");
});
test("Back closes settings, respects windows that guard a reward, and leaves from the language window",()=>{
 const s=screen(),options=s.dialog("options");assert.equal(s.back(),"dialog");assert.ok(!options.open);
 const chest=s.dialog("tier-chests",e=>e.preventDefault());assert.equal(s.back(),"dialog");assert.ok(chest.open);
 const done=document.createElement("button");done.id="pick-done";done.offsetWidth=90;let ended=0;done.onclick=()=>ended++;chest.append(done);
 s.back();assert.equal(ended,1);chest.close();
 s.dialog("language-welcome",e=>e.preventDefault());assert.equal(s.back(),"exit");
});

// ------------------------------------------------------------------ error list and start screen
test("the error list keeps the last fifteen, survives a restart and never floods storage",()=>{
 const s=device();let writes=0;const set=s.setItem;s.setItem=(k,v)=>{writes++;set(k,v)};
 const log=errorLog(s,()=>0);for(let i=0;i<20;i++)log.add("e"+i);
 assert.equal(log.list.length,errorLimit);assert.equal(errorLog(s).list.at(-1).text,"e19");
 writes=0;for(let i=0;i<1000;i++){log.add("loop a");log.add("loop b")}assert.ok(writes<=21,String(writes)); // twenty by count, one for the changed order
 assert.match(log.summary(),/^loop b ×1000 /);
 s.refuse.add("*");log.add("still fine");s.m.set(errorKey,"{");assert.deepEqual(errorLog(s).list,[]);
 const e=new TypeError("bad");e.stack="TypeError: bad\n at f (https://host/private/assets/game.js?v=1:12:3)";
 assert.equal(describe(e),"TypeError: bad @game.js:12");
});
test("an old error that happens again is restored as the latest, also after a flood",()=>{
 const s=device(),timers=[],log=errorLog(s,()=>0,fn=>timers.push(fn)),latest=()=>errorLog(s).list.at(-1).text;
 for(const e of ["A","A","B","A"])log.add(e);
 assert.equal(latest(),"A");assert.equal(errorLog(s).list.at(-1).n,3);
 for(let i=0;i<50;i++){log.add("B");log.add("A")}
 log.add("B");assert.equal(timers.length,1);timers.shift()();assert.equal(latest(),"B");
 log.add("A");assert.equal(latest(),"A");
});
test("a failed start speaks both languages and never blames the network inside the app",()=>{
 const text=(kind,app)=>failureText(kind,app).flat().join(" ");
 assert.doesNotMatch(text("load",true),/connection|الاتصال|internet/i);assert.match(text("load",false),/connection/);
 for(const kind of ["load","graphics"])for(const app of [true,false]){assert.match(text(kind,app),/try again/);assert.match(text(kind,app),/حاول مرة أخرى/)}
});
test("Android: page losses in front of the player step down to light mode, then to the restart button",async()=>{
 const java=await source("android/src/main/java/com/wahjstudio/wahj/Duel.java");
 assert.match(java,/recover\(detail\.didCrash\(\)\)/);assert.match(java,/crashes>1\?"&safe=1"/);
 // The method uses only syntax both languages share, apart from the type of now.
 const body=java.match(/private void recover\(boolean crashed\)\{([\s\S]*?)\n    \}/)[1].replace("long now","let now");
 const lose=new Function("p","crashed","with(p){"+body+"}");
 const phone=visible=>{const p={visible,restarted:false,crashes:0,lastCrash:0,CRASH_WINDOW:60000,time:1e6,shown:[],SystemClock:{elapsedRealtime:()=>p.time},
  startGame:()=>p.shown.push(p.crashes>1?"safe":"game"),offerRestart:()=>p.shown.push("button")};return p};
 for(const crashed of [false,true]){
  const p=phone(true);for(let i=0;i<4;i++){p.time+=5000;lose(p,crashed)}
  assert.deepEqual(p.shown,["game","safe","safe","button"]);
  p.time+=60000;lose(p,crashed);assert.equal(p.shown.at(-1),"game");
 }
 const hidden=phone(false);for(let i=0;i<9;i++)lose(hidden,false);
 assert.equal(hidden.crashes,0,"the system may reclaim a hidden page freely");assert.deepEqual(hidden.shown,[]);
});
test("the Android wrapper survives a dead page and a changed screen",async()=>{
 const [java,manifest]=await Promise.all([source("android/src/main/java/com/wahjstudio/wahj/Duel.java"),source("android/src/main/AndroidManifest.xml")]);
 assert.match(java,/onRenderProcessGone/);assert.match(java,/window\.wahjBack/);
 assert.match(manifest,/android:appCategory="game"/);
 const changes=manifest.match(/configChanges="([^"]+)"/)[1].split("|");
 for(const c of ["orientation","screenSize","smallestScreenSize","screenLayout","density","uiMode","keyboard","keyboardHidden"])assert.ok(changes.includes(c),c);
});
test("an error keeps what helps and loses what could tell who is playing",()=>{
 const slash="\\",home=["C:","Users","Sami Ali","Documents","save.txt"].join(slash);
 for(const [text,want] of [
  ["Failed for sami.ali@example.org now","Failed for [email] now"],["Failed for سامي@مثال.كوم","Failed for [email]"],["x sami%40example.org","x [email]"],["cut sami@exa","cut [email]"],
  ["No file "+home,"No file [path]"],["No file '"+home+"' here","No file '[path]' here"],["No folder "+["C:","Users","Sami Ali"].join(slash)+" there","No folder [path]"],
  ["No file /home/sami/save.txt","No file [path]"],["No file /Users/Sami Ali/a b.txt","No file [path]"],["No /data/user/0/app/files/x.db","No [path]"],["No "+slash+slash+"host"+slash+"sami"+slash+"x","No [path]"],
  ["Load https://sami:pw@example.org/a?name=sami failed","Load [link] failed"],["Load http://10.0.0.4:8080/assets/game.js?v=2 failed","Load game.js failed"],["lost 10.0.0.4","lost [address]"],
  ["call +971 50 123 4567 or 0501234567","call [number] or [number]"],["Unexpected token 's', \"{\"nick\":sami\" is not valid JSON","Unexpected token 's', [text] is not valid JSON"],
  ["Cannot read properties of undefined (reading 'x')"],["Failed to fetch ./assets/vc-mage-call-ar.mp3"],["bad @game.js:12"],["ratio 16/9 is 0.123456789012"]])assert.equal(scrub(text),want??text);
 // Also what an older version stored, and what is read back.
 const s=device();s.m.set(errorKey,JSON.stringify([{text:"old sami@example.org",at:0,n:1}]));const log=errorLog(s,()=>0);assert.match(log.summary(),/^old \[email\] \(/);
 log.add(describe(Object.assign(new Error("no "+home),{stack:""}),home.replace("save.txt","game.js"),7));assert.match(log.summary(),/^Error: no \[path\] @game\.js:7 \(/);assert.doesNotMatch(s.m.get(errorKey),/Sami/);
 // An emoji at the cut, whole or halved, still fits into a mail link.
 for(let n=170;n<184;n++){log.add("x".repeat(n)+"😀😀");assert.doesNotThrow(()=>encodeURIComponent(log.summary()));assert.ok(log.list.at(-1).text.length<=180)}
 log.add("half \ud83d done");assert.match(log.summary(),/^half done/);
});
