// Potion belt: bottles bought in the market, one tap (or keys 1 to 5) away in solo play.
// It sits under the status chips, clear of the stick and every action button.
import {wares,ware} from "./wares.js";
import {wareIcon} from "./ware-art.js";
import {drink,brewLeft,solo,sipWait} from "./boons.js";
import {en} from "./locale.js";
export function potionBelt(g){
  const belt=document.createElement("div"),slots=new Map();
  belt.id="potion-belt";belt.hidden=true;
  belt.setAttribute("role","group");belt.setAttribute("aria-label",en?"Potions":"الجرعات");
  const sip=id=>{
    const reason=drink(g,id);
    if(reason&&reason!=="unavailable"){
      g.vfx.popup(g.active().pos.clone().setY(1.95),reason);g.tone?.(.08,180,90,"square",.04);
    }
    g.syncBelt();
  };
  for(const item of wares.filter(w=>w.kind==="potion")){
    const slot=document.createElement(item.auto?"span":"button");
    slot.dataset.potion=item.id;slot.style.setProperty("--tint",item.tint);
    slot.innerHTML=wareIcon(item.id)+"<i></i><b dir=\"ltr\"></b>";
    slot.title=item[en?"en":"ar"];
    if(item.auto)slot.setAttribute("role","img");
    else{
      slot.type="button";
      slot.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();e.stopPropagation();sip(item.id)});
      // Keyboard and assistive activation arrive as a click without a pointer.
      slot.addEventListener("click",e=>{if(e.detail===0)sip(item.id)});
    }
    belt.append(slot);slots.set(item.id,{slot,count:slot.querySelector("b"),ring:slot.querySelector("i"),shown:""});
  }
  document.getElementById("leftmeta").append(belt);
  addEventListener("keydown",e=>{
    const n=/^Digit([1-5])$/.exec(e.code);
    if(!n||e.repeat||e.ctrlKey||e.metaKey||e.altKey||belt.hidden||e.target?.closest?.("dialog,input,select,textarea"))return;
    const usable=[...slots.keys()].filter(id=>!slots.get(id).slot.hidden&&!ware(id).auto);
    if(usable[n[1]-1])sip(usable[n[1]-1]);
  });
  g.syncBelt=()=>{
    const stock=solo(g)&&!g.training&&(g.mode==="playing")?g.account.state.market?.stock||{}:{};
    // While the player picks a spirit the hero is only nominally alive: a sip would be wasted.
    const locked=g.soulT>0;
    belt.classList.toggle("locked",locked);
    let any=false;
    for(const [id,part] of slots){
      const n=stock[id]||0,left=brewLeft(g,id),item=ware(id);
      const wait=Math.max(0,(g.sipReady||0)-g.simClock),show=n>0||left>0;
      any||=show;
      const fill=left?Math.ceil(100*left/item.time):!item.auto&&wait?Math.ceil(100*wait/sipWait):0;
      const key=[show,n,left>0,fill,g.risen&&item.auto,locked].join();
      if(key===part.shown)continue;
      part.shown=key;part.slot.hidden=!show;part.count.textContent=n;
      if(!item.auto)part.slot.disabled=locked;
      part.slot.classList.toggle("active",left>0);
      part.slot.classList.toggle("waiting",!left&&fill>0||!n||!!(g.risen&&item.auto));
      part.ring.style.setProperty("--left",fill+"%");
      part.slot.setAttribute("aria-label",item[en?"en":"ar"]+" ×"+n+" · "+item.line[en?1:0]);
    }
    if(belt.hidden===any)belt.hidden=!any;
  };
}
