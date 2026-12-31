import {strength} from "./gear.js";
import {tidyFloors} from "./floors.js";
import {alias} from "./season.js";
import {button,node} from "./armory.js";
import {classes} from "./embers.js";
import {heroLabel,tr} from "./locale.js";
import {boost} from "./boost-art.js";
import {heroFace} from "./portraits.js";

const storageKey="wahaj-friendly-podium-1";
export const boardTitle=tr("لوحة الصدارة");
// A squad is a squad: runs with bots and runs with friends share the team lane.
export const records=gear=>({solo:gear?.soloBest||0,team:Math.max(gear?.teamBest||0,gear?.onlineBest||0)});
// Compare only this hero's own records. Shared wins without a hero stay separate.
export const floorOrder=(a,b)=>b.best-a.best||b.top-a.top||b.solo-a.solo;
export function powerRecord(gear){
 let leader=null,solo=0,team=0;
 for(const [job,raw] of Object.entries(gear?.heroes||{})){
   if(!Object.hasOwn(classes,job)||!raw)continue;
   const b=tidyFloors({...raw,items:raw.items||[],wear:raw.wear||[]});
   const row={job,best:b.best,top:b.top,solo:b.solo||0};
   solo=Math.max(solo,row.solo);team=Math.max(team,b.team||0);
   if(row.best&&(!leader||floorOrder(row,leader)<0)){
     const {sword,shield}=strength({gear:{heroes:{[job]:b}}},job);
     leader={...row,sword,shield};
   }
 }
 const best=records(gear);
 return {leader,earlier:Math.max(best.solo>solo?best.solo:0,best.team>team?best.team:0)};
}
const medals=["#ffce43","#dbe8f8","#e09a5a"];
const medal=place=>'<svg class="place" aria-hidden="true" viewBox="0 0 40 44"><path d="M9 1h9l4 17H14ZM31 1h-9l-4 17h8Z" fill="#d23a4e" stroke="#0b0718" stroke-width="2"/><circle cx="20" cy="28" r="14" fill="'+medals[place]+'" stroke="#0b0718" stroke-width="2.500"/><circle cx="20" cy="28" r="10" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.600"/><text x="20" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#3a1c04">'+(place+1)+"</text></svg>";
export function bindPodium(g){
 const tab=document.getElementById("highscores"),panel=document.getElementById("podium");
 const shared=document.querySelector('meta[name="wahaj-lan"]')?.content==="playtest";
 let rows=null,revision=0;
 const player=()=>alias(heroLabel(g.heroName||"",g.guest?.typed))||tr("بطل");

 const head=node(panel,"header");
 const title=node(head,"strong","");title.id="podium-heading";
 title.innerHTML=boost("cup");node(title,"span",tr("القوة والتحدي"));
 button(head,"×",()=>panel.close()).setAttribute("aria-label",tr("إغلاق"));
 const list=node(panel,"div","","podium-list"),legacy=node(panel,"small",""),status=node(panel,"small","");
 status.setAttribute("role","status");
 function paint({leader,earlier}){
   legacy.textContent=earlier?tr("رقم سابق")+" · "+tr("الطابق ")+earlier:"";
   list.replaceChildren();
   const board=rows??(leader?[{...leader,name:player(),own:true}]:[]);
   if(!board.length){
     const empty=node(list,"div","","podium-empty");empty.innerHTML=boost("cup")+boost("lock");
     button(empty,tr("العب الآن"),()=>{panel.close();document.getElementById("power-mode").click()},false,"primary");
   }
   board.forEach(({name,best,job,own,sword,shield},i)=>{
     if(!Object.hasOwn(classes,job))return;
     const row=node(list,"div","","podium-row p"+(i+1));
     if(own===true)row.classList.add("self");
     if(i<3)row.insertAdjacentHTML("beforeend",medal(i));else node(row,"b",String(i+1),"place");
     row.append(heroFace(job));
     const who=node(row,"span","","who");node(who,"bdi",name);node(who,"small",classes[job].name);
     for(const [icon,label,n] of [["blade",tr("السيف"),sword],["guard",tr("الدرع"),shield],["keep",tr("أعلى طابق"),best]]){
       const score=node(row,"strong","");score.innerHTML=boost(icon);node(score,"b",String(n)).dir="ltr";
       score.setAttribute("aria-label",label+" "+n);
     }
   });
 }
 // The shared test link still needs one private token per browser; the name is the hero's own.
 function token(){
   let saved={};
   try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
   if(/^[0-9a-f]{32}$/.test(saved.id))return saved.id;
   const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
   localStorage.setItem(storageKey,JSON.stringify({id}));
   return id;
 }
 async function update(){
   const gear=g.account.state.gear,local=powerRecord(gear);
   paint(local);
   if(!shared)return;
   const rev=++revision,record=records(gear);
   try{
     const post=local.leader||record.solo||record.team;
     const r=await fetch(new URL("scores",location.href),{cache:"no-store",signal:AbortSignal.timeout(10000),
       ...(post?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:token(),name:player(),...record,power:local.leader})}:{})});
     if(!r.ok)throw Error();
     const data=await r.json();
     if(rev!==revision)return;
     rows=Array.isArray(data.power)?data.power:null;status.textContent="";paint(local);
   }catch{
     if(rev===revision){rows=null;paint(local);status.textContent=tr("بلا اتصال · نتائجك أنت")}
   }
 }
 tab.onclick=()=>{g.account.refresh();panel.showModal();update()};
 g.notifyScore=update;
 update();
}
