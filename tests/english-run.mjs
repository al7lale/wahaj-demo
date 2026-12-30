// Plays the game with English chosen and prints every Arabic text that would reach the screen.
// Run by v14-batch4.mjs in its own process, because the language is fixed when the modules load.
globalThis.document={documentElement:{dataset:{startLanguage:"en"}}};
const {tr,en,localize}=await import("../assets/locale.js"),{classes,tree}=await import("../assets/embers.js");
Object.assign(document,{body:{},querySelectorAll:()=>[],querySelector:()=>({}),createTreeWalker:()=>({nextNode:()=>false})});globalThis.NodeFilter={SHOW_TEXT:4};
localize(classes,[],tree);
delete globalThis.document;
const {readFile}=await import("node:fs/promises");
const {run,tick,saved,own}=await import("./harness.mjs");
const {Party}=await import("../assets/party.js");
const {partyAPI}=await import("../assets/game.js");
const {spire}=await import("../assets/spire.js");
const {blessings}=await import("../assets/blessings.js");
const {lessons}=await import("../assets/coach.js");
const arabic=/[\u0600-\u06ff]/,leaks=new Set(),seen=new Set();
const look=(text,from,shown=tr(text))=>{if(typeof text!=="string"||!text)return;seen.add(text);if(arabic.test(shown))leaks.add(from+": "+shown)};
if(!en)leaks.add("English was not chosen");
function watch(g){
 const vfx=g.vfx,quiet={dispose(){},update(){},set(){}};
 g.vfx=new Proxy({},{get:(_,name)=>name==="popup"?(p,t)=>look(t,"popup"):name==="spawnText"?(p,t)=>{look(t,"text",t);return quiet}:name==="number"?(p,t)=>{look(String(t),"number",String(t));return quiet}:vfx[name]});
 g.notify=t=>look(t,"notice");
 const banner=g.banner;g.banner=function(...a){a.slice(0,3).forEach(t=>look(t,"banner"));return banner.apply(this,a)};
 return g;
}
function hud(g){
 g.syncHud();const h=g.hud;
 look(h.waveLabel,"round");look(h.hint,"hint");look(h.endTitle,"end");look(h.endSub,"end");look(g.legendLabel,"weapon",g.legendLabel);
 if(h.boss){look(h.boss.name,"boss");look(h.boss.title,"boss title")}
 for(const a of h.allies||[])look(a.name,"ally");
 for(const u of g.enemies)look(u.name,"monster");
 look(g.biomeLabel(g.wave),"place");look(g.modLabel(g.wave),"rule");
}
// A long solo run: every kingdom, boss, reward and phase.
saved.clear();
const g=watch(run());g.pickBlessing=()=>{};
for(let wave=1;wave<=24;wave++){
 tick(g,3);hud(g);
 if(g.phase==="hunt")g.beginBoss();
 const boss=g.enemies.find(e=>e.enemyKind==="boss"&&e.team!=="ally");
 hud(g);
 if(boss){boss.hp=boss.maxHp*.45;tick(g,4);boss.hp=boss.maxHp*.1;boss.shields=0;tick(g,4);hud(g);g.active().hp=g.active().maxHp;boss.hp=1;g.kill(boss,g.active())}
 tick(g,2);hud(g);
 if(g.drops[0])g.openRelic?.(g.drops[0]);
 g.active().hp=g.active().maxHp;g.active().alive=true;g.mode="playing";
 g.phase="celebrate";g.advanceRound();if(g.offerId)g.chooseUlt(-1);
}
for(const e of ["fire","bolt","ice"]){g.equipLegend(e,2);hud(g)}
g.saveCheckpoint();g.resumeRun();hud(g);
g.active().hp=1;g.soulUsed=true;g.allies=[];g.defeatHero();hud(g);
// The tower, practice and a team with bots.
for(const floor of [1,11,21])look(spire(floor).name,"tower");
for(let f=1;f<=30;f++)look(spire(f).name,"tower");
const t=watch(run("mage"));t.startRun(false,false,true);tick(t,3);hud(t);
const p=watch(run("ninja")),team=new Party(p,partyAPI(p),["ninja","mage","heavy"],0,true);tick(p,5);hud(p);
for(const m of team.players)look(m.hero.name,"teammate",m.hero.name);
for(const [,,,eng] of Object.values(blessings))look(eng,"blessing",eng);
for(const l of lessons)look(l.en,"lesson",l.en);
// Never on the screen: frame names of the models, pieces that are joined before they are shown (the joined
// text is checked above), and the ultimate descriptions, which localize() replaces as a whole.
const internal=/^(شفاء الفريق بعد الجولة|طارق|ليان|صدمة الأرض|مطرقة العاصفة|سرب|ضخم|ناقِش|الأعتى|الملكي|الأسطوري|نادر|سلسلة|مجاني اليوم|صواعق سماوية.*|ألسنة لهب.*|شظايا صقيع.*|عواصف زمردية.*|نبضات بنفسجية.*|موجات صخرية.*|نيازك حمم.*|دوامة تسحب.*)$/;
// Words written in the code itself, away from any English twin, must be known to tr(). What is handed to tr() itself is checked in translation.mjs.
for(const f of ["game","party","rooms","voice","season","realms","spire","bonus"]){
 const lines=(await readFile(new URL("../assets/"+f+".js",import.meta.url),"utf8")).split("\n");
 lines.forEach((line,i)=>{
  const code=line.replace(/\/\/.*$/,"").replace(/\btr\("[^"]*"(,"[^"]*")?\)/g,"tr()"),near=lines.slice(Math.max(0,i-2),i+2).join(" ");
  if(/say\(|\ben\s*\?|english\s*[?)]|\ben\s*&&|startsWith\(|"راشد"|"نورة"/.test(near)||/"[^"]*[ء-ي][^"]*"\s*,\s*"[A-Za-z]/.test(code))return;
  for(const m of code.matchAll(/(["`])([^"`]*[\u0600-\u06ff][^"`]*)\1/g)){
   const text=m[2].replace(/\$\{[^}]*\}/g,"1").replace(/^ · | · $/g,"").trim();
   if(!internal.test(text))look(text,f+".js:"+(i+1));
  }
 });
}
console.log(JSON.stringify({seen:seen.size,leaks:[...leaks]}));
process.exit(0);
