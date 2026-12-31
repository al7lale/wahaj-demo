// Wording rules for both languages, read from the shipped files. The screens are checked in translation-browser.cjs.
import test from "node:test";
import assert from "node:assert/strict";
import {readdir,readFile} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {fileURLToPath} from "node:url";
import "./harness.mjs";
import server from "../coop-server.cjs";
const root=new URL("../",import.meta.url),read=f=>readFile(new URL(f,root),"utf8"),arabic=/[\u0600-\u06ff]/;
const modules=(await readdir(new URL("assets/",root))).filter(f=>f.endsWith(".js")&&!/^(index-|three-|peerjs|wahaj-stability)/.test(f)).map(f=>"assets/"+f);
const shipped=Object.fromEntries(await Promise.all(["index.html","manifest.webmanifest",...modules].map(async f=>[f,await read(f)])));
// Runs code with English chosen, in its own process: the language is fixed when the modules load.
const english=async(code,...args)=>JSON.parse((await promisify(execFile)(process.execPath,["--input-type=module","-e",'globalThis.document={documentElement:{dataset:{startLanguage:"en"}}};'+code,...args],{cwd:fileURLToPath(root),timeout:60000})).stdout);

test("the Arabic text has no transliterated or slang word where a plain one exists",()=>{
 const wrong=/راوند|بونص|بوكس|ميثك|بوشن|روح البوس|البوس |ربعك|اللي |حرجة|PeerJS للاتصال/;
 for(const [file,text] of Object.entries(shipped))text.split("\n").forEach((line,i)=>assert.doesNotMatch(line,wrong,file+":"+(i+1)));
});
test("a numbered round has one name: الجولة in Arabic, Round in English",async()=>{
 // The other meaning of the word, a ring on the ground, stays.
 for(const [file,text] of Object.entries(shipped))assert.doesNotMatch(text,/الدائرة (?:"|\$\{|[0-9٠-٩])|زعيم الدائرة|انتهت الدائرة|أعلى دائرة/,file);
 assert.deepEqual(await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(["الجولة 7","الجولة ١","زعيم الجولة","انتهت الجولة"].map(tr)))'),["Round 7","Round 1","Round boss","The round is over"]);
});
test("every fixed text handed to the translator, a banner, a popup or a notice has an English form",async()=>{
 const texts=new Set();
 for(const file of modules.filter(f=>f!=="assets/locale.js"))for(const call of shipped[file].matchAll(/(?<![\w$])(tr|banner|popup|feedback|notify)\(/g)){
  // Only literals that stand alone as an argument: the others have their English beside them or are joined first.
  const from=call.index+call[0].length,part=shipped[file].slice(from,from+260).split(/;|\n\s*\n/)[0];
  for(const m of part.matchAll(/(^|,)\s*"([^"]*[\u0600-\u06ff][^"]*)"\s*(?=[,)])/g))if(call[1]!=="tr"||!m.index)texts.add(JSON.parse('"'+m[2]+'"'));
 }
 assert.ok(texts.size>60,"found "+texts.size);
 const left=await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).filter(t=>/[\\u0600-\\u06ff]/.test(tr(t)))))',JSON.stringify([...texts]));
 assert.deepEqual(left,[]);
});
test("an online Power Round sends no notice, boss name or title that an English screen shows in Arabic",async()=>{
 const seen=new Set(),add=v=>{if(typeof v==="string"&&arabic.test(v))seen.add(v)};
 for(const [n,roll] of [[1,.3],[2,.9],[3,.9],[4,.9],[6,.9],[10,.9],[16,.3],[20,.1],[21,.3],[25,.9],[30,.1],[31,.1],[40,.9]]){
  const members=["warrior","ninja"].map(job=>({job,nick:job,start:1,kit:[null,null,null,null],socket:{readyState:1,bufferedAmount:0,send(raw){
   const f=JSON.parse(raw);if(!f.players)return;for(const k of ["kicker","big","sub"])add(f.banner?.[k]);for(const u of f.units){add(u.name);add(u.title)}}}}));
  const room={power:true,members,seed:887+n};await server.start(room);
  const g=room.game,go=k=>{while(k--)server.update(room)};
  g.compositionRoll=()=>roll;g.boxRandom=()=>n%2;g.clearCombat();g.wave=n;g.killGoal=g.goalFor(n);g.applyRound(n);g.fillMobs();
  for(const p of g.party.players)p.hero.iFrame=999;
  go(4);const q=g.trial.encounter;q.pending=true;go(84);assert.ok(q.foe);
  if(n%2)g.kill(q.foe);else g.trial.time=q.end;
  go(4);for(let i=0;i<60&&g.phase==="hunt";i++){g.fillMobs();const u=g.enemies.find(u=>u.alive&&!u.node&&!u.hunter);u?g.kill(u):go(1)}
  go(4);const b=g.enemies.find(u=>u.alive&&u.enemyKind==="boss");if(b){b.shields=0;g.kill(b)}go(4);g.party.close();
 }
 // The probe really met each kind of notice.
 for(const part of ["قفزة صعوبة","ظهر زعيم المكافأة","هرب زعيم المكافأة","ربحتم","وحش الصندوق","ذهب مضاعف","زعيم رئيسي","زعيم مصغّر","أنهيت","كسوف · 31"])assert.ok([...seen].some(t=>t.includes(part)),part);
 const left=await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).map(t=>[t,tr(t)])))',JSON.stringify([...seen]));
 assert.deepEqual(left.filter(([,e])=>arabic.test(e)),[]);
 const say=Object.fromEntries(left);assert.equal(say["أنهيت المستوى البرونزي!"],"You cleared Bronze!");assert.equal(say["كسوف · 31"],"Eclipse · 31");assert.equal(say["قفزة صعوبة جديدة!"],"Difficulty jump!");
});
test("two allies in resonance are named in English for every pair of bosses",async()=>{
 const names=await english(`const {tr}=await import("./assets/locale.js"),{resonance}=await import("./assets/embers.js"),kits=["pauldrons","runes","wind","halo","ice","crescent","sun","wings"];
  console.log(JSON.stringify([...new Set(kits.flatMap(a=>kits.map(b=>tr(resonance({kit:a},{kit:b})))))]))`);
 assert.deepEqual(names.sort(),["Ash Thunder","Dusk Frost","Healing Sun"]);
});
test("a count reads from the first number in Arabic too",()=>{
 // Spaces around the slash let a right-to-left line show 0 / 7 as 7 / 0.
 assert.match(shipped["index.html"],/الوحوش: 0\/7</);assert.match(shipped["assets/game.js"],/t\.killGoal\)\}\/\$\{t\.killGoal\}/);
 assert.match(shipped["assets/rooms.js"],/team\.length \+ "\/4"/);
});
test("English uses one name for each place",()=>{
 for(const [file,text] of Object.entries(shipped))assert.doesNotMatch(text,/"Wahj Market"|"Market"|Power [Cc]hallenge|skip ticket|Host peer room|Most kills/,file);
 assert.ok(arabic.test(shipped["manifest.webmanifest"]));
});
test("no Arabic word is glued to a name that is added later, and the levels have whole sentences",async()=>{
 // A letter that waits for its word (with a stretch mark or a bare article) reads as two broken pieces.
 for(const [file,text] of Object.entries(shipped))assert.doesNotMatch(text,/[\u0621-\u064a]\u0640["`'<$]|(?<![\u0621-\u064a])(?:\u0627\u0644|[\u0628\u0643\u0644])["`]\s*\+/,file);
 const {tierSays,tiers}=await import("../assets/gear.js"),all=Object.values(tierSays).flat();
 assert.deepEqual(Object.values(tierSays).map(list=>list.length),[tiers.length-1,tiers.length,tiers.length]);
 const said=await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).map(t=>tr(t))))',JSON.stringify(all));
 for(const [i,text] of said.entries())assert.match(text,/^(?:Beat the (?:Bronze|Silver|Gold) boss|You cleared (?:Bronze|Silver|Gold|Eclipse)!|(?:Bronze|Silver|Gold|Eclipse) unlocked!)$/,all[i]);
 assert.equal(new Set(said).size,all.length);
});
test("every plain text of the interface stands once, in one table",async()=>{
 const {words}=await import("../assets/words.js"),used=[];
 for(const [file,text] of Object.entries(shipped)){
  if(file==="assets/words.js"||file==="assets/guest-save.js")continue; // the page loads guest-save.js before a language is known
  // The English beside the Arabic in the code would be a second place to keep right.
  assert.doesNotMatch(text,/\b(?:en|english) ?\? ?(?:"[^"\n]*"|'[^'\n]*'|`[^`$\n]*`) ?: ?["'`][^"'`$\n]*[\u0600-\u06ff]/,file);
  assert.doesNotMatch(text,/\b(?:say|label|txt)\("[^"\n]*[\u0600-\u06ff][^"\n]*", ?"[^"\n]*"\)/,file);
  for(const m of text.matchAll(/(?<![\w$.])tr\(("(?:[^"\\\n]|\\.)*")(?:, ?"([^"\n]*)")?\)/g))used.push([JSON.parse(m[1]),m[2],file]);
 }
 assert.ok(used.length>600,String(used.length));
 const known=text=>!arabic.test(text)||Object.hasOwn(words,text);
 for(const [text,form,file] of used)assert.ok(form?Object.hasOwn(words,text+"#"+form):known(text)||text.split(" · ").every(known),file+": "+text+" "+(form||""));
 for(const [key,value] of Object.entries(words)){assert.ok(value||!key.trim(),key);assert.doesNotMatch(value,arabic,key);if(key.includes("#"))assert.ok(Object.hasOwn(words,key.slice(0,key.lastIndexOf("#"))),key)}
 const text=await read("assets/words.js"),keys=[...text.slice(0,text.indexOf("\n};")).matchAll(/^("(?:[^"\\]|\\.)*"):/gm)].map(m=>m[1]);assert.equal(new Set(keys).size,keys.length,"no text twice");
});
test("lists and tables of the interface hold no Arabic with its English beside it",()=>{
 // What may stay as [Arabic, English], and how many pairs: catalogues of names, spoken lines, story chapters,
 // privacy sentences, words needed before a language is known, and the camera window, which has a language switch of its own.
 const kept={"finery.js":20,"wares.js":48,"marks.js":18,"second.js":36,"trials.js":18,"hazards.js":5,"home-board.js":6,"guest-save.js":14,
  "hype.js":43,"dawn.js":4,"game.js":3,"player-panel.js":7,"letter.js":1,"failure.js":3,"locale.js":3,"camera.js":15,
  // The style-set catalogue: 240 names and 4 styles, each beside its shape. tests/style-sets.mjs checks that every one has both languages.
  "style-set-data.js":244};
 const literal='"(?:[^"\\\\\\n]|\\\\.)*"',pair=()=>new RegExp("(tr\\(\\s*)?("+literal+")(?=\\s*,\\s*("+literal+"))","g");
 const pairs=text=>[...text.matchAll(pair())].filter(([,call,ar,eng])=>!call&&arabic.test(ar)&&!arabic.test(eng)&&/[a-z]/i.test(eng)&&!/^"#[\da-f]{6}"$/i.test(eng)).map(m=>m[2]+" "+m[3]);
 // The check itself notices a table, also behind other texts, and leaves a second form alone.
 assert.deepEqual(pairs('a={x:["play","book","قصة","Story"]};b=[["نص","Text"]];tr("نص","form")'),['"قصة" "Story"','"نص" "Text"']);
 for(const [file,text] of Object.entries(shipped)){
  const name=file.replace("assets/","");if(!name.endsWith(".js")||name==="words.js")continue;
  const found=pairs(text);assert.equal(found.length,kept[name]||0,file+": "+found.slice(0,60).join(", "));
 }
});
test("one Arabic text with two English meanings keeps both",async()=>{
 const got=await english('await import("./assets/locale.js").then(({tr})=>console.log(JSON.stringify([tr("هدية اليوم"),tr("هدية اليوم","home"),tr("نتائجي"),tr("نتائجي","home"),tr("الصناديق"),tr("الصناديق","home"),tr("انتظار المهارة"),tr("انتظار المهارة","branch")])))');
 assert.deepEqual(got,["Login rewards","Daily Gift","My scores","My Scores","Boxes","Chests","Cooldown","Skill waiting"]);
});
test("a rapid wave has one English name, alone and online",async()=>{
 for(const [file,text] of Object.entries(shipped))assert.doesNotMatch(text,/(?:fast|quick|swift) wave/i,file);
 assert.deepEqual(await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(["موجة سريعة","زعيم رئيسي · موجة سريعة"].map(t=>tr(t))))'),["Rapid wave","Boss · Rapid wave"]);
});
