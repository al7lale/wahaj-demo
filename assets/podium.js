import {alias} from "./season.js";
import {button,node} from "./armory.js";
import {en} from "./locale.js";

const say=(ar,eng)=>en?eng:ar;
const storageKey="wahaj-friendly-podium-1";
export function bindPodium(g){
 const tab=document.getElementById("highscores"),panel=document.getElementById("podium");
 const shared=document.querySelector('meta[name="wahaj-lan"]')?.content==="playtest";
 let profile={},rows={},lane="solo",revision=0;
 try{profile=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 const best=()=>({solo:g.account.state.gear?.soloBest||0,team:g.account.state.gear?.teamBest||0});
 const heading=say("صدارة الراوندات","Round leaders");
 const head=node(panel,"header");
 node(head,"strong","♛ "+heading).id="podium-heading";
 button(head,"×",()=>panel.close());
 node(panel,"small",shared?say("منافسة ودّية لأصحاب الرابط · احفظ لقبًا لمشاركة أفضل راوند أنهيته تلقائيًا","Friendly board · save a nickname to share your best cleared rounds automatically"):
 say("أفضل راوند أنهيته على هذا الجهاز","Best round cleared on this device"));
 const form=node(panel,"form"),input=node(form,"input");
 input.maxLength=16;input.placeholder=say("لقب للعب فقط","Nickname only");input.value=alias(profile.name);
 input.dir="auto";input.setAttribute("aria-label",input.placeholder);input.autocomplete="off";
 const save=node(form,"button",shared?say("حفظ ومشاركة","Save & share"):say("حفظ","Save"),"primary");
 save.type="submit";
 const nav=node(panel,"div","","play-route"),buttons={};
 for(const mode of ["solo","team"])buttons[mode]=button(nav,mode==="solo"?say("فردي","Solo"):say("مع البوتات","With bots"),()=>{lane=mode;paint()});
 const mine=node(panel,"b","","gain"),list=node(panel,"div","","podium-list"),status=node(panel,"small");
 function paint(){
   const record=best(),my=record[lane],leader=rows.solo?.[0]||rows.team?.[0];
   tab.replaceChildren();
   node(tab,"span","♛ "+heading);
   if(leader)node(tab,"small",say(rows.solo?.length?"فردي":"فريق",rows.solo?.length?"Solo":"Team")+" · "+leader.name+" · "+leader.wave);
   else if(record.solo||record.team)node(tab,"small",say("أفضل راوند ","Best ")+Math.max(record.solo,record.team));
   for(const key of Object.keys(buttons))buttons[key].classList.toggle("primary",key===lane);
   mine.textContent=(alias(profile.name)||say("أفضل نتيجة لك","Personal best"))+" · "+my;
   list.replaceChildren();
   const board=rows[lane]||[];
   if(!board.length)node(list,"small",my?say("نتيجتك محفوظة على جهازك","Saved locally"):say("أنهِ راوندًا في طور القوة والتحدي","Clear a round in Power Challenge"));
   board.forEach(({name,wave},i)=>{
     const row=node(list,"div");
     node(row,"b",["♛ 1","✦ 2","✦ 3"][i]||String(i+1));
     node(row,"bdi",name);node(row,"strong",String(wave));
   });
 }
 async function update(){
   paint();
   if(!shared)return;
   const rev=++revision;
   const post=!!profile.name;
   status.textContent="…";
   try{
     const r=await fetch(new URL("scores",location.href),{cache:"no-store",signal:AbortSignal.timeout(10000),
       ...(post?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...profile,...best()})}:{})});
     if(!r.ok)throw Error();
     const data=await r.json();
     if(rev!==revision)return;
     rows=data;paint();
     status.textContent=say("أفضل ٢٠ · تتحدث عند فتح اللوحة","Top 20 · refreshes on open");
   }catch{
     if(rev===revision)status.textContent=say("الاتصال متعذر · نتائجك محفوظة محليًا","Offline · local results retained");
   }
 }
 form.onsubmit=e=>{
   e.preventDefault();
   const name=alias(input.value);
   if(!name){status.textContent=say("اكتب لقبًا بحروف أو أرقام","Enter letters or digits");return}
   try{
     const id=profile.id||Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
     localStorage.setItem(storageKey,JSON.stringify({name,id}));
     profile={name,id};input.value=name;update();
   }catch{status.textContent=say("تعذّر حفظ اللقب","Could not save name")}
 };
 tab.onclick=()=>{panel.showModal();update()};
 g.notifyScore=update;
 update();
}
