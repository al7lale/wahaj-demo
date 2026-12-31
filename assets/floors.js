// Power & Challenge in numbers: how far each hero has come on the endless floors, and what sword and shield do.
// No page and no storage here. Every hero keeps these fields inside its own gear record, beside the older ones.
import {floors} from "./balance.js";
const max=1e6;
const int=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,max):0;
export const isFloor=n=>Number.isSafeInteger(n)&&n>=1&&n<=max;
// `best` is the highest floor that was started, 0 for a hero who never played. `top` is the highest floor won.
// `gaps` holds the floors below it that were only passed by: they may be entered, but they gave no strength.
export function tidyFloors(b){
 const own=Math.max(int(b.solo),int(b.team));
 if(b.top===undefined){
  // First time: wins that were kept, or the floor before the checkpoint, count as won. Nothing is taken away.
  const gate=int(b.checkpoint);
  // A skip could pay the milestone and raise the checkpoint without a win.
  // Prefer this hero's recorded wins. Only use the checkpoint when that history is absent.
  b.top=own||Math.max(0,gate-1);b.best=Math.max(int(b.highest),b.top,gate>1?gate:0);b.gaps=[];
  // So a tenth floor above the wins that the hero has left behind was paid by its skip. The checkpoint stops at 31.
  const paid=[];for(let n=10*Math.floor(b.top/10)+10;n<Math.min(b.best,1e4);n+=10)if(gate>=Math.min(31,n+1))paid.push(n);
  if(paid.length)b.paid=paid;
  return b;
 }
 // Later only what an older version of the app has played in the meantime is added.
 b.top=Math.max(int(b.top),own);b.best=Math.max(int(b.best),int(b.highest),b.top);
 let last=0;
 b.gaps=(Array.isArray(b.gaps)?b.gaps:[]).filter(g=>{
  if(!Array.isArray(g)||!isFloor(g[0])||!isFloor(g[1])||g[0]>g[1]||g[0]<=last||g[1]>=b.top)return false;
  last=g[1];return true;
 });
 return b;
}
export const cleared=b=>b.gaps.reduce((n,[from,to])=>n-(to-from+1),b.top);
export const isWon=(b,n)=>n<=b.top&&!b.gaps.some(([from,to])=>n>=from&&n<=to);
// The highest floor this hero may enter, and where "Continue" leads.
export const openFloor=b=>Math.max(1,b.best,Math.min(max,b.top+1));
export const startFloor=(b,n)=>{b.best=Math.max(b.best,n)};
// Says whether this is the first win on the floor.
export function winFloor(b,n){
 const first=!isWon(b,n);
 if(n>b.top){
  if(n>b.top+1)b.gaps.push([b.top+1,n-1]);
  b.top=n;
 }else if(first)b.gaps=b.gaps.flatMap(([from,to])=>n<from||n>to?[[from,to]]:[[from,n-1],[n+1,to]].filter(([a,z])=>a<=z));
 b.best=Math.max(b.best,Math.min(max,n+1));
 delete b.fall;
 if(b.gift?.floor===n)delete b.gift;
 if(b.help===n)delete b.help;
 return first;
}
// Two losses in a row on the same floor ask for help. Says so on the second one.
export function loseFloor(b,n){
 b.fall={floor:n,n:b.fall?.floor===n?int(b.fall.n)+1:1};
 if(b.fall.n<2)return false;
 delete b.fall;return true;
}
// ---- Strength ----
export const perFloor=floors.perFloor;
// What points of sword or shield do in battle. Every point helps and none breaks the game.
export const might=points=>Math.sqrt(1+Math.max(0,points)/floors.mightPoints);
export const suggested=n=>{const x=n-1,{floor,extra,half}=floors.suggested;return floor*x+extra*x/(x+half)};
export function factors(n){
 const c=floors.curve,x=n-1,q=x/(x+c.half),power=might(suggested(n));
 return {life:power*(1+c.life*q+c.lifeFloor*x),hit:power*(1+c.hit*q+c.hitFloor*x),speed:1+c.speed*q};
}
// Sword and shield of a hero: the worn pieces and two points for every floor that was won.
export const points=(kit,won=0)=>({sword:Math.round(kit.sword+perFloor*won),shield:Math.round(kit.shield+perFloor*won)});
export const {botShare,helpShare}=floors;
