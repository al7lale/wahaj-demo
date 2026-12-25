import {skipCount,bag,loadout,colors,roundGold,tierLabel,quality,boxRank} from "./gear.js";
import {button,node} from "./armory.js";
import {planFor} from "./squad.js";
import {tierOf,target} from "./rounds.js";
import {applyGear} from "./regalia.js";
import {classes} from "./embers.js";
import {en} from "./locale.js";
import {boost,chip} from "./boost-art.js";
const say=(ar,eng)=>en?eng:ar;
const by=id=>document.getElementById(id);
const rankNames=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const mark=(btn,icon)=>{btn.insertAdjacentHTML("afterbegin",boost(icon));return btn};
const chips=(parent,rows,id="")=>{const row=node(parent,"div","","chips");if(id)row.id=id;row.append(...rows.map(r=>chip(...r)));return row};
export function bindPower(g,launch){
 const hub=by("power-hub"),route=by("power-mode"),brief=by("round-loot");
 const quick=route.onclick;
 let start=1,go=null;
 const gear=()=>by("open-gear").click();
 function load(){return bag(g.account.refresh(),g.discipline)}
 function badge(panel){
   const v=g.account.state.gear;
   if(v?.hunts)chips(panel,[["boss","×"+v.hunts,say("صيد البونص","Bonus hunts")],["ticket","×"+skipCount(v),say("بطاقات تخطي","Skip cards")]]).classList.add("hunter-badge");
 }
 function info(panel,b,n){
   const power=loadout(b).power;
   // Two numbers side by side: how strong you are, and how strong this round wants you.
   const strong=power>=target(n);
   chips(panel,[
     [strong?"power":"bolt",power,say("قوتك","Your power"),strong?"gain":"loss"],
     ["skull",target(n),say("المطلوب","Needed")],
     ["cup",b.highest||1,say("أفضل راوند","Best round")],
     ["bag",b.items.length+"/120",say("الحقيبة","Bag")]
   ]).classList.add("round-info");
   if(n>=31)node(panel,"small",say("راوندات الكسوف: جهّز قطعًا فريدة +5","Eclipse rounds: wear Unique +5 gear"));
   return true;
 }
 function select(){
   hub.replaceChildren();
   const b=load();
   const head=node(hub,"header");
   node(head,"strong",route.textContent);
   button(head,"×",()=>hub.close());
   // The road ahead: which box waits at which round.
   const track=node(hub,"div","","vault-track");
   for(const n of [10,20,30]){
     const rank=boxRank(n),stop=node(track,"div","","stop");
     stop.style.setProperty("--tint",colors[rank]);stop.innerHTML=boost("box",colors[rank]);
     node(stop,"b",n===30?"30+":String(n)).dir="ltr";node(stop,"small",rankNames[rank]);
   }
   const bonus=node(track,"div","","stop");
   bonus.innerHTML=boost("ticket");node(bonus,"b","28s");node(bonus,"small",say("زعيم البونص","Bonus boss"));
   bonus.title=say("اهزم زعيم البونص في ٢٨ ثانية واربح بطاقة تخطي +٣","Beat the bonus boss in 28s for a +3 skip card");
   if(g.account.state.gear?.onlineBest)chips(hub,[["ally",g.account.state.gear.onlineBest,say("أفضل راوند أونلاين","Best online round"),"gain"]]);
   badge(hub);
   if(b.boxes.length)mark(button(hub,say("افتح صناديقك · ","Open your boxes · ")+b.boxes.length,()=>g.showBoxes(g.discipline,"vault"),false,"boxes-ready"),"box");
   else mark(button(hub,say("سوق الصناديق","Box market"),()=>g.showBoxes(g.discipline)),"chest");
   const points=node(hub,"div","","points");
   for(const n of [1,11,21,31]){
     const locked=n>(b.checkpoint||1);
     button(points,(locked?"🔒 ":"")+tierLabel(tierOf(n),en)+"\n\u2066"+n+(n===31?"+":"–"+(n+9))+"\u2069",()=>{start=n;select()},locked,n===start?"primary":"");
   }
   const ok=info(hub,b,start);
   const play=node(hub,"div","","play-route");
   button(play,say("فردي","Solo")+" · "+start,()=>{hub.close();launch("power"+start)},!ok,"primary").id="route-solo";
   button(play,say("جماعي · اختر ١–٣ بوتات","Squad · 1–3 bots"),()=>{hub.close();g.pickBots("power"+start)},!ok).id="route-team";
   if(g.openRaid){
     button(hub,say("⚔ أونلاين · غرفة برمز (٢–٤)","⚔ Online · room code (2–4)"),()=>{
       hub.close();g.openRaid(start);
     },!ok,"primary").id="route-online";
   }
   const foot=node(hub,"footer");
   mark(button(foot,say("العتاد","Gear"),gear),"bag");
   const short=button(foot,say("التحدي القصير","Quick hunt"),()=>{hub.close();quick()});
   short.id="route-quick";mark(short,"rush");
 }
 route.onclick=()=>{start=load().checkpoint||1;select();hub.showModal()};
 function refit(){
   if(g.authoritative)return;
   for(const h of [g.active(),...g.remoteFighters.map(p=>p.hero)]){
     const ratio=h.hp/h.maxHp;
     applyGear(g,h);
     h.hp=h.maxHp*ratio;
   }
 }
 function recap(message=""){
   brief.replaceChildren();
   const t=g.trial,b=load(),n=g.wave+Number(!!go);
   node(brief,"strong",(go?say("تم اجتياز الراوند ","Cleared round "):say("غنائم الراوند ","Round loot "))+g.wave+" · "+g.biomeLabel(g.wave));
   const news=[];
   if(go&&g.party)news.push(g.wave%5===0?["feast","100%",say("شفاء الفريق","Team heal"),"gain"]
     :["heart",Math.ceil(g.wave/5)*5,say("راوند شفاء الفريق","Team heal round")]);
   if(go&&g.wave%10===0&&g.wave<=30&&b.checkpoint>=n)news.push(["flag",n,say("نقطة رجوع جديدة","New checkpoint"),"gain"]);
   if(news.length)chips(brief,news);
   if(go&&g.wave%5===0){
     const plan=planFor(g,n);
     const hints=en?["Change direction after the mark","Flank the shield","Keep moving off the marked lane","Watch both sides","Dodge the second rush","Break the support line"]:
       ["غيّر اتجاهك بعد ظهور العلامة","التف حول الدرع","اترك مسار القنّاص","راقب الجهتين","تأهّب للاندفاع الثاني","اقطع دعم القائد"];
     chips(brief,[["eye",plan.title[en?1:0],hints[plan.index]]],"next-plan");
   }
   const list=node(brief,"div","","drops chips");
   if(go&&t.saved!==false)list.append(chip("coins","+"+roundGold(g.wave)*(t.mod==="double"?2:1),say("ذهب","Gold")),chip("shards","+"+(1+t.tier),say("شظايا","Shards")));
   const tally=kind=>t.found.filter(p=>p.kind===kind).length,bosses=tally("boss"),hunted=tally("hunter");
   if(hunted)list.append(chip("box","+"+hunted,say("بوكس بونص","Bonus box")));
   if(bosses+hunted)list.append(chip("key","+"+(bosses+hunted),say("مفتاح","Key")));
   if(b.boxes.length){
     const tint=colors[b.boxes.at(-1).rank];
     const show=button(list,say("افتح صناديقك · ","Open boxes · ")+b.boxes.length,()=>g.showBoxes(g.discipline,"vault"),false,"boxes-ready");
     show.insertAdjacentHTML("afterbegin",boost("box",tint));show.style.setProperty("--tint",tint);show.id="route-boxes";
   }else list.append(chip("box",(Math.floor((g.wave-(go?0:1))/10)+1)*10,say("راوند الصندوق القادم","Next box round"),"later"));
   if(t.encounter?.won)list.append(chip("ticket","+3",say("بطاقة تخطي","Skip card"),"gain"),chip("gems","+"+(8+t.tier*4),say("جواهر","Gems"),"gain"));
   badge(brief);
   const ok=info(brief,b,n);
   if(t.saved===false)node(brief,"div",say("تعذّر حفظ بعض التقدّم","Save error"),"loss");
   const row=node(brief,"div","","play-route");
   const act=type=>{
     const ok=g.account.gear(g.discipline,{type});
     if(ok)refit();
     recap(ok?say("تم ✓","Done ✓"):say("تعذّر الحفظ","Save failed"));
   };
   mark(button(row,say("تجهيز الأفضل","Equip best"),()=>act("best")),"power");
   const scrap=b.items.filter(p=>p.rank<2&&!p.locked&&!b.wear.includes(p.id));
   const salvage=button(row,say("تفكيك الضعيف","Salvage low")+" · "+scrap.length,()=>{
     salvage.textContent=say("تأكيد تفكيك العادي والنادر","Confirm common + rare");
     salvage.onclick=()=>act("bulk");
   },!scrap.length);
   mark(salvage,"shards");
   mark(button(row,say("العتاد","Gear"),gear),"bag");
   if(message)node(brief,"small",message);
   const v=g.account.state.gear;
   if(go&&!g.authoritative&&skipCount(v)){

     const use=button(brief,say("تخطي ٣ راوندات · إلى ","Skip 3 rounds · to ")+(n+3),()=>{
       const receipt=v.spent||0;
       use.textContent=say("تأكيد صرف بطاقة · تخطي ","Confirm one card · skip ")+[n,n+1,n+2].join(" / ");
       node(brief,"small",say("ذهب ومكافآت الزعماء وصندوق المحطة التي تعبرها. تُسجّل في الصدارة الجولات التي تقاتل فيها فقط.","Gold, boss rewards and crossed checkpoints. Only fought rounds count on the board."));
       use.onclick=()=>{
         if(!go||!go(receipt))return recap(say("تعذّر استخدام البطاقة","Card unavailable"));
         go=null;brief.close();
       };
     },false,"skip-card");
     use.id="route-skip";
   }
   if(g.authoritative){
     node(brief,"small",say("غنائمك خاصة بك · جهّز عتادك قبل الجاهزية. بطاقات التخطي محفوظة للفردي والبوتات.","Personal loot · equip before ready. Skip cards saved for solo or bots."));
     node(brief,"b","","gain").id="raid-team";
   }
   const foot=node(brief,"footer");
   button(foot,say("القائمة الرئيسية","Home"),()=>{brief.close();by("retitle").click()});
   button(foot,g.authoritative?say("جاهز للراوند ","Ready for round ")+n:go?say("الراوند التالي ","Next round ")+n:say("رجوع","Back"),()=>{
     if(g.authoritative){go?.();return}
     brief.close();if(go){const advance=go;go=null;advance()}
   },!!go&&!ok,"primary").id="route-next";
 }
 const refresh=()=>{
   if(hub.open)select();
   if(brief.open){refit();recap()}
 };
 by("armory").addEventListener("close",refresh);
 by("chests").addEventListener("close",refresh);
 g.raidSummary=(submit,status,ready)=>{
   if(!submit){go=null;brief.close();return}
   if(!brief.open)g.roundSummary(submit);
   by("raid-team").textContent=status;
   if(ready){
     by("route-next").disabled=true;
     by("route-next").textContent=say("بانتظار الفريق","Waiting for team");
     for(const b of brief.querySelectorAll(".play-route button,#route-boxes"))b.disabled=true;
   }
 };
 brief.oncancel=e=>{if(go)e.preventDefault()};
 brief.onclose=()=>{
   if(go && g.mode==="playing" && g.reading && !brief.open)brief.showModal();
 };
 g.roundSummary=fn=>{
   if(brief.open)return;
   go=fn;recap();brief.showModal();
 };
 by("route-pause").onclick=()=>g.roundSummary(null);
}
