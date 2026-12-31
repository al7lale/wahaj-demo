import {bag,loadout} from "./gear.js";
import {cleared,isFloor,points} from "./floors.js";

// Transmit just the worn pieces; combat stats are always derived from them.
export function packKit(g){
 const b=bag(g.account.refresh(),g.discipline);
 return loadout(b).parts.map(p=>p?[p.rank,p.set,p.level,...p.subs]:null);
}
export function readKit(raw){
 if(!Array.isArray(raw)||![4,5].includes(raw.length))return null;
 const items=[];
 for(const [slot,row] of raw.entries()){
   if(row===null)continue;
   if(!Array.isArray(row)||row.length<3||row.length>6||
      row.some(v=>!Number.isInteger(v)||v<0))return null;
   const [rank,set,level,...subs]=row;
   if(rank>5||set>2||level>10||subs.length!==Math.min(3,rank)||
      new Set(subs).size!==subs.length||subs.some(x=>x>7||x===(slot===4?2:slot)))return null;
   items.push({slot,id:slot+1,rank,set,level,subs});
 }
 return loadout({items,wear:[1,2,3,4,5]});
}
export const checkpoint=n=>isFloor(n)?n:1;
// Two numbers go along with the worn pieces: how many floors this hero has won, and the highest of them.
export function packFloors(g){const b=bag(g.account.state,g.discipline);return [cleared(b),b.top]}
export function readFloors(raw){
 const [won,top]=Array.isArray(raw)?raw:[];
 return Number.isSafeInteger(top)&&top>=0&&top<=1e6&&Number.isSafeInteger(won)&&won>=0&&won<=top?[won,top]:[0,0];
}
// The server's own count, one more for every new floor of this run.
export function climb([won,top],wave){return wave>top?[won+1,wave]:[won,top]}
export const memberPoints=m=>points(readKit(m.kit),m.floors[0]);
