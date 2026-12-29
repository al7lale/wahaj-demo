// Wording rules for both languages, read from the shipped files. The screens are checked in translation-browser.cjs.
import test from "node:test";
import assert from "node:assert/strict";
import {readdir,readFile} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {fileURLToPath} from "node:url";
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
  for(const m of part.matchAll(/(^|,)\s*"([^"]*[\u0600-\u06ff][^"]*)"\s*(?=[,)])/g))texts.add(m[2]);
 }
 assert.ok(texts.size>60,"found "+texts.size);
 const left=await english('const {tr}=await import("./assets/locale.js");console.log(JSON.stringify(JSON.parse(process.argv[1]).filter(t=>/[\\u0600-\\u06ff]/.test(tr(t)))))',JSON.stringify([...texts]));
 assert.deepEqual(left,[]);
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
