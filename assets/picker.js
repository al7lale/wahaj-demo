// Choose your hero: the one step between every battle mode and its arena. Solo modes use the window of one
// hero, team modes the window of a hero and allies. Both show the same rules (picks.js), always open with
// nobody chosen, and hand the choice over only when the big button is pressed. Nothing is saved here.
import {available} from "./progression.js";
import {boost} from "./boost-art.js";
import {classes} from "./embers.js";
import {en,tr} from "./locale.js";
import {modeOf,unlockPlan} from "./menu.js";
import {heroFace} from "./portraits.js";
import {tokenArt} from "./chest-art.js";
import {tokenBar} from "./unlock-card.js";
import {pickFlow,seats} from "./picks.js";
import {sigil} from "./sigils.js";

const by=id=>document.getElementById(id);
const make=(tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const fill=(btn,icon,text)=>{btn.innerHTML=boost(icon);btn.append(make("span","",text))};
export const firstHint=tr("اختر بطلك أولاً");
const goText=tr("ابدأ القتال","start-battle");
// Where this choice leads: the picture and name of the mode, and its round, floor or chapter.
function sign(el,mode,note){
 el.hidden=!mode;el.replaceChildren();if(!mode)return;
 const [icon,name]=modeOf(mode);el.innerHTML=boost(icon);el.append(make("span","",name+(note?" · "+note:"")));
}
// The small button that shows a hero and changes it, for windows about one hero: the shop and the training tree.
export function heroButton(btn,job){
 if(btn.dataset.hero===job)return;
 btn.dataset.hero=job;btn.replaceChildren(heroFace(job));btn.insertAdjacentHTML("beforeend",boost("replay"));
 btn.setAttribute("aria-label",classes[job].name+" · "+change);
}
export function bindPickers(game){
 const owns=job=>available(game,job),jobs=Object.keys(classes);
 bindSolo(game,owns,jobs);bindTeam(game,owns,jobs);
 // A hero bought from an open picker takes the first place at once. Says whether a picker was there to take it.
 game.onBought=key=>[by("bot-picker"),by("hero-picker"),by("power-hub")].some(box=>box.open&&(box.take(key),true));
}

// ---- One hero ----
function bindSolo(game,owns,jobs){
 const box=by("hero-picker"),go=by("hero-go"),hint=by("hero-hint"),dice=by("hero-random");let flow=null,plan={};
 // Heroes can also be changed from the results of a fight, when the home screen is not drawn.
 document.body.append(box);
 box.dir=en?"ltr":"rtl";
 by("hero-heading").textContent=tr("اختر بطلك","choose-your-hero");
 fill(by("hero-back"),"back",tr("رجوع"));fill(dice,"replay",tr("عشوائي"));
 const draw=()=>{
  const job=flow.state.lead;
  go.disabled=!flow.ready;box.classList.toggle("waiting",!job);
  // Emptied and filled again, so a screen reader says it every time.
  hint.hidden=!!job;hint.textContent=job?"":firstHint;
  for(const card of by("classes").children)card.setAttribute("aria-pressed",String(card.dataset.key===job));
  if(job)game.showHero(job);
 };
 const take=job=>{flow.focus(0);flow.choose(job);draw()};
 box.take=take;
 // Every card of an owned hero ends here.
 game.onPick=key=>{if(box.open)take(key)};
 const leave=()=>{const {back}=plan;box.close();back?.()};
 by("hero-back").onclick=leave;box.oncancel=e=>{e.preventDefault();leave()};
 dice.onclick=()=>{flow.focus(0);flow.random(jobs);draw();document.querySelector('#classes [aria-pressed="true"]')?.scrollIntoView?.({block:"nearest"})};
 // `start(job)` runs when the choice is confirmed. The window stays behind any question that follows, so a
 // "no" there loses nothing, and closes with all the others when the fight begins.
 game.pickHero=({mode,note="",label=goText,icon="swords",start,back,lead=null})=>{
  if(box.open)return;
  // Results can unlock a hero without a trip back through the lobby.
  game.account.refresh();
  game.paintHeroCards();
  plan={start,back};flow=pickFlow({open:owns,lead});
  sign(by("hero-mode"),mode,note);fill(go,icon,label);draw();
  box.showModal();
  by("classes").scrollTop=0;by("classes").firstElementChild?.focus({preventScroll:true});
 };
 go.onclick=()=>{const choice=flow?.value();if(choice&&box.open)plan.start(choice.lead)};
 by("start").onclick=()=>{
  if(by("modes-sheet").open)by("modes-sheet").close();
  game.pickHero({mode:"start",start:job=>game.startSolo(job)});
 };
}

// ---- A hero, then allies ----
const words={lead:tr("بطلك"),ally:tr("حليف"),bot:tr("🔒 للبوت فقط")};
const botOnly=tr("للبوت فقط — غير قابل للتحكم حتى تفتحه"),change=tr("تغيير البطل");
const lockName=job=>classes[job].name+" · "+botOnly;
export const partyLabel=n=>en?n+(n===1?" bot":" bots"):["","رفيق واحد","رفيقان","٣ رفاق"][n];
function bindTeam(game,owns,jobs){
 const box=by("bot-picker"),grid=by("pick-grid"),row=by("pick-slots"),go=by("pick-go");let flow=null,plan={};
 const locked=job=>!owns(job),tag=(parent,cls,text)=>{const e=make("small",cls,text);parent.append(e);return e};
 const leave=()=>{const {back}=plan;box.close();back?.()};
 // Back goes one step at a time and keeps every choice.
 const back=()=>flow.back()?turn():leave();
 function turn(){draw();grid.scrollTop=0}
 function choose(job){
  const step=flow.step;
  if(flow.choose(job)==="locked")return game.showLock(job);
  flow.step===step?draw():turn();
 }
 box.take=job=>{flow.focus(0);flow.choose(job);turn()};
 // A hero opened over this window is no longer closed in it.
 game.paintPicks=()=>{if(box.open)draw();game.syncFloors?.()};
 function place(i){
  const job=i?flow.state.allies[i-1]:flow.state.lead,slot=make("button","slot "+(i?"ally":"lead")),role=i?words.ally:words.lead;
  slot.type="button";slot.onclick=()=>{flow.focus(i);turn()};
  slot.classList.toggle("empty",!job);slot.classList.toggle("bot-only",!!job&&locked(job));
  slot.classList.toggle("here",flow.state.at===i);
  if(!job){
   slot.textContent="＋";tag(slot,"role",role);
   slot.setAttribute("aria-label",i?tr("أضف حليفاً ")+i:tr("اختر بطلك"));return slot;
  }
  slot.dataset.hero=job;slot.append(heroFace(job));tag(slot,"role",role);slot.append((locked(job)?"🔒 ":"")+classes[job].name);
  slot.setAttribute("aria-label",role+" · "+(locked(job)?lockName(job):classes[job].name)+" · "+change);
  return slot;
 }
 function stage(job){
  const side=by("pick-stage");side.hidden=flow.step!=="lead";side.classList.toggle("empty",!job);
  if(side.dataset.hero===(job||""))return;
  side.dataset.hero=job||"";side.replaceChildren();if(!job)return;
  side.append(heroFace(job),make("b","",classes[job].name));
  const line=make("span");line.innerHTML=sigil(job,0);line.append(classes[job].skill);side.append(line);
 }
 function draw(){
  const {lead,allies}=flow.state,team=flow.team,leading=flow.step==="lead",note=by("pick-warning");
  tokenBar(box.querySelector("header"),game.account.state);
  const alone=team.length>0&&team.every(locked),lines=[];
  // With only locked allies both facts matter: there is no backup, and why.
  if(alone)lines.push(tr("⚠ ما عندك بديل تتحكم به: إذا سقط بطلك تنتهي الجولة. أضف رفيقاً مفتوحاً."));
  if(team.some(locked))lines.push("🔒 "+botOnly);
    // Another hero may not have come as far as the chosen floor. Nothing is changed until the player says what to do.
  const stop=lead&&plan.gate?.(lead);box.classList.toggle("stopped",!!stop);
  if(stop)lines.length=0;
  by("pick-gate").hidden=!stop;by("pick-gate").replaceChildren();
  if(stop){
   by("pick-gate").append(make("p","",stop.text));
   const own=make("button","own"),other=make("button");own.type=other.type="button";own.id="gate-own";other.id="gate-other";
   fill(own,"play",stop.label);fill(other,"team",tr("بطل آخر"));
   own.onclick=()=>{sign(by("pick-mode"),plan.mode,stop.use());draw()};other.onclick=()=>{flow.focus(0);turn()};
   by("pick-gate").append(own,other);
  }
  note.hidden=!lines.length;note.classList.toggle("alone",alone);
  if(note.textContent!==lines.join(""))note.replaceChildren(...lines.map(text=>make("span","",text)));
  box.dataset.step=flow.step;
  by("pick-step").textContent=leading?"1":"2";
  by("pick-title").textContent=leading?tr("اختر بطلك"):tr("اختر حلفاءك");
  by("pick-count").textContent=team.length+"/"+seats;
  by("pick-count").setAttribute("aria-label",team.length?partyLabel(team.length):tr("١–٣ رفاق"));
  go.disabled=!flow.ready||!!stop;
  // A room sends the hero to the others, so it needs a chosen one as well.
  by("pick-friends").disabled=!lead;by("pick-clear").disabled=!lead&&!team.length;
  by("pick-next").hidden=!leading||!lead;by("pick-random").hidden=leading&&!!lead;
  // What is still missing, in words. Written only when it changes, so it is read out once.
  const hint=by("pick-hint"),missing=flow.missing==="lead"?firstHint:flow.missing?tr("والآن اختر حليفاً واحداً على الأقل"):"";
  box.classList.toggle("waiting",!!missing);hint.hidden=!missing;
  if(hint.textContent!==missing)hint.textContent=missing;
  stage(lead);
  // The four places are drawn anew. A keyboard player stays on the one they were on.
  const held=[...row.children].indexOf(document.activeElement);
  row.replaceChildren(...Array.from({length:seats+1},(_,i)=>place(i)));
  if(held>=0)row.children[held].focus({preventScroll:true});
  for(const card of grid.children){
   const job=card.dataset.hero,i=allies.indexOf(job),red=job===lead,shut=locked(job);
   card.className=(red?"lead":i>=0?"ally":"")+(shut?leading?" shut":" bot-only":"");
   card.setAttribute("aria-pressed",String(i>=0));
   if(red)card.setAttribute("aria-current","true");else card.removeAttribute("aria-current");
   card.dataset.order=!red&&i>=0?String(i+1):"";
   card.disabled=flow.full&&!red&&i<0;
   card.querySelectorAll("small").forEach(e=>e.remove());
   if(red||i>=0)tag(card,"role",red?words.lead:words.ally);
   // An ally keeps the words of an ally at the first step too.
   if(shut&&leading&&i<0){
    const goal=unlockPlan(game,job),line=tag(card,goal.ready?"lock-goal ready":"lock-goal","");
    line.innerHTML=tokenArt[goal.kind]+'<b dir="ltr">'+goal.have+"/"+goal.goal+"</b>";
    card.setAttribute("aria-label",classes[job].name+tr(" · مقفل · ")+goal.text);
   }else if(shut){tag(card,"bot-lock",words.bot);card.setAttribute("aria-label",lockName(job))}
   else if(red)card.setAttribute("aria-label",words.lead+" · "+classes[job].name+" · "+change);
   else card.removeAttribute("aria-label");
   card.title=shut?leading?unlockPlan(game,job).text:lockName(job):classes[job].name;
  }
 }
 // `lead` is a hero this mode has asked for already. The main menu never passes one.
 game.pickTeam=({mode,note="",rule="",lead=null,start,friends,gate,back:left})=>{
  if(box.open)return;
  // The saved journey is read again, so a hero won a moment ago is no longer a computer player only.
  game.account.refresh();game.paintHeroCards?.();
  plan={mode,start,friends,gate,back:left};flow=pickFlow({team:true,open:owns,lead});
  box.dir=en?"ltr":"rtl";sign(by("pick-mode"),mode,note);
  by("pick-rule").textContent=rule;by("pick-rule").hidden=!rule;box.classList.toggle("ruled",!!rule);
  for(const [id,icon,text] of [["pick-back","back",tr("رجوع")],["pick-next","play",tr("التالي")],["pick-random","replay",tr("عشوائي")],
   ["pick-clear","brush",tr("مسح الكل")],["pick-friends","team",tr("أصدقاء")],["pick-go","swords",goText]])fill(by(id),icon,text);
  by("pick-friends").hidden=!friends;
  grid.replaceChildren(...jobs.map(job=>{
   const card=make("button");card.type="button";card.dataset.hero=job;card.append(heroFace(job),classes[job].name);
   card.onclick=()=>choose(job);return card;
  }));
  box.showModal();turn();
 };
 by("pick-back").onclick=back;box.oncancel=e=>{e.preventDefault();back()};
 by("pick-next").onclick=()=>{flow.focus(flow.state.allies.indexOf(null)+1||-1);turn()};
 by("pick-random").onclick=()=>{flow.random(jobs);turn()};
 by("pick-clear").onclick=()=>{flow.clear();turn();grid.firstElementChild?.focus({preventScroll:true})};
 by("pick-friends").onclick=()=>{const {lead}=flow.state;if(lead&&owns(lead)&&plan.friends){box.close();plan.friends(lead)}};
 go.onclick=()=>{const team=flow?.value();if(team&&box.open)plan.start(team)};
}
