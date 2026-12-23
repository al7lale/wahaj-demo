import {en} from "./locale.js";
import {classes} from "./embers.js";
import {name,node,button} from "./armory.js";
import {productCatalog,nextOdds,quote} from "./store-service.js";
import {vault,bag,colors,quality} from "./gear.js";
import {chime} from "./loot.js";
const say=(ar,eng)=>en?eng:ar;
const ranks=en?["Common","Rare","Epic","Unique","Legendary"]:quality;
const titles=en?["Knight","Elite","Royal eclipse"]:["الفارس","النخبة","الكسوف الملكي"];
const odds=list=>list.map((n,i)=>n?ranks[i]+" "+n+"%":"").filter(Boolean).join(" · ");
export function bindChests(g,sound,unlock){
 const by=id=>document.getElementById(id),box=by("chests"),area=by("coffers");
 let job;
 by("open-chests").textContent=say("✧ الصناديق","✧ Chests");
 by("open-chests").onclick=()=>{job=g.discipline;box.showModal();paint()};
 by("chest-close").onclick=()=>box.close();
 by("chest-equip").textContent=say("عرض العتاد","Gear");
 by("chest-equip").onclick=()=>{box.close();by("open-gear").click()};
 function paint(prizes=[],error=false){
   const s=g.account.refresh(),v=vault(s),b=bag(s,job);
   by("chest-title").textContent=classes[job].name+" · ◈ "+s.coins+" · ◆ "+s.gems+" · "+b.items.length+"/120";
   by("guarantee").textContent=say("ضمان مشترك · ملحمي+ ","Shared pity · Epic+ ")+v.pity[0]+"/10 · "+say("فريد+ ","Unique+ ")+v.pity[1]+"/30";
   area.replaceChildren();
   if(error)node(area,"p",say("تعذر الفتح. تحقق من الحفظ والرصيد وسعة الحقيبة.","Check balance, storage and inventory space."),"loss");
   if(prizes.length){
     const reveal=node(area,"div","","treasure");
     const rank=Math.max(...prizes.map(p=>p.rank));
     reveal.style.setProperty("--glow",colors[rank]);
     node(reveal,"div","✦","chest-icon");
     for(const p of prizes)node(reveal,"span",name(p)).style.color=colors[p.rank];
     chime(rank,sound);area.scrollTop=0;
   }
   const row=node(area,"div","","chest-row");
   for(const p of productCatalog){
     if(p.currencyType==="future_iap"||p.enabled===false)continue;
     const card=node(row,"article","");
     card.style.setProperty("--glow",colors[p.key+2]);
     node(card,"strong",titles[p.key]+say(" · مفاتيح "," · Keys ")+v.keys[p.key]);
     node(card,"div",odds(p.odds));
     const actual=nextOdds(p,v.pity);
     if(String(actual)!==String(p.odds))node(card,"div",say("التالي ","Next ")+odds(actual),"gain");
     for(const useKey of [true,false]){
       const q=quote(s,p,useKey),currency=useKey?say("مفتاح","key"):q.field==="coins"?"◈":"◆";
       const line=node(card,"div","","payments");
       for(const count of [1,10]){
         const btn=button(line,"×"+count+" · "+(q.unit*count)+" "+currency,()=>{
           if(!btn.isConnected)return;
           unlock();
           const ok=g.account.openChests(job,{productId:p.productId,useKey,count});
           paint(ok?bag(g.account.state,job).items.slice(-count):[],!ok);
         },q.unit*count>q.balance||b.items.length+count>120);
         btn.dataset.payment=useKey?"key":p.currencyType;
       }
     }
   }
   node(area,"p",say("مفاتيح الزعماء بالترتيب · برونزي / ذهبي / كسوف. ◈ ذهب · ◆ جواهر. كل زر يفتح فورًا. يُصفّر العداد عند الحصول على الندرة أو أعلى.","Boss keys · bronze / gold / eclipse. ◈ Coins · ◆ Gems. Tap to open immediately. A qualifying drop resets its counter."));
 }
}
