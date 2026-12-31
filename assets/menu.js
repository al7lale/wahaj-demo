// Home menu: every mode is one big picture with one short name, and a closed hero
// shows a picture of what opens it with a button that goes straight there.
import {boost,boostTint} from "./boost-art.js";
import {tokenArt} from "./chest-art.js";
import {available,prices} from "./progression.js";
import {balance,heroPrice} from "./tokens.js";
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
 highscores:["fame","cup",tr("القوة والتحدي")],
 "open-gear":["kit","bag",tr("عتاد البطل")],
 "open-chests":["kit","chest",tr("الصناديق","home")],
 "open-tree":["kit","ember",tr("ترقيات كل الأبطال")],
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
 by("story").title=tr("ثلاثة فصول، وكل فصل يعطيك جماجم");
 make(by("open-tree"),"small").id="points";
 for(const [sheet,open,name] of [["modes","open-modes",tr("كل الأطوار")],["board","open-board",tr("مغامرة")]]){
  const box=by(sheet+"-sheet"),close=box.querySelector(".sheet-close");
  by(sheet+"-heading").textContent=name;close.setAttribute("aria-label",tr("إغلاق"));
  close.onclick=()=>box.close();by(open).onclick=()=>{if(!box.open)box.showModal()};
 }
}
// A window left open behind a fight would block every touch, so each way into play closes them all.
export function closeSheets(){
 for(const id of ["modes-sheet","board-sheet","guardian-book","tales","power-hub","market","tree","hero-picker","bot-picker","unlock-card"]){const box=by(id);if(box?.open)box.close()}
}
// The suggested task of each closed hero: picture, the button that leads there and words. The price is in tokens.js.
export const unlocks={
 tide:["tower","tower",tr("اهزم زعيمًا في برج الزعماء")],
 falcon:["rush","power-mode",tr("أكمل صيدًا إضافيًا")],
 madar:["team","open-room",tr("فز بمعركة مع فريق")],
 dragon:["boss","start",tr("اهزم زعيمًا وحدك")],
 gunner:["hammer","story",tr("أنهِ فصلًا في المسبك")],
 shadow:["dodge","start",tr("تفادَ بإتقان مرتين")],
 mirror:["book","dawn",tr("أنهِ فصلًا من القصة")],
 archer:["gift","open-gifts",tr("خذ هدية اليوم")],
 tayf:["chest","open-chests",tr("افتح الصناديق")],
 roots:["bolt","start",tr("استخدم مهارتك ثلاث مرات")],
 wameed:["shards","dawn",tr("اكتشف ذكرى مخفية")]
};
// Picture and name of a mode, also of the two big buttons.
export const modeOf=id=>entries[id]?.slice(1,3)??starts[id]??bar[id];
const modeName=id=>modeOf(id)[1];
export function unlockPlan(game,key){
 const [icon,target,text]=unlocks[key],[kind,goal]=heroPrice[key],owned=balance(game.account.state,kind);
 return {icon,target,text,kind,goal,owned,have:Math.min(goal,owned),ready:owned>=goal,mode:key==="falcon"?tr("تحدٍّ سريع"):modeName(target),price:prices[key]||0};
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
  const task=next.ready?tr("جاهز للفتح!"):next.text;btn.classList.toggle("ready",next.ready);
  const goal=make(words,"span","next-goal");make(goal,"small","",tr("البطل القادم"));goal.append(task);
  const line=make(words,"span","next-line"),meter=make(line,"span","next-meter");
  make(meter,"i").style.width=100*next.have/next.goal+"%";make(line,"strong","",next.have+"/"+next.goal).dir="ltr";
  btn.insertAdjacentHTML("beforeend",tokenArt[next.kind]);
  btn.setAttribute("aria-label",tr("البطل القادم: ")+name+" · "+task+" · "+next.have+"/"+next.goal);
  // The window of the hero says what to do and spends nothing.
  btn.onclick=()=>game.showLock(next.key);
 };
}
// "Play now" in the window of a closed hero: straight to the mode of its task.
export function visitTask(game,key,{target}){
 closeSheets();
 // The home windows live inside the title screen, which is hidden behind results.
 if(["open-gifts","open-chests"].includes(target)&&game.mode!=="title")by("home").click();
 if(key==="falcon")return game.pickHero({mode:"power-mode",label:tr("التالي"),icon:"play",start:game.quickHunt});
 by(target).click();
}
