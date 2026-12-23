import {tiers,tierLabel,bag} from "./gear.js";
import {en} from "./locale.js";

// Potions remain physical. Equipment is issued only by unsealing a box.
export function clearLoot(g){
 if(g.trial?.loot)g.trial.loot.length=0;
}
export function drop(g,enemy,boss,sound){
 const t=g.trial;
 if(t?.tier==null||g.phase==="celebrate"||(!boss&&!enemy.hunter))return;
 if(enemy.hunter&&g.simClock>=enemy.escape)return;
 const kind=boss?"boss":"hunter";
 if(g.personalDrop)g.personalDrop(enemy,kind);
 else if(!g.account.gear(g.discipline,{type:"reward",kind,tier:t.tier,wave:g.wave})){
   t.saved=false;g.banner("!",en?"Save failed":"تعذّر الحفظ","",2);return;
 }
 if(t.power)t.found.push({kind,key:true});
 if(enemy.hunter){
   g.vfx.burst(enemy.pos,enemy.accent,22,6);
   g.vfx.ring(enemy.pos,enemy.accent,.15,2.8,.58);
 }
 chime(boss?2:3,sound);
}
export function chime(rank,sound){
 sound(.19,450+rank*110,940+rank*180,"sine",.11);
 if(rank>=2)sound(.42,960,1540+rank*130,"triangle",.09,.12);
 if(rank>=3)sound(.52,1280,2040,"sine",.08,.24);
}
export function bindFarm(g,launch){
 const btn=document.getElementById("power-mode");
 btn.textContent=en?"⚔ Power challenge":"⚔ طور القوة والتحدي";
 btn.onclick=()=>{
   const b=bag(g.account.refresh(),g.discipline);
   const list=tiers.map((_,i)=>[(i>b.tier?"🔒 ":"")+tierLabel(i,en)+" · "+20*(i+1)+" ◈ + 🔑",()=>launch("farm"+i)]);
   g.narrate(btn.textContent,en?"Two waves and a boss · win to unlock the next tier":"موجتان ثم زعيم · اهزمه لفتح الدرجة التالية",
     en?"Earn gold, shards and a market key":"اجمع الذهب والشظايا ومفتاحاً لسوق الصناديق",
     [...list,[en?"Back":"رجوع",()=>{}]]);
   document.getElementById("chron-actions").firstElementChild.classList.add("farm-option");
   document.querySelectorAll("#chron-actions button").forEach((button,i)=>{
     if(i<tiers.length)button.disabled=i>b.tier;
   });
 };
}
