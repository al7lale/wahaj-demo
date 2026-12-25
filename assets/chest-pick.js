// The celebration after ten rounds: tap a chest, watch it burst open, keep what flips out.
import {node,button} from "./armory.js";
import {bag,tierLabel,colors,quality,pickCount} from "./gear.js";
import {chestsShown,waiting} from "./prizes.js";
import {chestArt,tierChest,chestTint,keyArt} from "./chest-art.js";
import {boost,chip} from "./boost-art.js";
import {gearIcon} from "./gear-art.js";
import {garmentIcon,styleRarity} from "./ware-art.js";
import {catalog} from "./finery.js";
import {wardrobe} from "./journey.js";
import {rarities} from "./wares.js";
import {chime} from "./loot.js";
import {en} from "./locale.js";
const say=(ar,eng)=>en?eng:ar;
const by=id=>document.getElementById(id);
const rankNames=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const slotNames=en?["Helmet","Armor","Gloves","Boots","Weapon"]:["خوذة","درع","قفازات","حذاء","سلاح"];
const calm=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
// How a prize looks on the back of its card.
export function prizeFace(prize,job){
 if(prize.kind==="gear"){
   const {rank,slot}=prize.item;
   return {art:gearIcon(prize.item,job),title:slotNames[slot],note:rankNames[rank],tint:colors[rank],rank};
 }
 if(prize.kind==="coins"||prize.kind==="gems")
   return {art:boost(prize.kind),number:"+"+prize.amount,title:prize.kind==="coins"?say("ذهب","Gold"):say("جواهر","Gems"),tint:prize.kind==="coins"?"#ffce43":"#a98aff",rank:3};
 const suit=prize.kind==="suit",item=suit?wardrobe.find(x=>x.id===prize.id):catalog.find(x=>x.id===prize.id),rarity=styleRarity(item.coins);
 return {art:garmentIcon(suit?"suit":item.slot,item,rarity),title:en?item.en:item.ar||item.name,note:say("مظهر جديد","New look"),tint:rarities[rarity].color,rank:2+rarity};
}
// Puts on exactly what these chests gave. A piece that found the bag full is still in reserve and
// cannot be worn yet, a piece sold since then is gone, and `failed` counts what the save refused.
export function wearPrizes(account,job,set,unlocked=0){
 const done={worn:0,reserved:0,gone:0,failed:0};
 for(const prize of set.won){
   let ok;
   if(prize.kind==="gear"){
     const b=bag(account.state,job),item=b.items.find(p=>p.id===prize.item.id)||b.items.find(p=>p.pick===set.id);
     if(!item){done[b.reserve?.some(p=>p.pick===set.id)?"reserved":"gone"]++;continue}
     ok=account.gear(job,{type:"equip",id:item.id});
   }else if(prize.kind==="style")ok=account.customize(job,prize.slot,prize.id,0);
   else if(prize.kind==="suit")ok=account.wear(job,prize.id,unlocked);
   else continue;
   done[ok?"worn":"failed"]++;
 }
 return done;
}
export function bindChestPick(g,sound,unlock){
 const box=by("tier-chests");
 let finish=null,busy=false;
 const say2=(parent,icon,text)=>{const el=node(parent,"strong","");el.id="pick-heading";el.innerHTML=icon;node(el,"span",text);return el};
 const sweep=()=>{for(const [i,f] of [330,440,660].entries())sound(.1,f,f*1.3,"triangle",.08,i*.09)};
 box.oncancel=e=>e.preventDefault();
 // after: what the buttons under the opened chests do. Reopening from the menu passes only `close`.
 g.openPicks=({next,menu})=>{
   const job=g.discipline;finish={next,menu};
   const set=waiting(bag(g.account.refresh(),job));
   if(!set)return false;
   draw(job,set);
   if(!box.open)box.showModal();
   for(const [i,f] of [523,659,784,1046].entries())sound(.24,f,f,"triangle",.11,i*.11);
   return true;
 };
 function draw(job,set){
   const kind=tierChest(set.tier),total=set.deck.length;
   box.replaceChildren();box.style.setProperty("--tint",chestTint(kind));box.dataset.tier=kind;box.classList.remove("done");
   const head=node(box,"header");
   say2(head,boost("cup"),say("اختر ","Pick ")+(en?set.left:["","صندوقًا","صندوقين","٣ صناديق"][set.left])+"!");
   const tokens=node(head,"div","","pick-tokens");tokens.setAttribute("aria-hidden","true");
   const used=()=>{tokens.innerHTML="";for(let i=0;i<total;i++)tokens.insertAdjacentHTML("beforeend",'<i class="'+(i<set.won.length?"used":"")+'">'+keyArt(set.tier===3?2:set.tier?1:0)+"</i>")};
   used();
   const grid=node(box,"div","","pick-grid n"+chestsShown(set.tier)),foot=node(box,"footer");
   for(let i=0;i<chestsShown(set.tier);i++){
     const card=button(grid,"",()=>open(card));card.className="pick-chest";card.style.setProperty("--i",i);
     card.setAttribute("aria-label",say("صندوق ","Chest ")+(i+1));
     const turn=node(card,"span","","turn"),front=node(turn,"span","","front");
     front.innerHTML=chestArt(kind);node(turn,"span","","back");
   }
   // A set that was interrupted shows its earlier prizes first.
   set.won.forEach((prize,i)=>reveal(grid.children[i],prize,true));
   function reveal(card,prize,quiet){
     const face=prizeFace(prize,job),back=card.querySelector(".back");
     card.disabled=true;card.classList.add("open");card.style.setProperty("--prize",face.tint);
     card.querySelector(".front").innerHTML=chestArt(kind,true);
     back.innerHTML='<span class="glint"></span>'+face.art;
     if(face.number)node(back,"b",face.number).dir="ltr";
     node(back,"strong",face.title);
     if(face.note)node(back,"small",face.note);
     if(prize.extra)back.append(chip(prize.extra.kind,"+"+prize.extra.amount));
     card.setAttribute("aria-label",[face.title,face.note,face.number].filter(Boolean).join(" · "));
     if(!quiet)chime(face.rank,sound);
   }
   function open(card){
     if(busy||card.disabled||!set.left)return;
     unlock?.();
     if(!g.account.pickChest(job,set.id)){
       foot.replaceChildren();node(foot,"span",say("تعذّر الحفظ","Could not save"),"loss");
       button(foot,say("القائمة","Menu"),()=>leave("menu"),false,"primary").id="pick-done";return;
     }
     const now=bag(g.account.state,job).picks.find(x=>x.id===set.id),prize=now.won.at(-1);
     set=now;busy=true;used();card.classList.add("shake");sweep();
     setTimeout(()=>{
       card.classList.remove("shake");reveal(card,prize);busy=false;
       if(set.left)box.querySelector("#pick-heading span").textContent=say("بقي ","Left: ")+set.left;
       else setTimeout(summary,calm()?0:650);
     },calm()?60:480);
   }
   function summary(){
     box.classList.add("done");
     box.querySelector("#pick-heading span").textContent=say("كلها لك!","All yours!");
     for(const card of grid.children)if(!card.classList.contains("open"))card.disabled=true;
     foot.replaceChildren();
     // New gear and new looks can go straight onto the hero.
     const wear=button(foot,say("البس الجديد","Wear new"),()=>{
       const {worn,reserved,gone,failed}=wearPrizes(g.account,job,set,g.progress.unlocked);
       note.textContent=failed?say("تعذّر لبس بعضها · حاول مرة أخرى","Some could not be worn · try again"):
         reserved?say("الحقيبة ممتلئة · القطعة محفوظة في العتاد","Bag full · the piece is kept in Gear"):
         gone?say("القطعة لم تعد في حقيبتك","That piece is no longer in your bag"):"";
       note.hidden=!note.textContent;note.className=failed?"loss":"";
       if(failed)return;
       wear.disabled=true;
       if(worn){wear.lastChild.textContent=say("تم ✓","Done ✓");chime(3,sound)}
     });
     const note=node(foot,"small","");note.id="pick-note";note.hidden=true;note.setAttribute("role","status");
     wear.id="pick-wear";wear.innerHTML=boost("bag")+"<span></span>";wear.lastChild.textContent=say("البس الجديد","Wear new");
     if(set.tier<3){
       const news=node(foot,"span","","tier-news");news.innerHTML=chestArt(tierChest(set.tier+1));
       node(news,"b",tierLabel(set.tier+1,en)+say(" انفتح!"," unlocked!"));
     }else if(finish.next){
       const deeper=button(foot,"",()=>leave("next"));deeper.id="pick-deeper";
       deeper.innerHTML=boost("skull")+"<span></span>";deeper.lastChild.textContent=say("تعمّق · ","Go deeper · ")+(set.wave+1)+"+";
     }
     const done=button(foot,"",()=>leave("menu"),false,"primary");done.id="pick-done";
     done.innerHTML=boost("play")+"<span></span>";done.lastChild.textContent=say("متابعة","Continue");
     // Older unopened sets wait behind this one.
     if(waiting(bag(g.account.state,job))){done.onclick=()=>draw(job,waiting(bag(g.account.state,job)))}
   }
   if(!set.left)summary();
 }
 function leave(way){
   const go=finish;finish=null;box.close();
   (way==="next"?go.next:go.menu)?.();
 }
 return {count:pickCount};
}
