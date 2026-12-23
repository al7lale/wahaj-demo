import {bag,vault,slots,sets,colors,quality,attributes,bonuses,loadout,cost,stats,salvage,resale,duplicates} from "./gear.js";
import {classes} from "./embers.js";
import {en} from "./locale.js";
const say=(ar,eng)=>en?eng:ar;
const slotNames=en?["Head","Armor","Gloves","Boots","Weapon"]:["الرأس","الدرع","القفازات","الحذاء","السلاح"];
const setNames=en?["Dawn","Fortress","Wind"]:sets;
const rankNames=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const labels=en?["Health","Armor","Attack","Speed","Cooldown","Reduction","Crit","Dodge"]:attributes;
const benefits=en?["Attack +4% / Crit +5%","Armor +4% / HP +10%","Speed +4% / Dodge +10%"]:bonuses;
export const name=p=>slotNames[p.slot]+" "+setNames[p.set]+" · "+rankNames[p.rank]+" +"+p.level;
export function node(parent,tag,text,cls){
 const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;
 parent.append(el);return el;
}
export function button(parent,text,fn,disabled=false,cls=""){
 const btn=node(parent,"button",text,cls);btn.type="button";btn.disabled=disabled;btn.onclick=fn;return btn;
}
export function bindArmory(g){
 const by=id=>document.getElementById(id),box=by("armory"),canvas=by("kit-view");
 let angle=.28,model,selected,filter,frame,last=0,job;
 const stop=()=>{cancelAnimationFrame(frame);model?.dispose();model=null};
 function animate(now){
   if(!box.open)return stop();
   if(now-last>=50){model.render(angle,Math.min((now-last)/1000,.08));last=now}
   frame=requestAnimationFrame(animate);
 }
 let x;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle-=(e.clientX-x)*.017;x=e.clientX}};
 by("kit-turn").onclick=()=>angle+=Math.PI/2;
 by("kit-close").onclick=()=>box.close();
 box.onclose=stop;
 by("chests").addEventListener("close",()=>{if(box.open){selected=null;filter=-1;paint()}});
 const select=by("kit-hero");
 for(const [key,hero] of Object.entries(classes))node(select,"option",hero.name).value=key;
 select.onchange=()=>{job=select.value;selected=null;filter=-1;paint()};
 by("open-gear").textContent=say("✦ العتاد","✦ Gear");
 by("open-gear").onclick=()=>g.openKit(g.discipline);
 g.openKit=key=>{
   job=key;select.value=job;selected=null;filter=-1;
   by("kit-turn").textContent=say("↻ تدوير","↻ Rotate");
   box.showModal();paint();
 };
 function act(type,id){
   const ok=g.account.gear(job,{type,id});
   if(ok&&["salvage","bulk","best","sell","duplicates"].includes(type))selected=null;
   paint(ok?say("تم الحفظ","Saved"):say("تعذّر الحفظ","Save failed"));
 }
 function paint(note=""){
   const s=g.account.refresh(),b=bag(s,job),v=vault(s),kit=loadout(b);
   const current=b.items.find(p=>p.id===selected);
   const wear=b.wear.slice();
   if(current)wear[current.slot]=selected;
   const view=loadout(b,wear);
   stop();model=g.gearStudio(canvas,view.parts,job);frame=requestAnimationFrame(animate);
   by("kit-wallet").textContent=say("عتاد وأسلحة ","Gear · ")+classes[job].name+say(" فقط"," only")+" · "+say("القوة ","Power ")+kit.power+"  |  ◈ "+s.coins+"  ·  ✧ "+v.dust+say(" شظايا"," shards")+(b.reserve?.length?say(" · بانتظار تفريغ الحقيبة "," · Waiting for space ")+b.reserve.length:"");
   const left=by("kit-slots"),right=by("kit-items"),detail=by("kit-info"),actions=by("kit-actions");
   for(const el of [left,right,detail,actions])el.replaceChildren();
   const itemBtn=(parent,p,txt,fn)=>{
     const el=button(parent,txt,fn,false,"equipment");
     if(p){
       el.style.setProperty("--tint",colors[p.rank]);
       if(p.rank>=3)el.classList.add("gemmed");
       if(p.id===selected)el.classList.add("picked");
     }
     return el;
   };
   kit.parts.forEach((p,i)=>itemBtn(left,p,p?slotNames[i]+" · "+rankNames[p.rank]+" +"+p.level:slotNames[i]+" ＋",()=>{
     filter=filter===i?-1:i;selected=p?.id;paint();
   }));
   button(actions,say("تجهيز الأفضل","Equip best"),()=>act("best"),!b.items.length,"primary");
   const trash=b.items.filter(p=>p.rank<=1&&!p.locked&&!b.wear.includes(p.id));
   const ask=(type,items)=>{
     const total=k=>items.reduce((sum,p)=>sum+salvage(p)[k],0);
     detail.replaceChildren();
     node(detail,"p",say("تأكيد تفكيك ","Salvage ")+items.length+" · +"+total("coins")+" ◈  +"+total("dust")+" ✧");
     button(detail,say("تأكيد","Confirm"),()=>act(type,selected));
     button(detail,say("رجوع","Back"),()=>paint());
   };
   button(actions,say("تفكيك العادي والنادر","Salvage common & rare"),()=>ask("bulk",trash),!trash.length);
   const copies=duplicates(b);
   const sell=button(actions,say("بيع المكرر ","Sell copies ")+copies.length,()=>{
     sell.textContent=say("تأكيد البيع ","Confirm ")+copies.reduce((n,p)=>n+resale(p),0)+" ◈";
     sell.onclick=()=>act("duplicates");
   },!copies.length);
   sell.id="sell-copies";
   button(actions,say("سوق الصناديق","Box market"),()=>g.showBoxes(job)).id="gear-market";
   button(right,say("الحقيبة ","Bag ")+b.items.length+"/120 · "+(slotNames[filter]||say("الكل","All")),()=>{filter=-1;paint()});
   if(!b.items.length)node(right,"p",say("اجمع عتاد هذا البطل في طور القوة والتحدي أو من الصناديق.","Earn this hero’s gear in Power challenge or chests."));
   for(const p of b.items.filter(p=>filter<0||filter===p.slot).sort((a,b)=>b.rank-a.rank||b.level-a.level||b.id-a.id)){
     itemBtn(right,p,(p.locked?"🔒 ":"")+(b.wear.includes(p.id)?"✓ ":"")+name(p),()=>{
       const y=right.scrollTop;selected=p.id;paint();right.scrollTop=y;
     });
   }
   if(note)node(detail,"small",note,"gain");
   if(current){
     const p=current,equipped=b.wear.includes(p.id),old=kit.parts[p.slot],delta=view.power-kit.power;
     node(detail,"strong",(equipped?say("مجهّز · ","Worn · "):say("معاينة · ","Preview · "))+name(p)).style.color=colors[p.rank];
     if(!equipped)node(detail,"div",(old?name(old):say("فارغ","Empty"))+" ← "+view.power+" "+(delta>0?"↑ +":delta<0?"↓ ":"=")+delta,delta<0?"loss":"gain");
     node(detail,"div",stats(p).map((v,i)=>v?labels[i]+" "+v+"%":"").filter(Boolean).join(" · "));
     const diffs=node(detail,"div","");
     view.mods.forEach((x,i)=>{
       const d=Math.round((x-kit.mods[i])*1000)/10;
       if(d)node(diffs,"span",labels[i]+(d>0?" ↑":" ↓")+Math.abs(d)+"% ",d>0?"gain":"loss");
     });
     button(detail,equipped?say("نزع","Remove"):say("تجهيز","Equip"),()=>act(equipped?"remove":"equip",p.id),false,"primary");
     button(detail,p.locked?say("فك القفل","Unlock"):say("قفل","Lock"),()=>act("lock",p.id));
     button(detail,p.level===10?"MAX":say("تطوير ","Upgrade ")+cost(p)+" ✧",()=>act("upgrade",p.id),p.level===10||cost(p)>v.dust);
     button(detail,say("بيع ","Sell ")+resale(p)+" ◈",()=>act("sell",p.id),equipped||p.locked).id="sell-piece";
     button(detail,say("تفكيك","Salvage"),()=>ask("salvage",[p]),equipped||p.locked);
   }else{
     node(detail,"strong",say("الأثر في التحدي والبرج والتجربة","Bonuses in challenge, tower & practice"));
     node(detail,"div",kit.mods.map((x,i)=>x?labels[i]+" +"+Math.round(x*1000)/10+"%":"").filter(Boolean).join(" · "));
   }
   view.counts.forEach((n,i)=>node(detail,"div",setNames[i]+" "+n+"/5 · "+benefits[i],n>=2?"gain":""));
   node(detail,"small",say("الأولى عند قطعتين والثانية عند أربع · اختر خانة للفرز","First at 2, second at 4 · tap a slot to filter"));
 }
}
