import {en} from "./locale.js";
import {classes} from "./embers.js";
import {name,node,button} from "./armory.js";
import {guaranteed,productCatalog,nextOdds,quote} from "./store-service.js";
import {vault,bag,colors,quality,loadout} from "./gear.js";
import {gearIcon,slotMark} from "./gear-art.js";
import {boost,chip} from "./boost-art.js";
import {chestArt,chestKind,tierChest,keyArt,keyTint,money} from "./chest-art.js";
import {chime} from "./loot.js";
const say=(ar,eng)=>en?eng:ar;
const ranks=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const titles=en?["Knight","Elite","Royal eclipse"]:["الفارس","النخبة","الكسوف الملكي"];
// Which chest each key opens, and the boss that drops it.
const keyChest=[0,2,3].map(tierChest);
const keyNames=en?["Bronze","Gold","Eclipse"]:["برونزي","ذهبي","كسوف"];
// Every opened piece against what the hero wears right now. One wear changes the answer for all of them.
export function batchState(b,prizes){
 const kit=loadout(b);
 return prizes.map(({id,slot})=>{
   const list=b.wear.slice(),owned=b.items.some(p=>p.id===id);list[slot]=id;
   return {id,owned,worn:owned&&b.wear[slot]===id,gain:owned?loadout(b,list).power-kit.power:0};
 });
}
export function bindChests(g,sound,unlock){
 const by=id=>document.getElementById(id),box=by("chests"),area=by("coffers");
 let job,tab;
 const hero=key=>classes[key].name;
 const icon=(el,rank,open=false)=>{
   const art=node(el,"div","","chest-pic");art.style.setProperty("--glow",colors[rank]);
   art.innerHTML=chestArt(chestKind(rank),open);return art;
 };
 // Odds as one coloured strip: the wider the colour, the likelier that rarity.
 const oddsBar=(card,list)=>{
   const bar=node(card,"div","","odds-bar");bar.setAttribute("role","img");
   bar.setAttribute("aria-label",list.map((n,i)=>n?ranks[i]+" "+n+"%":"").filter(Boolean).join(" · "));
   list.forEach((n,i)=>{if(!n)return;const part=node(bar,"i",n+"%");part.dir="ltr";part.title=ranks[i];part.style.flexGrow=String(Math.max(n,16));part.style.setProperty("--tint",colors[i])});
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
     emblem.style.setProperty("--glow",colors[rank]);
     if(emblem.dataset.rank!==String(rank)){emblem.dataset.rank=rank;emblem.innerHTML=chestArt(chestKind(rank))}
     count.textContent=String(n);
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
   for(const [key,label,picture] of [["market",say("السوق","Market"),chestArt("epic")],["vault",say("صناديقي","My boxes"),chestArt("mythic")],["classic",say("المفاتيح","Keys"),keyArt(1)]]){
     const btn=button(nav,"",()=>{tab=key;paint()},false,tab===key?"primary":"");btn.id="tab-"+key;
     btn.innerHTML=picture;node(btn,"span",label);
     const waiting=key==="vault"?b.boxes.length:key==="classic"?v.keys[0]+v.keys[1]+v.keys[2]:0;
     if(waiting)node(btn,"b",String(waiting),"count");
   }
   area.replaceChildren();area.scrollTop=0;
   if(error)node(area,"p",say("تعذّر الفتح. تحقق من الرصيد والحفظ وسعة الحقيبة.","Check balance, storage and bag space."),"loss");
   if(prizes.length){
     const reveal=node(area,"div","","treasure");
     const rank=Math.max(...prizes.map(p=>p.rank));
     reveal.style.setProperty("--glow",colors[rank]);
     icon(reveal,rank,true).classList.add("opened");
     node(reveal,"strong",ranks[rank]+"!");
     // Every prize shows its own picture and can be worn from right here.
     const won=node(reveal,"div","","won-row"),wears=[];
     const status=node(reveal,"small","","loss");status.setAttribute("role","status");status.hidden=true;
     for(const p of prizes){
       const card=node(won,"span","","won r"+p.rank);
       card.style.setProperty("--tint",colors[p.rank]);card.innerHTML=gearIcon(p,job);
       node(card,"b",name(p).replace(" +0",""));
       wears.push(button(card,"",()=>{
         const ok=g.account.gear(job,{type:"equip",id:p.id});
         status.hidden=ok;status.textContent=ok?"":say("تعذّر الحفظ","Save failed");
         compare();if(ok)chime(p.rank,sound);
       }));
     }
     const compare=()=>batchState(bag(g.account.state,job),prizes).forEach(({owned,worn,gain},i)=>{
       wears[i].disabled=worn||!owned;wears[i].classList.toggle("primary",gain>0);
       wears[i].textContent=worn?say("✓ لبستها","✓ Worn"):(gain>0?"▲"+gain+" · ":"")+say("البسها","Wear");
     });
     compare();
     chime(rank,sound);
   }
   if(tab==="vault"){
     if(!b.boxes.length){
       const tips=node(area,"div","","chips");
       tips.append(chip("box","10",say("راوندات = صندوق مضمون","rounds = a sure box")),chip("skull","+1",say("من وحش البوكس","from the box monster")));
       return;
     }
     node(area,"div","","chips").append(chip("ward","✓",say("محفوظة حتى لو خسرت","Safe even if you lose"),"gain"));
     const amount=Math.min(b.boxes.length,120-b.items.length);
     const open=node(area,"div","","box-actions");
     const reveal=n=>{
       unlock();
       const ok=g.account.gear(job,{type:"unseal",ids:b.boxes.slice(0,n).map(x=>x.id)});
       paint(ok?bag(g.account.state,job).items.slice(-n):[],!ok);
     };
     button(open,say("افتح ١","Open 1"),()=>reveal(1),!amount).id="open-first";
     button(open,say("افتح الكل · ","Open all · ")+amount,()=>reveal(amount),!amount,"primary").id="open-batch";
     if(amount<b.boxes.length)node(area,"p",say("فرّغ مساحة من العتاد لفتح البقية. الصناديق محفوظة.","Make room for the rest. Your boxes stay saved."),"loss");
     const row=node(area,"div","","chest-row black-list");
     for(const x of b.boxes){
       const el=node(row,"article","");el.style.setProperty("--glow",colors[x.rank]);
       icon(el,x.rank);node(el,"strong",ranks[x.rank]);
       el.append(chip(x.source==="hunter"?"skull":"flag",x.wave,say("راوند","Round")));
     }
     return;
   }
   if(tab==="market"){
     const row=node(area,"div","","chest-row black-list ladder");
     for(const [step,p] of guaranteed.entries()){
       const kind=chestKind(p.rank),card=node(row,"article","","tier-"+(step+1));card.style.setProperty("--glow",colors[p.rank]);
       card.dataset.chest=kind;
       icon(card,p.rank);
       node(card,"strong",ranks[p.rank]);
       const stars=node(card,"div","★".repeat(step+1),"stars");stars.setAttribute("aria-hidden","true");
       const buy=button(card,"",()=>{
         if(!card.isConnected)return;
         unlock();
         const ok=g.account.openChests(job,{productId:p.productId,count:1,useKey:false});
         paint(ok?[bag(g.account.state,job).items.at(-1)]:[],!ok);
       },s.coins<p.price||b.items.length>=120,s.coins>=p.price?"primary":"");
       buy.id=p.productId;money(buy,"coins",p.price);
       buy.setAttribute("aria-label",say("افتح صندوق ","Open ")+ranks[p.rank]+" · "+p.price+say(" ذهب"," gold"));
     }
     // One sure piece out of five possible places on the hero.
     const inside=node(area,"div","","chest-inside");
     node(inside,"b","100%","gain").dir="ltr";node(inside,"span",say("قطعة مضمونة لـ","One sure piece for ")+hero(job));
     const marks=node(inside,"span","","slot-row");marks.innerHTML=[0,1,2,3,4].map(slotMark).join("");marks.setAttribute("aria-hidden","true");
     return;
   }
   // Guarantee meters: fill the bar and the pictured chest is certain.
   const meters=node(area,"div","","pity-row");
   for(const [i,rank,goal] of [[0,2,10],[1,3,30]]){
     const done=Math.min(goal,v.pity[i]),ready=done>=goal-1;
     const line=node(meters,"div","","pity"+(ready?" ready":""));line.id="pity-"+i;line.style.setProperty("--glow",colors[rank]);
     icon(line,rank);
     const side=node(line,"div","","pity-side");
     const top=node(side,"div","","pity-top");
     node(top,"strong",ranks[rank]+(rank===2?"+":""));node(top,"b",ready?say("القادم مضمون!","Next is sure!"):done+"/"+goal).dir="auto";
     const track=node(side,"div","","pity-track");track.setAttribute("role","progressbar");
     track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(goal));track.setAttribute("aria-valuenow",String(done));
     track.setAttribute("aria-label",ranks[rank]);
     node(track,"i","").style.width=100*(ready?goal:done)/goal+"%";
   }
   const row=node(area,"div","","chest-row key-row");
   for(const p of productCatalog){
     if(p.currencyType==="future_iap"||p.enabled===false)continue;
     const card=node(row,"article","","key-card");card.style.setProperty("--glow",keyTint(p.key));
     const art=node(card,"div","","key-pair");
     art.innerHTML=keyArt(p.key)+chestArt(keyChest[p.key]);
     const have=node(art,"b","×"+v.keys[p.key],"key-count"+(v.keys[p.key]?" gain":""));have.dir="ltr";
     node(card,"strong",keyNames[p.key]).title=titles[p.key];
     oddsBar(card,nextOdds(p,v.pity));
     for(const useKey of [true,false]){
       const q=quote(s,p,useKey);
       const line=node(card,"div","","payments");
       for(const count of [1,10]){
         const poor=q.unit*count>q.balance||b.items.length+count>120;
         const btn=button(line,"",()=>{
           if(!btn.isConnected)return;
           unlock();
           const ok=g.account.openChests(job,{productId:p.productId,useKey,count});
           paint(ok?bag(g.account.state,job).items.slice(-count):[],!ok);
         },poor,useKey&&!poor?"primary":"");
         btn.dataset.payment=useKey?"key":p.currencyType;
         if(useKey){btn.classList.add("money");btn.innerHTML=keyArt(p.key)+"<b dir=\"ltr\">"+count+"</b>"}
         else money(btn,q.field,q.unit*count);
         if(count>1)node(btn,"small","×"+count).dir="ltr";
         btn.setAttribute("aria-label",say("افتح ","Open ")+count+" · "+q.unit*count+" "+(useKey?say("مفتاح","key"):q.field==="coins"?say("ذهب","gold"):say("جوهرة","gems")));
       }
     }
   }
   node(area,"div","","chips").append(chip("boss","+1",say("الزعماء يعطونك المفاتيح","Bosses drop keys")));
 }
}
