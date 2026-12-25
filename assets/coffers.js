import {en} from "./locale.js";
import {classes} from "./embers.js";
import {name,node,button} from "./armory.js";
import {guaranteed,productCatalog,nextOdds,quote} from "./store-service.js";
import {vault,bag,colors,quality,loadout} from "./gear.js";
import {gearIcon} from "./gear-art.js";
import {boost,chip} from "./boost-art.js";
import {chime} from "./loot.js";
const say=(ar,eng)=>en?eng:ar;
const ranks=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const titles=en?["Knight","Elite","Royal eclipse"]:["الفارس","النخبة","الكسوف الملكي"];
const odds=list=>list.map((n,i)=>n?ranks[i]+" "+n+"%":"").filter(Boolean).join(" · ");
export function bindChests(g,sound,unlock){
 const by=id=>document.getElementById(id),box=by("chests"),area=by("coffers");
 let job,tab;
 const hero=key=>classes[key].name;
 const icon=(el,rank)=>{
   const art=node(el,"div","","onyx");art.style.setProperty("--glow",colors[rank]);
   node(art,"b","✦");return art;
 };
 const hud=node(by("wave").parentElement,"div","","box-meter");
 by("wave").after(hud);hud.hidden=true;
 const emblem=icon(hud,2),count=node(hud,"b","0");
 const toast=node(by("hud"),"div","","box-toast");
 toast.setAttribute("role","status");
 let prior,amount=0;
 function announce(text,rank){
   toast.textContent=text;toast.style.setProperty("--glow",colors[rank]);
   toast.classList.remove("shone");void toast.offsetWidth;toast.classList.add("shone");
 }
 g.boxAlert=()=>{
   announce(say("وحش بوكس البونص · أمسكه قبل هروبه!","Bonus Box Monster · Catch it!"),3);
   for(const [i,f] of [520,780,1040].entries())sound(.18,f,f*1.08,"triangle",.1,i*.1);
 };
 g.syncBoxes=()=>{
   const t=g.trial,show=t?.power&&g.mode==="playing";
   if(hud.hidden===!!show)hud.hidden=!show;
   if(!show){
     if(t?.power&&g.hud.showEnd&&!t.boxExit)g.showBoxExit();
     return;
   }
   const boxes=g.account.state.gear?.heroes?.[g.discipline]?.boxes;
   const n=boxes?.length||0;
   if(prior!==t||n!==amount){
     const rank=boxes?.at(-1)?.rank||2;
     emblem.style.setProperty("--glow",colors[rank]);count.textContent=String(n);
     hud.title=say("الصناديق السوداء المحفوظة","Saved black boxes");
     if(prior===t&&n>amount){
       announce(say("حُفظ صندوق أسود · ","Black box saved · ")+ranks[rank]+"  ×"+n,rank);
       chime(rank,sound);
     }
     amount=n;prior=t;
   }
 };
 g.showBoxExit=()=>{
   const t=g.trial;
   if(!t?.power||t.boxExit)return;
   t.boxExit=true;
   if(g.account.state.gear?.heroes?.[g.discipline]?.boxes?.length)g.showBoxes(g.discipline,"vault");
 };
 g.showBoxes=(key,section="market")=>{
   job=key;tab=section;box.showModal();paint();
 };
 by("open-chests").textContent=say("✦ سوق الصناديق","✦ Box market");
 by("open-chests").onclick=()=>g.showBoxes(g.discipline);
 by("chest-close").onclick=()=>box.close();
 by("chest-equip").innerHTML=boost("bag")+"<span></span>";by("chest-equip").lastChild.textContent=say("العتاد","Gear");
 by("chest-equip").onclick=()=>{
   box.close();
   if(!by("armory").open)g.openKit(job);
 };
 function paint(prizes=[],error=false){
   const s=g.account.refresh(),v=vault(s),b=bag(s,job);
   by("chest-title").replaceChildren(chip("coins",s.coins),chip("gems",s.gems),chip("bag",b.items.length+"/120",hero(job)));
   const nav=by("guarantee");nav.replaceChildren();
   for(const [key,label] of [["market",say("سوق الصناديق","Box market")],["vault",say("صناديقي","My boxes")+" · "+b.boxes.length],["classic",say("المفاتيح والضمان","Keys & pity")]]){
     button(nav,label,()=>{tab=key;paint()},false,tab===key?"primary":"").id="tab-"+key;
   }
   area.replaceChildren();area.scrollTop=0;
   if(error)node(area,"p",say("تعذّر الفتح. تحقق من الرصيد والحفظ وسعة الحقيبة.","Check balance, storage and bag space."),"loss");
   if(prizes.length){
     const reveal=node(area,"div","","treasure");
     const rank=Math.max(...prizes.map(p=>p.rank));
     reveal.style.setProperty("--glow",colors[rank]);
     icon(reveal,rank);
     node(reveal,"strong",say("أُضيف إلى عتاد ","Added to ")+hero(job));
     // Every prize shows its own picture and can be worn from right here.
     const won=node(reveal,"div","","won-row"),kit=loadout(b);
     for(const p of prizes){
       const card=node(won,"span","","won r"+p.rank);
       card.style.setProperty("--tint",colors[p.rank]);card.innerHTML=gearIcon(p,job);
       node(card,"b",name(p).replace(" +0",""));
       const list=b.wear.slice();list[p.slot]=p.id;
       const gain=loadout(b,list).power-kit.power;
       const wear=button(card,(gain>0?"▲"+gain+" · ":"")+say("البسها","Wear"),()=>{
         if(!g.account.gear(job,{type:"equip",id:p.id}))return;
         wear.textContent=say("✓ لبستها","✓ Worn");wear.disabled=true;chime(p.rank,sound);
       },false,gain>0?"primary":"");
     }
     chime(rank,sound);
   }
   if(tab==="vault"){
     if(!b.boxes.length){
       const tips=node(area,"div","","chips");
       tips.append(chip("box","10",say("راوندات = صندوق مضمون","rounds = a sure box")),chip("skull","+1",say("من وحش البوكس","from the box monster")));
       return;
     }
     node(area,"strong",say("الصناديق السوداء محفوظة حتى لو خسرت","Your black boxes survive defeat"));
     const amount=Math.min(b.boxes.length,120-b.items.length);
     const open=node(area,"div","","box-actions");
     const reveal=n=>{
       unlock();
       const ok=g.account.gear(job,{type:"unseal",ids:b.boxes.slice(0,n).map(x=>x.id)});
       paint(ok?bag(g.account.state,job).items.slice(-n):[],!ok);
     };
     button(open,say("افتح الأول","Open first"),()=>reveal(1),!amount).id="open-first";
     button(open,say("افتح ","Open ")+amount,()=>reveal(amount),!amount,"primary").id="open-batch";
     if(amount<b.boxes.length)node(area,"p",say("فرّغ مساحة من العتاد لفتح البقية. الصناديق محفوظة.","Make room for the rest. Your boxes stay saved."),"loss");
     const row=node(area,"div","","chest-row black-list");
     for(const x of b.boxes){
       const el=node(row,"article","");el.style.setProperty("--glow",colors[x.rank]);
       icon(el,x.rank);node(el,"strong",ranks[x.rank]+" · "+say("راوند ","Round ")+x.wave);
       el.append(chip(x.source==="hunter"?"skull":"flag","",x.source==="hunter"?say("وحش البوكس","Box monster"):say("نقطة حفظ","Checkpoint")));
     }
     return;
   }
   if(tab==="market"){
     node(area,"strong",say("الرتبة مضمونة · كل صندوق يمنح قطعة واحدة لـ","Guaranteed rank · one piece for ")+hero(job));
     const row=node(area,"div","","chest-row black-list");
     for(const p of guaranteed){
       const card=node(row,"article","");card.style.setProperty("--glow",colors[p.rank]);
       icon(card,p.rank);
       node(card,"strong",say("صندوق ","")+ranks[p.rank]+say(""," box"));
       button(card,say("فتح · ","Open · ")+p.price+" ◈",()=>{
         if(!card.isConnected)return;
         unlock();
         const ok=g.account.openChests(job,{productId:p.productId,count:1,useKey:false});
         paint(ok?[bag(g.account.state,job).items.at(-1)]:[],!ok);
       },s.coins<p.price||b.items.length>=120).id=p.productId;
     }
     node(area,"small",say("ذهب اللعب فقط · فرصة كل خانة ٢٠٪ · سلاح، رأس، درع، قفازات أو حذاء","Earned gold only · 20% each for weapon, head, armor, gloves or boots"));
     return;
   }
   node(area,"strong",say("ضمان مشترك · ملحمي+ ","Shared pity · Epic+ ")+v.pity[0]+"/10 · "+say("فريد+ ","Unique+ ")+v.pity[1]+"/30");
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
