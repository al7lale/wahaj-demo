// The story guide on screen: one picture card for "what now", and a pin that always
// points at the next stop, even when it is out of view.
import {boost} from "./boost-art.js";
import {R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";
import {pageHeight,pageWidth,setHidden} from "./steady.js";

const by=id=>document.getElementById(id);
const make=(parent,id,html)=>{const e=document.createElement("div");e.id=id;e.innerHTML=html;e.hidden=true;parent.append(e);return e};
export function bindQuest(g,camera,preferences){
 const hud=by("hud"),card=make(hud,"quest",'<span class="quest-pic"></span><b></b><span class="quest-steps" aria-hidden="true"></span><i class="quest-saved" hidden></i>');
 const flag=card.querySelector(".quest-saved");flag.innerHTML=boost("flag");flag.title=en?"Progress saved":"حُفظ التقدّم";
 const pin=make(hud,"quest-pin",'<i class="quest-arrow"></i><span></span>');
 pin.setAttribute("aria-hidden","true");card.setAttribute("role","status");
 const at=new Vec(),look=new Vec();
 let shown="";
 g.syncQuest=()=>{
  // On the road the goal is a stop; in the arena it is whatever opens the guardian's guard.
  const s=g.shard,arena=!!s?.arena&&g.phase==="boss",on=(!!s?.road||arena)&&g.mode==="playing"&&!g.reading&&!g.paused;
  const stop=on&&!arena&&s.steps[s.index],step=on&&(arena?s.arena.now:stop&&{p:stop.p,icon:s.note?.icon||stop.icon,name:s.note?.name||stop.name});
  g.calmRoad=!preferences.motion;
  hud.classList.toggle("questing",!!s?.road&&g.mode==="playing");hud.classList.toggle("arena-quest",on&&arena);
  hud.classList.toggle("first-step",!!step&&g.wave===1&&s.index===0);
  setHidden(card,!on||arena&&!step);setHidden(pin,!step);
  if(!on){shown="";return}
  const key=g.wave+":"+(arena?"arena:"+(step?.icon||""):s.index+(step?.icon||""));
  if(shown!==key){
   shown=key;
   const icon=step?step.icon:"done";
   card.querySelector(".quest-pic").innerHTML=boost(icon);
   card.querySelector(".quest-steps").replaceChildren(...arena?[]:s.steps.map((_,i)=>{const e=document.createElement("i");e.className=i<s.index?"done":i===s.index?"now":"";return e}));
   card.classList.remove("fresh");void card.offsetWidth;card.classList.add("fresh");
   if(step)pin.querySelector("span").innerHTML=boost(icon);
  }
  // Counters inside the goal change without replaying the card.
  const words=step?step.name:en?"Well done!":"أحسنت!",title=card.querySelector("b");
  if(title.textContent!==words)title.textContent=words;
  // A small flag drops onto the card when a milestone is kept.
  const kept=s.kept?s.kept.n+":"+s.kept.ok:"";
  if(flag.dataset.kept!==kept){flag.dataset.kept=kept;flag.hidden=!s.kept?.ok;flag.classList.remove("fresh");void flag.offsetWidth;flag.classList.add("fresh")}
  if(!step)return;
  at.copy(step.p);at.y=4.6;
  look.copy(at).applyMatrix4(camera.matrixWorldInverse);
  at.project(camera);
  if(look.z>0){at.x=-at.x;at.y=-1.4}
  // Keep the pin clear of the top bar and the touch controls.
  const w=pageWidth(),h=pageHeight(),tall=h>w,top=tall?200:112,low=h-(tall?290:150),side=tall?34:150;
  const x=(at.x*.5+.5)*w,y=(.5-at.y*.5)*h,px=Math.max(side,Math.min(w-side,x)),py=Math.max(top,Math.min(low,y));
  const away=Math.hypot(px-x,py-y)>26;
  pin.classList.toggle("away",away);
  pin.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
  pin.style.setProperty("--turn",(away?Math.atan2(y-py,x-px)*180/Math.PI:90).toFixed(0)+"deg");
 };
}
