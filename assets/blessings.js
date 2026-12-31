// Between two rounds of a solo adventure the light offers three gifts. One tap takes one for the rest of the run.
import {en,tr} from "./locale.js";
import {boost,dressCard,chip} from "./boost-art.js";
import {blessing} from "./balance.js";
// Picture, number and name of every blessing.
export const blessings={
 attack:["attack","+15%",tr("قوة")],
 life:["health","+20%",tr("صحة وشفاء")],
 speed:["speed","+8%",tr("سرعة ومهارات")],
 crit:["crit","+8%",tr("ضربة حاسمة","gift")],
 shield:["ward","−10%",tr("ضرر عليك")]
};
export const mostStacks=blessing.stacks;
// After round 1, round 3 and every fourth round from there. Never after an even round: those may offer an ultimate.
export const dueAfter=wave=>wave===1||wave>0&&wave%4===3;
export const cleanBlessings=saved=>Object.fromEntries(Object.keys(blessings)
 .filter(k=>Number.isInteger(saved?.[k])&&saved[k]>0).map(k=>[k,Math.min(mostStacks,saved[k])]));
// Three different gifts, always the same three for the same run and round.
export function drawBlessings(seed,wave,taken={}){
 const pool=Object.keys(blessings).filter(k=>(taken[k]||0)<mostStacks);
 let s=(seed^Math.imul(wave,0x9e3779b1))>>>0;
 const random=()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return pool.length<3?[]:pool.slice(0,3);
}
const stacks=(g,k)=>g.soloAdventure?.()&&g.blessed?.[k]||0;
export const blessAttack=g=>1+blessing.attack*stacks(g,"attack");
export const blessCrit=g=>blessing.crit*stacks(g,"crit");
export const blessSpeed=g=>1+blessing.speed*stacks(g,"speed");
export const blessGuard=(g,unit,dmg)=>unit===g.active()&&dmg>0&&stacks(g,"shield")?Math.max(1,Math.round(dmg*blessing.shield**stacks(g,"shield"))):dmg;
// Health is part of the hero's own sheet, so it is written once per gift and once more after a restored save.
export function growLife(hero,times=1){for(let i=0;i<times;i++)hero.maxHp=Math.round(hero.maxHp*blessing.life);hero.hp=hero.maxHp}
export function takeBlessing(g,id){
 if(!g.blessDue||!Object.hasOwn(blessings,id)||(g.blessed[id]||0)>=mostStacks)return false;
 g.blessDue=0;g.blessed={...g.blessed,[id]:(g.blessed[id]||0)+1};
 if(id==="life")growLife(g.active());
 g.saveCheckpoint();
 g.onBlessed?.(id);
 return true;
}
// Opens the choice when one is due. Without a screen (tests, servers) the run simply goes on.
export function offerBlessing(g){
 if(!g.blessDue||!g.pickBlessing||!g.soloAdventure())return false;
 const list=drawBlessings(g.stageSeed,g.blessDue,g.blessed);
 if(!list.length){g.blessDue=0;return false}
 g.pickBlessing(list);return true;
}
// Real players choose. Automated browsers take the first card at once, unless the page asks for the window with ?bless.
export const wantsCards=(params,robot=false)=>params.has("bless")||!robot;
export function blessingChips(g){
 return Object.entries(g.blessed||{}).map(([k,n])=>chip(blessings[k][0],"×"+n,blessings[k][2]));
}
export function bindBlessings(g,{ask=true,release=()=>{},chosen=()=>{}}={}){
 const box=document.createElement("dialog"),title=document.createElement("h2"),row=document.createElement("div");
 box.id="blessing";box.dir=en?"ltr":"rtl";title.id="blessing-title";box.setAttribute("aria-labelledby",title.id);
 title.innerHTML=boost("gift");title.append(tr("اختر هديتك!"));row.id="blessing-cards";
 box.append(title,row);document.body.append(box);
 let list=[],ready=0;
 function settle(id){
  if(!list.includes(id))return;
  list=[];g.reading=false;release();
  if(box.open)box.close();
  takeBlessing(g,id);chosen(id);
 }
 g.pickBlessing=options=>{
  list=options;
  if(!ask)return settle(options[0]);
  g.reading=true;release();
  row.replaceChildren(...options.map(id=>{
   const [icon,number,name]=blessings[id],b=document.createElement("button");
   b.type="button";b.dataset.blessing=id;dressCard(b,{icon,number},name);
   // A thumb still hammering the attack button must not choose by accident.
   b.onclick=()=>{if(performance.now()>=ready)settle(id)};
   return b;
  }));
  ready=performance.now()+450;box.showModal();
 };
 // Back takes the first gift, so nobody is ever stuck here or leaves without one.
 box.oncancel=e=>{e.preventDefault();settle(list[0])};
 box.onclose=()=>{if(!box.open&&list.length)settle(list[0])};
 return box;
}
