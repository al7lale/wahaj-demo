// The bar that hands a fallen player one of the bots still fighting. The rules live in party.js; this only draws them.
import {heroFace} from "./portraits.js";
import {tint} from "./sigils.js";
import {classes} from "./embers.js";
import {takeoverWait} from "./party.js";
import {en} from "./locale.js";

export function bindTakeover(game){
 const bar=document.createElement("div");
 bar.id="takeover";bar.hidden=true;bar.dir=en?"ltr":"rtl";bar.setAttribute("role","group");
 bar.setAttribute("aria-label",en?"Play as a teammate":"العب ببطل من فريقك");
 bar.innerHTML='<div class="take-title"><b></b><span aria-hidden="true"></span></div><div class="take-row"></div>';
 document.body.append(bar);
 const title=bar.querySelector("b"),count=bar.querySelector("span"),row=bar.querySelector(".take-row");
 const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 // One touch is enough, and it never reaches the movement stick underneath. A click without a pointer is a keyboard.
 const press=(btn,run)=>{
  btn.type="button";
  btn.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();run();game.syncTakeover()});
  btn.addEventListener("click",e=>{if(e.detail===0){run();game.syncTakeover()}});
 };
 let team=null,cards=[],next=null;
 function build(){
  cards=team.players.filter(p=>p.bot).map(player=>{
   const btn=document.createElement("button"),name=classes[player.hero.job].name;
   btn.dataset.slot=player.index;btn.setAttribute("aria-label",(en?"Play as ":"العب بـ ")+name);
   btn.style.setProperty("--tint",tint(player.hero.job));
   btn.innerHTML='<span class="take-face"></span><i><b></b></i>';
   btn.firstChild.append(heroFace(player.hero.job));
   const owner=team;press(btn,()=>game.party===owner&&owner.take(player.index));
   return {btn,player,name,fill:btn.querySelector("i b"),share:-1};
  });
  next=document.createElement("button");next.className="take-next";next.setAttribute("aria-label",en?"Next hero":"البطل التالي");
  next.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M26 13A11 11 0 0 0 7 10M6 19a11 11 0 0 0 19 3M7 3v7h7M25 29v-7h-7"/></svg>';
  press(next,()=>game.party?.cycle());
  row.replaceChildren(...cards.map(c=>c.btn),next);
 }
 game.syncTakeover=()=>{
  const party=game.party;
  if(!party&&team){team=null;cards=[];row.replaceChildren()}
  const list=party?.bots&&!game.paused?party.choices():[];
  if(bar.hidden!==!list.length)bar.hidden=!list.length;
  if(!list.length)return;
  if(party!==team){team=party;build()}
  const steering=party.steer!=null;
  bar.classList.toggle("choosing",!steering);
  text(title,steering?(en?"You are ":"أنت الآن ")+classes[party.lead.hero.job].name:en?"Tap a hero to play!":"اضغط على بطل والعب!");
  text(count,steering?"":String(Math.max(1,Math.ceil(takeoverWait-party.waitT))));
  for(const c of cards){
   const {hero,index}=c.player,ready=list.includes(c.player),share=Math.max(0,Math.min(1,hero.hp/Math.max(1,hero.maxHp))),pressed=String(index===party.steer);
   if(c.btn.hidden===ready)c.btn.hidden=!ready;
   if(c.btn.getAttribute("aria-pressed")!==pressed)c.btn.setAttribute("aria-pressed",pressed);
   if(c.share!==share){c.share=share;c.fill.style.transform="scaleX("+share.toFixed(3)+")";c.btn.classList.toggle("low",share<=.25)}
  }
  const single=list.length<2;if(next.hidden!==single)next.hidden=single;
 };
}
