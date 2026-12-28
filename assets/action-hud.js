import {sigil,tint} from "./sigils.js";
// Presentation of the combat controls. Reads HUD values only; never changes the simulation.
const slots={"btn-light":"attack","btn-dodge":"dodge","btn-skill":0,"btn-second":1};
const get=id=>document.getElementById(id);
function setVar(el,name,value){if(el.style.getPropertyValue(name)!==value)el.style.setProperty(name,value)}
export function dressActions(job){
  if(get("actions").dataset.job===job)return;
  get("actions").dataset.job=job;
  setVar(get("actions"),"--tint",tint(job));
  for(const [id,slot] of Object.entries(slots)){
    get(id).dataset.job=job;
    get(id).querySelector("span").innerHTML=sigil(job,slot);
  }
  // Reuse the portrait already prepared for the practice row.
  const tile=document.querySelector('#practice-picks [data-job="'+job+'"]'),face=get("hero-face");
  if(tile){face.className=tile.classList.contains("starter")?"starter":"";face.style.cssText=tile.style.cssText}
}
// "ready-pop" plays once, only when a real cooldown or charge has just finished.
function mark(button,waiting){
  if(waiting===button.classList.contains("cooling"))return;
  button.classList.toggle("cooling",waiting);
  button.classList.toggle("ready-pop",!waiting);
}
export function cooldown(buttonId,overlayId,left,total){
  const overlay=get(overlayId),share=left>0&&total>0?Math.min(1,left/total):0;
  // Quarter-percent steps keep the sweep smooth without repainting on idle frames.
  setVar(overlay,"--p",Math.round(share*400)/4+"%");
  const text=left>0?String(Math.ceil(left)):"";
  if(overlay.textContent!==text)overlay.textContent=text;
  mark(get(buttonId),left>0);
}
export function charge(button,percent,ready){
  setVar(button,"--charge",Math.round(Math.max(0,Math.min(100,percent))*4)/4+"%");
  mark(button,!ready);
}
// The pale trail behind a health bar follows by CSS transition, exposing recent damage.
export function meter(id,value,max){
  const share=Math.max(0,Math.min(1,value/Math.max(1,max))),scale="scaleX("+Math.round(share*1000)/1000+")";
  for(const el of [get(id),get(id+"-trail")])if(el&&el.dataset.scale!==scale){el.dataset.scale=scale;el.style.transform=scale}
  return share;
}
// Five lights over the Attack button, one for each strike of the chain. The last one is the finisher.
let pipRow,shown=-1;
export function comboPips(count){
  pipRow??=[...get("combo-pips").children];
  if(count===shown)return;
  pipRow.forEach((pip,i)=>{pip.classList.toggle("lit",i<count);pip.classList.toggle("now",i===count-1)});
  shown=count;
}
export function setFill(id,share){setVar(get(id),"--fill",Math.round(Math.max(0,Math.min(1,share))*100)+"%")}
