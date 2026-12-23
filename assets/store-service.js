import {bag,vault,generate,roll,deposit} from "./gear.js";
// Prices and odds are resolved here, never passed in from a button.
export const productCatalog=[
 {productId:"knight",currencyType:"soft",price:80,odds:[0,80,20,0,0],key:0},
 {productId:"elite",currencyType:"gems",price:18,odds:[0,0,74,26,0],key:1},
 {productId:"eclipse",currencyType:"gems",price:45,odds:[0,0,35,57,8],key:2},
 {productId:"reserve",currencyType:"future_iap",enabled:false}
];
export function quote(s,product,useKey){
 const v=vault(s),field=product.currencyType==="soft"?"coins":"gems";
 return useKey?{balance:v.keys[product.key],unit:1}:{balance:s[field],unit:product.price,field};
}
export function nextOdds(product,pity){
 const odds=product.odds.slice();
 const minimum=pity[1]>=29?3:pity[0]>=9?2:0;
 for(let i=0;i<minimum;i++){odds[minimum]+=odds[i];odds[i]=0}
 return odds;
}
export const guaranteed=[
 {productId:"onyx-epic",rank:2,price:180},
 {productId:"onyx-unique",rank:3,price:440},
 {productId:"onyx-mythic",rank:5,price:960}
];
export function openChests(s,job,{productId,count,useKey},rand=Math.random){
 const deal=guaranteed.find(p=>p.productId===productId);
 if(deal){
   if(useKey!==false||count!==1||s.coins<deal.price||bag(s,job).items.length>=120)return false;
   s.coins-=deal.price;
   return deposit(s,job,generate(deal.rank,rand));
 }
 const product=productCatalog.find(p=>p.productId===productId);
 if(!product||product.currencyType==="future_iap"||product.enabled===false||
    ![1,10].includes(count)||typeof useKey!=="boolean")return false;
 const b=bag(s,job),v=vault(s),q=quote(s,product,useKey);
 const total=q.unit*count;
 if(q.balance<total||b.items.length+count>120)return false;
 if(useKey)v.keys[product.key]-=total;
 else s[q.field]-=total;
 for(let i=0;i<count;i++){
   const rank=roll(nextOdds(product,v.pity),rand);
   v.pity=[rank>=2?0:v.pity[0]+1,rank>=3?0:v.pity[1]+1];
   deposit(s,job,generate(rank,rand));
 }
 return true;
}
