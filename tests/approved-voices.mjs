// The approved extra voices without a browser: the files, the words, when each line may be heard, and the name of an ultimate.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {bosses,bossNames,bossVoiceOf,bossWords,courage,courageGap,extraManifest,extraTalk,extras,has,helpGap,helpLines,helpMost,helpWait,powerNames,powers,redAgain,redBelow,spokenLine,spokenLines,spokenTakes,talkOf,teamWords,ultMood,wanted} from "../assets/voice-extra.js";
import {clipPath,clipPlayer,heroes,langs,manifest,voiceTurns} from "../assets/voice-clips.js";
import {bossLines,impacts,linesOf,shuffler,talk,voiceNotes} from "../assets/hype.js";
import {run} from "./harness.mjs";
import {classes} from "../assets/embers.js";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {bossIds} from "../assets/guardian-book.js";
import {seals} from "../assets/marks.js";

const root=new URL("../",import.meta.url),frame=144,step=.024;
const approved=JSON.parse(await readFile(new URL("docs/proposals/voice-lines.json",root),"utf8"));
const files=new Map(await Promise.all(extraManifest.map(async f=>[f,await readFile(new URL(f,root))])));
const partsOf=f=>f.split("/").pop().replace(".mp3","").split("-").slice(1); // speaker, mood, ...

test("600 new recordings: 312 approved lines and 288 names of powers, each in its own file",async()=>{
 assert.equal(extraManifest.length,600);assert.equal(new Set(extraManifest).size,600);
 const names=extraManifest.filter(f=>partsOf(f)[1]==="ult"),count=mood=>extraManifest.filter(f=>partsOf(f)[1]===mood).length;
 assert.equal(names.length,18*8*2);assert.equal(600-names.length,312);
 assert.deepEqual([count("down"),count("encourage"),count("enter"),count("fall")],[18*2*2,18*4*2,12*2*2,12*2*2]);
 assert.ok(names.includes("./assets/vc-mage-ult-bolt-ar.mp3")&&names.includes("./assets/vc-roots-ult-gravity-en.mp3"));
 assert.deepEqual(extraManifest.filter(f=>manifest.includes(f)),[],"no older recording is touched");
 const kept=(await readdir(new URL("assets/",root))).filter(f=>f.startsWith("vc-"));
 assert.deepEqual(kept.sort(),[...manifest,...extraManifest].map(f=>f.slice(9)).sort(),"every file has a speaker and every speaker a file");
});
test("every new file is a whole MP3 in the encoding of the older ones, and fits into its turn",()=>{
 let total=0;
 for(const [f,data] of files){
  assert.ok(data.length>1000,f);total+=data.length;assert.equal(data.length%frame,0,f);
  const n=data.length/frame;let end=0;
  assert.equal(data[4],0,f+" starts without a debt");
  for(let i=0;i<n;i++){
   assert.equal(data.readUInt16BE(i*frame),0xfff3,f+" frame "+i);
   const from=i*131-data[i*frame+4],bits=data.readUIntBE(i*frame+4,3)>>3&4095;
   assert.ok(from>=end,f+" frame "+i);end=from+Math.ceil(bits/8);assert.ok(end<=(i+1)*131,f+" frame "+i+" is whole");
  }
  const mood=partsOf(f)[1];
  assert.ok(n*step>.25&&n*step<=extraTalk[mood]+1e-9,f+" "+n*step+" s");
 }
 assert.ok(total<6*1024*1024,"total "+total);
});
test("no two recordings are the same sound",()=>{
 const seen=new Map();for(const [f,data] of files){const k=data.toString("latin1");assert.ok(!seen.has(k),f+" = "+seen.get(k));seen.set(k,f)}
});
test("the words are exactly the approved ones, in both languages",()=>{
 assert.deepEqual(helpLines,approved.down);assert.deepEqual(courage,approved.encourage);
 assert.deepEqual(Object.keys(courage).sort(),[...heroes].sort());assert.deepEqual(bosses,Object.keys(approved.boss));assert.deepEqual([...bosses].sort(),[...bossIds].sort());
 for(const id of bosses)for(const mood of ["enter","fall"])assert.deepEqual(bossWords[id][mood],approved.boss[id][mood],id);
 for(const [ar,en] of [...helpLines,...Object.values(courage).flat(),...Object.values(bossWords).flatMap(b=>[...b.enter,...b.fall]),...Object.values(powerNames)]){
  assert.match(ar,/[\u0600-\u06ff]/);assert.match(en,/^[\x20-\x7e]+$/);
 }
});
test("the recorder keeps each hero's own voice, and the bosses use speakers no hero has",async()=>{
 const [old,made]=await Promise.all(["tools/generate-voices.py","tools/generate-approved-voices.py"].map(f=>readFile(new URL(f,root),"utf8")));
 const voices=s=>new Set(s.match(/\b(?:ar|en)-[A-Z]{2}-\w+Neural\b/g)),part=made.slice(made.indexOf("BOSS_CAST = {"),made.indexOf("HERO_MOODS"));
 const hero=voices(old.slice(old.indexOf("CAST = {"),old.indexOf("BOSS_VOICES"))),boss=voices(part);
 assert.equal(hero.size,36);for(const v of boss)assert.ok(!hero.has(v),v+" belongs to a hero");
 const rows=[...part.matchAll(/^ {4}"([gm]\d)": dict\((.*)\),$/gm)];assert.deepEqual(rows.map(r=>r[1]),bosses);
 assert.equal(new Set(rows.map(r=>r[2])).size,12,"twelve different settings");
 const limits=JSON.parse(made.match(/LONGEST = \.25, (\{.*\})/)[1]);assert.deepEqual(limits,extraTalk);
 assert.match(made,/voice, pitch = CAST\[who\]/);assert.match(made,/rate = base\.RATE/);
});

// ------------------------------------------------------------------ the name of an ultimate
test("the spoken name is that of the power really fired, for every hero, power and place",()=>{
 assert.deepEqual([...powers].sort(),Object.keys(impacts).sort());
 for(const job of Object.keys(classes)){
  const g=run(job),own=classes[job].ult;let shown;g.onUltimate=u=>shown=u;g.nameUlt=()=>{};
  for(const kind of powers)for(const slot of [0,1]){
   g.loadout[slot]=kind;g.ultCharge[slot]=100;g.stormT=0;g.mode="playing";g.active().hp=g.active().maxHp=99999;g.tryUlt(slot);
   const mood=ultMood(shown.kind,shown.native);
   if(kind===own&&slot===0){assert.equal(mood,"ult");assert.equal(shown.name,seals[job][0]);continue}
   assert.equal(mood,"ult-"+kind);assert.equal(shown.name,powerNames[kind][0],"the voice says what the screen shows");
   assert.deepEqual(spokenLines(job,mood),[powerNames[kind]]);
   for(const lang of langs)assert.ok(files.has(clipPath(job,mood,lang)),job+" "+mood);
  }
 }
 assert.equal(ultMood("from-a-newer-version"),"hype","an unknown power gets the line without a name");
});
test("one bag and one table serve the old and the new lines",()=>{
 assert.deepEqual(spokenLines("mage","cheer"),linesOf("mage","cheer"));assert.equal(spokenTakes("mage","encourage"),4);assert.equal(spokenTakes("mage","ult"),1);
 assert.equal(spokenLines("boss","low"),bossLines.low);assert.equal(spokenLines("g3","low"),bossLines.low,"the low-health line stays shared");
 assert.equal(talkOf("mage","call"),talk.call);assert.equal(talkOf("mage","ult"),talk.ult);assert.equal(talkOf("mage","ult-fire"),extraTalk.ult);
 assert.equal(talkOf("boss","enter"),talk.enter);assert.equal(talkOf("m2","enter"),extraTalk.enter);assert.equal(talkOf("m2","low"),talk.low);
 for(const bad of [["mage","ult-nothing"],["mage","ult-toString"],["mage","enter"],["g0","down"],["nobody","down"],["toString","down"],["g0","low"]])assert.equal(has(...bad),false,bad.join());
 assert.equal(has("mage","encourage",3),true);assert.equal(has("mage","encourage",4),false);assert.equal(has("mage","encourage",-1),false);
 // Every line of a bag is drawn once before any comes again.
 for(const [who,mood] of [["mage","encourage"],["g0","enter"],["tide","down"]]){
  const bag=shuffler("ar",Math.random,spokenLines),n=spokenTakes(who,mood),seen=Array.from({length:n},()=>bag.next(who,mood));
  assert.equal(new Set(seen).size,n);assert.notEqual(bag.next(who,mood),seen.at(-1));
 }
 assert.ok(shuffler("ar").next("mage","call")>=0,"the older use still works");
 // While a file cannot be read, the drawn voice stands in for the new lines too.
 for(const mood of ["down","encourage","ult-fire"])assert.ok(voiceNotes("mage",mood).length);assert.deepEqual(voiceNotes("mage","ult-fire"),voiceNotes("mage","ult"));
});
test("a boss speaks with the voice of the name over its health",()=>{
 for(const id of bosses)assert.deepEqual(bossNames[id],approved.boss[id].name);
 const voice=(name,originBoss,more,moment="enter")=>bossVoiceOf({name,originBoss,...more},moment);
 assert.equal(voice("سلطان الكثبان",6,{master:0}),"m0");assert.equal(voice("Eclipse King",1,{master:3},"fall"),"m3");
 assert.equal(voice("حارس البرج · رماد الأعتى",1),"g1");assert.equal(voice("رماد",3),"boss","a name on another body is nobody's");
 assert.equal(voice("عاصف الرمال",2,{spire:{floor:25}}),"boss","the tower has names of its own");assert.equal(voice("مرآة الصقيع",4),"boss");
 assert.equal(voice("سلطان الكثبان",6,{master:0},"low"),"boss");assert.equal(bossVoiceOf(null,"enter"),"boss");assert.equal(bossVoiceOf({originBoss:2},"enter"),"boss");
 const met=new Set(),meet=(wave,set)=>{const g=run("warrior");set(g);g.wave=wave;g.beginBoss();return bossVoiceOf(g.enemies.find(u=>u.enemyKind==="boss"),"enter")};
 for(let w=1;w<=4;w++)met.add(meet(w,()=>{}));assert.deepEqual([...met],["m0","m1","m2","m3"],"the masters of the adventure");
 for(const w of [1,25])assert.equal(meet(w,g=>g.tower=true),"boss");
 // With a team the guardians come under their own names, also when they return stronger.
 const team=g=>new Party(g,partyAPI(g),["warrior","mage"],0,true);
 for(const w of [1,5,9,10,17])assert.match(meet(w,team),/^g[0-7]$/);
});

// ------------------------------------------------------------------ the player of recordings
function speaker(extra=extras){
 const sound=[],asked=[],audio={currentTime:0,decodeAudioData:async path=>({duration:2,path,getChannelData:()=>new Float32Array([.5])}),
  createGain:()=>({gain:{value:0,setTargetAtTime(){}},connect(x){return x},disconnect(){}}),
  createBufferSource:()=>({playbackRate:{value:1},connect(x){return x},start(at){sound.push({path:this.buffer.path,at,rate:this.playbackRate.value})},stop(at){sound.find(s=>s.path===this.buffer.path).cut=at}})};
 const player=clipPlayer({audio,lang:"ar",out:()=>({}),volume:()=>1,allowed:()=>true,duck(){},get:async path=>{asked.push(path);return path},extra});
 return {player,sound,asked,audio};
}
const settle=()=>new Promise(ok=>setTimeout(ok));
test("the clip player plays the new lines only when it was given them",async()=>{
 const {player,sound,asked}=speaker();let drawn=0;
 player.play("mage","ult-fire",{synth:()=>drawn++});await settle();assert.deepEqual(sound.map(s=>s.path),["./assets/vc-mage-ult-fire-ar.mp3"]);
 player.play("g4","fall",{take:1,synth:()=>drawn++});await settle();assert.equal(sound.at(-1).path,"./assets/vc-g4-fall-ar-2.mp3");assert.equal(drawn,0);
 player.play("mage","ult-nothing",{synth:()=>drawn++});player.play("mage","encourage",{take:4,synth:()=>drawn++});assert.equal(drawn,2);
 const old=speaker(null);old.player.play("mage","ult-fire",{synth:()=>drawn++});old.player.play("mage","ult",{synth:()=>drawn++});await settle();
 assert.equal(drawn,3);assert.deepEqual(old.asked,["./assets/vc-mage-ult-ar.mp3"]);assert.equal(asked.length,2);
});
test("only the recordings this fight can use are decoded ahead",async()=>{
 const list=wanted([{job:"mage",loadout:["ice","fire"],own:"ice"},{job:"ninja",loadout:["fire",null],own:"dark"}],"m1");
 assert.deepEqual(list.filter(x=>x[1].startsWith("ult")),[["mage","ult-fire",0],["ninja","ult-fire",0]]);
 assert.equal(list.filter(x=>x[1]==="down").length,4);assert.equal(list.filter(x=>x[0]==="m1").length,4);assert.ok(list.every(x=>has(...x)));
 const {player,asked}=speaker();await player.preload(["mage","boss"],list);
 for(const [who,mood,take] of list)assert.ok(asked.includes(clipPath(who,mood,"ar",take)));
 assert.equal(new Set(asked).size,asked.length,"nothing is read twice");
 const plain=speaker();await plain.player.preload(["mage"]);assert.ok(plain.asked.every(f=>manifest.includes(f)));assert.equal(plain.asked.length,9);
});

// ------------------------------------------------------------------ who may speak when
// The door of game.js in small: one clock, and each line sounds for its whole turn.
function stage(){
 let now=0;const heard=[],sounds=[],door=voiceTurns({sounding:tag=>sounds.some(s=>s.tag===tag&&s.end>now),hush:tag=>{door.clear(tag);for(const s of sounds)if(s.tag===tag&&s.end>now){s.end=now;s.cut=true}}});
 return {heard,sounds,door,get now(){return now},
  say(tag,who,mood,options={}){return door.ask(tag,()=>{const s={tag,who,mood,from:now,end:now+talkOf(who,mood)};sounds.push(s);heard.push(s)},options)},
  pass(seconds){for(let i=Math.round(seconds*20);i>0;i--){now+=.05;door.tick(.05)}}};
}
test("the ranks of today stay: last words of a boss, the player's hero, other boss words, teammates",()=>{
 const s=stage();
 s.say("team","mage","encourage");assert.equal(s.heard.length,1);
 s.say("boss","g2","enter");assert.equal(s.heard.at(-1).who,"g2");assert.ok(s.sounds[0].cut,"the teammate makes way");
 s.say("team","ninja","down");assert.equal(s.heard.length,2,"a call waits for the boss");
 s.say("","mage","ult-fire");assert.equal(s.heard.at(-1).mood,"ult-fire");assert.ok(s.sounds[1].cut);
 s.say("scream","g2","fall");assert.equal(s.heard.at(-1).mood,"fall");
 let lost=0;s.say("","mage","ult-ice",{dropped:()=>lost++});assert.equal(s.heard.at(-1).mood,"fall","nobody talks over the last words");
 s.pass(8);
 for(const [i,a] of s.sounds.entries())for(const b of s.sounds.slice(i+1))assert.ok(a.end<=b.from+1e-9||b.end<=a.from+1e-9,"two voices at once: "+a.mood+" and "+b.mood);
});
const fight=(n=3)=>{
 const heroesOf=["warrior","mage","ninja","tide"].slice(0,n+1).map(job=>({job,alive:true,hp:100,maxHp:100}));
 const team=heroesOf.map((hero,i)=>({hero,open:true,helped:false,far:i})),words=teamWords(shuffler("ar",Math.random,spokenLines)),said=[];let now=0,hushed=0;
 const go=(seconds,free=true)=>{for(let i=Math.round(seconds*20);i>0;i--){now=Math.round((now+.05)*100)/100;const r=words.tick({now,self:heroesOf[0],team,free:typeof free==="function"?free(now):free});if(r.hush)hushed++;if(r.line)said.push({at:now,...r.line})}};
 return {heroesOf,team,said,go,words,get now(){return now},get hushed(){return hushed}};
};
const near=(a,b,note)=>assert.ok(Math.abs(a-b)<.11,note+": "+a+" not "+b);
test("a fallen teammate calls after 0.8 s, then every 12 s, at most 3 times for each fall",()=>{
 assert.deepEqual([helpWait,helpGap,helpMost],[.8,12,3]);
 const f=fight(1);f.go(2);f.heroesOf[1].alive=false;const fell=f.now;f.go(60);
 assert.equal(f.said.length,3);f.said.forEach((x,i)=>{near(x.at-fell,.8+12*i,"call "+i);assert.equal(x.mood,"down");assert.equal(x.unit,f.heroesOf[1]);assert.deepEqual(x.text,spokenLine("mage","down",x.take))});
 assert.notEqual(f.said[0].take,f.said[1].take);
 f.heroesOf[1].alive=true;f.go(1);f.heroesOf[1].alive=false;const again=f.now;f.go(3);assert.equal(f.said.length,4,"a new fall counts anew");near(f.said[3].at-again,.8,"again");
});
test("the call ends at once when somebody comes to help, and none follows meanwhile",()=>{
 const f=fight(1);f.heroesOf[1].alive=false;f.go(1);assert.equal(f.said.length,1);assert.equal(f.hushed,0);
 f.team[1].helped=true;f.go(.05);assert.equal(f.hushed,1);f.go(30);assert.equal(f.said.length,1);assert.equal(f.hushed,1,"told once");
 // Helped long after the call was over: nobody else is cut.
 const g=fight(1);g.heroesOf[1].alive=false;g.go(5);g.team[1].helped=true;g.go(2);assert.equal(g.hushed,0);
 // One who cannot be helped up any more does not beg.
 const h=fight(1);h.heroesOf[1].alive=false;h.team[1].open=false;h.go(30);assert.equal(h.said.length,0);
});
test("one encouragement under 30%, again only after 50% and never within 20 s, from the nearest who stands",()=>{
 assert.deepEqual([redBelow,redAgain,courageGap],[.3,.5,20]);
 const f=fight(3),me=f.heroesOf[0];f.team[1].far=9;f.team[2].far=4;f.team[3].far=6;
 me.hp=30;f.go(2);assert.equal(f.said.length,0,"30% is not under 30%");
 me.hp=29;f.go(60);assert.equal(f.said.length,1);assert.equal(f.said[0].unit,f.heroesOf[2]);assert.equal(f.said[0].mood,"encourage");assert.deepEqual(f.said[0].text,courage.ninja[f.said[0].take]);
 me.hp=50;f.go(1);me.hp=10;f.go(30);assert.equal(f.said.length,1,"50% is not above 50%");
 me.hp=51;f.go(1);me.hp=10;f.go(1);assert.equal(f.said.length,2);const second=f.said[1].at;
 me.hp=80;f.go(1);me.hp=10;f.go(17);assert.equal(f.said.length,2,"not within 20 s");f.go(3);assert.equal(f.said.length,3);assert.ok(f.said[2].at-second>=20);
 // Four different lines come from a bag before one is heard again.
 const g=fight(1);const takes=[];for(let i=0;i<4;i++){g.heroesOf[0].hp=10;g.go(1);g.heroesOf[0].hp=100;g.go(25);takes.push(g.said.at(-1).take)}assert.deepEqual(takes.sort(),[0,1,2,3]);
});
test("nobody is encouraged alone, fallen, or by the fallen",()=>{
 const f=fight(1);f.heroesOf[1].alive=false;f.team[1].open=false;f.heroesOf[0].hp=5;f.go(5);assert.equal(f.said.length,0);
 const g=fight(1);g.heroesOf[0].alive=false;g.heroesOf[0].hp=0;g.go(5);assert.equal(g.said.length,0,"the player's own hero neither calls nor is encouraged");
});
test("a call for help goes before an encouragement, and both wait until nobody speaks",()=>{
 const f=fight(2);f.heroesOf[1].alive=false;f.go(.7,false);f.heroesOf[0].hp=5;f.go(3,false);assert.equal(f.said.length,0,"somebody else speaks");
 let until=0;f.go(12,now=>{const free=now>=until,line=f.said.at(-1);if(free&&line&&line.at+talkOf(line.unit.job,line.mood)>now)return false;return free});
 assert.deepEqual(f.said.map(x=>x.mood),["down","encourage"]);assert.ok(f.said[1].at>=f.said[0].at+extraTalk.down-.051,"no overlap");assert.equal(f.said[1].unit,f.heroesOf[2]);
 // Two who fell together take turns.
 const g=fight(2);g.heroesOf[1].alive=g.heroesOf[2].alive=false;let end=0;g.go(6,now=>{const l=g.said.at(-1);if(l)end=l.at+extraTalk.down;return now>=end});
 assert.deepEqual(new Set(g.said.map(x=>x.unit)),new Set([g.heroesOf[1],g.heroesOf[2]]));assert.equal(g.said.length,2);
});
test("a new fight starts with nothing owed",()=>{
 const f=fight(1);f.heroesOf[0].hp=5;f.heroesOf[1].alive=false;f.go(1);f.words.reset();f.heroesOf[1].alive=true;f.go(1);assert.equal(f.said.at(-1).mood,"encourage");
});
