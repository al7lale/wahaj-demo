// v1.4.1 without a browser: the recorded shouts, their texts, and the wiring of the pickers and the home panel.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {manifest,heroes,clipPath,langs} from "../assets/voice-clips.js";
import {answers,boasts,bossLines,calls,cheers,lineOf,lines,linesOf,praise,talk,women} from "../assets/hype.js";
import {aliasIn,guestProfile,newName} from "../assets/guest-save.js";
import {run} from "./harness.mjs";
import {Party} from "../assets/party.js";
import {partyAPI} from "../assets/game.js";
import {seals} from "../assets/marks.js";
// The same text whether the checkout has Windows or Unix line endings.
const source=async f=>(await readFile(new URL("../"+f,import.meta.url),"utf8")).replace(/\r\n/g,"\n");
const marksOf=/[\u064b-\u0652]/g;

// CAST in the generator: hero, two voices, the shared lines of three moods, and the ultimate.
const cast=async()=>{
 const py=await source("tools/generate-voices.py"),shared=Object.fromEntries([...py.matchAll(/^([A-Z]+) = \("([^"]+)", "([^"]+)"\)$/gm)].map(([,k,ar,en])=>[k,[ar,en]]));
 const words=list=>list.split(", ").map(k=>shared[k]);
 return [...py.matchAll(/^ {4}"(\w+)": \(\("([\w-]+)", "([+-]\d+Hz)"\), \("([\w-]+)", "([+-]\d+Hz)"\),\n {8}\(([A-Z, ]+)\), \(([A-Z, ]+)\), \(([A-Z, ]+)\),\n {8}\("([^"]+)", "([^"]+)"\)\),$/gm)]
  .map(([,job,ar,,en,,call,cheer,hype,...ult])=>({job,ar,en,call:words(call),cheer:words(cheer),hype:words(hype),ult}));
};
// BOSS_LINES in the generator, by moment.
const bossCast=async()=>{
 const py=await source("tools/generate-voices.py"),part=py.slice(py.indexOf("BOSS_LINES = {"),py.indexOf("def name_of("));
 return Object.fromEntries([...part.matchAll(/^ {4}"(\w+)": \(\n((?: {8}\(.*\),\n)+) {4}\),$/gm)].map(([,mood,rows])=>[mood,[...rows.matchAll(/\("([^"]+)", "([^"]+)"\)/g)].map(m=>[m[1],m[2]])]));
};
// Letters without a vowel mark of their own. Long vowels and the silent ل of a sun article are written by the letter itself.
function bare(text){
 const letters=[...text.matchAll(/([\u0621-\u064a ])([\u064b-\u0652]*)/g)].map(m=>[m[1],m[2]]);
 return letters.filter(([c,own],i)=>{
  if(c===" "||/[^\u0651]/.test(own))return false;
  const [was,mark]=letters[i-1]??["",""],[,next]=letters[i+1]??["",""];
  return !("اىآ".includes(c)||c==="و"&&mark.includes("\u064f")||c==="ي"&&mark.includes("\u0650")||c==="ل"&&was==="ا"&&next.includes("\u0651"));
 }).map(x=>x[0]);
}
test("every Arabic line the generator reads is fully voweled",async()=>{
 assert.ok(bare("ولعها").length&&bare("وَلعْهَا").length,"the check notices a missing mark");
 const all=await cast();assert.deepEqual(all.map(c=>c.job),heroes);
 for(const c of all)for(const [ar,en] of [...c.call,...c.cheer,...c.hype,c.ult]){
  assert.deepEqual(bare(ar),[],c.job+" "+ar);assert.match(ar,/!$/);assert.ok(ar.split(" ").length<=3);
  assert.match(en,/^[A-Z][a-z' ]+!$/,en+" is written as words, never as capitals to spell out");assert.ok(en.split(" ").length<=3);
 }
 const boss=Object.values(await bossCast()).flat();assert.equal(boss.length,7);for(const [ar,en] of boss){assert.deepEqual(bare(ar),[],ar);assert.match(en,/^[A-Z][a-z']*( [A-Za-z']+)*!( [A-Z][a-z']*( [A-Za-z']+)*!)?$/)}
});
test("each recording and its bubble are the same line, for every hero, mood, take and language",async()=>{
 // The generator writes a final ة as ه, or the voices would say a ت.
 const plain=s=>s.replace(marksOf,"").replaceAll("!","").replace(/ة$/,"ه").trim(),same=(a,b)=>assert.deepEqual([plain(a[0]),a[1].toLowerCase()],[plain(b[0]),b[1].toLowerCase()]);
 assert.deepEqual(Object.keys(lines),heroes);
 for(const c of await cast()){
  for(const [mood,pool] of [["call",calls],["cheer",cheers],["hype",boasts]]){
   const said=linesOf(c.job,mood);assert.equal(said.length,c[mood].length,c.job+" "+mood);assert.equal(new Set(said).size,said.length);
   said.forEach((line,take)=>{same(line,c[mood][take]);assert.equal(line,lineOf(c.job,mood,take));assert.ok(pool.includes(line));for(const lang of langs)assert.ok(manifest.includes(clipPath(c.job,mood,lang,take)))});
  }
  for(const [ar] of [...c.call,...c.cheer,...c.hype,c.ult])assert.doesNotMatch(ar,/ة[\u064b-\u0652]*!/,c.job+" would end in an audible ت");
  assert.deepEqual([plain(c.ult[0]),plain(c.ult[1])],[plain(seals[c.job][0]),seals[c.job][1]],c.job);
 }
 const boss=await bossCast();assert.deepEqual(Object.keys(boss),Object.keys(bossLines));
 for(const [mood,rows] of Object.entries(bossLines)){assert.equal(rows.length,boss[mood].length);rows.forEach((line,i)=>same(line,boss[mood][i]))}
 assert.ok(!calls.flat().some(t=>t.includes("ولّع")));
});
test("in a fight, every bubble is the line its speaker was recorded with",()=>{
 for(let i=0;i<heroes.length;i++){
  const team=[0,1,2,3].map(k=>heroes[(i+k*5)%18]),g=run(team[0]),party=new Party(g,partyAPI(g),team,0,true);
  for(const p of party.players)p.hero.hp=p.hero.maxHp=99999;
  g.hypeRandom=()=>0;g.nextHype=0;g.ultCharge[0]=100;g.stormT=0;g.tryUlt(0);
  assert.ok(g.hypes.length>=1);for(const h of g.hypes){assert.equal(h.mood,"call");assert.equal(h.text,lineOf(h.unit.job,"call",h.take),h.unit.job)}
  g.cheerFor(0);assert.equal(g.hypes.length,3);for(const h of g.hypes){assert.equal(h.mood,"cheer");assert.equal(h.text,lineOf(h.unit.job,"cheer",h.take),h.unit.job)}
  party.close();
 }
 // Two heroes never answer with the same words. Whoever has nothing else left stays quiet, and the next one speaks.
 assert.deepEqual(answers(["warrior","heavy","mage"],()=>0),[[0,.35,0],[1,.78,1]]);
 const only=(job,mood,said)=>said.includes(lineOf(job,mood))?-1:0;
 assert.deepEqual(answers(["warrior","heavy","mage"],()=>0,only),[[0,.35,0],[2,.78,0]]);assert.deepEqual(answers(["warrior","heavy","tide"],()=>0,only),[[0,.35,0]]);
 assert.deepEqual(praise(3).map(x=>x[0]),[0,1,2]);
});
test("a drawn guest name follows the language, a typed one never changes",()=>{
 assert.equal(aliasIn("صقر شجاع 10",true),"Brave Falcon 10");assert.equal(aliasIn("Brave Falcon 10"),"صقر شجاع 10");
 for(const en of [false,true])for(let a=0;a<6;a++)for(let b=0;b<6;b++){
  const picks=[a,b,89],name=newName(en,()=>picks.shift()),other=aliasIn(name,!en);
  assert.equal(aliasIn(name,en),name);assert.notEqual(other,name);assert.match(other,en?/^[\u0600-\u06ff]+ [\u0600-\u06ff]+ 99$/:/^[A-Z][a-z]+ [A-Z][a-z]+ 99$/);assert.equal(aliasIn(other,en),name,"and back");
 }
 for(const own of ["ليان","Salem","Brave Falcon","صقر شجاع","صقر شجاع 100","Brave Salem 10","Falcon Brave 10"])for(const en of [false,true])assert.equal(aliasIn(own,en),own);
 // The record knows which names were typed, even one that looks drawn, also after a reload.
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>void m.set(k,v)},g=guestProfile(s);
 assert.equal(g.typed,false);assert.equal(guestProfile(s).typed,false);g.rename("صقر شجاع 77");assert.equal(g.typed,true);assert.equal(guestProfile(s,{en:true}).typed,true);assert.equal(guestProfile(s).name,"صقر شجاع 77");
});
test("every hero has a voice of its own, and the heroines have women's voices",async()=>{
 const all=await cast(),female=/Fatima|Noura|Zariyah|Laila|Amal|Aria|Jenny|Hollie|Natasha|Michelle/;
 for(const lang of ["ar","en"]){assert.equal(new Set(all.map(c=>c[lang])).size,18);for(const c of all){assert.ok(c[lang].startsWith(lang+"-"));assert.equal(female.test(c[lang]),women.includes(c.job),c.job)}}
});
test("all 338 recordings are whole MP3 files, short, and small together",async()=>{
 let total=0;assert.equal(manifest.length,338);
 for(const f of manifest){
  const data=await readFile(new URL("../"+f,import.meta.url));total+=data.length;
  // 24 kHz, 48 kbit/s, one channel: 144 bytes and 24 ms in each frame.
  assert.equal(data.length%144,0,f);const n=data.length/144;for(let i=0;i<n;i++)assert.equal(data.readUInt16BE(i*144),0xfff3,f+" frame "+i);
  assert.ok(n*.024>.25&&n*.024<(f.includes("-boss-")?2.4:2.1),f+" "+n*.024+" s");
  // Nobody else starts to speak inside this time, so the whole file fits into it. Played for a girl it is only shorter.
  assert.ok(n*.024<=talk[f.split("-")[2]]+1e-9,f+" is longer than its turn");
 }
 assert.ok(total<2300*1024,"total "+total);
});
test("no recording needs sound from before its first frame",async()=>{
 for(const f of manifest){
  const data=await readFile(new URL("../"+f,import.meta.url));let end=0;
  // After the 4-byte header: main_data_begin (8 bits), one private bit, part2_3_length (12 bits). 9 bytes in all, so 131 bytes of sound data per frame.
  assert.equal(data[4],0,f+" starts with main_data_begin 0");
  for(let i=0;i<data.length/144;i++){
   const from=i*131-data[i*144+4],bits=data.readUIntBE(i*144+4,3)>>3&4095;
   assert.ok(from>=end,f+" frame "+i+" reaches into sound that is not its own");end=from+Math.ceil(bits/8);
   assert.ok(end<=(i+1)*131,f+" frame "+i+" is whole");
  }
 }
});
test("the pickers and the home panel are wired up",async()=>{
 const [html,picker,board,ignore]=await Promise.all(["index.html","assets/picker.js","assets/home-board.js",".gitignore"].map(source));
 const home=html.slice(html.indexOf('<section class="home"'),html.indexOf("</section>",html.indexOf('<section class="home"')));
 assert.match(home,/id="home-rank"/);assert.match(board,/getElementById\("open-board"\)\.click\(\)/);
 assert.match(picker,/go\.disabled=!flow\.ready/);assert.match(picker,/const team=flow\?\.value\(\);if\(team&&box\.open\)plan\.start\(team\)/);
 for(const line of ["graphify-out/",".graphify/"])assert.ok(ignore.split(/\r?\n/).includes(line),line);
});
