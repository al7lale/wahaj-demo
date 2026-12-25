// The story guide on screen: one picture card for "what now", and a pin that always
// points at the next stop, even when it is out of view.
import {boost} from "./boost-art.js";
import {R as Vec} from "./three-runtime.js";
import {en} from "./locale.js";

const by=id=>document.getElementById(id);
const make=(parent,id,html)=>{const e=document.createElement("div");e.id=id;e.innerHTML=html;e.hidden=true;parent.append(e);return e};
export function bindQuest(g,camera,preferences){
 const hud=by("hud"),card=make(hud,"quest",'<span class="quest-pic"></span><b></b><span class="quest-steps" aria-hidden="true"></span>');
 const pin=make(hud,"quest-pin",'<i class="quest-arrow"></i><span></span>');
 pin.setAttribute("aria-hidden","true");card.setAttribute("role","status");
 const at=new Vec(),look=new Vec();
 let shown="";
 g.syncQuest=()=>{
  const s=g.shard,on=!!s?.road&&g.mode==="playing"&&!g.reading&&!g.paused,step=on&&s.steps[s.index];
  g.calmRoad=!preferences.motion;
  hud.classList.toggle("questing",!!s?.road&&g.mode==="playing");
  hud.classList.toggle("first-step",!!step&&g.wave===1&&s.index===0);
  card.hidden=!on;pin.hidden=!step;
  if(!on){shown="";return}
  const key=g.wave+":"+s.index;
  if(shown!==key){
   shown=key;
   const icon=step?step.icon:"done";
   card.querySelector(".quest-pic").innerHTML=boost(icon);
   card.querySelector("b").textContent=step?step.name:en?"Well done!":"أحسنت!";
   card.querySelector(".quest-steps").replaceChildren(...s.steps.map((_,i)=>{const e=document.createElement("i");e.className=i<s.index?"done":i===s.index?"now":"";return e}));
   card.classList.remove("fresh");void card.offsetWidth;card.classList.add("fresh");
   if(step)pin.querySelector("span").innerHTML=boost(icon);
  }
  if(!step)return;
  at.copy(step.p);at.y=4.6;
  look.copy(at).applyMatrix4(camera.matrixWorldInverse);
  at.project(camera);
  if(look.z>0){at.x=-at.x;at.y=-1.4}
  // Keep the pin clear of the top bar and the touch controls.
  const w=innerWidth,h=innerHeight,tall=h>w,top=tall?200:112,low=h-(tall?290:150),side=tall?34:150;
  const x=(at.x*.5+.5)*w,y=(.5-at.y*.5)*h,px=Math.max(side,Math.min(w-side,x)),py=Math.max(top,Math.min(low,y));
  const away=Math.hypot(px-x,py-y)>26;
  pin.classList.toggle("away",away);
  pin.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
  pin.style.setProperty("--turn",(away?Math.atan2(y-py,x-px)*180/Math.PI:90).toFixed(0)+"deg");
 };
}
