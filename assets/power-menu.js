import {skipCount,bag,loadout,colors,roundGold,tierLabel,pickCount} from "./gear.js";
import {button,node} from "./armory.js";
import {tierOf,target} from "./rounds.js";
import {en,tr} from "./locale.js";
import {boost,chip} from "./boost-art.js";
import {chestArt,chestTint,tierChest} from "./chest-art.js";
import {waiting} from "./prizes.js";
import {skipFits,skipHeld,heldText,payWave} from "./trials.js";
import {classes} from "./embers.js";
import {heroFace} from "./portraits.js";
const say=(ar,eng)=>en?eng:ar;
const by=id=>document.getElementById(id);
const mark=(btn,icon)=>{btn.insertAdjacentHTML("afterbegin",boost(icon));return btn};
const chips=(parent,rows,id="")=>{const row=node(parent,"div","","chips");if(id)row.id=id;row.append(...rows.map(r=>chip(...r)));return row};
const starts=[1,11,21,31];
export function bindPower(g,launch){
 const hub=by("power-hub"),route=by("power-mode"),brief=by("round-loot");
 // `hero`: whose rounds the cards show. Chosen before the level, because every hero has checkpoints of their own.
 let start=1,go=null,trouble=null,hero=g.discipline;
 const gear=()=>by("open-gear").click();
 const load=(job=g.discipline)=>bag(g.account.refresh(),job);
 function info(panel,b,n){
   const power=loadout(b).power;
   // Two numbers side by side: how strong you are, and how strong this tier wants you.
   chips(panel,[
     [power>=target(n)?"power":"bolt",power,tr("قوتك"),power>=target(n)?"gain":"loss"],
     ["skull",target(n),tr("المطلوب")],
     ["cup",b.highest||1,tr("أفضل جولة")]
   ]).classList.add("round-info");
 }
 function select(){
   hub.replaceChildren();
   const b=load(hero),open=b.checkpoint||1;
   const head=node(hub,"header"),title=node(head,"strong","");title.innerHTML=boost("power");
   node(title,"span",tr("القوة والتحدي"));
   const who=button(head,"",()=>{hub.close();choose()},false,"route-hero");who.id="route-hero";who.dataset.hero=hero;
   who.append(heroFace(hero));node(who,"span",classes[hero].name);who.insertAdjacentHTML("beforeend",boost("replay"));
   who.setAttribute("aria-label",classes[hero].name+" · "+tr("تغيير البطل"));
   button(head,"×",()=>hub.close()).setAttribute("aria-label",tr("إغلاق"));
   const set=waiting(b);
   if(set){
     const ready=button(hub,"",()=>{hub.close();g.openPicks({job:hero,menu:()=>g.openPower(hero)})},false,"picks-ready");ready.id="route-picks";
     ready.innerHTML=chestArt(tierChest(set.tier))+"<span></span>";ready.lastChild.textContent=tr("صناديقك تنتظرك! ×")+set.left;
   }
   // One card per tier: its reward chest, its ten rounds and how dangerous it is.
   const points=node(hub,"div","","points tier-cards");
   starts.forEach((n,tier)=>{
     const locked=n>open,kind=tierChest(tier),card=button(points,"",()=>{start=n;select()},locked,n===start?"primary":"");
     card.dataset.tier=kind;card.style.setProperty("--tint",chestTint(kind));card.setAttribute("aria-pressed",String(n===start));
     card.innerHTML='<span class="tier-chest">'+chestArt(kind)+"</span>";
     node(card.firstChild,"b","×"+pickCount(tier)).dir="ltr";
     node(card,"strong",tierLabel(tier,en));
     node(card,"span",n+(n===31?"+":"–"+(n+9)),"tier-rounds").dir="ltr";
     const danger=node(card,"span","","danger");danger.innerHTML=boost("skull").repeat(tier+1);
     danger.setAttribute("aria-label",tr("الصعوبة ")+(tier+1)+"/4");
     if(locked)card.insertAdjacentHTML("beforeend",'<span class="tier-lock">'+boost("lock")+"</span>");
     else if(tier<3&&open>n)card.insertAdjacentHTML("beforeend",'<span class="tier-done">'+boost("done")+"</span>");
   });
   info(hub,b,start);
   const play=node(hub,"div","","play-route");
   const way=(id,icon,label,note,fn,cls="")=>{
     const btn=button(play,"",fn,false,cls);btn.id=id;btn.innerHTML=boost(icon);
     const words=node(btn,"span","");node(words,"strong",label);node(words,"small",note);return btn;
   };
   way("route-solo","attack",tr("فردي"),tr("وحدك"),()=>launch("power"+start,hero),"primary");
   way("route-team","ally",tr("جماعي"),tr("مع بوتات · أصعب"),()=>g.pickBots("power"+start,{lead:hero}));
   if(g.openRaid)way("route-online","flag",tr("أصدقاء"),tr("برمز · أصعب"),()=>{by("hero-picker").open&&by("hero-picker").close();hub.close();g.lendHero(hero);g.openRaid(start)});
   const foot=node(hub,"footer");
   mark(button(foot,tr("العتاد"),()=>g.openKit(hero)),"bag");
   const boxes=button(foot,b.boxes.length?tr("صناديقي · ")+b.boxes.length:tr("سوق الصناديق"),()=>g.showBoxes(hero,b.boxes.length?"vault":"market"),false,b.boxes.length?"boxes-ready":"");
   boxes.id="route-chests";mark(boxes,"box");
   const short=button(foot,tr("تحدٍّ سريع"),()=>{hub.close();g.quickHunt(hero,()=>g.openPower(hero))});
   short.id="route-quick";mark(short,"rush");
 }
 g.openPower=(job=g.discipline)=>{hero=job;start=load(hero).checkpoint||1;select();if(!hub.open)hub.showModal()};
 // The picker waits behind the cards: closing them goes back to the heroes, with the same one still chosen.
 const choose=()=>{if(!by("hero-picker").open)g.pickHero({mode:"power-mode",label:tr("التالي"),icon:"play",start:g.openPower})};
 route.onclick=g.pickPower=choose;
 // Ten rounds are done. Chests first, then back to the tier cards with the next one open.
 const home=()=>{if(g.trial)g.trial.boxExit=true;by("retitle").click();g.openPower()};
 g.tierReward=next=>{
   // Whatever was put on at the chests belongs on the hero before the next round begins.
   const deeper=()=>{g.refreshLook();refit();return next()};
   const reward=()=>{if(!g.openPicks({next:deeper,menu:home}))home()};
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
   const t=g.trial,b=load(),n=g.wave+Number(!!go);
   const title=node(node(brief,"header"),"strong","");title.innerHTML=boost("bag");
   node(title,"span",go?tierLabel(t.tier,en)+" ✓":tr("الجولة ")+g.wave);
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
   if(!go)list.append(chip("chest","×"+pickCount(t.tier),say(left===1?"بعد جولة":left===2?"بعد جولتين":"بعد "+left+" جولات",left===1?"in 1 round":"in "+left+" rounds"),"later"));
   info(brief,b,n);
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
   button(foot,go?tr("جاهز للجولة ")+n:tr("رجوع"),()=>{
     if(go){go();return}
     brief.close();
   },false,"primary").id="route-next";
 }
 by("armory").addEventListener("close",()=>refresh());
 by("chests").addEventListener("close",()=>refresh());
 function refresh(){
   if(hub.open)select();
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
   skip.setAttribute("aria-label",held?heldText(held):tr("تخطَّ ٣ جولات بعد هذه"));
 };
}
