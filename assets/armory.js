import {bag,vault,unseen,sets,colors,quality,attributes,loadout,cost,salvage,resale,duplicates} from "./gear.js";
import {classes} from "./embers.js";
import {en} from "./locale.js";
import {boost,chip} from "./boost-art.js";
import {gearIcon,slotMark,allMark} from "./gear-art.js";
import {chime} from "./loot.js";
const say=(ar,eng)=>en?eng:ar;
const slotNames=en?["Head","Armor","Gloves","Boots","Weapon"]:["الرأس","الدرع","القفازات","الحذاء","السلاح"];
const setNames=en?["Dawn","Fortress","Wind"]:sets;
const rankNames=en?["Common","Rare","Epic","Unique","Legendary","Mythic"]:quality;
const labels=en?["Health","Armor","Attack","Speed","Cooldown","Reduction","Crit","Dodge"]:attributes;
// Same order as gear.js: health, armor, attack, speed, cooldown, reduction, crit, dodge.
const icons=["health","defense","attack","speed","cooldown","ward","crit","dodge"];
// What two and four pieces of a set add.
const gifts=[[["attack","+4%"],["crit","+5%"]],[["defense","+4%"],["health","+10%"]],[["speed","+4%"],["dodge","+10%"]]];
export const name=p=>slotNames[p.slot]+" "+setNames[p.set]+" · "+rankNames[p.rank]+" +"+p.level;
export function node(parent,tag,text,cls){
 const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;
 parent.append(el);return el;
}
export function button(parent,text,fn,disabled=false,cls=""){
 const btn=node(parent,"button",text,cls);btn.type="button";btn.disabled=disabled;btn.onclick=fn;return btn;
}
// "12→18%", with a decimal only when the change is smaller than one point.
const shift=(a,b)=>{const f=x=>Math.abs(b-a)<.01?Math.round(x*1000)/10:Math.round(x*100);return f(a)+"→"+f(b)+"%"};
export const changes=(from,to)=>to.mods.map((x,i)=>[i,from.mods[i],x]).filter(([,a,b])=>Math.round((b-a)*1000))
 .map(([i,a,b])=>[icons[i],shift(a,b),labels[i],b>a?"gain":"loss"]);
export function bindArmory(g,sound=()=>{}){
 const by=id=>document.getElementById(id),box=by("armory"),canvas=by("kit-view");
 let angle=.28,model,shown="",selected,filter=-1,frame,last=0,job,manage=false,swap=null;
 const fresh=new Set(),tried=new Set(); // fresh keeps its place in the grid; a tried piece only loses its tag
 const stop=()=>{cancelAnimationFrame(frame);model?.dispose();model=null;shown=""};
 function animate(now){
   if(!box.open)return stop();
   if(now-last>=50){model.render(angle,Math.min((now-last)/1000,.08));last=now}
   frame=requestAnimationFrame(animate);
 }
 let x;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle-=(e.clientX-x)*.017;x=e.clientX}};
 by("kit-turn").onclick=()=>angle+=Math.PI/2;
 by("kit-turn").innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4 12c0-3 3.600-5 8-5s8 2 8 5-3.600 5-8 5M12 17l3-3M12 17l3 3"/></svg>';
 by("kit-turn").setAttribute("aria-label",say("تدوير البطل","Rotate hero"));
 by("kit-close").onclick=()=>box.close();
 box.removeAttribute("aria-labelledby");box.setAttribute("aria-label",say("العتاد","Gear"));
 // A dot on the home button says how many new pieces and boxes are waiting for this hero.
 const home=by("open-gear");
 function badge(){
   const kit=g.account.state.gear?.heroes?.[g.discipline];
   const n=kit?unseen(kit).length+(kit.boxes?.length||0):0;
   if(n)home.dataset.count=n>99?"99+":n;else delete home.dataset.count;
 }
 box.onclose=()=>{stop();badge()};
 new MutationObserver(badge).observe(by("title"),{attributes:true,attributeFilter:["class"]});
 by("classes").addEventListener("click",()=>setTimeout(badge));
 // Remember what is new for as long as this window stays open, then mark it seen.
 function scan(){
   const news=unseen(bag(g.account.refresh(),job));
   if(!news.length)return;
   for(const p of news)fresh.add(p.id);
   g.account.gear(job,{type:"seen"});
 }
 function reset(){selected=null;swap=null;filter=-1;manage=false}
 by("chests").addEventListener("close",()=>{if(box.open){reset();scan();paint()}else badge()});
 const select=by("kit-hero");
 for(const [key,hero] of Object.entries(classes))node(select,"option",hero.name).value=key;
 select.setAttribute("aria-label",say("البطل","Hero"));
 function hero(key){job=key;select.value=key;reset();fresh.clear();tried.clear();by("kit-items").scrollTop=0;scan();paint()}
 select.onchange=()=>hero(select.value);
 home.textContent=say("✦ العتاد","✦ Gear");
 home.onclick=()=>g.openKit(g.discipline);
 g.openKit=key=>{box.showModal();hero(key)};
 badge();
 function act(type,id){
   const ok=g.account.gear(job,{type,id});
   if(type!=="equip"&&type!=="remove"&&type!=="upgrade")swap=null;
   if(ok&&["salvage","bulk","best","sell","duplicates"].includes(type))selected=null;
   if(ok&&["best","upgrade"].includes(type))celebrate(type==="best"?3:2);
   paint(ok?"":say("تعذّر الحفظ","Save failed"));
   return ok;
 }
 function celebrate(rank){
   chime(rank,sound);
   const stage=by("kit-model");
   stage.style.setProperty("--tint",colors[rank]);
   stage.classList.remove("shine");void stage.offsetWidth;stage.classList.add("shine");
 }
 // One tap wears a piece. The swap is remembered so one more tap can undo it.
 function wear(p){
   const b=bag(g.account.state,job),before=loadout(b),old=b.wear[p.slot];
   if(!g.account.gear(job,{type:"equip",id:p.id}))return paint(say("تعذّر الحفظ","Save failed"));
   selected=p.id;swap={id:p.id,old,before};tried.add(p.id);
   celebrate(p.rank);paint();
 }
 function undo(){
   const {id,old}=swap;swap=null;selected=null;
   act(old?"equip":"remove",old||id);
 }
 const picture=(btn,name)=>{btn.insertAdjacentHTML("afterbegin",boost(name));return btn};
 function tile(parent,p,{kit,b},fn){
   const el=button(parent,"",fn,false,"equipment r"+p.rank),worn=b.wear.includes(p.id);
   el.dataset.id=p.id;el.style.setProperty("--tint",colors[p.rank]);el.innerHTML=gearIcon(p,job);
   if(p.id===selected)el.classList.add("picked");
   let gain=0;
   if(!worn){
     const list=b.wear.slice();list[p.slot]=p.id;gain=loadout(b,list).power-kit.power;
     if(gain>0)node(el,"b","▲"+gain,"better").dir="ltr";
   }else node(el,"b","✓","worn");
   if(p.level)node(el,"b","+"+p.level,"level").dir="ltr";
   if(p.locked)node(el,"i","","padlock").innerHTML=boost("lock");
   const isNew=fresh.has(p.id)&&!tried.has(p.id)&&!worn;
   if(isNew)node(el,"b",say("جديد","NEW"),"new");
   el.setAttribute("aria-label",name(p)+(worn?say(" · ملبوس"," · worn"):gain>0?say(" · أقوى +"," · stronger +")+gain:"")+(isNew?say(" · جديد"," · new"):""));
   el.title=name(p);
   return el;
 }
 function parcel(parent,art,count,label,color,fn){
   const el=button(parent,"",fn,false,"parcel");el.style.setProperty("--tint",color);el.innerHTML=art;
   node(el,"b","×"+count,"level").dir="ltr";node(el,"small",label);
   el.setAttribute("aria-label",label+" ×"+count);
   return el;
 }
 function paint(problem=""){
   const s=g.account.refresh(),b=bag(s,job),v=vault(s),kit=loadout(b),info={kit,b};
   const current=b.items.find(p=>p.id===selected);
   const list=b.wear.slice();
   if(current)list[current.slot]=selected;
   const view=loadout(b,list);
   // Rebuild the hero only when something on the body changed.
   const look=job+JSON.stringify(view.parts.map(p=>p&&[p.id,p.level]));
   if(look!==shown){stop();model=g.gearStudio(canvas,view.parts,job);shown=look;frame=requestAnimationFrame(animate)}
   box.classList.toggle("managing",manage);
   [...select.options].forEach(o=>{const n=s.gear?.heroes?.[o.value]?.items?.length;o.textContent=classes[o.value].name+(n?" · "+n:"")});
   const purse=by("kit-wallet");
   purse.replaceChildren(chip("power",kit.power,say("القوة","Power"),"might"),chip("coins",s.coins),chip("shards",v.dust));
   purse.children[1].title=say("ذهب","Gold");purse.children[2].title=say("شظايا","Shards");
   const left=by("kit-slots"),tabs=by("kit-tabs"),right=by("kit-items"),detail=by("kit-info"),actions=by("kit-actions");
   const top=right.scrollTop;
   for(const el of [left,tabs,right,detail,actions])el.replaceChildren();

   kit.parts.forEach((p,i)=>{
     let el;
     if(p)el=tile(left,p,info,()=>{selected=p.id;swap=null;paint()});
     else{
       el=button(left,"",()=>{filter=i;selected=null;swap=null;paint()},false,"vacant");
       el.innerHTML=slotMark(i)+"<b>+</b>";el.setAttribute("aria-label",slotNames[i]+say(" · فارغ"," · empty"));
     }
     el.dataset.slot=i;
   });

   const tab=(i,art,label,count)=>{
     const el=button(tabs,"",()=>{filter=i;right.scrollTop=0;paint()},false,filter===i?"on":"");
     el.innerHTML=art;node(el,"small",String(count));el.dataset.tab=i;
     el.setAttribute("aria-label",label+" · "+count);el.setAttribute("aria-pressed",String(filter===i));el.title=label;
   };
   tab(-1,allMark,say("الكل","All"),b.items.length);
   slotNames.forEach((label,i)=>tab(i,slotMark(i),label,b.items.filter(p=>p.slot===i).length));

   if(filter<0){
     // Rewards that are not in the bag yet still have a place here, so nothing earned looks lost.
     for(const rank of [5,4,3,2,1,0]){
       const n=b.boxes.filter(q=>q.rank===rank).length;
       if(n)parcel(right,boost("box",colors[rank]),n,say("افتح!","Open!"),colors[rank],()=>g.showBoxes(job,"vault")).dataset.parcel="box";
     }
     const keys=v.keys.reduce((n,k)=>n+k,0);
     if(keys)parcel(right,boost("key"),keys,say("مفاتيح","Keys"),"#ffd24a",()=>g.showBoxes(job,"classic")).dataset.parcel="key";
   }
   const pieces=b.items.filter(p=>filter<0||filter===p.slot)
     .sort((a,c)=>fresh.has(c.id)-fresh.has(a.id)||c.rank-a.rank||c.level-a.level||c.id-a.id);
   for(const p of pieces)tile(right,p,info,()=>{
     if(manage||b.wear.includes(p.id)){selected=p.id;swap=null;paint()}
     else wear(p);
   });
   if(filter<0)for(const p of b.reserve||[]){
     const el=button(right,"",()=>{manage=true;paint()},false,"parcel waiting");
     el.style.setProperty("--tint",colors[p.rank]);el.innerHTML=gearIcon(p,job);node(el,"small",say("بانتظار مكان","Needs space"));
   }
   right.classList.toggle("empty",!pieces.length);
   if(!pieces.length){
     const note=node(right,"div","","no-gear");
     if(b.items.length){
       note.insertAdjacentHTML("beforeend",slotMark(filter));
       node(note,"strong",say("لا يوجد هنا بعد","Nothing here yet"));
       button(note,say("اعرض الكل · ","Show all · ")+b.items.length,()=>{filter=-1;paint()},false,"primary").id="kit-all";
     }else{
       note.insertAdjacentHTML("beforeend",boost("bag"));
       node(note,"strong",classes[job].name+say(" ينتظر أول قطعة!"," needs a first piece!"));
       // Every hero has a separate bag. Point to the ones that already hold something.
       const others=Object.entries(s.gear.heroes).filter(([key,kit])=>key!==job&&classes[key]&&kit.items?.length);
       if(others.length){
         node(note,"small",say("عتادك عند:","Your gear is with:"));
         const row=node(note,"div","","chips");
         for(const [key,kit] of others.slice(0,4))button(row,classes[key].name+" · "+kit.items.length,()=>hero(key)).dataset.hero=key;
       }else node(note,"small",say("العب التحدي أو افتح صندوقًا","Play a challenge or open a box"));
       if(g.mode==="title")picture(button(note,say("العب واربح","Play and win"),()=>{box.close();by("power-mode").click()},false,"primary"),"boss");
     }
   }
   right.scrollTop=top;

   if(problem)node(detail,"small",problem,"loss");
   if(current)piece(detail,current,{s,b,v,kit,view});
   else summary(detail,kit,b);
   footer(actions,b);
 }
 function ask(type,items,id){
   const detail=by("kit-info"),total=k=>items.reduce((sum,p)=>sum+(type==="sell"||type==="duplicates"?k==="coins"?resale(p):0:salvage(p)[k]),0);
   detail.replaceChildren();
   node(detail,"strong",(type==="sell"||type==="duplicates"?say("بيع ","Sell "):say("تفكيك ","Salvage "))+items.length+say("؟","?"));
   const row=node(detail,"div","","sample");
   for(const p of items.slice(0,8))row.insertAdjacentHTML("beforeend",gearIcon(p,job));
   const got=node(detail,"div","","chips");got.append(chip("coins","+"+total("coins")));
   if(total("dust"))got.append(chip("shards","+"+total("dust")));
   const choice=node(detail,"div","","choices");
   picture(button(choice,say("نعم","Yes"),()=>act(type,id),false,"primary"),"done").id="kit-yes";
   picture(button(choice,say("لا","No"),()=>paint()),"back");
 }
 function power(parent,from,to){
   const d=to-from,row=node(parent,"div","","power-shift "+(d>0?"gain":d<0?"loss":""));
   row.dir="ltr";row.innerHTML=boost(d<0?"bolt":"power");
   if(d){node(row,"i",String(from));node(row,"i","→")}
   node(row,"b",String(to));
   if(d)node(row,"em",(d>0?"▲":"▼")+Math.abs(d));
   row.setAttribute("aria-label",say("القوة ","Power ")+from+" → "+to);
 }
 function piece(detail,p,{b,v,kit,view}){
   const worn=b.wear.includes(p.id),done=swap?.id===p.id;
   const head=node(detail,"div","","piece-head r"+p.rank);
   head.style.setProperty("--tint",colors[p.rank]);head.innerHTML=gearIcon(p,job);
   const words=node(head,"div","");
   if(done)node(words,"em",say("✓ لبستها!","✓ Wearing it!"));
   else if(worn)node(words,"em",say("✓ ملبوسة","✓ Worn"));
   node(words,"strong",rankNames[p.rank]+(p.level?" +"+p.level:"")).style.color=colors[p.rank];
   node(words,"small",slotNames[p.slot]+" · "+setNames[p.set]);
   const from=done?swap.before:worn?null:kit;
   if(from){
     power(detail,from.power,view.power);
     const rows=changes(from,view);
     if(rows.length)node(detail,"div","","chips diff").append(...rows.map(r=>chip(...r)));
   }else{
     // What this worn piece is giving right now.
     const without=b.wear.slice();without[p.slot]=0;
     node(detail,"div","","chips diff").append(...changes(loadout(b,without),kit).map(([icon,text,label])=>chip(icon,"+"+Math.round((parseFloat(text.split("→")[1])-parseFloat(text))*10)/10+"%",label)));
   }
   const row=node(detail,"div","","choices");
   if(done)picture(button(row,say("تراجع","Undo"),undo),"replay").id="kit-undo";
   else if(!worn)picture(button(row,say("البسها","Wear"),()=>wear(p),false,"primary"),"power").id="kit-wear";
   else picture(button(row,say("اخلعها","Take off"),()=>act("remove",p.id)),"back").id="kit-remove";
   const up=picture(button(row,p.level===10?"MAX":say("طوّر · ","Upgrade · ")+cost(p),()=>{swap=null;act("upgrade",p.id)},p.level===10||cost(p)>v.dust,"upgrade"),"shards");
   up.id="kit-upgrade";
   if(manage){
     picture(button(row,p.locked?say("افتح القفل","Unlock"):say("اقفلها","Lock"),()=>act("lock",p.id)),"lock").id="kit-lock";
     if(!worn&&!p.locked){
       picture(button(row,say("بيع · ","Sell · ")+resale(p),()=>p.rank>=3?ask("sell",[p],p.id):act("sell",p.id)),"coins").id="sell-piece";
       picture(button(row,say("تفكيك","Salvage"),()=>ask("salvage",[p],p.id)),"shards").id="salvage-piece";
     }
   }
 }
 function summary(detail,kit,b){
   if(b.items.length)node(detail,"strong",manage?say("المس قطعة لتبيعها أو تقفلها","Tap a piece to sell or lock it"):say("المس قطعة لتلبسها","Tap a piece to wear it"),"tip");
   const rows=kit.mods.map((x,i)=>x?chip(icons[i],"+"+Math.round(x*100)+"%",labels[i]):null).filter(Boolean);
   if(rows.length)node(detail,"div","","chips diff").append(...rows);
   const all=node(detail,"div","","set-list");
   kit.counts.forEach((n,i)=>{
     const row=node(all,"div","","set-row s"+i+(n>=2?" live":""));
     const title=node(row,"div","","set-name");node(title,"b",setNames[i]);
     const pips=node(title,"i","","pips");pips.setAttribute("role","img");pips.setAttribute("aria-label",n+"/5");
     for(let k=0;k<4;k++)node(pips,"i","",k<n?"on":"");
     gifts[i].forEach(([icon,text],k)=>row.append(chip(icon,text,"\u2066×"+(k?4:2)+"\u2069",n>=(k?4:2)?"gain":"later")));
   });
 }
 function footer(actions,b){
   if(manage){
     const low=b.items.filter(p=>p.rank<=1&&!p.locked&&!b.wear.includes(p.id)),copies=duplicates(b);
     picture(button(actions,say("تفكيك الضعيف · ","Salvage low · ")+low.length,()=>ask("bulk",low),!low.length),"shards").id="salvage-low";
     picture(button(actions,say("بيع المكرر · ","Sell copies · ")+copies.length,()=>ask("duplicates",copies),!copies.length),"coins").id="sell-copies";
   }else{
     picture(button(actions,say("البس الأقوى","Wear the best"),()=>act("best"),!b.items.length,"primary"),"power").id="kit-best";
     const market=picture(button(actions,say("الصناديق","Boxes")+(b.boxes.length?" · "+b.boxes.length:""),()=>g.showBoxes(job,b.boxes.length?"vault":"market")),b.boxes.length?"box":"chest");
     market.id="gear-market";
   }
   const toggle=picture(button(actions,manage?say("تم","Done"):say("بيع وترتيب","Sell & sort"),()=>{manage=!manage;selected=null;swap=null;paint()}),manage?"done":"coins");
   toggle.id="kit-manage";toggle.setAttribute("aria-pressed",String(manage));
 }
}
