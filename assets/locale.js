// Local presentation only. Never translate player-supplied names or wire identifiers.
import {aliasIn} from "./guest-save.js";
import {words,guardians,monsters,roles,powers,upgrades} from "./words.js";
let en=false;
if(typeof document!=="undefined"){
  let lang;
  try{lang=localStorage.getItem("wahaj-language")}catch{}
  en=(document.documentElement.dataset.startLanguage||new URLSearchParams(location.search).get("lang")||lang)==="en";
  document.documentElement.lang=en?"en":"ar";
  document.documentElement.dir=en?"ltr":"rtl";
}
export {en};
const phrases={...words};
// Names that are kept in Arabic inside the game and its saves, and read in English on the screen only.
for(const [ar,eng] of Object.entries(guardians)){phrases[ar]=eng;for(const [s,t] of [["الأعتى","Mighty"],["الملكي","Royal"],["الأسطوري","Legendary"]])phrases[ar+" "+s]=t+" "+eng}
for(const [ar,eng] of Object.entries(monsters)){phrases[ar]??=eng;phrases["نادر "+ar]="Rare "+eng}
phrases["نادر جلمود"]="Rare Boulder";
// Only the built-in hero names and the drawn guest names are localized. A name known to be typed is shown as entered.
export const heroLabel=(name,typed=false)=>typed?name:en&&(name==="راشد"||name==="نورة")?phrases[name]:aliasIn(name,en);
// The HUD asks for the same few labels on every frame. Each is worked out once; the list starts over when it is full.
const known=new Map();
// `form` picks a second English form of the same Arabic text, see words.js.
export function tr(value,form){
  if(!en||typeof value!=="string")return value;
  if(typeof form==="string")return words[value+"#"+form];
  let text=known.get(value);
  if(text===undefined){
    if(known.size>=600)known.clear();
    known.set(value,text=translate(value));
  }
  return text;
}
// Puts names and numbers into a sentence that is already translated: fillIn(tr("… {n} …"),{n:5}).
export const fillIn=(text,values)=>text.replace(/\{(\w+)\}/g,(whole,key)=>key in values?String(values[key]):whole);
function translate(value){
  // A whole sentence comes first: it may contain the separator itself.
  if(Object.hasOwn(phrases,value))return phrases[value];
  const boss=/^الزعيم: (.*)$/.exec(value);
  if(boss)return "Boss · "+tr(boss[1]);
  return value.split(" · ").map(s=>Object.hasOwn(phrases,s)?phrases[s]:s.endsWith("!")&&Object.hasOwn(phrases,s.slice(0,-1))?phrases[s.slice(0,-1)]+"!":s.replace(/^٢٠ ثانية ?(.*)$/,(_,rest)=>rest?"20s "+tr(rest):"20s").replace(/^الجولة /,"Round ").replace(/^الطابق (?=\d)/,"Floor ").replace(/^سلسلة (?=\d)/,"Chain ").replace(/^التحوّل$/,"Phase II").replace(/^شفاء الفريق بعد الجولة (?=\d)/,"Team heals after round ")).join(" · ");
}
export function localize(classes,arts,tree) {
  for(const button of document.querySelectorAll("#language [data-language]")){
    const lang=button.dataset.language,active=lang===(en?"en":"ar");
    button.classList.toggle("on",active);
    button.setAttribute("aria-pressed",String(active));
    button.onclick=()=>{
      if(active)return;
      const url=new URL(location.href);
      try {localStorage.setItem("wahaj-language",lang)}catch{}
      url.searchParams.set("lang",lang);
      url.searchParams.set("languageChange","1");
      location.replace(url.href);
    };
  }
  if(!en)return;
  for(const [key,data] of Object.entries(classes))[data.name,data.skill,data.line]=roles[key];
  for(const art of arts){[art.name,art.line]=powers[art.id];art.short=art.name}
  for(const [key,branch] of Object.entries(tree))[branch.name,branch.effect]=upgrades[key];
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
    const node=walk.currentNode,key=node.data.trim();
    if(Object.hasOwn(phrases,key)&&!node.parentElement?.closest("[lang=ar]"))node.data=node.data.replace(key,phrases[key]);
  }
  for(const node of document.querySelectorAll("[aria-label],[placeholder]")){
    for(const key of ["aria-label","placeholder"])if(node.hasAttribute(key))node.setAttribute(key,tr(node.getAttribute(key)));
  }
  document.title="Wahj";
  document.querySelector("#help .tip").textContent="Stay near a fallen teammate for two seconds to revive them. Once per round, the last survivor can endure six seconds to revive the whole party. With bots, your own hero returns after rounds 5, 10, 15 and so on, and until then you play as an unlocked teammate. A locked ally 🔒 is bot only: it fights for you, but you can't control it, and the run ends when no unlocked hero is left. Solo bosses join your team until permanently defeated or replaced.";
  const notes=document.querySelectorAll("#league > p:not([id])");
  if(notes[1])notes[1].textContent="These scores come from your device. Publishing shows your nickname, flag, code and best results to everyone. Use a nickname, not your real name. Games with bots, resumed runs and continued runs do not count.";
  if(notes[2])notes[2].textContent="Start in Bronze. Reach rounds 5, 10, 20 and 30 for Silver, Gold, Diamond and Legendary. The first clear of each fifth boss per season earns a Revival Star, which continues a lost run. Shop Gems are a separate balance in the Shop. Free attempts reset at midnight UTC.";
  const info=document.querySelectorAll("#room > p:not([id])");
  if(info[0])info[0].textContent="Stay near a fallen teammate for two seconds to revive them. The last survivor can endure six seconds to revive the party once per round. With bots, your own hero returns after rounds 5, 10, 15 and so on, and until then you play as an unlocked teammate. A locked ally 🔒 is bot only: it fights for you, but you can't control it, and the run ends when no unlocked hero is left. In rooms with a code, the host keeps the progress and the run ends if anyone leaves. To play on a server, choose Server adventure.";
  if(info[1])info[1].textContent="Your nickname and flag are shared. Voice is optional. Devices connect directly, so other players may see your network address. Share invites only with people you trust.";
}
