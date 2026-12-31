// Who plays here: the guest name, the Reference ID, the quick guide and the home leaderboard.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {page} from "./dom.mjs";
import {run,saved} from "./harness.mjs";
import {partyAPI} from "../assets/game.js";
import {Party} from "../assets/party.js";
import {guestProfile,guestKey,guestBackup,refPattern,cleanName,newName,newRef,nameLimit,resetGuest,accountAdapter,version} from "../assets/guest-save.js";
import {laneRows,laneBest,bindHomeBoard,pacers} from "../assets/home-board.js";
import {wantsGuide,bindGuide,steps} from "../assets/guide.js";

function device(){
 const m=new Map(),refuse=new Set();
 return {m,refuse,getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size},
  setItem(k,v){if(refuse.has(k)||refuse.has("*"))throw Error("quota");m.set(k,String(v))}};
}
const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
const kept=(s,k=guestKey)=>JSON.parse(s.m.get(k));

test("a first launch makes a friendly name and a #WHJ-XXXX reference, and both survive restarts",()=>{
 const refs=new Set();
 for(let i=0;i<300;i++){
  const en=i%2===1,name=newName(en),ref=newRef();refs.add(ref);
  assert.match(ref,refPattern);assert.equal(cleanName(name),name);assert.ok(name.length<=nameLimit,name);
  assert.match(name,en?/^[A-Z][a-z]+ [A-Z][a-z]+ \d\d$/:/^[\u0600-\u06ff]+ [\u0600-\u06ff]+ \d\d$/);
 }
 assert.ok(refs.size>290);
 const s=device(),g=guestProfile(s);assert.match(g.ref,refPattern);assert.equal(g.guide,false);
 assert.equal(s.m.get(guestKey),s.m.get(guestBackup));
 for(let i=0;i<3;i++)assert.deepEqual(guestProfile(s,{en:true}).card(),g.card());
});
test("a rename keeps the reference, reaches both copies and refuses an empty name",()=>{
 const s=device(),g=guestProfile(s),{ref}=g;
 assert.ok(g.rename("  <b>ليان</b>  7 "));assert.equal(g.name,"bليانb 7");assert.ok(g.rename("ليان"));
 for(const bad of [""," ","<>!",null])assert.equal(g.rename(bad),false);
 assert.ok(g.rename("x".repeat(40)));assert.equal(g.name.length,nameLimit);assert.ok(g.rename("ليان"));
 for(const k of [guestKey,guestBackup])assert.deepEqual([kept(s,k).name,kept(s,k).ref],["ليان",ref]);
 s.refuse.add(guestKey);assert.equal(g.rename("سارة"),false);assert.equal(g.name,"ليان","a refused save changes nothing");
 assert.deepEqual(guestProfile(s).card(),{ref,name:"ليان"});
});
test("a damaged or lost record comes back from the backup and heals both copies",()=>{
 for(const junk of [null,"","{","null","[]",'{"version":1}','{"version":1,"name":"x","ref":"#WHJ-1"}']){
  const s=device(),g=guestProfile(s);g.rename("ليان");g.note("team",{round:6,kills:9});g.finishGuide();
  junk===null?s.m.delete(guestKey):s.m.set(guestKey,junk);
  const again=guestProfile(s);assert.deepEqual(again.card(),g.card(),String(junk));
  assert.equal(again.guide,true);assert.equal(again.best("team").round,6);
  assert.equal(s.m.get(guestKey),s.m.get(guestBackup));assert.equal(kept(s).ref,g.ref);
  s.m.set(guestBackup,"{");guestProfile(s);assert.equal(kept(s,guestBackup).ref,g.ref);
 }
});
test("a newer release's record is never replaced, and a blocked device still plays",()=>{
 const s=device(),newer=JSON.stringify({version:2,name:"x"});s.m.set(guestKey,newer);
 const g=guestProfile(s);assert.match(g.ref,refPattern);assert.equal(g.rename("ليان"),false);g.note("solo",{round:4});g.finishGuide();
 assert.equal(s.m.get(guestKey),newer);assert.ok(!s.m.has(guestBackup));
 const none={getItem(){throw Error("denied")},setItem(){throw Error("denied")}},h=guestProfile(none);
 assert.match(h.ref,refPattern);h.note("solo",{round:4});assert.equal(h.best("solo").round,4);
 assert.equal(h.finishGuide(),false);assert.equal(h.guide,true);
});
test("results and the guide refused by a full device are carried by the next save, in two tabs too",()=>{
 const s=device(),a=guestProfile(s),b=guestProfile(s);
 s.refuse.add("*");assert.equal(a.note("solo",{round:5,kills:20}),false);assert.equal(a.finishGuide(),false);s.refuse.clear();
 assert.ok(b.rename("بدر"));assert.ok(b.note("team",{round:3}));
 assert.ok(a.note("solo",{round:2,kills:30}));
 const now=guestProfile(s);assert.equal(now.name,"بدر");assert.equal(now.guide,true);
 assert.deepEqual([now.best("solo"),now.best("team").round],[{round:5,kills:30},3]);
 for(const bad of [-1,NaN,"9",1.5,null])a.note("solo",{round:bad});assert.equal(a.best("solo").round,5);
 assert.equal(a.note("raid",{round:9}),false);
});
test("a player from an older release keeps the typed name and best round and is not shown the guide",()=>{
 const s=device();s.m.set("wahaj-profile",JSON.stringify({name:"شهاب"}));s.m.set("wahaj-best",JSON.stringify({round:12,kills:80}));
 const g=guestProfile(s);assert.equal(g.name,"شهاب");assert.equal(g.guide,true);assert.deepEqual(g.best("solo"),{round:12,kills:80});
 const d=device();d.m.set("wahaj-profile",JSON.stringify({name:"راشد"}));assert.notEqual(guestProfile(d).name,"راشد");
});
test("a reset starts a new guest, and the name never enters the account snapshot",()=>{
 const s=device(),g=guestProfile(s);g.finishGuide();assert.ok(!JSON.stringify(accountAdapter(s).snapshot()).includes("WHJ"));
 resetGuest(s);assert.equal(s.m.size,0);assert.equal(guestProfile(s).guide,false);
});
test("missing or throwing storage still gives a working guest for the session",async()=>{
 for(const none of [null,undefined]){
  const g=guestProfile(none,{en:true});assert.match(g.ref,refPattern);assert.equal(g.guide,false);
  assert.equal(g.rename("Layan"),"Layan");assert.ok(g.note("team",{round:6,kills:2}));assert.ok(g.finishGuide());
  assert.deepEqual([g.name,g.guide,g.best("team").round],["Layan",true,6]);
  assert.notEqual(guestProfile(none,{en:true}).ref+guestProfile(none,{en:true}).name,g.ref+g.name,"sessions do not share memory");
 }
 const deny=()=>{throw new DOMException("denied","SecurityError")},g=guestProfile({getItem:deny,setItem:deny,removeItem:deny}),{name}=g;
 assert.match(g.ref,refPattern);assert.equal(g.rename("ليان"),false);assert.equal(g.name,name);
 assert.equal(g.note("solo",{round:3}),false);assert.equal(g.best("solo").round,3);
 // Reading the global itself may throw, so the page hands over the reference it already guarded.
 const game=await source("assets/game.js");assert.match(game,/guestProfile\(storage,/);assert.doesNotMatch(game,/guestProfile\(localStorage/);
});
test("a partly damaged record never replaces a healthy backup",()=>{
 const damage={solo:g=>delete g.solo,team:g=>delete g.team,guide:g=>delete g.guide,"null lane":g=>g.solo=null,"text round":g=>g.team.round="6",
  "lost kills":g=>delete g.solo.kills,"negative round":g=>g.solo.round=-1,"text guide":g=>g.guide="true"};
 for(const [what,harm] of Object.entries(damage)){
  const s=device(),g=guestProfile(s);g.rename("ليان");g.note("solo",{round:8,kills:40});g.note("team",{round:6,kills:9});g.finishGuide();
  const healthy=s.m.get(guestBackup),bad=JSON.parse(healthy);harm(bad);
  s.m.set(guestKey,JSON.stringify(bad));const again=guestProfile(s);
  assert.equal(s.m.get(guestBackup),healthy,what);assert.equal(s.m.get(guestKey),healthy,what);
  assert.deepEqual([again.best("solo"),again.best("team"),again.guide],[{round:8,kills:40},{round:6,kills:9},true],what);
  // The same damage during play: the next save starts from the backup.
  s.m.set(guestKey,JSON.stringify(bad));assert.ok(again.rename("سارة"));
  assert.deepEqual(kept(s),{...JSON.parse(healthy),name:"سارة"},what);assert.deepEqual(kept(s,guestBackup),kept(s),what);
  // With no healthy copy left, the player still keeps the name and the reference.
  for(const k of [guestKey,guestBackup])s.m.set(k,JSON.stringify(bad));assert.deepEqual(guestProfile(s).card(),{ref:g.ref,name:"ليان"},what);
 }
});
test("a stale tab cannot bring back a guest that was reset",()=>{
 const stale=()=>{const s=device();guestProfile(s).rename("ليان");const old=guestProfile(s);return {s,old}};
 let round=9;const attempts=[g=>g.rename("سارة"),g=>g.note("solo",{round:++round,kills:9}),g=>g.finishGuide()];
 for(const attempt of attempts){
  const {s,old}=stale();resetGuest(s);assert.equal(attempt(old),false);assert.equal(s.m.size,0,"still erased");
  const fresh=guestProfile(s);assert.equal(fresh.best("solo").round,0);assert.equal(fresh.guide,false);
  const raw=s.m.get(guestKey);
  if(fresh.ref!==old.ref){assert.equal(attempt(old),false);assert.equal(s.m.get(guestKey),raw,"the new guest is untouched");assert.equal(s.m.get(guestBackup),raw)}
 }
 // The tab that created the guest is covered too, and losing a single copy is damage, not a reset.
 const s=device(),g=guestProfile(s);s.m.delete(guestKey);assert.ok(g.rename("بدر"));assert.equal(kept(s).name,"بدر");
 resetGuest(s);assert.equal(g.rename("سارة"),false);assert.equal(s.m.size,0);
 // A guest the device refused at first was never there to be reset, so it can still be saved.
 const full=device();full.refuse.add("*");const late=guestProfile(full);full.refuse.clear();
 assert.ok(late.rename("بدر"));assert.equal(kept(full).ref,late.ref);
});
test("the hero, the older profile record and the guest always share one saved name",()=>{
 saved.clear();const s=device(),g=run(),names=()=>[g.heroName,JSON.parse(saved.get("wahaj-profile")).name,g.guest.name,kept(s).name];
 g.guest=guestProfile(s);const all=n=>assert.deepEqual(names(),[n,n,n,n]);
 g.setProfile(false,"  <b>Noor</b>   5 ");all("bNoorb 5");
 g.setProfile(true,"ليان");all("ليان");
 g.setProfile(true,"   ");all("ليان");g.setProfile(true,"!!!");all("ليان");
 s.refuse.add(guestKey);g.setProfile(true,"سارة");all("ليان");
 delete g.guest;g.setProfile(true,"<سارة>");assert.equal(g.heroName,"سارة");
});

// ------------------------------------------------------------------ leaderboard
test("both lanes hold the player once, ranked among marked bots, with the closest rival next",()=>{
 const s=device(),g=guestProfile(s);
 for(const mode of ["solo","team"]){
  let rows=laneRows(g,{},mode);assert.equal(rows.length,4);assert.deepEqual(rows.map(r=>r.rank),[1,2,3,4]);
  assert.equal(rows.at(-1).mine,true);assert.equal(rows.filter(r=>r.mine).length,1);assert.ok(rows.every(r=>r.mine?r.ref===g.ref:r.bot));
  g.note(mode,{round:pacers[mode][1][2]});rows=laneRows(g,{},mode);
  assert.equal(rows.findIndex(r=>r.mine),1,"a tie goes to the player");assert.deepEqual(rows.map(r=>r.away),[1,0,2,3]);
  g.note(mode,{round:99});assert.equal(laneRows(g,{},mode)[0].mine,true);
 }
 assert.equal(laneBest(guestProfile(device()),{soloBest:7,teamBest:4,onlineBest:9},"team"),9);
 // Real rows can replace the bots later without touching the board.
 const online=laneRows(g,{},"team",[{ref:"#WHJ-AAAA",name:"بدر",round:120},{...g.card(),round:1}]);
 assert.deepEqual(online.map(r=>r.ref),["#WHJ-AAAA",g.ref]);
});
test("a solo run and a run with bots each reach their own lane; other modes reach neither",()=>{
 saved.clear();const s=device(),g=run();g.guest=guestProfile(s);const team=()=>g.guest.best("team").round,solo=()=>g.guest.best("solo").round;
 for(const mode of ["tower","story","dawn","training"]){g[mode]=true;g.wave=9;g.saveRecord();g[mode]=false}
 g.trial={power:true};g.saveRecord();g.trial=null;assert.deepEqual([solo(),team()],[0,0]);
 g.wave=6;g.saveRecord();assert.deepEqual([solo(),team()],[6,0]);
 const t=run();t.guest=g.guest;new Party(t,partyAPI(t),["warrior","ninja"],0,true);
 assert.ok(t.party.players.some(p=>p.bot));t.wave=4;t.defeatHero();assert.deepEqual([solo(),team()],[6,4]);t.party.close();
 assert.equal(guestProfile(s).best("team").round,4);
});
test("the board draws both columns, and the pencil renames the player everywhere",()=>{
 saved.clear();const $=page(),s=device(),g=run();g.guest=guestProfile(s);g.guest.rename("ليان");
 let hero="";bindHomeBoard(g,name=>hero=name);const mine=()=>$("home-board").querySelectorAll(".mine").map(r=>r.textContent);
 assert.deepEqual($("home-board").querySelectorAll("h3").map(h=>h.textContent),["فردي","فريق"]);
 assert.equal(mine().length,2);assert.ok(mine().every(t=>t.includes("ليان")&&t.includes(g.guest.ref)));
 const {ref}=g.guest;$("guest-edit").click();assert.ok($("guest-card").open);
 $("guest-field").value="  ";$("guest-save").click();assert.ok($("guest-card").open);assert.equal(hero,"");
 $("guest-field").value="سارة";$("guest-save").click();
 assert.ok(!$("guest-card").open);assert.equal(hero,"سارة");assert.equal(g.guest.ref,ref);assert.ok(mine().every(t=>t.includes("سارة")));
 g.guest.note("team",{round:7});g.paintHome();assert.match(mine()[1],/7/);assert.doesNotMatch(mine()[0],/7$/);
});

// ------------------------------------------------------------------ quick guide
test("the guide is three short pictures; every way out is remembered in both copies",async()=>{
 for(const step of steps)for(const text of [step.ar,step.en])assert.ok(text.split(" ").length<=3,text);
 for(const way of ["start","skip","back"]){
  const $=page(),s=device(),g={guest:guestProfile(s),discipline:"warrior"};let started=0,seen=0;
  assert.ok(wantsGuide(new URLSearchParams(),g.guest));
  const guide=bindGuide(g,()=>seen++,()=>started++);guide.open();
  if(way==="start")for(let i=0;i<3;i++)$("guide-next").click();
  else if(way==="skip")$("guide-skip").click();else $("quick-guide").close();
  await 0;await 0;
  assert.ok(!$("quick-guide").open);assert.equal(started,way==="start"?1:0);assert.equal(seen,1);
  const again=guestProfile(s);assert.equal(again.guide,true);assert.equal(wantsGuide(new URLSearchParams(),again),false);
  s.m.set(guestKey,"{");assert.equal(guestProfile(s).guide,true,"from the backup");
 }
});
test("automated pages start on the menu and can still ask for the guide",()=>{
 const g=guestProfile(device()),q=t=>new URLSearchParams(t);
 for(const t of ["debug=1","shot=boss"])assert.equal(wantsGuide(q(t),g),false);
 assert.equal(wantsGuide(q(""),g,true),false);assert.equal(wantsGuide(q("guide=1&debug=1"),g,true),true);
});
test("release 1.4.6-playtest ships every new file",async()=>{
 const [sw,gradle,html]=await Promise.all(["sw.js","android/build.gradle","index.html"].map(source));
 assert.equal(version,"1.4.6-playtest");assert.match(gradle,/versionCode 15\b/);assert.match(sw,/PREFIX \+ "1423"/);
 for(const f of ["home-board.js","guide.js","home.css","sun.js","music.js","seats.js"])assert.ok(sw.includes('"./assets/'+f+'"'),f);
 assert.match(html,/id="home-board"/);assert.match(html,/assets\/home\.css/);
});
