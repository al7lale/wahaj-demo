import {bag,loadout} from "./gear.js";

// Transmit just the four worn pieces; combat stats are always derived from them.
export function packKit(g){
 const b=bag(g.account.refresh(),g.discipline);
 return loadout(b).parts.map(p=>p?[p.rank,p.set,p.level,...p.subs]:null);
}
export function readKit(raw){
 if(!Array.isArray(raw)||raw.length!==4)return null;
 const items=[];
 for(const [slot,row] of raw.entries()){
   if(row===null)continue;
   if(!Array.isArray(row)||row.length<3||row.length>6||
      row.some(v=>!Number.isInteger(v)||v<0))return null;
   const [rank,set,level,...subs]=row;
   if(rank>4||set>2||level>10||subs.length!==Math.min(3,rank)||
      new Set(subs).size!==subs.length||subs.some(x=>x>7||x===slot))return null;
   items.push({slot,id:slot+1,rank,set,level,subs});
 }
 return loadout({items,wear:[1,2,3,4]});
}
export const checkpoint=n=>[1,11,21,31].includes(n)?n:1;
