// Home menu: every mode is one big picture with one short name, and a closed hero
// shows a picture of what opens it with a button that goes straight there.
import {boost,boostTint} from "./boost-art.js";
import {rich} from "./chest-art.js";
import {available,prices} from "./progression.js";
import {claimedDays} from "./journey.js";
import {en} from "./locale.js";
import {heroFace} from "./portraits.js";
import {bindSun} from "./sun.js";

const say=(ar,eng)=>en?eng:ar,by=id=>document.getElementById(id);
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
// Group, picture and name of every home button, in reading order.
export const entries={
 dawn:["play","book","طور القصّة","Story Mode"],
 "power-mode":["play","swords","القوة والتحدي","Power Rounds"],
 tower:["play","tower","برج الزعماء","Boss Tower"],
 trials:["play","medal","تحديات اليوم","Daily Trials"],
 train:["play","target","ساحة التدريب","Practice"],
 story:["play","hammer","المسبك","The Forge"],
 highscores:["fame","cup","لوحة الصدارة","Leaderboard"],
 "open-gear":["kit","bag","العتاد","Gear"],
 "open-chests":["kit","chest","الصناديق","Chests"],
 "open-tree":["kit","ember","التطوير","Upgrades"],
 "open-gifts":["gift","gift","هدية اليوم","Daily Gift"],
 "open-league":["fame","crown","نتائجي","My Scores"],
 continue:["resume","play","تابع اللعب","Continue"]
};
const starts={start:["solo","لعب فردي","Solo Play"],"open-room":["team","لعب جماعي","Team Play"]};
// The slim bar at the foot of the home screen: picture and short name.
export const bar={
 "open-modes":["map","الأطوار","Modes"],
 "open-market":["shop","سوق اللعبة","Shop"],
 "open-board":["cup","لوحة الصدارة","Leaderboard"],
 "open-options":["settings","الإعدادات","Settings"],
 "feedback-home":["talk","الاقتراحات والشكاوى","Feedback"],
 helpbtn:["help","مساعدة","Help"]
};
export function tile(id,note){
 const btn=by(id),[group,icon,ar,eng]=entries[id];
 btn.classList.add("menu-tile",group);btn.style.setProperty("--tint",boostTint(icon));
 btn.innerHTML='<i class="menu-pic" aria-hidden="true">'+boost(icon)+"</i>";
 make(btn,"b","",say(ar,eng));
 if(note)make(btn,"small","",note);
 return btn;
}
export function dressMenu(){
 for(const id of Object.keys(entries))tile(id);
 for(const [id,[icon,ar,eng]] of Object.entries(starts)){
  const btn=by(id);btn.classList.add("play-button");btn.innerHTML=boost(icon);make(btn,"span","",say(ar,eng));
 }
 for(const [id,[icon,ar,eng]] of Object.entries(bar)){
  const btn=by(id);btn.classList.add("bar-button");btn.innerHTML='<i aria-hidden="true">'+boost(icon)+"</i>";
  // The longest single word may break in the middle when the phone's own text size is large.
  const word=make(make(btn,"span"),"bdi","",say(ar,eng));if(word.textContent==="Leaderboard")word.replaceChildren("Leader",document.createElement("wbr"),"board");
 }
 by("story").title=say("أكمل ثلاثة فصول لفتح رامي البازوكا","Finish three chapters to unlock the Gunner");
 make(by("open-tree"),"small").id="points";
 for(const [sheet,open,ar,eng] of [["modes","open-modes","كل الأطوار","All Modes"],["board","open-board","لوحة الصدارة","Leaderboard"]]){
  const box=by(sheet+"-sheet"),close=box.querySelector(".sheet-close");
  by(sheet+"-heading").textContent=say(ar,eng);close.setAttribute("aria-label",say("إغلاق","Close"));
  close.onclick=()=>box.close();by(open).onclick=()=>{if(!box.open)box.showModal()};
 }
}
// A window left open behind a fight would block every touch, so each way into play closes them all.
export function closeSheets(){
 for(const id of ["modes-sheet","board-sheet","guardian-book","hero-picker","unlock-card"])if(by(id).open)by(id).close();
}
const digits=n=>{let c=0;for(;n;n>>=1)c+=n&1;return c};
// What opens each closed hero: picture, home button, goal, progress, words.
export const unlocks={
 falcon:["tower","tower",10,g=>g.account.state.peak,"اهزم زعيم الطابق 10","Beat floor 10"],
 tide:["tower","tower",5,g=>g.account.state.peak,"اهزم زعيم الطابق 5","Beat floor 5"],
 madar:["tower","tower",30,g=>g.account.state.peak,"اهزم زعيم الطابق 30","Beat floor 30"],
 mirror:["book","dawn",2,g=>g.account.state.cleared,"أنهِ الفصل 2","Finish chapter 2"],
 tayf:["book","dawn",3,g=>g.account.state.cleared,"أنهِ الفصل 3","Finish chapter 3"],
 roots:["book","dawn",4,g=>g.account.state.cleared,"أنهِ الفصل 4","Finish chapter 4"],
 wameed:["shards","dawn",4,g=>digits(g.account.state.memories),"اجمع 4 ذكريات","Find 4 memories"],
 archer:["gift","open-gifts",7,g=>claimedDays(g.progress),"خذ هديتك 7 أيام","Claim 7 daily gifts"],
 dragon:["boss","start",10,g=>g.bestRound?.()??0,"اهزم زعيم الجولة 10","Beat the round 10 boss"],
 shadow:["boss","start",15,g=>g.bestRound?.()??0,"اهزم زعيم الجولة 15","Beat the round 15 boss"],
 gunner:["hammer","story",3,g=>g.gunnerUnlocked?3:0,"أنهِ فصول المسبك الثلاثة","Finish all 3 Forge chapters"]
};
const modeName=id=>entries[id]?say(entries[id][2],entries[id][3]):say(starts[id][1],starts[id][2]);
export function unlockPlan(game,key){
 const [icon,target,goal,read,ar,eng]=unlocks[key];
 // A closed hero is never shown as finished: reaching a round is not the same as winning it.
 const have=Math.max(0,Math.min(available(game,key)?goal:goal-1,Math.floor(read(game))||0));
 return {icon,target,goal,have,text:say(ar,eng),mode:modeName(target),price:prices[key]||0};
}
// The closed hero the player is closest to. Equal progress goes to the shorter goal.
export function nextHero(game){
 let best=null;
 for(const key of Object.keys(unlocks))if(!available(game,key)){
  const plan=unlockPlan(game,key),near=plan.have/plan.goal;
  if(!best||near>best.near||near===best.near&&plan.goal<best.plan.goal)best={key,plan,near};
 }
 return best&&{key:best.key,...best.plan};
}
// The sun over the Story button and the next hero to open, both redrawn with the menu.
export function bindHome(game,classes){
 bindSun(game,{classes,title:say(entries.dawn[2],entries.dawn[3])});
 const btn=by("next-hero");btn.classList.add("menu-tile","hero-next");
 game.paintNext=()=>{
  const next=nextHero(game);
  btn.hidden=!next;if(!next)return;
  const name=classes[next.key].name;
  btn.replaceChildren(heroFace(next.key));btn.dataset.job=next.key;btn.dataset.target=next.target;
  const words=make(btn,"span","next-words");
  make(words,"b","",name);
  const goal=make(words,"span","next-goal");make(goal,"small","",say("البطل القادم","Next hero"));goal.append(next.text);
  const line=make(words,"span","next-line"),meter=make(line,"span","next-meter");
  make(meter,"i").style.width=100*next.have/next.goal+"%";make(line,"strong","",next.have+"/"+next.goal).dir="ltr";
  btn.insertAdjacentHTML("beforeend",boost(next.icon));
  btn.setAttribute("aria-label",say("البطل القادم: ","Next hero: ")+name+" · "+next.text+" · "+next.have+"/"+next.goal);
  btn.onclick=()=>by(next.target).click();
 };
}
export function bindUnlock(game,{classes,sigil,face,bought}){
 const card=by("unlock-card"),close=by("lock-close"),goal=by("lock-goal"),icons=by("lock-icons");
 const portrait=make(card,"div","unlock-hero");
 const go=make(card,"button","unlock-go"),buy=make(card,"button","unlock-buy");
 go.id="lock-go";buy.id="lock-buy";go.type=buy.type="button";
 const row=make(card,"div","unlock-actions");row.append(go,buy);
 by("lock-info").hidden=true;
 card.prepend(close,portrait,by("lock-name"),goal,icons,row);
 close.textContent="×";close.setAttribute("aria-label",say("إغلاق","Close"));close.onclick=()=>card.close();
 return key=>{
  const plan=unlockPlan(game,key),coins=game.account.state.coins;
  by("lock-name").textContent=classes[key].name;
  portrait.replaceChildren(face(key));make(portrait,"i","unlock-lock").innerHTML=boost("lock");
  icons.innerHTML=[0,1,2].map(slot=>sigil(key,slot)).join("");
  goal.replaceChildren();goal.style.setProperty("--tint",boostTint(plan.icon));
  make(goal,"i","unlock-mode").innerHTML=boost(plan.icon);
  const words=make(goal,"span","unlock-words");make(words,"small","",plan.mode);make(words,"strong","",plan.text);
  const meter=make(goal,"span","unlock-meter");
  meter.setAttribute("role","progressbar");meter.setAttribute("aria-valuemin","0");meter.setAttribute("aria-valuemax",plan.goal);meter.setAttribute("aria-valuenow",plan.have);
  // Short goals show one step per milestone; long ones a single filling bar.
  if(plan.goal<=7)for(let i=0;i<plan.goal;i++)make(meter,"i",i<plan.have?"on":"");
  else{meter.classList.add("long");make(meter,"i").style.width=100*plan.have/plan.goal+"%"}
  make(goal,"b","unlock-count",plan.have+"/"+plan.goal).dir="ltr";
  go.innerHTML=boost("play");make(go,"span","",say("اذهب","Go"));go.dataset.target=plan.target;
  go.setAttribute("aria-label",say("اذهب إلى ","Go to ")+plan.mode);
  go.onclick=()=>{
   closeSheets();if(by("bot-picker").open)by("bot-picker").close();
   by(plan.target).click();
  };
  buy.hidden=!plan.price;
  if(plan.price){rich(buy,plan.price+" :coin:");buy.disabled=coins<plan.price;buy.setAttribute("aria-label",say("اشترِ بـ ","Buy for ")+plan.price);
   buy.onclick=()=>{if(game.account.buy(key,plan.price)&&available(game,key)){card.close();bought(key)}}}
  card.showModal();
 };
}
