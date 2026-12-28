// Choose Your Hero: the one window between "Solo Play" and the fight.
import {available} from "./progression.js";
import {boost} from "./boost-art.js";
import {en} from "./locale.js";

const say=(ar,eng)=>en?eng:ar,by=id=>document.getElementById(id);
const fill=(btn,icon,text)=>{btn.innerHTML=boost(icon);const word=document.createElement("span");word.textContent=text;btn.append(word)};
export function bindSoloPicker(game){
 const box=by("hero-picker"),go=by("hero-go"),back=by("hero-back");
 box.dir=en?"ltr":"rtl";
 by("hero-heading").textContent=say("اختر بطلك","Choose Your Hero");
 fill(go,"swords",say("ابدأ المعركة","Start Battle"));fill(back,"back",say("رجوع","Back"));
 back.onclick=()=>box.close();
 by("start").onclick=()=>{
  if(box.open)return;
  if(by("modes-sheet").open)by("modes-sheet").close();
  // A hero can close again only when the save is erased, but the button must never lie about it.
  if(!available(game,game.discipline))game.chooseHero("warrior");
  box.showModal();
  const card=by("classes").querySelector('[aria-pressed="true"]');card?.scrollIntoView?.({block:"nearest"});go.focus?.({preventScroll:true});
 };
 go.onclick=()=>{if(available(game,game.discipline))game.startSolo()};
}
