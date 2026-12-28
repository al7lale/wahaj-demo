// The comic strip shown when the player fires an ultimate, and the small chip for a teammate's.
// Both are built once and reused. Only transform and opacity ever move, and neither takes a touch.
import {heroFace} from "./portraits.js";
import {sigil,elementSigil,tint} from "./sigils.js";
import {impacts} from "./hype.js";
import {en} from "./locale.js";

export const stripTime=880,chipTime=1300;
const star=(points,inner)=>Array.from({length:points*2},(_,i)=>{
 const r=i%2?inner:i%4?43:50,a=i*Math.PI/points;
 return (50+r*Math.sin(a)).toFixed(1)+","+(50-r*Math.cos(a)).toFixed(1);
}).join(" ");
const burst=(points,inner)=>'<svg class="cut-star" viewBox="-3 -3 106 106" preserveAspectRatio="none" aria-hidden="true"><polygon points="'+star(points,inner)+'"/></svg>';
// Long thin wedges running out from the portrait side.
const streaks='<svg class="cut-lines" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">'+
 [[4,1.6],[15,.8],[25,2.2],[38,1],[52,.7],[63,2],[76,1.1],[87,2.4],[96,.9]].map(([y,h],i)=>'<path d="M'+(i%3)*34+" "+y+"L400 "+(y-h)+"V"+(y+h)+'Z"/>').join("")+"</svg>";
const ease="cubic-bezier(.2,1.5,.4,1)";

export const meets=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
// A callout at its full size. Its own box is still small while it pops in.
export function sayBox(say){
 const anchor=say.parentElement.getBoundingClientRect(),css=getComputedStyle(say),wide=say.offsetWidth*1.08,tall=say.offsetHeight*1.08;
 const middle=(anchor.top+anchor.bottom)/2,left=parseFloat(css.transformOrigin)>1?anchor.left-11-wide:anchor.right+11;
 return {left,right:left+wide,top:middle-tall/2,bottom:middle+tall/2};
}

export function bindCutIn(calm){
 const make=(id,html)=>{const el=document.createElement("div");el.id=id;el.hidden=true;el.dir=en?"ltr":"rtl";el.setAttribute("aria-hidden","true");el.innerHTML=html;document.body.append(el);return el};
 const strip=make("ult-cutin",'<div class="cut-panel">'+streaks+'</div><div class="cut-hero">'+burst(14,37)+'<span></span></div><div class="cut-words"><i></i><b></b></div><div class="cut-boom">'+burst(11,33)+"<em></em></div>");
 const chip=make("ult-chip","<span></span><i></i><b></b>");
 const part=s=>strip.querySelector(s),side=en?-1:1;
 let playing=[],chipRun=null,waiting=null;
 const badge=u=>u.native?sigil(u.job,2):elementSigil(u.kind);
 // Sit under everything on the status row that shares the strip's column. The bursts reach past the strip by .21 of its height.
 const seat=()=>{
  const wide=strip.offsetWidth,tall=strip.offsetHeight,spare=Math.ceil(tall*.23),left=(innerWidth-wide)/2-8,right=left+wide+16;let top=8+spare;
  for(const el of document.querySelectorAll("#boss.on,#heroplate,#viewbar,#hud-more,#wave,#quota,#combo.on,#rage.on,#legend.on,#potion-belt,#quest,#practice")){
   const r=el.getBoundingClientRect();
   if(r.width&&r.height&&r.right>left&&r.left<right&&r.top<innerHeight*.3)top=Math.max(top,r.bottom+4+spare);
  }
  strip.style.top=Math.round(Math.min(top,innerHeight*.5-tall))+"px";
 };
 // Beside the row of the teammate who fired, on whichever side the team panel is. True if that is the right side.
 // Written callouts use the same lane and come first: the chip then stands past them, or under the panel where the screen is narrow.
 let slot=-1;
 const solid="#boss.on,#heroplate,#hud-more,#btn-pause,#actions .act,.ult-btn,#stick,#takeover button";
 const place=()=>{
  const row=document.querySelector('#coop-hud .team-member[data-slot="'+slot+'"]')?.getBoundingClientRect();
  if(!row?.height)return null;
  const right=row.left>innerWidth/2,wide=chip.offsetWidth,tall=chip.offsetHeight,panel=document.getElementById("coop-hud").getBoundingClientRect();
  const says=[...document.querySelectorAll(".team-say:not([hidden])")].map(sayBox);
  const seatAt=(gap,top)=>{const left=right?row.left-gap-wide:row.right+gap;return {left,top,right:left+wide,bottom:top+tall}};
  const level=row.top+(row.height-tall)/2,beside=seatAt(7,level),near=says.filter(s=>s.top<beside.bottom+2&&s.bottom>beside.top-2);
  const under=seatAt(7,Math.max(panel.bottom,...says.map(s=>s.bottom))+6);
  under.left=right?panel.right-wide:panel.left;under.right=under.left+wide;
  const past=near.length?seatAt(Math.max(...near.map(s=>right?row.left-s.left:s.right-row.right))+17,level):beside;
  const busy=[...document.querySelectorAll(solid)].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
  const free=b=>b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&![...says,...busy].some(s=>meets(b,s));
  const seat=near.length?[past,under].find(free):beside;
  if(!seat)return null;
  chip.style.top=Math.round(seat.top)+"px";chip.style.right="auto";chip.style.left=Math.round(seat.left)+"px";
  return right;
 };
 const reseat=()=>{if(!chip.hidden&&place()===null)endChip()};
 // A boss bar arriving pushes the team panel down, and the chip goes with it.
 const bar=document.getElementById("topbar");
 if(bar)new ResizeObserver(()=>{if(!chip.hidden)requestAnimationFrame(reseat)}).observe(bar);
 const run=(el,frames,options)=>playing.push(el.animate(frames,{duration:stripTime,fill:"both",...options}));
 const endStrip=()=>{
  const was=!strip.hidden;
  for(const a of playing)a.cancel();playing=[];strip.hidden=true;
  if(was)api.onStrip();
  if(waiting){const next=waiting;waiting=null;if(performance.now()-next.at<1400)showChip(next.u)}
 };
 const endChip=()=>{chipRun?.cancel();chipRun=null;chip.hidden=true};
 function showStrip(u){
  endChip();waiting=null;endStrip();
  strip.style.setProperty("--tint",u.native?tint(u.job):tint(u.kind));
  part(".cut-hero span").replaceChildren(heroFace(u.job));
  part(".cut-words i").innerHTML=badge(u);part(".cut-words b").textContent=u.name;
  part(".cut-boom em").textContent=(impacts[u.kind]??impacts.bolt)[en?1:0];
  strip.hidden=false;seat();api.onStrip();
  if(calm()){run(strip,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.82},{opacity:0}])}
  else{
   run(strip,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.86},{opacity:0}]);
   run(part(".cut-panel"),[{transform:"translateX("+side*60+"%) scaleY(.3)"},{transform:"none",offset:.16,easing:"linear"},{transform:"none",offset:.86},{transform:"translateX("+-side*12+"%) scaleY(.7)"}]);
   run(part(".cut-lines"),[{transform:"translateX(0) scaleX(1.35)"},{transform:"translateX("+-side*16+"%) scaleX(1.35)"}]);
   run(part(".cut-hero"),[{transform:"translateX("+side*130+"%) scale(.6)"},{transform:"none",offset:.2,easing:"linear"},{transform:"translateX("+-side*5+"%) scale(1.04)"}],{easing:"ease-out"});
   run(part(".cut-words"),[{transform:"translateX("+-side*30+"%)",opacity:0},{transform:"none",opacity:1,offset:.24},{transform:"none",opacity:1}]);
   run(part(".cut-boom"),[{transform:"scale(0) rotate(-24deg)"},{transform:"scale(0) rotate(-24deg)",offset:.2,easing:ease},{transform:"scale(1) rotate(-7deg)",offset:.42},{transform:"scale(1.05) rotate(-5deg)"}]);
  }
  playing[0].onfinish=endStrip;
 }
 function showChip(u){
  if(!strip.hidden){waiting={u,at:performance.now()};return}
  endChip();
  chip.style.setProperty("--tint",u.native?tint(u.job):tint(u.kind));
  chip.children[0].replaceChildren(heroFace(u.job));chip.children[1].innerHTML=badge(u);chip.children[2].textContent=u.name;
  slot=u.index;chip.hidden=false;
  const right=place();
  if(right===null){chip.hidden=true;return}
  const from=calm()?"none":"translateX("+(right?14:-14)+"px)";
  chipRun=chip.animate([{opacity:0,transform:from},{opacity:1,transform:"none",offset:.12},{opacity:1,transform:"none",offset:.8},{opacity:0,transform:"none"}],{duration:chipTime,fill:"both"});
  chipRun.onfinish=endChip;
 }
 // The strip's bursts reach past its own box, see seat().
 const covers=box=>{
  if(strip.hidden)return false;
  const r=strip.getBoundingClientRect(),out=Math.ceil(r.height*.25);
  return meets({left:r.left-10,right:r.right+14,top:r.top-out,bottom:r.bottom+out},box);
 };
 // onStrip: called when the strip arrives and when it leaves. reseat: a callout has just appeared.
 const api={show:u=>u.own?showStrip(u):showChip(u),clear(){waiting=null;endStrip();endChip()},get busy(){return !strip.hidden},covers,reseat,onStrip(){}};
 return api;
}
