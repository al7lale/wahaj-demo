// Home menu: every mode is one big picture with one short name, and a closed hero
// shows a picture of what opens it with a button that goes straight there.
import {boost,boostTint} from "./boost-art.js";
import {rich} from "./chest-art.js";
import {available,prices} from "./progression.js";
import {claimedDays} from "./journey.js";
import {tr} from "./locale.js";
import {heroFace} from "./portraits.js";
import {bindSun} from "./sun.js";

const by=id=>document.getElementById(id);
const make=(parent,tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
// Group, picture and name of every home button, in reading order.
export const entries={
 dawn:["play","book",tr("طور القصّة")],
 "power-mode":["play","swords",tr("القوة والتحدي")],
 tower:["play","tower",tr("برج الزعماء","home")],
 trials:["play","medal",tr("تحديات اليوم","home")],
 train:["play","target",tr("ساحة التدريب")],
 story:["play","hammer",tr("المسبك")],
 highscores:["fame","cup",tr("لوحة الصدارة")],
 "open-gear":["kit","bag",tr("العتاد")],
 "open-chests":["kit","chest",tr("الصناديق","home")],
 "open-tree":["kit","ember",tr("التطوير")],
 "open-gifts":["gift","gift",tr("هدية اليوم","home")],
 "open-league":["fame","crown",tr("نتائجي","home")],
};
const starts={start:["solo",tr("لعب فردي")],"open-room":["team",tr("لعب جماعي","home")]};
// The slim bar at the foot of the home screen: picture and short name.
export const bar={
 "open-modes":["map",tr("الأطوار")],
 "open-market":["shop",tr("سوق اللعبة")],
 "open-board":["cup",tr("لوحة الصدارة")],
 "open-options":["settings",tr("الإعدادات")],
 "feedback-home":["talk",tr("الاقتراحات والشكاوى","home")],
 helpbtn:["help",tr("مساعدة")]
};
export function tile(id,note){
 const btn=by(id),[group,icon,name]=entries[id];
 btn.classList.add("menu-tile",group);btn.style.setProperty("--tint",boostTint(icon));
 btn.innerHTML='<i class="menu-pic" aria-hidden="true">'+boost(icon)+"</i>";
 make(btn,"b","",name);
 if(note)make(btn,"small","",note);
 return btn;
}
export function dressMenu(){
 for(const id of Object.keys(entries))tile(id);
 for(const [id,[icon,name]] of Object.entries(starts)){
  const btn=by(id);btn.classList.add("play-button");btn.innerHTML=boost(icon);make(btn,"span","",name);
 }
 for(const [id,[icon,name]] of Object.entries(bar)){
  const btn=by(id);btn.classList.add("bar-button");btn.innerHTML='<i aria-hidden="true">'+boost(icon)+"</i>";
  // The longest single word may break in the middle when the phone's own text size is large.
  const word=make(make(btn,"span"),"bdi","",name);if(word.textContent==="Leaderboard")word.replaceChildren("Leader",document.createElement("wbr"),"board");
 }
 by("story").title=tr("أكمل ثلاثة فصول لفتح رامي البازوكا");
 make(by("open-tree"),"small").id="points";
 for(const [sheet,open,name] of [["modes","open-modes",tr("كل الأطوار")],["board","open-board",tr("لوحة الصدارة")]]){
  const box=by(sheet+"-sheet"),close=box.querySelector(".sheet-close");
  by(sheet+"-heading").textContent=name;close.setAttribute("aria-label",tr("إغلاق"));
  close.onclick=()=>box.close();by(open).onclick=()=>{if(!box.open)box.showModal()};
 }
}
// A window left open behind a fight would block every touch, so each way into play closes them all.
export function closeSheets(){
 for(const id of ["modes-sheet","board-sheet","guardian-book","tales","power-hub","market","tree","hero-picker","bot-picker","unlock-card"]){const box=by(id);if(box?.open)box.close()}
}
const digits=n=>{let c=0;for(;n;n>>=1)c+=n&1;return c};
// What opens each closed hero: picture, home button, goal, progress, words.
export const unlocks={
 falcon:["tower","tower",10,g=>g.account.state.peak,tr("اهزم زعيم الطابق 10")],
 tide:["tower","tower",5,g=>g.account.state.peak,tr("اهزم زعيم الطابق 5")],
 madar:["tower","tower",30,g=>g.account.state.peak,tr("اهزم زعيم الطابق 30")],
 mirror:["book","dawn",2,g=>g.account.state.cleared,tr("أنهِ الفصل 2")],
 tayf:["book","dawn",3,g=>g.account.state.cleared,tr("أنهِ الفصل 3")],
 roots:["book","dawn",4,g=>g.account.state.cleared,tr("أنهِ الفصل 4")],
 wameed:["shards","dawn",4,g=>digits(g.account.state.memories),tr("اجمع 4 ذكريات")],
 archer:["gift","open-gifts",7,g=>claimedDays(g.progress),tr("خذ هديتك 7 أيام")],
 dragon:["boss","start",10,g=>g.bestRound?.()??0,tr("اهزم زعيم الجولة 10")],
 shadow:["boss","start",15,g=>g.bestRound?.()??0,tr("اهزم زعيم الجولة 15")],
 gunner:["hammer","story",3,g=>g.gunnerUnlocked?3:0,tr("أنهِ فصول المسبك الثلاثة")]
};
// Picture and name of a mode, also of the two big buttons.
export const modeOf=id=>entries[id]?.slice(1,3)??starts[id]??bar[id];
const modeName=id=>modeOf(id)[1];
export function unlockPlan(game,key){
 const [icon,target,goal,read,text]=unlocks[key];
 // A closed hero is never shown as finished: reaching a round is not the same as winning it.
 const have=Math.max(0,Math.min(available(game,key)?goal:goal-1,Math.floor(read(game))||0));
 return {icon,target,goal,have,text,mode:modeName(target),price:prices[key]||0};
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
// The card of a saved run, the only thing in the game called "Resume": the hero, the mode and the round it goes on
// from. Without a saved run there is no card.
export function resumeCard(save,name){
 const btn=by("continue");btn.hidden=!save;btn.replaceChildren();if(!save)return;
 const where=modeOf("start")[1]+tr(" · الجولة ")+save.wave;
 btn.append(heroFace(save.job));
 const words=make(btn,"span","resume-words");make(words,"b","",tr("استئناف"));make(words,"small","",name);make(words,"small","resume-round",where);
 btn.insertAdjacentHTML("beforeend",boost("play"));
 btn.setAttribute("aria-label",tr("استئناف")+": "+name+" · "+where);
}
// The sun over the Story button and the next hero to open, both redrawn with the menu.
export function bindHome(game,classes){
 bindSun(game,{classes,title:entries.dawn[2]});
 const btn=by("next-hero");btn.classList.add("menu-tile","hero-next");
 game.paintNext=()=>{
  const next=nextHero(game);
  btn.hidden=!next;if(!next)return;
  const name=classes[next.key].name;
  btn.replaceChildren(heroFace(next.key));btn.dataset.job=next.key;btn.dataset.target=next.target;
  const words=make(btn,"span","next-words");
  make(words,"b","",name);
  const goal=make(words,"span","next-goal");make(goal,"small","",tr("البطل القادم"));goal.append(next.text);
  const line=make(words,"span","next-line"),meter=make(line,"span","next-meter");
  make(meter,"i").style.width=100*next.have/next.goal+"%";make(line,"strong","",next.have+"/"+next.goal).dir="ltr";
  btn.insertAdjacentHTML("beforeend",boost(next.icon));
  btn.setAttribute("aria-label",tr("البطل القادم: ")+name+" · "+next.text+" · "+next.have+"/"+next.goal);
  btn.onclick=()=>by(next.target).click();
 };
}
export function bindUnlock(game,{classes,sigil,face,bought}){
 const card=by("unlock-card");document.body.append(card);
 const close=by("lock-close"),goal=by("lock-goal"),icons=by("lock-icons");
 const portrait=make(card,"div","unlock-hero");
 const go=make(card,"button","unlock-go"),buy=make(card,"button","unlock-buy");
 go.id="lock-go";buy.id="lock-buy";go.type=buy.type="button";
 const row=make(card,"div","unlock-actions");row.append(go,buy);
 by("lock-info").hidden=true;
 card.prepend(close,portrait,by("lock-name"),goal,icons,row);
 close.textContent="×";close.setAttribute("aria-label",tr("إغلاق"));close.onclick=()=>card.close();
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
  go.innerHTML=boost("play");make(go,"span","",tr("اذهب"));go.dataset.target=plan.target;
  go.setAttribute("aria-label",tr("اذهب إلى ")+plan.mode);
  go.onclick=()=>{
   closeSheets();
   // Daily Gift lives inside the title screen, which is hidden behind results.
   if(plan.target==="open-gifts"&&game.mode!=="title")by("home").click();
   by(plan.target).click();
  };
  buy.hidden=!plan.price;
  if(plan.price){rich(buy,plan.price+" :coin:");buy.disabled=coins<plan.price;buy.setAttribute("aria-label",tr("اشترِ مقابل ")+plan.price+tr(" ذهب"));
   buy.onclick=()=>{if(game.account.buy(key,plan.price)&&available(game,key)){card.close();bought(key)}}}
  card.showModal();
 };
}
