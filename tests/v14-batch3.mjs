// Home screen, hero pickers, suggestions, speech bubbles and recorded voices, without a browser.
import test from "node:test";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFile,readdir,stat} from "node:fs/promises";
import {heroes,moods,manifest,clipPath,clipsOf,clipPlayer,levelOf,patience} from "../assets/voice-clips.js";
import {extraManifest} from "../assets/voice-extra.js";
import {classes} from "../assets/embers.js";
import {ducker,ducked} from "../assets/music.js";
import {available} from "../assets/progression.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {run,saved,tick,own} from "./harness.mjs";
const source=f=>readFile(new URL("../"+f,import.meta.url),"utf8");
const settle=async()=>{for(let i=0;i<150;i++)await Promise.resolve()};

test("every hero and the boss have all their recorded lines on the device",async()=>{
 assert.deepEqual([...heroes].sort(),Object.keys(classes).sort());assert.equal(manifest.length,18*2*9+14);assert.equal(new Set(manifest).size,manifest.length);
 const sizes=await Promise.all(manifest.map(f=>stat(new URL("../"+f,import.meta.url)).then(s=>s.size)));
 assert.ok(sizes.every(n=>n>500));
 const kept=(await readdir(new URL("../assets/",import.meta.url))).filter(f=>/^vc-.*\.mp3$/.test(f));
 assert.deepEqual(kept.sort(),[...manifest,...extraManifest].map(f=>f.slice(9)).sort(),"no file without a speaker");
 const sw=await source("sw.js");for(const f of [...manifest,...extraManifest,"./assets/voice-extra.js","./assets/voice-clips.js","./assets/picker.js","./assets/picker.css"])assert.ok(sw.includes('"'+f+'"'),f);
});
test("mp3 files are served as sound everywhere",async()=>{
 const [java,site,lan]=await Promise.all(["android/src/main/java/com/wahjstudio/wahj/Duel.java","tools/site-build.mjs","lan.cjs"].map(source));
 for(const [name,text] of Object.entries({java,site,lan}))assert.match(text,/mp3[\s\S]{0,40}audio\/mpeg/,name);
});
test("a letter names its kind and the game, asks for words and tells nothing about the player",async()=>{
 const run=promisify(execFile),read=async lang=>JSON.parse((await run(process.execPath,["--input-type=module","-e",`
  globalThis.document={documentElement:{dataset:{startLanguage:"${lang}"}}};globalThis.innerWidth=384;globalThis.innerHeight=832;globalThis.window={devicePixelRatio:3};
  Object.defineProperty(globalThis,"navigator",{value:{userAgent:"Mozilla/5.0 (Linux; Android 16; SM-S928B) Test/1"}});
  const m=await import("./assets/letter.js");console.log(JSON.stringify({subjects:["idea","complaint","problem"].map(m.letterSubject),empty:m.letterBody(),report:m.letterBody("my words","more"),query:m.letterQuery("complaint")}))`],{cwd:new URL("..",import.meta.url)})).stdout);
 const {version}=await import("../assets/guest-save.js"),[ar,en]=await Promise.all(["ar","en"].map(read));
 assert.deepEqual(ar.subjects,["[وهج] اقتراح","[وهج] شكوى","[وهج] مشكلة"]);assert.deepEqual(en.subjects,["[Wahj] Suggestion","[Wahj] Complaint","[Wahj] Problem"]);
 for(const [l,start,lang] of [[ar,"اكتب رسالتك هنا:","العربية"],[en,"Write your message here:","English"]]){
  assert.ok(l.empty.startsWith(start));for(const part of [version,"Linux; Android 16; SM-S928B","384x832 @3x","Mozilla/5.0 (Linux; Android 16; SM-S928B) Test/1",lang])assert.ok(l.empty.includes(part),part);
  assert.ok(l.report.startsWith("my words\n")&&l.report.endsWith("\nmore"));
  const got=new URLSearchParams(l.query);assert.equal(got.get("subject"),l.subjects[1]);assert.equal(got.get("body"),l.empty.replace(/\n/g,"\r\n"));
 }
});
test("the mail link leaves the app through the mail app only, with no permission",async()=>{
 const [java,xml]=await Promise.all(["android/src/main/java/com/wahjstudio/wahj/Duel.java","android/src/main/AndroidManifest.xml"].map(source));
 const from=java.indexOf("shouldOverrideUrlLoading"),part=java.slice(from,from+900);
 assert.match(part,/mailto/);assert.match(part,/Intent\.ACTION_SENDTO/);assert.match(part,/try\s*\{[\s\S]*startActivity[\s\S]*catch/);
 assert.doesNotMatch(java,/ACTION_VIEW/);assert.doesNotMatch(xml,/uses-permission/);
});

// A sound context that writes down what is played.
const desk=(over={})=>{
 const log={stops:[],fades:[],backs:[],starts:[],ducks:[],reads:[],synth:0},audio={currentTime:0,
  decodeAudioData:async bytes=>{if(bytes==="bad")throw Error("bad");return {duration:.5,getChannelData:()=>new Float32Array([.1,-.8,.3])}},
  createBufferSource:()=>({playbackRate:{},connect:n=>n,start(at){log.starts.push({at,rate:this.playbackRate.value});log.live=this},stop(at){log.stops.push(at)}}),
  createGain:()=>({gain:{setTargetAtTime(to){log.fades.push(to)}},connect:n=>n,disconnect(){}})};
 const kit={audio,lang:"ar",out:()=>({}),volume:()=>1,allowed:()=>true,duck:(a,b)=>log.ducks.push([a,b]),unduck:at=>log.backs.push(at),get:async f=>{log.reads.push(f);return "ok"},...over};
 return {log,audio,kit,voice:clipPlayer(kit),synth:()=>log.synth++};
};
test("a shout is read once, kept decoded and lowers the music while it lasts",async()=>{
 const {log,voice,synth}=desk();voice.preload(["mage","mage"]);await settle();
 assert.deepEqual([...log.reads].sort(),clipsOf("mage","ar").sort());assert.deepEqual(log.reads.slice(0,4),moods.map(m=>clipPath("mage",m,"ar")),"one of every kind comes first");assert.equal(log.reads.length,9);assert.ok(log.reads.includes(clipPath("mage","call","ar",2)));
 voice.play("mage","ult",{delay:.1,rate:2,synth});voice.play("mage","ult",{synth});
 assert.equal(log.reads.length,9);assert.deepEqual(log.starts,[{at:.1,rate:2},{at:0,rate:1}]);assert.deepEqual(log.ducks,[[.1,.35],[0,.5]]);assert.equal(log.synth,0);
});
test("a missing or broken file falls back to the drawn voice",async()=>{
 for(const get of [async()=>{throw Error("gone")},async()=>"bad"]){
  const {log,voice,synth}=desk({get});voice.play("heavy","call",{synth});await settle();voice.play("heavy","call",{synth});
  assert.equal(log.synth,2);assert.equal(log.starts.length,0);
 }
 const {log,voice,synth}=desk();voice.play("nobody","call",{synth});assert.equal(log.synth,1);
});
test("a late file, or a voice switched off meanwhile, stays silent",async()=>{
 let open;const slow=()=>new Promise(k=>{open=()=>k("ok")});
 const a=desk({get:slow});a.voice.play("ninja","call",{synth:a.synth});await settle();a.audio.currentTime=patience+.1;open();await settle();assert.equal(a.log.starts.length+a.log.synth,0);
 let on=true;const b=desk({get:slow,allowed:()=>on});b.voice.play("ninja","call",{synth:b.synth});await settle();on=false;open();await settle();assert.equal(b.log.starts.length+b.log.synth,0);
});
test("a file that failed is tried again and used once it is there",async()=>{
 let ok=false,reads=0;const {log,voice,synth}=desk({get:async()=>{reads++;if(!ok)throw Error("gone");return "ok"}});
 voice.play("heavy","call",{synth});await settle();assert.deepEqual([reads,log.synth,log.starts.length],[1,1,0]);
 ok=true;voice.play("heavy","call",{synth});assert.equal(log.synth,2,"the drawn voice covers the retry");await settle();assert.equal(reads,2);
 voice.play("heavy","call",{synth});assert.deepEqual([reads,log.synth,log.starts.length],[2,2,1]);
 // Several requests during one load still read the file once.
 const many=desk();for(let i=0;i<4;i++)many.voice.preload(["mage"]);await settle();assert.equal(many.log.reads.length,9);
});
test("leaving the fight ends what is playing and forgets what is still loading",async()=>{
 let open;const slow=desk({get:()=>new Promise(k=>{open=()=>k("ok")})});slow.voice.play("ninja","call",{synth:slow.synth});await settle();
 slow.voice.stop();open();await settle();assert.equal(slow.log.starts.length+slow.log.synth,0,"asked for by a fight that is over");
 slow.voice.play("ninja","call",{synth:slow.synth});assert.equal(slow.log.starts.length,1,"the file itself is kept for the next fight");
 const {log,voice,audio,synth}=desk();voice.preload(["mage"]);await settle();voice.play("mage","ult",{synth});voice.play("mage","cheer",{delay:.4,synth});audio.currentTime=.2;voice.stop();
 assert.deepEqual([log.stops,log.fades,log.backs],[[.25,.2],[0],[.2]],"the one heard fades, the one still to come is called off, and the music returns once");
 voice.stop();assert.equal(log.stops.length,2,"nothing left to stop");
 voice.play("mage","ult",{synth});log.live.onended();voice.stop();assert.equal(log.stops.length,2,"a finished shout is forgotten");
});
test("a cut recording is silent before the next one begins",async()=>{
 const {log,voice,audio,synth}=desk();voice.preload(["mage"]);await settle();
 voice.play("mage","call",{synth});assert.equal(voice.fading(),0);audio.currentTime=.2;voice.stop();
 assert.ok(Math.abs(voice.fading()-.05)<1e-9);voice.play("mage","ult",{synth});
 assert.deepEqual([log.starts.map(x=>x.at),log.stops],[[0,.25],[.25]]);assert.deepEqual(log.ducks.at(-1),[.2,.75],"the music steps back without waiting");
 // Cut again before it began: never heard, and nobody waits longer for it.
 audio.currentTime=.22;voice.stop();assert.deepEqual([log.stops,log.fades],[[.25,.22],[0]]);voice.play("mage","cheer",{synth});assert.equal(log.starts.at(-1).at,.25);
 // Later there is nothing to wait for.
 audio.currentTime=2;assert.equal(voice.fading(),0);voice.play("mage","call",{synth});assert.equal(log.starts.at(-1).at,2);
 // A recording that had ended by itself holds nobody up.
 audio.currentTime=9;voice.stop();assert.equal(voice.fading(),0);
});
test("half an emoji never stops a letter from being written",async()=>{
 const page={window:{},innerWidth:384,innerHeight:832},kept=Object.keys(page).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);Object.assign(globalThis,page);
 try{const {letterQuery}=await import("../assets/letter.js");
  for(const kind of ["idea","complaint","problem"]){const q=new URLSearchParams(letterQuery(kind,"a\ud83d b😀","\ude00 more"));assert.ok(q.get("body").includes("a b😀")&&q.get("body").endsWith(" more"))}
 }finally{for(const [k,was] of kept)if(was)Object.defineProperty(globalThis,k,was);else delete globalThis[k]}
});
test("the music gain comes straight back when the voices are cut",()=>{
 const calls=[],dip=ducker({cancelScheduledValues:t=>calls.push(["cancel",t]),setTargetAtTime:(v,t)=>calls.push([v,t])});
 dip(1,3);dip.release(1.5);assert.deepEqual(calls.slice(-2),[["cancel",1.5],[1,1.5]]);
 dip(2,2.5);assert.deepEqual(calls.at(-1),[1,2.5],"the old, longer dip is forgotten");
});
test("the game cuts its voices on leaving, on a new fight and when the switch goes off",async()=>{
 const [game,lobby]=await Promise.all(["assets/game.js","assets/lobby.js"].map(source));
 assert.match(game,/a\.backToTitle\(\),\s*hushVoices\(\)/);// The old voices end before the new run begins, never after it: its boss may be speaking already.
 assert.match(game,/this\.endLessons\(\);[^;]*hushVoices\(\);\s*clearLoot\(this\);/);assert.match(game,/function warmVoices\(game\) \{\s*fight = game;/);
 assert.match(game,/const inFight = \(\) => mayShout\(\) && fight\?\.mode === "playing";/);assert.match(game,/allowed: inFight,/);assert.match(lobby,/key === "voices" && !el\.checked\) game\.hushVoices/);
});
test("a saved run with a closed hero cannot be continued, and practice refuses that hero too",()=>{
 saved.clear();const g=run("warrior");g.wave=3;g.applyRound(3);g.saveCheckpoint();const key="wahaj-journey-v1",save=JSON.parse(saved.get(key));
 for(const job of Object.keys(classes)){
  saved.set(key,JSON.stringify({...save,job}));const h=run("warrior");h.backToTitle();const open=available(h,job);
  assert.equal(h.checkpoint()?.job??null,open?job:null,job);assert.equal(h.resumeRun(),open,job);
  assert.deepEqual([h.mode,h.discipline],open?["playing",job]:["title","warrior"],job);
  h.backToTitle();h.discipline="warrior";h.startPractice(job);assert.deepEqual([h.mode,h.discipline],open?["playing",job]:["title","warrior"],job);
  if(!open){own(h,job);assert.ok(h.resumeRun(),job+" once it is won");assert.equal(h.active().job,job)}
 }
 saved.clear();
});
test("with two players online the local hero's written cheer reaches the screen",()=>{
 const host=run("warrior"),party=new Party(host,partyAPI(host),["warrior","mage"],0),guest=run("mage"),mate=new Party(guest,partyAPI(guest),["warrior","mage"],1),said=[];
 guest.onHype=t=>said.push(t);const send=()=>mate.receive(JSON.parse(JSON.stringify(party.snapshot())));
 send();host.beginBoss();host.kill(host.enemies.find(u=>u.enemyKind==="boss"),host.active());send();
 assert.equal(guest.hypes.length,1);assert.equal(guest.hypes[0].unit,mate.players[mate.slot].hero,"the only other player speaks");
 guest.simClock=guest.hypes[0].at;guest.tickHype();assert.equal(said.length,1);assert.ok(said[0].text&&said[0].proud);
});
test("quiet recordings are lifted to the common level and never without a limit",()=>{
 const at=v=>levelOf({getChannelData:()=>new Float32Array([v])});
 assert.ok(Math.abs(at(.5)*.5-at(.9)*.9)<1e-6);assert.equal(at(0),at(.35));assert.ok(ducked>0&&ducked<.6);assert.equal(typeof ducker,"function");
});
test("the voices switch silences speech and keeps the bubbles",async()=>{
 const [game,vitals,lobby,html]=await Promise.all(["assets/game.js","assets/team-vitals.js","assets/lobby.js","index.html"].map(source));
 assert.match(game,/const mayShout = [^;]*preferences\.voices/);
 const tick=game.slice(game.indexOf("  speak({"),game.indexOf("  cheerBoss("));
 assert.match(tick,/this\.onHype\(/);assert.doesNotMatch(tick,/preferences\.voices|spawnText/,"words do not ask the switch");
 assert.doesNotMatch(vitals,/preferences|voices/);assert.match(html,/id="voices"/);assert.match(html,/أصوات الشخصيات/);
 assert.match(await source("assets/words.js")+lobby+html,/Character Voices/);
});
test("nobody can try a hero that is still locked",async()=>{
 const files=["index.html","assets/lobby.js","assets/menu.js","assets/rooms.js","assets/picker.js","assets/locale.js","assets/words.js","assets/game.js"];
 for(const f of files)assert.doesNotMatch(await source(f),/lock-practice|lock-try|Try (it|this|locked|the hero|before)|جرّب البطل|جرّبه/i,f);
 assert.match(await source("assets/picker.js"),/pickFlow\(\{open:owns,lead\}\)/);
 const picker=await source("assets/picker.js"),texts=picker+await source("assets/words.js");assert.match(picker,/if\(flow\.choose\(job\)==="locked"\)return game\.showLock\(job\)/);
 for(const word of ["للبوت فقط — غير قابل للتحكم حتى تفتحه","AI bot only — not controllable until unlocked","بطلك","YOUR HERO","حليف","ALLY"])assert.ok(texts.includes(word),word);
});
test("home keeps two big ways to play, a slim bar and the version",async()=>{
 const html=await source("index.html"),home=html.slice(html.indexOf('<section class="home"'),html.indexOf("</section>",html.indexOf('<section class="home"')));
 for(const id of ["start","open-room","open-market","open-board","open-options","feedback-home","helpbtn"])assert.ok(home.includes('id="'+id+'"'),id);
 assert.match(home,/build-badge/);assert.doesNotMatch(home,/id="classes"|id="home-board"|menu-tile/);
 for(const id of ["dawn","power-mode","tower","trials","story","train","open-gifts","open-gear","open-chests","open-tree"])assert.ok(html.includes('id="'+id+'"'),"kept "+id);
});
