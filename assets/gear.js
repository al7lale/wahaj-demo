// Gear is an optional extension of the expedition v1 save.
export const colors=["#c4cbd9","#389aff","#be69ff","#ffce43","#ff5423"];
export const drops=[[66,30,4,0,0],[0,60,36,4,0],[0,14,62,24,0],[0,0,48,50,2]];
export const tiers=["برونزي","فضي","ذهبي","كسوف"];
export const tierLabel=(i,en)=>en?["Bronze","Silver","Gold","Eclipse"][i]:tiers[i];
export const quality=["عادي","نادر","ملحمي","فريد","أسطوري"];
export const slots=["تاج","درع","قفازات","حذاء"];
export const sets=["الفجر","الحصن","الرياح"];
export function vault(s){
 return s.gear??={heroes:{},serial:0,keys:[0,0,0],dust:0,pity:[0,0]};
}
export function bag(s,job){
 return vault(s).heroes[job]??={items:[],wear:[0,0,0,0],tier:0};
}
export function roll(weights,rand=Math.random){
 let n=rand()*100;
 for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i;
 return weights.length-1;
}
export function generate(rank,rand=Math.random){
 const pick=n=>Math.floor(rand()*n);
 const slot=pick(4),set=pick(3);
 const extras=[0,1,2,3,4,5,6,7].filter(i=>i!==slot);
 const subs=Array.from({length:Math.min(rank,3)},()=>extras.splice(pick(extras.length),1)[0]);
 return {slot,set,rank,subs,level:0,locked:false};
}
export function deposit(s,job,item){
 const b=bag(s,job);
 if(b.items.length>=120)return false;
 item.id=++vault(s).serial;
 b.items.push(item);
 return true;
}
export const skipCount=v=>Math.max(0,(v?.hunts||0)-(v?.spent||0));
export function operate(s,job,a){
 const b=bag(s,job),v=vault(s);
 if(a.type==="delivery"){
   // Idempotent per member, even if the socket drops after a save but before ACK.
   const {run,seq,wave,tier,item,kind}=a;
   if(!/^[0-9a-f]{24}$/.test(run)||!Number.isSafeInteger(seq)||seq<1||
      !Number.isSafeInteger(wave)||wave<1||!tiers[tier])return false;
   const book=v.deliveries??={};
   if(seq<=(book[run]||0))return true;
   if(seq!==(book[run]||0)+1)return false;
   if(kind==="clear"){
     b.highest=Math.max(b.highest||1,wave);
     if(wave%10===0)b.checkpoint=Math.max(b.checkpoint||1,Math.min(31,wave+1));
     v.onlineBest=Math.max(v.onlineBest||0,wave);
   }else{
     if(!["bonus","hunter","boss","drop"].includes(kind)||!item||item.level!==0||
        !slots[item.slot]||!quality[item.rank]||!sets[item.set]||!Array.isArray(item.subs))return false;
     // Keep personal gear in a reserve if another tab filled the bag mid-round.
     if(b.items.length>=120){
       (b.reserve??=[]).push({...item});
       if(kind==="boss")bossReward(s,b,v,tier);
       if(kind==="hunter")v.keys[tier===3?2:1]++;
     }else if(!operate(s,job,{type:"pickup",item,tier,boss:kind==="boss",treasure:kind==="hunter"}))return false;
     if(kind==="bonus"){v.hunts=(v.hunts||0)+1;s.gems+=8+4*tier}
   }
   book[run]=seq;
   if(Object.keys(book).length>48)delete book[Object.keys(book)[0]];
   return true;
 }
 if(a.type==="round"){
   if(!Number.isSafeInteger(a.wave)||a.wave<1)return false;
   b.highest=Math.max(b.highest||1,a.wave);
   if(a.cleared){
     const key=a.squad?"teamBest":"soloBest";
     v[key]=Math.max(v[key]||0,a.wave);
   }
   if(a.cleared&&a.wave%10===0)b.checkpoint=Math.max(b.checkpoint||1,Math.min(31,a.wave+1));
   return true;
 }
 // All card, currency, checkpoint and item changes share one profile commit.
 if(a.type==="eclipseWin"){
   if((v.hunts||0)!==a.expected||![1,2,3].includes(a.item?.rank)||!tiers[a.tier])return false;
   if(!operate(s,job,{type:"pickup",item:a.item}))return false;
   v.hunts=a.expected+1;
   s.gems+=8+4*a.tier;
   return true;
 }
 if(a.type==="skip"){
   if(!Number.isSafeInteger(a.wave)||a.wave<1||a.wave>b.highest||
     !skipCount(v)||a.receipt!==(v.spent||0)||b.items.length>117)return false;
   for(let n=a.wave+1;n<=a.wave+3;n++){
     const tier=Math.min(3,Math.floor((n-1)/10));
     const boss=n%10===0||n>=25&&n%10===5;
     if(!operate(s,job,{type:"pickup",item:generate(roll(drops[tier])),boss,tier}))return false;
     if(!boss)s.coins+=5*(tier+1);
     if(n%10===0)b.checkpoint=Math.max(b.checkpoint||1,Math.min(31,n+1));
   }
   v.spent=a.receipt+1;
   b.highest=Math.max(b.highest,a.wave+4);
   return true;
 }
 if(a.type==="pickup"){
   if(!a.item||!slots[a.item.slot]||!sets[a.item.set]||!quality[a.item.rank]||
      !Array.isArray(a.item.subs)||a.item.level!==0||(a.boss&&!tiers[a.tier]))return false;
   if(!deposit(s,job,{...a.item}))return false;
   if(a.treasure)v.keys[a.tier===3?2:1]++;
   if(a.boss)bossReward(s,b,v,a.tier);
   return true;
 }
 return change(s,b,v,a);
}

function bossReward(s,b,v,tier){
 b.tier=Math.max(b.tier,Math.min(3,tier+1));
 v.keys[[0,0,1,2][tier]]++;
 v.dust+=[2,4,8,14][tier];s.coins+=20*(1+tier);
}
export const attributes=["الصحة","الدفاع","الهجوم","السرعة","تسريع المهارة","خفض الضرر","الحرج","تجدد المراوغة"];
export const bonuses=["هجوم +4% / حرج +5%","دفاع +4% / صحة +10%","سرعة +4% / مراوغة +10%"];
const weights=[1,.72,1,.6,.78,.55,.56,1];
export function stats(item){
 const numbers=Array(8).fill(0);
 if(!item)return numbers;
 const {rank,slot,level,subs}=item;
 const value=[3,5,7,9,11][rank]*(1+level*.06);
 numbers[slot]=value;
 if(rank)numbers[slot+4]=value*.45;
 for(const i of subs)numbers[i]+=value*.28;
 return numbers.map((v,i)=>Math.round(v*weights[i]*10)/10);
}
export function loadout(b,wear=b.wear){
 const parts=wear.map((id,i)=>b.items.find(p=>p.id===id&&p.slot===i));
 const counts=[0,0,0],values=Array(8).fill(0);
 for(const p of parts)if(p){
   counts[p.set]++;
   stats(p).forEach((v,i)=>values[i]+=v);
 }
 for(let i=0;i<3;i++){
   if(counts[i]>=2)values[[2,1,3][i]]+=4;
   if(counts[i]===4)values[[6,0,7][i]]+=[5,10,10][i];
 }
 const power=100+Math.round(values.reduce((sum,x)=>sum+x*4,0));
 const mods=values.map((v,i)=>Math.min(v,[32,20,29,18,20,12,15,24][i])/100);
 return {parts,counts,power,mods};
}
export function best(b){
 // Within each slot and set, only the strongest piece can improve the total.
 const choices=b.wear.map((_,i)=>sets.map((_,set)=>b.items.filter(p=>p.slot===i&&p.set===set)
   .sort((a,b)=>sum(b)-sum(a))[0]?.id).filter(Boolean));

 function sum(p){return stats(p).reduce((v,n)=>v+n,0)}
 let top=-1,ids;
 function search(list){
   if(list.length===4){
     const score=loadout(b,list).power;
     if(score>top){ids=list;top=score}
     return;
   }
   const row=choices[list.length];
   for(const id of row.length?row:[0])search([...list,id]);
 }
 search([]);return ids;
}
export const cost=p=>3+p.rank+p.level*2;
export function salvage(p){return {dust:[1,2,5,9,15][p.rank]+p.level,coins:3+4*p.rank}}
function change(s,b,v,a){
 if(a.type==="best"){b.wear=best(b);return true}
 const item=b.items.find(p=>p.id===a.id);
 if(a.type==="salvage"||a.type==="bulk"){
   const scrap=b.items.filter(p=>!p.locked&&!b.wear.includes(p.id)&&(a.type==="bulk"?p.rank<=1:p===item));
   if(!scrap.length)return false;
   for(const p of scrap){
     const gain=salvage(p);v.dust+=gain.dust;s.coins+=gain.coins;
   }
   b.items=b.items.filter(p=>!scrap.includes(p));
   while(b.reserve?.length&&b.items.length<120)b.items.push({...b.reserve.shift(),id:++v.serial});
   return true;
 }
 if(!item)return false;
 switch(a.type){
   case "lock":item.locked=!item.locked;return true;
   case "equip":b.wear[item.slot]=item.id;return true;
   case "remove":if(b.wear[item.slot]!==item.id)return false;b.wear[item.slot]=0;return true;
   case "upgrade":
     if(item.level>=10||v.dust<cost(item))return false;
     v.dust-=cost(item);item.level++;return true;
 }
 return false;
}
