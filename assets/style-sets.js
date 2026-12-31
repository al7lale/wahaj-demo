import {styleSetItems,styleSetStyles} from "./style-set-data.js";

export const SHIP_STYLE_SETS=false;
export const styleSetSlots=["head","face","neck_back","hands","feet","weapon"];
export {styleSetItems,styleSetStyles};
const index=new Map(styleSetItems.map(item=>[item.id,item]));
const missions=new Map(styleSetItems.filter(item=>item.unlock.type==="mission").map(item=>[item.unlock.mission_id,item]));
const plain=value=>!!value&&typeof value==="object"&&!Array.isArray(value);
const integer=value=>Number.isSafeInteger(value)&&value>=0?value:0;

export function styleSetsOn(){
 if(SHIP_STYLE_SETS)return true;
 const asked=globalThis.__wahjPreviewStyleSets;
 if(typeof asked==="boolean")return asked;
 return new URLSearchParams(globalThis.location?.search||"").get("previewStyleSets")==="1";
}
export const styleSet=id=>index.get(id);
export const styleSetShelf=()=>styleSetsOn()?styleSetItems:[];
export const ownsStyleSet=(state,id)=>index.has(id)&&state?.styleSets?.own?.[id]===true;
export const wearsStyleSet=(state,job,id)=>styleSetsOn()&&ownsStyleSet(state,id)&&state.styleSets.wear?.[job]?.[index.get(id).slot]===id;
export const styleSetRarity=item=>({common:0,rare:1,epic:2,legendary:3})[item.rarity]??0;

export function wornStyleSets(state,job,trial){
 if(!styleSetsOn())return [];
 const wear=state?.styleSets?.wear?.[job],tried=index.get(typeof trial==="string"?trial:trial?.id),list=[];
 for(const slot of styleSetSlots){
  const item=tried?.slot===slot?tried:index.get(wear?.[slot]);
  if(item?.slot===slot&&(item===tried||ownsStyleSet(state,item.id)))list.push(item);
 }
 return list;
}

export function tidyStyleSets(raw,jobs){
 const kept={own:{},wear:{},missions:{}};
 if(!plain(raw))return kept;
 for(const {id} of styleSetItems)if(raw.own?.[id]===true)kept.own[id]=true;
 if(plain(raw.wear))for(const job of Object.keys(raw.wear)){
  if(!Object.hasOwn(jobs,job)||!plain(raw.wear[job]))continue;
  for(const slot of styleSetSlots){
   const id=raw.wear[job][slot];
   if(typeof id==="string"&&kept.own[id]&&index.get(id)?.slot===slot)(kept.wear[job]??={})[slot]=id;
  }
 }
 if(plain(raw.missions))for(const [id,item] of missions){
  const n=Math.min(missionGoal(id).goal,integer(raw.missions[id]));
  if(n)kept.missions[id]=n;
  if(n>=missionGoal(id).goal)kept.own[item.id]=true;
 }
 return kept;
}

export function tradeStyleSet(state,job,{type,id,quote}={}){
 const item=index.get(id);
 if(!item||!styleSetsOn())return false;
 const own=ownsStyleSet(state,id),on=wearsStyleSet(state,job,id),now=state.styleSets??{own:{},wear:{},missions:{}};
 const put=(held,value)=>{
  const mine={...now.wear?.[job]};
  if(value)mine[item.slot]=value;else delete mine[item.slot];
  state.styleSets={...now,own:held,wear:{...now.wear,[job]:mine}};
  return true;
 };
 if(type==="buy"){
  if(own||item.unlock.type!=="coins"||quote!==item.unlock.price||!Number.isSafeInteger(state.coins)||state.coins<item.unlock.price)return false;
  state.coins-=item.unlock.price;
  return put({...now.own,[id]:true},id);
 }
 if(type==="equip")return own&&!on&&put(now.own,id);
 if(type==="remove")return on&&put(now.own,"");
 return false;
}

export function missionGoal(id){
 const n=Number(id.slice(1));
 return n%3===1?{type:"kill",goal:25,name_ar:"اهزم ٢٥ وحشًا",name_en:"Defeat 25 monsters"}:
  n%3===2?{type:"skill",goal:10,name_ar:"استخدم المهارة ١٠ مرات",name_en:"Use skills 10 times"}:
  {type:"boss",goal:3,name_ar:"اهزم ٣ زعماء",name_en:"Defeat 3 bosses"};
}
export function styleMissionProgress(state,item){
 if(item.unlock.type!=="mission")return null;
 const rule=missionGoal(item.unlock.mission_id),progress=Math.min(rule.goal,integer(state?.styleSets?.missions?.[item.unlock.mission_id]));
 return {...rule,progress,complete:ownsStyleSet(state,item.id)};
}
export function recordStyleMissions(state,type){
 if(!styleSetsOn()||!["kill","skill","boss"].includes(type))return;
 const now=state.styleSets??={own:{},wear:{},missions:{}};
 now.missions??={};now.own??={};now.wear??={};
 for(const [id,item] of missions){
  const rule=missionGoal(id);if(rule.type!==type||now.own[item.id])continue;
  const n=Math.min(rule.goal,integer(now.missions[id])+1);now.missions[id]=n;
  if(n===rule.goal)now.own[item.id]=true;
 }
}
