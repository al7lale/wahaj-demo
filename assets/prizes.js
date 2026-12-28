// What waits inside the chests a player picks after clearing all ten rounds of a tier.
import {catalog} from "./finery.js";
import {wardrobe} from "./journey.js";
import {bag,deposit,generate,roll} from "./gear.js";

export const chestsShown=tier=>tier===3?4:6;
const ranks=[[0,0,80,20],[0,0,0,85,15],[0,0,0,35,50,15],[0,0,0,0,30,70]];
const purse={coins:[80,160,280,450],gems:[8,16,28,45]};
// Better tiers reach further up the wardrobe. Eclipse only hands out the finest looks.
const looks=[[0,85],[0,130],[60,200],[120,1e4]];
export function looksFor(s,tier){
 const all=[...catalog.filter(x=>s.unlockStyle?.[x.id]!==true).map(x=>({kind:"style",slot:x.slot,id:x.id,coins:x.coins})),
   ...wardrobe.filter(x=>!s.owned?.[x.id]).map(x=>({kind:"suit",id:x.id,coins:x.coins}))];
 const [low,high]=looks[tier],fit=all.filter(x=>x.coins>=low&&x.coins<=high);
 return fit.length?fit:all;
}
export const waiting=b=>b?.picks?.find(set=>set.left>0&&set.won.length<set.deck.length)||null;
// Opens one chest of the oldest unfinished set. The profile commits prize and count together.
export function openPick(s,job,id,rand=Math.random){
 const b=bag(s,job),set=waiting(b);
 if(!set||set.id!==id)return false;
 const {tier}=set,kind=set.deck[set.won.length],any=list=>list[Math.floor(rand()*list.length)];
 const pay=(unit,share=1)=>{const amount=Math.round(purse[unit][tier]*share);s[unit]+=amount;return {kind:unit,amount}};
 let prize;
 if(kind==="gear"){
   const item=generate(roll(ranks[tier],rand),rand);
   // `pick` still names the piece after it waits in reserve and gets its real id later.
   item.pick=id;
   if(!deposit(s,job,item))(b.reserve??=[]).push({...item});
   prize={kind,item:{...item}};
 }else if(kind==="look"){
   const list=looksFor(s,tier);
   if(!list.length)prize=pay("gems",2);
   else{
     const {coins,...look}=any(list);prize={...look,coins};
     if(look.kind==="style")s.unlockStyle={...s.unlockStyle,[look.id]:true};
     else s.owned={...s.owned,[look.id]:true};
   }
 }else prize=pay(rand()<.5?"coins":"gems");
 // Only two eclipse chests open, so each also spills gold or gems.
 if(tier===3)prize.extra=pay(set.won.length%2?"gems":"coins",.5);
 set.left--;set.won.push(prize);
 return true;
}
