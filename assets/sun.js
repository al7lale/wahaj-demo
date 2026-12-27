// The sun of the home screen. Four pieces, one for each Story chapter: a finished chapter lights
// its piece and frees its guardian. Plain SVG; only opacity and transform ever move.
import {en} from "./locale.js";
import {heroFace} from "./portraits.js";

const say=(ar,eng)=>en?eng:ar;
const rad=a=>a*Math.PI/180,at=(a,r)=>(60+Math.sin(rad(a))*r).toFixed(1)+" "+(60-Math.cos(rad(a))*r).toFixed(1);
const piece=i=>{
 const a=i*90+4,b=i*90+86;
 return "M"+at(a,16)+"L"+at(a,36)+"A36 36 0 0 1 "+at(b,36)+"L"+at(b,16)+"A16 16 0 0 0 "+at(a,16)+"Z";
};
const rays=i=>[15,45,75].map(d=>"M"+at(i*90+d-9,39)+"L"+at(i*90+d,d===45?57:51)+"L"+at(i*90+d+9,39)+"Z").join("");
// `lit` pieces glow, the piece after them breathes as the next goal.
export function sunArt(lit=0){
 return '<svg class="living-sun" viewBox="0 0 120 120" aria-hidden="true"><circle class="sun-back" cx="60" cy="60" r="38"/>'+
  [0,1,2,3].map(i=>'<g class="sun-part'+(i<lit?" lit":"")+(i===lit?" next":"")+'"><path class="sun-shade" d="'+piece(i)+'"/><g class="sun-light"><path class="sun-rays" d="'+rays(i)+'"/><path class="sun-gold" d="'+piece(i)+'"/></g></g>').join("")+
  '<circle class="sun-moon" cx="60" cy="60" r="14"/><path class="sun-sleep" d="M51 59q3 3 6 0M63 59q3 3 6 0M57 66h6"/>'+
  '<g class="sun-awake'+(lit>3?" lit":"")+'"><circle cx="60" cy="60" r="14"/><path d="M54 55v5M66 55v5M53 64q7 7 14 0"/></g></svg>';
}
// Links across a portrait. `broken` leaves only the snapped ends hanging at the sides.
const link=(x,y,a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="8.5" ry="5.5" transform="rotate('+a+" "+x+" "+y+')"/>';
const chain=links=>'<svg class="chains" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#0b0718" stroke-width="7">'+links+'</g><g fill="none" stroke="#c6d4ea" stroke-width="3.4">'+links+"</g></svg>";
export const chains=broken=>chain(broken?link(3,18,60)+link(6,31,95)+link(61,18,120)+link(58,31,85):
 [6,19,32,45,58].map((x,i)=>link(x,16+i*8,31)).join(""));

// Who comes home with each chapter: the singer whose voice returns, then the three heroes it opens.
export const guardians=["watar","mirror","tayf","roots"];
export const cleared=game=>Math.max(0,Math.min(4,game.account.state.cleared||0));
export function bindSun(game,{classes,title}){
 const btn=document.getElementById("dawn");
 btn.classList.add("sun-tile");
 btn.innerHTML='<i class="sun-pic" aria-hidden="true">'+sunArt()+"</i>";
 const words=document.createElement("span");words.className="sun-words";
 const name=document.createElement("b");name.textContent=title;
 const row=document.createElement("span");row.className="guardians";row.setAttribute("aria-hidden","true");
 for(const job of guardians){
  const one=document.createElement("span");one.className="guardian";one.dataset.job=job;
  one.append(heroFace(job));one.insertAdjacentHTML("beforeend",chains(false));row.append(one);
 }
 words.append(name,row);btn.append(words);
 let shown=-1;
 function light(n){
  shown=n;btn.dataset.lit=n;
  btn.querySelectorAll(".sun-part").forEach((part,i)=>{part.classList.toggle("lit",i<n);part.classList.toggle("next",i===n)});
  btn.querySelector(".sun-awake").classList.toggle("lit",n>3);
  row.querySelectorAll(".guardian").forEach((one,i)=>one.classList.toggle("free",i<n));
 }
 // The first drawing is simply right. After that the menu must be on screen before a piece lights up.
 game.paintSun=()=>{
  const n=cleared(game);
  btn.setAttribute("aria-label",title+" · "+(n<4?say("عاد من الشمس ","Sunlight returned ")+n+"/4":say("عادت الشمس كلها","The whole sun is back"))+
   (n?" · "+say("تحرّر: ","Freed: ")+guardians.slice(0,n).map(job=>classes[job].name).join(say("، ",", ")):""));
  if(n===shown)return;
  if(shown<0)return light(n);
  requestAnimationFrame(()=>requestAnimationFrame(()=>light(cleared(game))));
 };
}
