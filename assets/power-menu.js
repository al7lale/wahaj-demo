import {skipCount,bag,strength,colors,roundGold,tierLabel,pickCount} from "./gear.js";
import {button,node} from "./armory.js";
import {tierOf} from "./rounds.js";
import {suggested} from "./floors.js";
import {advice,bindFloorHub,sayFloor} from "./floor-hub.js";
import {en,fillIn,tr} from "./locale.js";
import {boost,chip} from "./boost-art.js";
import {chestArt,chestTint,tierChest} from "./chest-art.js";
import {skipFits,skipHeld,heldText,payWave} from "./trials.js";
const by=id=>document.getElementById(id);
const mark=(btn,icon)=>{btn.insertAdjacentHTML("afterbegin",boost(icon));return btn};
const left10=[tr("بعد طابق"),tr("بعد طابقين"),tr("بعد {n} طوابق")];
export function bindPower(g,launch){
 const brief=by("round-loot");
 let go=null,trouble=null;
 const gear=()=>by("open-gear").click();
 bindFloorHub(g,launch);
 // The hero's sword and shield beside what this floor suggests, and how far the hero has come.
 function info(panel,n){
   const now=strength(g.account.state,g.discipline),need=Math.round(suggested(n)),row=node(panel,"div","","chips round-info");
   for(const [icon,value] of [["blade",now.sword],["guard",now.shield]])row.append(chip(icon,value,advice(n),value>=need?"gain":"loss"));
   row.append(chip("keep",now.best,tr("أعلى طابق")));
 }
 // Ten rounds are done. Chests first, then back to the tier cards with the next one open.
 const home=()=>{const job=g.discipline;if(g.trial)g.trial.boxExit=true;by("retitle").click();g.openPower(job)};
 g.tierReward=next=>{
   // Whatever was put on at the chests belongs on the hero before the next round begins.
   const deeper=()=>{g.refreshLook();refit();return next()};
   // A tenth floor that was won before has no chests left to give, so the climb simply goes on.
   const reward=()=>{if(!g.openPicks({next:deeper,menu:home}))deeper()};
   // Without a saved round there are no chests yet. Leaving now would throw the reward away.
   if(g.trial?.owed===g.wave)halt({retry:()=>payWave(g),done:reward,leave:home});
   else reward();
 };
 // The device refused a save: say so and let the player try again or leave on purpose.
 function halt(plan){
   trouble=plan;stuck();
   if(!brief.open)brief.showModal();
 }
 g.saveTrouble=halt;
 function stuck(message=""){
   brief.replaceChildren();
   const title=node(node(brief,"header"),"strong","");title.innerHTML=boost("shards");
   node(title,"span",tr("لم نستطع حفظ جوائزك"));
   node(brief,"div",tr("الحفظ متوقف أو مساحة الجهاز ممتلئة. جوائزك تنتظر هنا."),"loss").setAttribute("role","alert");
   if(message)node(brief,"small",message).setAttribute("role","status");
   const foot=node(brief,"footer");
   const exit=button(foot,tr("اخرج بدون حفظ"),()=>{
     const {leave}=trouble;trouble=null;brief.close();leave();
   });
   exit.id="save-leave";
   const again=button(foot,tr("حاول مرة أخرى"),()=>{
     const plan=trouble;
     if(!plan.retry())return stuck(tr("لم ينجح الحفظ بعد"));
     trouble=null;brief.close();plan.done?.();
   },false,"primary");
   again.id="save-retry";mark(again,"replay");
 }
 function refit(){
   if(g.authoritative)return;
   for(const h of [g.active(),...g.remoteFighters.map(p=>p.hero)]){
     const ratio=h.hp/h.maxHp;
     g.fitBotGear(h);
     h.hp=h.maxHp*ratio;
   }
 }
 // Loot and gear, opened from the pause card. A live room also shows it once per tier.
 function recap(message=""){
   brief.replaceChildren();
   const t=g.trial,b=bag(g.account.refresh(),g.discipline),n=g.wave+Number(!!go);
   const title=node(node(brief,"header"),"strong","");title.innerHTML=boost("bag");
   node(title,"span",go?tierLabel(t.tier,en)+" ✓":sayFloor(g.wave));
   const list=node(brief,"div","","drops chips");
   if(go&&t.saved!==false)list.append(chip("coins","+"+roundGold(g.wave)*(t.mod==="double"?2:1),tr("ذهب")),chip("shards","+"+(1+t.tier),tr("شظايا")));
   const tally=kind=>t.found.filter(p=>p.kind===kind).length,bosses=tally("boss"),hunted=tally("hunter");
   if(hunted)list.append(chip("box","+"+hunted,tr("صندوق مكافأة")));
   if(bosses+hunted)list.append(chip("key","+"+(bosses+hunted),tr("مفتاح")));
   if(b.boxes.length){
     const tint=colors[b.boxes.at(-1).rank];
     const show=button(list,tr("افتح صناديقك · ")+b.boxes.length,()=>g.showBoxes(g.discipline,"vault"),false,"boxes-ready");
     show.insertAdjacentHTML("afterbegin",boost("box",tint));show.style.setProperty("--tint",tint);show.id="route-boxes";
   }
   const left=10-(g.wave-1)%10;
   if(!go)list.append(chip("chest","×"+pickCount(t.tier),fillIn(left10[Math.min(left,3)-1],{n:left}),"later"));
   info(brief,n);
   if(t.saved===false)node(brief,"div",tr("تعذّر حفظ بعض التقدّم"),"loss");
   const row=node(brief,"div","","play-route");
   const act=type=>{
     const ok=g.account.gear(g.discipline,{type});
     if(ok)refit();
     recap(ok?tr("تم ✓"):tr("تعذّر الحفظ"));
   };
   mark(button(row,tr("تجهيز الأفضل"),()=>act("best")),"power");
   const scrap=b.items.filter(p=>p.rank<2&&!p.locked&&!b.wear.includes(p.id));
   const salvage=button(row,tr("تفكيك الضعيف")+" · "+scrap.length,()=>{
     salvage.textContent=tr("تأكيد؟");
     salvage.onclick=()=>act("bulk");
   },!scrap.length);
   mark(salvage,"shards");
   mark(button(row,tr("العتاد"),gear),"bag");
   if(message)node(brief,"small",message);
   if(g.authoritative)node(brief,"b","","gain").id="raid-team";
   const foot=node(brief,"footer");
   button(foot,tr("القائمة الرئيسية"),()=>{go=null;brief.close();by("retitle").click()});
   button(foot,go?fillIn(tr("جاهز للطابق {n}"),{n}):tr("رجوع"),()=>{
     if(go){go();return}
     brief.close();
   },false,"primary").id="route-next";
 }
 by("armory").addEventListener("close",()=>refresh());
 by("chests").addEventListener("close",()=>refresh());
 function refresh(){
   g.syncFloors();
   if(!brief.open)return;
   if(trouble)stuck();
   else{refit();recap()}
 }
 // Live rooms pass through the round gate by themselves. Only the tier's end waits for people.
 let asked=0,opened={};
 g.raidSummary=(submit,status,ready,{failed=false,retry,settled=true}={})=>{
   if(!submit){go=trouble=null;if(brief.open)brief.close();return}
   // The server holds the gate until this player's rewards are saved, so asking again cannot help.
   if(failed){
     go=null;
     if(!trouble)halt({retry,leave:()=>by("retitle").click()});
     return;
   }
   if(trouble){trouble=null;brief.close()}
   if(g.wave%10){
     const now=performance.now();
     if(!ready&&now-asked>300){asked=now;submit()}
     return;
   }
   if(!brief.open){
     go=submit;recap();brief.showModal();
   }
   // One room keeps a single trial for the whole run, so every tenth round is remembered by its number.
   if(go&&(opened.trial!==g.trial||opened.wave!==g.wave)&&(g.openPicks({menu:()=>refresh()})||settled))
     opened={trial:g.trial,wave:g.wave};
   by("raid-team").textContent=status;
   if(ready){
     by("route-next").disabled=true;
     by("route-next").textContent=tr("بانتظار الفريق","waiting-for-team");
     for(const b of brief.querySelectorAll(".play-route button,#route-boxes"))b.disabled=true;
   }
 };
 brief.oncancel=e=>{if(go||trouble)e.preventDefault()};
 brief.onclose=()=>{
   if((trouble || go&&g.reading) && g.mode==="playing" && !brief.open)brief.showModal();
 };
 by("route-pause").onclick=()=>{go=null;recap();brief.showModal()};

 // The road to the chests, always in view: ten beads that fill up, and the prize at the end.
 const track=node(by("wave").parentElement,"div","","round-track");by("wave").after(track);track.hidden=true;
 const skip=button(by("wave").parentElement,"",()=>{const t=g.trial;if(!t?.power)return;const held=skipHeld(g);if(held){t.skip=false;g.notify(heldText(held))}else t.skip=!t.skip;g.syncRoute(true)});
 skip.id="route-skip";skip.hidden=true;skip.innerHTML=boost("ticket")+'<b dir="ltr">+3</b>';track.after(skip);
 let seen="";
 g.syncRoute=force=>{
   const t=g.trial,on=!!t?.power&&g.mode==="playing";
   const cards=on&&!g.authoritative?skipCount(g.account.state.gear):0;
   const held=cards?skipHeld(g):0;
   const stamp=on?[g.wave,g.phase==="celebrate",cards,!!t.skip,held].join():"";
   if(stamp===seen&&!force)return;
   seen=stamp;track.hidden=!on;skip.hidden=!cards||!skipFits(g.wave);
   if(!on)return;
   const kind=tierChest(tierOf(g.wave)),step=(g.wave-1)%10,filled=step+Number(g.phase==="celebrate");
   track.style.setProperty("--tint",chestTint(kind));
   track.innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<filled?"done":i===step?"now":"")+'"></i>').join("")+chestArt(kind);
   track.setAttribute("aria-label",step+1+"/10");track.setAttribute("role","img");
   skip.setAttribute("aria-pressed",String(!!t.skip&&!held));skip.setAttribute("aria-disabled",String(!!held));
   skip.title=held?heldText(held):"";
   skip.setAttribute("aria-label",held?heldText(held):tr("تخطَّ ٣ طوابق بعد هذا"));
 };
}
