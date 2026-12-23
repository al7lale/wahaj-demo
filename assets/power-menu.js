import {bag,loadout,quality,colors,slots,tierLabel} from "./gear.js";
import {button,node} from "./armory.js";
import {planFor} from "./squad.js";
import {goal,tierOf,target} from "./rounds.js";
import {collect} from "./loot.js";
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
 function info(panel,b,n){
   const power=loadout(b).power;
   const row=node(panel,"div","","round-info");
   node(row,"b",classes[g.discipline].name+" · "+say("قوة البطل ","Power ")+power,power>=target(n)?"gain":"loss");
   node(row,"span",say("الموصى بها ","Recommended ")+target(n));
   node(row,"span",say("أعلى راوند ","Best round ")+(b.highest||1));
   node(row,"span",say("الحقيبة ","Bag ")+b.items.length+"/120");
   if(n>=31)node(panel,"small",say("مقاومة الكسوف · طوّر قطعًا فريدة أو أسطورية إلى +5 وفعّل طقمًا.","Eclipse resistance · equip Unique or Legendary +5 and activate a set."));
   const required=(goal(n)+2)*(n>10?2:1);
   if(b.items.length+required<=120)return true;
   node(panel,"div",say("وفّر خانات فارغة قبل القتال لتفادي فقد الغنائم · المطلوب ","Free slots needed before battle · ")+required,"loss");
   return false;
 }
 function select(){
   hub.replaceChildren();
   const b=load();
   const head=node(hub,"header");
   node(head,"strong",route.textContent);
   button(head,"×",()=>hub.close());
   node(hub,"div",say("من الراوند ٦ تشتد المواجهة وتتغيّر خطط الوحوش كل ٥ راوندات. نقطة حفظ كل ١٠ حتى ٣١.","Enemies change tactics every 5 rounds from round 6. Checkpoints every 10 through 31."));
   const points=node(hub,"div","","points");
   for(const n of [1,11,21,31]){
     const locked=n>(b.checkpoint||1);
     button(points,(locked?"🔒 ":"")+tierLabel(tierOf(n),en)+"\n\u2066"+n+(n===31?"+":"–"+(n+9))+"\u2069",()=>{start=n;select()},locked,n===start?"primary":"");
   }
   const ok=info(hub,b,start);
   const play=node(hub,"div","","play-route");
   button(play,say("فردي","Solo")+" · "+start,()=>{hub.close();launch("power"+start)},!ok,"primary").id="route-solo";
   button(play,say("جماعي · اختر ١–٣ بوتات","Squad · 1–3 bots"),()=>{hub.close();g.pickBots("power"+start)},!ok).id="route-team";
   const foot=node(hub,"footer");
   button(foot,say("✦ تجهيز العتاد","✦ Equipment"),gear);
   button(foot,say("التحدي القصير","Quick hunt"),()=>{hub.close();quick()}).id="route-quick";
 }
 route.onclick=()=>{start=load().checkpoint||1;select();hub.showModal()};
 function refit(){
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
   if(go&&g.wave%10===0&&g.wave<=30&&b.checkpoint>=n)
     node(brief,"div",say("✓ انفتحت نقطة الرجوع ","✓ Checkpoint ")+n,"gain");
   if(go&&g.wave%5===0){
     const plan=planFor(g,n);
     const hints=en?["Change direction after the mark","Flank the shield","Keep moving off the marked lane","Watch both sides","Dodge the second rush","Break the support line"]:
       ["غيّر اتجاهك بعد ظهور العلامة","التف حول الدرع","اترك مسار القنّاص","راقب الجهتين","تأهّب للاندفاع الثاني","اقطع دعم القائد"];
     node(brief,"div","⚔ "+say("الراوند ","Round ")+n+" · "+plan.title[en?1:0]+" — "+hints[plan.index],"gain").id="next-plan";
   }
   const list=node(brief,"div","","drops");
   for(const p of t.found){
     const chip=node(list,"span",(p.key?"🔑 ":"")+(en?["Head","Armor","Gloves","Boots"][p.slot]:slots[p.slot])+" · "+(en?["Common","Rare","Epic","Unique","Legendary"][p.rank]:quality[p.rank]));
     chip.style.color=colors[p.rank];
   }
   if(!t.found.length)node(list,"span",say("لم تسقط قطعة بعد","No drops yet"));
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
   const foot=node(brief,"footer");
   button(foot,say("القائمة الرئيسية","Home"),()=>{brief.close();by("retitle").click()});
   button(foot,go?say("الراوند التالي ","Next round ")+n:say("رجوع","Back"),()=>{
     brief.close();if(go){const advance=go;go=null;advance()}
   },!!go&&(!ok||t.loot.length>0),"primary").id="route-next";
 }
 by("armory").addEventListener("close",()=>{
   if(hub.open)select();
   if(brief.open){refit();collect(g,0,true);recap()}
 });
 brief.oncancel=e=>{if(go)e.preventDefault()};
 g.roundSummary=fn=>{
   if(brief.open)return;
   go=fn;collect(g,0,true);recap();brief.showModal();
 };
 by("route-pause").onclick=()=>g.roundSummary(null);
}
