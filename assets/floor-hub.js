// The window of Power & Challenge: every hero with sword, shield and highest floor, and one button that goes on
// from exactly there. A floor is only changed by the player. Where a hero cannot follow, the window says so.
import {button,node} from "./armory.js";
import {boost,chip} from "./boost-art.js";
import {chestArt,chestTint,tierChest,tokenArt} from "./chest-art.js";
import {classes} from "./embers.js";
import {isWon,suggested} from "./floors.js";
import {peek,pickCount,strength,tierLabel} from "./gear.js";
import {en,fillIn,tr} from "./locale.js";
import {unlockPlan} from "./menu.js";
import {heroFace} from "./portraits.js";
import {waiting} from "./prizes.js";
import {available} from "./progression.js";
import {bossRound,mainBoss} from "./rounds.js";

const by=id=>document.getElementById(id);
const jobs=Object.keys(classes);
// First floors of the four levels of reward.
const levels=[1,11,21,31];
export const sayFloor=n=>fillIn(tr("الطابق {n}"),{n});
export const notReached=n=>fillIn(tr("لم يصل هذا البطل إلى الطابق {n} بعد"),{n});
// The strength a floor asks for, written beside the hero's own number.
export const advice=n=>fillIn(tr("المقترح {n}"),{n:Math.round(suggested(n))});
// One rule for the whole mode, in view wherever its heroes are chosen.
export const powerRule=tr("هني بس سيف بطلك ودرعه يقوّونك، والجرعات تساعدك");
export const statNames=[tr("السيف"),tr("الدرع"),tr("أعلى طابق")];
export const statArt=["blade","guard","keep"];
const numbers=s=>[s.sword,s.shield,s.best];
export function bindFloorHub(g,launch){
 const hub=by("power-hub");hub.dir=en?"ltr":"rtl";hub.setAttribute("aria-labelledby","hub-title");
 // `want` is a floor the player asked for. Without one the number always follows the hero.
 let hero=null,want=null,seek=false,choosing=false;
 const own=()=>strength(g.account.state,hero);
 const floor=()=>want??own().open;
 const shut=()=>want!==null&&want>own().open;
 const act=(parent,id,icon,text,fn,cls="")=>{
  const btn=button(parent,"",fn,false,cls);btn.id=id;if(icon)btn.innerHTML=boost(icon);node(btn,"span",text);return btn;
 };
 const head=node(hub,"header",""),stage=node(hub,"section","","hub-stage"),side=node(hub,"section","","hub-side");
 stage.setAttribute("aria-live","polite");
 const leave=()=>choosing?(choosing=false,draw(),by("hub-other")?.focus({preventScroll:true})):hub.close();
 act(head,"hub-back","back",tr("رجوع"),leave,"pill");
 const title=node(head,"h2","");title.id="hub-title";
 node(head,"small",tr("القوة والتحدي"),"hub-mode");
 const tools=node(head,"div","","hub-tools");
 hub.oncancel=e=>{if(choosing){e.preventDefault();leave()}};
 function take(job){hero=job;seek=false;draw()}
 function drawTools(){
  tools.replaceChildren();
  const b=peek(g.account.state,hero),closed=shut();
  const team=act(tools,"route-team","ally",tr("جماعي"),()=>g.pickBots("power"+floor(),{lead:hero}),"pill");team.disabled=closed;
  team.setAttribute("aria-label",tr("جماعي")+" · "+tr("مع بوتات · أصعب"));
  if(g.openRaid){
   const friends=act(tools,"route-online","flag",tr("أصدقاء"),()=>{const n=floor();hub.close();g.lendHero(hero);g.openRaid(n)},"pill");friends.disabled=closed;
   friends.setAttribute("aria-label",tr("أصدقاء")+" · "+tr("برمز · أصعب"));
  }
  act(tools,"route-quick","rush",tr("تحدٍّ سريع"),()=>{hub.close();g.quickHunt(hero,()=>g.openPower(hero))},"pill");
  act(tools,"route-gear","bag",tr("العتاد"),()=>g.openKit(hero),"pill");
  const boxes=act(tools,"route-chests","box",tr("الصناديق"),()=>g.showBoxes(hero,b.boxes.length?"vault":"market"),"pill"+(b.boxes.length?" full":""));
  if(b.boxes.length)node(boxes,"b",String(b.boxes.length)).dir="ltr";
 }
 function drawStage(){
  const now=own(),n=floor();
  stage.replaceChildren(heroFace(hero));stage.dataset.hero=hero;
  node(stage,"b",classes[hero].name,"hub-name");
  const row=node(stage,"div","","hub-stats");
  numbers(now).forEach((value,i)=>{
   const box=node(row,"div","","hub-stat");box.innerHTML=boost(statArt[i]);node(box,"strong",String(value)).dir="ltr";node(box,"span",statNames[i]);
  });
  if(shut()){
   node(stage,"p",notReached(want),"hub-stop").id="hub-stop";
   act(stage,"hub-own","play",now.best?fillIn(tr("تابع من الطابق {n}"),{n:now.open}):fillIn(tr("ابدأ من الطابق {n}"),{n:1}),()=>{want=null;seek=false;draw()},"go");
   act(stage,"hub-hero","team",tr("بطل آخر"),()=>{choosing=false;seek=true;draw();
    const first=side.querySelector(".hub-card:not(.far,.shut)");first?.focus({preventScroll:true});first?.scrollIntoView?.({block:"nearest"})},"pill wide");
   return;
  }
  // A floor below the hero's own is a new start; the hero's own floor goes on.
  const text=now.best&&n===now.open?tr("تابع من الطابق {n}"):tr("ابدأ من الطابق {n}");
  act(stage,"route-solo","play",fillIn(text,{n}),()=>launch("power"+n,hero),"go").dataset.floor=n;
  if(now.open>1&&!choosing)act(stage,"hub-other","keep",tr("اختر طابقًا آخر"),()=>{choosing=true;draw()},"pill wide");
 }
 const sayRule=()=>node(side,"p",powerRule,"hub-rule");
 function drawHeroes(){
  const top=side.querySelector(".hub-grid")?.scrollTop??0,held=side.contains(document.activeElement)?document.activeElement.dataset?.hero:null;
  side.replaceChildren();
  const set=waiting(peek(g.account.state,hero));
  if(set){
   const ready=button(side,"",()=>{hub.close();g.openPicks({job:hero,menu:()=>g.openPower(hero)})},false,"picks-ready");ready.id="route-picks";
   ready.innerHTML=chestArt(tierChest(set.tier))+"<span></span>";ready.lastChild.textContent=tr("صناديقك تنتظرك! ×")+set.left;
  }
  sayRule();
  if(seek)node(side,"p",fillIn(tr("اختر بطلًا وصل إلى الطابق {n}"),{n:want}),"hub-hint").setAttribute("role","status");
  const grid=node(side,"div","","hub-grid");
  for(const job of jobs){
   const mine=available(g,job),card=button(grid,"",()=>mine?take(job):g.showLock(job),false,"hub-card");card.dataset.hero=job;
   const pic=node(card,"span","","hub-pic");pic.append(heroFace(job));node(card,"b",classes[job].name);
   if(!mine){
    const goal=unlockPlan(g,job);card.classList.add("shut");
    pic.insertAdjacentHTML("beforeend",boost("lock"));
    const line=node(card,"span","","hub-row price");line.innerHTML=tokenArt[goal.kind]+'<i dir="ltr">'+goal.have+"/"+goal.goal+"</i>";
    card.setAttribute("aria-label",classes[job].name+tr(" · مقفل · ")+goal.text);continue;
   }
   const s=strength(g.account.state,job),row=node(card,"span","","hub-row");
   numbers(s).forEach((value,i)=>{const cell=node(row,"i","");cell.innerHTML=boost(statArt[i]);cell.append(String(value))});
   card.classList.toggle("new",!s.best);card.classList.toggle("far",seek&&s.open<want);
   card.setAttribute("aria-pressed",String(job===hero&&!seek));
   card.setAttribute("aria-label",classes[job].name+". "+numbers(s).map((value,i)=>statNames[i]+" "+value).join(". "));
  }
  grid.scrollTop=top;
  if(held)grid.querySelector('[data-hero="'+held+'"]')?.focus({preventScroll:true});
 }
 // Another floor: ten steps or one, or straight to the first floor of a level.
 function drawFloors(){
  const now=own(),n=floor(),b=peek(g.account.state,hero),need=Math.round(suggested(n)),held=document.activeElement?.dataset?.step;
  // Back on the hero's own floor nothing is asked for any more.
  const go=to=>{want=to<now.open?Math.max(1,to):null;draw()};
  side.replaceChildren();
  sayRule();
  const steps=node(side,"div","","hub-steps");
  for(const by of [-10,-1]){const btn=button(steps,by===-1?"−1":"−10",()=>go(floor()+by),n===1);btn.dataset.step=by;btn.dir="ltr"}
  const mark=node(steps,"strong","");mark.id="hub-floor";mark.innerHTML=boost("keep");node(mark,"b",sayFloor(n));mark.setAttribute("role","status");
  for(const by of [1,10]){const btn=button(steps,"+"+by,()=>go(floor()+by),n===now.open);btn.dataset.step=by;btn.dir="ltr"}
  if(held){const same=steps.querySelector('[data-step="'+held+'"]');(same?.disabled?steps.querySelector("button:not(:disabled)"):same)?.focus({preventScroll:true})}
  const info=node(side,"div","","chips hub-info");
  info.append(chip("blade",now.sword,advice(n),now.sword>=need?"gain":"loss"),
   chip("guard",now.shield,advice(n),now.shield>=need?"gain":"loss"),
   isWon(b,n)?chip("coins","✓",tr("فزت به من قبل")):chip("box","+1",tr("هدية أول فوز")));
  if(bossRound(n))info.append(chip("skull","",mainBoss(n)?tr("زعيم رئيسي"):tr("زعيم مصغّر")));
  const cards=node(side,"div","","tier-cards");
  levels.forEach((from,tier)=>{
   const locked=from>now.open,kind=tierChest(tier),card=button(cards,"",()=>go(from),locked,tier===levels.findLastIndex(x=>x<=n)?"primary":"");
   card.dataset.tier=kind;card.style.setProperty("--tint",chestTint(kind));card.setAttribute("aria-pressed",String(card.className==="primary"));
   card.innerHTML='<span class="tier-chest">'+chestArt(kind)+"</span>";
   node(card.firstChild,"b","×"+pickCount(tier)).dir="ltr";
   node(card,"strong",tierLabel(tier,en));
   node(card,"span",from+(tier===3?"+":"–"+(from+9)),"tier-rounds").dir="ltr";
   const danger=node(card,"span","","danger");danger.innerHTML=boost("skull").repeat(tier+1);
   danger.setAttribute("aria-label",tr("الصعوبة ")+(tier+1)+"/4");
   if(locked)card.insertAdjacentHTML("beforeend",'<span class="tier-lock">'+boost("lock")+"</span>");
  });
  act(side,"hub-heroes","back",tr("كل الأبطال"),leave,"pill wide");
 }
 function draw(){
  hub.classList.toggle("floors",choosing);title.textContent=choosing?tr("اختر طابقًا"):tr("اختر بطلك");
  drawTools();drawStage();choosing?drawFloors():drawHeroes();
 }
 // The saved journey is read again when the window opens and after the shop or a chest was used above it.
 g.syncFloors=()=>{if(hub.open){g.account.refresh();if(!available(g,hero))hero=g.discipline;draw()}};
 g.openPower=(job=g.discipline,requested=null)=>{
  g.account.refresh();hero=available(g,job)?job:"warrior";want=requested;seek=choosing=false;draw();
  if(!hub.open)hub.showModal();
  const card=side.querySelector('[data-hero="'+hero+'"]');card?.scrollIntoView?.({block:"nearest"});by(shut()?"hub-own":"route-solo").focus({preventScroll:true});
 };
 hub.take=take;
 by("power-mode").onclick=g.pickPower=()=>g.openPower();
}
