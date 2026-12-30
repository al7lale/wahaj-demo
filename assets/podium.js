import {alias} from "./season.js";
import {button,node} from "./armory.js";
import {classes} from "./embers.js";
import {en,heroLabel} from "./locale.js";
import {boost} from "./boost-art.js";
import {heroFace} from "./portraits.js";

const say=(ar,eng)=>en?eng:ar;
const storageKey="wahaj-friendly-podium-1";
export const boardTitle=say("لوحة الصدارة","Leaderboard");
// A squad is a squad: runs with bots and runs with friends share the team lane.
export const records=gear=>({solo:gear?.soloBest||0,team:Math.max(gear?.teamBest||0,gear?.onlineBest||0)});
// Without a shared board the player's own heroes compete for the top places.
export function heroBoard(gear,lane,player){
 const best=records(gear)[lane],rows=Object.entries(gear?.heroes||{})
   .filter(([job,b])=>Object.hasOwn(classes,job)&&b?.[lane]>0)
   .map(([job,b])=>({job,name:classes[job].name,wave:b[lane]}));
 // Records from before heroes were tracked belong to the player alone.
 if(best>Math.max(0,...rows.map(r=>r.wave)))rows.push({job:"",name:player,wave:best});
 return rows.sort((a,b)=>b.wave-a.wave).slice(0,10);
}
const medals=["#ffce43","#dbe8f8","#e09a5a"];
const medal=place=>'<svg class="place" aria-hidden="true" viewBox="0 0 40 44"><path d="M9 1h9l4 17H14ZM31 1h-9l-4 17h8Z" fill="#d23a4e" stroke="#0b0718" stroke-width="2"/><circle cx="20" cy="28" r="14" fill="'+medals[place]+'" stroke="#0b0718" stroke-width="2.500"/><circle cx="20" cy="28" r="10" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.600"/><text x="20" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#3a1c04">'+(place+1)+"</text></svg>";
export function bindPodium(g){
 const tab=document.getElementById("highscores"),panel=document.getElementById("podium");
 const shared=document.querySelector('meta[name="wahaj-lan"]')?.content==="playtest";
 let rows=null,lane="solo",revision=0;
 const player=()=>alias(heroLabel(g.heroName||"",g.guest?.typed))||say("بطل","Hero");
 const best=()=>records(g.account.state.gear);
 const head=node(panel,"header");
 const title=node(head,"strong","");title.id="podium-heading";
 title.innerHTML=boost("cup");node(title,"span",boardTitle);
 button(head,"×",()=>panel.close()).setAttribute("aria-label",say("إغلاق","Close"));
 const nav=node(panel,"div","","lanes"),buttons={};
 for(const [mode,icon,label] of [["solo","attack",say("فردي","Solo")],["team","ally",say("جماعي","Team")]]){
   const btn=buttons[mode]=button(nav,"",()=>{lane=mode;paint()});
   btn.dataset.lane=mode;btn.innerHTML=boost(icon);node(btn,"span",label);node(btn,"b","").dir="ltr";
 }
 const list=node(panel,"div","","podium-list"),status=node(panel,"small","");status.setAttribute("role","status");
 function paint(){
   const record=best();
   for(const key of Object.keys(buttons)){
     buttons[key].classList.toggle("primary",key===lane);buttons[key].setAttribute("aria-pressed",String(key===lane));
     buttons[key].lastChild.textContent=record[key]||"–";
   }
   list.replaceChildren();
   const board=rows?rows[lane]||[]:heroBoard(g.account.state.gear,lane,player());
   if(!board.length){
     const empty=node(list,"div","","podium-empty");empty.innerHTML=boost("cup")+boost("lock");
     button(empty,say("العب الآن","Play now"),()=>{panel.close();document.getElementById("power-mode").click()},false,"primary");
   }
   const mine=player();
   // Names and scores repeat between players. Only the server knows which row belongs to this browser.
   board.forEach(({name,wave,job,own},i)=>{
     const row=node(list,"div","","podium-row p"+(i+1));
     if(rows&&own===true)row.classList.add("self");
     if(i<3)row.insertAdjacentHTML("beforeend",medal(i));else node(row,"b",String(i+1),"place");
     if(job)row.append(heroFace(job));else row.insertAdjacentHTML("beforeend",boost("crown"));
     const who=node(row,"span","","who");node(who,"bdi",name);
     if(!rows&&job)node(who,"small",mine);
     const score=node(row,"strong","");score.innerHTML=boost("flag");node(score,"b",String(wave)).dir="ltr";
     score.setAttribute("aria-label",say("الجولة ","Round ")+wave);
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
   paint();
   if(!shared)return;
   const rev=++revision,record=best();
   try{
     const post=record.solo||record.team;
     const r=await fetch(new URL("scores",location.href),{cache:"no-store",signal:AbortSignal.timeout(10000),
       ...(post?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:token(),name:player(),...record})}:{})});
     if(!r.ok)throw Error();
     const data=await r.json();
     if(rev!==revision)return;
     rows=data;status.textContent="";paint();
   }catch{
     if(rev===revision){rows=null;paint();status.textContent=say("بلا اتصال · نتائجك أنت","Offline · your own scores")}
   }
 }
 tab.onclick=()=>{panel.showModal();update()};
 g.notifyScore=update;
 update();
}
