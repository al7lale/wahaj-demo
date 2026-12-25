import {skipCount,bag,loadout,colors,roundGold,tierLabel} from "./gear.js";
import {button,node} from "./armory.js";
import {planFor} from "./squad.js";
import {tierOf,target} from "./rounds.js";
import {applyGear} from "./regalia.js";
import {classes} from "./embers.js";
import {en} from "./locale.js";
const say=(ar,eng)=>en?eng:ar;
const by=id=>document.getElementById(id);
export function bindPower(g,launch){
 const hub=by("power-hub"),route=by("power-mode"),brief=by("round-loot");
 const quick=route.onclick;
 let start=1,go=null;
 const gear=()=>by("open-gear").click();
 function load(){return bag(g.account.refresh(),g.discipline)}
 function badge(panel){
   const v=g.account.state.gear;
   if(v?.hunts)node(panel,"div","✦ "+say("صيّاد الكسوف","Eclipse hunter")+" ×"+v.hunts+"  ·  "+say("بطاقات تخطي +٣","Skip cards +3")+" ×"+skipCount(v),"hunter-badge");
 }
 function info(panel,b,n){
   const power=loadout(b).power;
   const row=node(panel,"div","","round-info");
   node(row,"b",classes[g.discipline].name+" · "+say("قوة البطل ","Power ")+power,power>=target(n)?"gain":"loss");
   node(row,"span",say("الموصى بها ","Recommended ")+target(n));
   node(row,"span",say("أعلى راوند ","Best round ")+(b.highest||1));
   node(row,"span",say("الحقيبة ","Bag ")+b.items.length+"/120");
   if(n>=31)node(panel,"small",say("مقاومة الكسوف · طوّر قطعًا فريدة أو أسطورية إلى +5 وفعّل طقمًا.","Eclipse resistance · equip Unique or Legendary +5 and activate a set."));
   return true;
 }
 function select(){
   hub.replaceChildren();
   const b=load();
   const head=node(hub,"header");
   node(head,"strong",route.textContent);
   button(head,"×",()=>hub.close());
   node(hub,"div",say("من الراوند ٦ تشتد المواجهة وتتغيّر خطط الوحوش كل ٥ راوندات. نقطة حفظ كل ١٠ حتى ٣١.","Enemies change tactics every 5 rounds from round 6. Checkpoints every 10 through 31."));
   node(hub,"small",say("قد يظهر البوس البونص في أي راوند. السرعة وقلة الإصابات ترفعان فرصتك. اهزمه في ٢٨ ثانية واربح بطاقة تخطي +٣.","Quick, clean clears raise the chance of a bonus boss. Beat it in 28s for a +3 skip card."));
   if(g.account.state.gear?.onlineBest)
     node(hub,"small",say("أعلى راوند أنهيته أونلاين ","Best online clear ")+g.account.state.gear.onlineBest,"gain");
   badge(hub);
   node(hub,"div",say("١٠ ملحمي · ٢٠ فريد · ٣٠ وكل عشر بعدها ميثك. الصناديق محفوظة لهذا البطل حتى لو خسرت.","10 Epic · 20 Unique · 30 and every ten after Mythic. Boxes survive defeat."),"vault-track");
   if(b.boxes.length)button(hub,say("فتح الصناديق المحفوظة · ","Open saved boxes · ")+b.boxes.length,()=>g.showBoxes(g.discipline,"vault"));
   else button(hub,say("سوق الصناديق","Box market"),()=>g.showBoxes(g.discipline));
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
   button(foot,say("✦ تجهيز العتاد","✦ Equipment"),gear);
   button(foot,say("التحدي القصير","Quick hunt"),()=>{hub.close();quick()}).id="route-quick";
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
   if(go&&g.party)node(brief,"small",g.wave%5===0
     ?say("♥ صحة كاملة للفريق عند المتابعة","♥ Full team heal on continue")
     :say("♥ شفاء الفريق بعد الفوز بالراوند ","♥ Team heals after clearing round ")+Math.ceil(g.wave/5)*5,"gain");
   if(go&&g.wave%10===0&&g.wave<=30&&b.checkpoint>=n)
     node(brief,"div",say("✓ انفتحت نقطة الرجوع ","✓ Checkpoint ")+n,"gain");
   if(go&&g.wave%5===0){
     const plan=planFor(g,n);
     const hints=en?["Change direction after the mark","Flank the shield","Keep moving off the marked lane","Watch both sides","Dodge the second rush","Break the support line"]:
       ["غيّر اتجاهك بعد ظهور العلامة","التف حول الدرع","اترك مسار القنّاص","راقب الجهتين","تأهّب للاندفاع الثاني","اقطع دعم القائد"];
     node(brief,"div","⚔ "+say("الراوند ","Round ")+n+" · "+plan.title[en?1:0]+" — "+hints[plan.index],"gain").id="next-plan";
   }
   const list=node(brief,"div","","drops");
   if(go&&t.saved!==false)node(list,"span","+"+roundGold(g.wave)*(t.mod==="double"?2:1)+" ◈  ·  +"+(1+t.tier)+" ✧");
   for(const p of t.found)node(list,"span",p.kind==="hunter"?say("بوكس بونص + مفتاح","Bonus box + key"):say("مفتاح زعيم + ذهب وشظايا","Boss key + gold & shards"));
   if(b.boxes.length){
     const show=button(list,say("✦ افتح صناديقك · ","✦ Open boxes · ")+b.boxes.length,()=>g.showBoxes(g.discipline,"vault"));
     show.style.borderColor=colors[b.boxes.at(-1).rank];show.id="route-boxes";
   }else node(list,"span",say("الصندوق القادم · راوند ","Next box · round ")+(Math.floor((g.wave-(go?0:1))/10)+1)*10);
   if(t.encounter?.won)node(brief,"strong",say("بطاقة تخطي +٣ جديدة","New skip card +3")+" · +"+(8+t.tier*4)+" ♦","gain");
   badge(brief);
   const ok=info(brief,b,n);
   if(t.saved===false)node(brief,"div",say("تعذّر حفظ بعض التقدّم","Save error"),"loss");
   const row=node(brief,"div","","play-route");
   const act=type=>{
     const ok=g.account.gear(g.discipline,{type});
     if(ok)refit();
     recap(ok?say("تم ✓","Done ✓"):say("تعذّر الحفظ","Save failed"));
   };
   button(row,say("تجهيز الأفضل","Equip best"),()=>act("best"));
   const scrap=b.items.filter(p=>p.rank<2&&!p.locked&&!b.wear.includes(p.id));
   const salvage=button(row,say("تفكيك الضعيف","Salvage low")+" · "+scrap.length,()=>{
     salvage.textContent=say("تأكيد تفكيك العادي والنادر","Confirm common + rare");
     salvage.onclick=()=>act("bulk");
   },!scrap.length);
   button(row,say("العتاد","Equipment"),gear);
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
