// Choose Your Hero: the one window between "Solo Play" and the fight. It always opens with nobody chosen.
// The rest of the game keeps the last hero (home, gear, training), only this window starts over.
import {available} from "./progression.js";
import {boost} from "./boost-art.js";
import {en} from "./locale.js";

const say=(ar,eng)=>en?eng:ar,by=id=>document.getElementById(id);
const fill=(btn,icon,text)=>{btn.innerHTML=boost(icon);const word=document.createElement("span");word.textContent=text;btn.append(word)};
export const firstHint=say("اختر بطلك أولاً","Pick your hero first");
export function bindSoloPicker(game){
 const box=by("hero-picker"),go=by("hero-go"),back=by("hero-back"),hint=by("hero-hint");let picked=null;
 box.dir=en?"ltr":"rtl";
 by("hero-heading").textContent=say("اختر بطلك","Choose Your Hero");
 fill(go,"swords",say("ابدأ المعركة","Start Battle"));fill(back,"back",say("رجوع","Back"));
 const draw=()=>{
  go.disabled=!picked;box.classList.toggle("waiting",!picked);
  // Emptied and filled again, so a screen reader says it every time.
  hint.hidden=!!picked;hint.textContent=picked?"":firstHint;
  if(!picked)for(const card of by("classes").children)card.setAttribute("aria-pressed","false");
 };
 // Every way to choose ends here: a card, or a hero just bought from this window.
 game.onPick=key=>{if(box.open){picked=key;draw()}};
 back.onclick=()=>box.close();
 // Closed, the cards show the hero the home screen uses. The event comes a moment after the closing,
 // so the window may be open again by then, with nobody chosen.
 box.addEventListener("close",()=>{if(!box.open)for(const card of by("classes").children)card.setAttribute("aria-pressed",String(card.dataset.key===game.discipline))});
 by("start").onclick=()=>{
  if(box.open)return;
  if(by("modes-sheet").open)by("modes-sheet").close();
  // A hero can close again only when the save is erased, but the button must never lie about it.
  if(!available(game,game.discipline))game.chooseHero("warrior");
  picked=null;draw();
  box.showModal();
  by("classes").scrollTop=0;by("classes").firstElementChild?.focus({preventScroll:true});
 };
 go.onclick=()=>{if(picked&&picked===game.discipline&&available(game,game.discipline))game.startSolo()};
}
