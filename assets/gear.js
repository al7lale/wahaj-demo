// Gear is an optional extension of the expedition v1 save.
import {tidyFloors,cleared,isFloor,isWon,loseFloor,openFloor,points,startFloor,winFloor} from "./floors.js";
import {gear as rules,rewards} from "./balance.js";
export const colors=["#c4cbd9","#389aff","#be69ff","#ffce43","#ff5423","#ff174d"];
export const {drops}=rules;
export const tiers=["برونزي","فضي","ذهبي","كسوف"];
// Whole sentences about a level: a name glued to a verb reads badly in Arabic. The words table holds their English.
export const tierSays={
 beat:["اهزم الزعيم البرونزي","اهزم الزعيم الفضي","اهزم الزعيم الذهبي"],
 cleared:["أنهيت المستوى البرونزي!","أنهيت المستوى الفضي!","أنهيت المستوى الذهبي!","أنهيت مستوى الكسوف!"],
 opened:["انفتح المستوى البرونزي!","انفتح المستوى الفضي!","انفتح المستوى الذهبي!","انفتح مستوى الكسوف!"]
};
export const tierLabel=(i,en)=>en?["Bronze","Silver","Gold","Eclipse"][i]:tiers[i];
export const quality=["عادي","نادر","ملحمي","فريد","أسطوري","خرافي"];
export const slots=["تاج","درع","قفازات","حذاء","سلاح"];
export const sets=["الفجر","الحصن","الرياح"];
export function vault(s){
 return s.gear??={heroes:{},serial:0,keys:[0,0,0],dust:0,pity:[0,0]};
}
export function bag(s,job){
 const b=vault(s).heroes[job]??={items:[],wear:[0,0,0,0,0],tier:0};
 if(b.wear.length===4)b.wear.push(0);
 b.boxes??=[];
 return tidyFloors(b);
}
// The same record for reading only: a hero who has none yet gets no entry in the save.
export const peek=(s,job)=>s.gear?.heroes?.[job]?bag(s,job):tidyFloors({items:[],wear:[0,0,0,0,0],tier:0,boxes:[]});
// What the hero window and the battle use: sword, shield, and the floor that "Continue" leads to.
export function strength(s,job){
 const b=peek(s,job);
 return {...points(loadout(b),cleared(b)),best:b.best,open:openFloor(b)};
}
export function roll(weights,rand=Math.random){
 let n=rand()*100;
 for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i;
 return weights.length-1;
}
export function generate(rank,rand=Math.random,place){
 const pick=n=>Math.floor(rand()*n);
 const any=pick(5),slot=place??any,set=pick(3);
 const extras=[0,1,2,3,4,5,6,7].filter(i=>i!==(slot===4?2:slot));
 const subs=Array.from({length:Math.min(rank,3)},()=>extras.splice(pick(extras.length),1)[0]);
 return {slot,set,rank,subs,level:0,locked:false};
}
// Pieces that arrived since this hero's bag was last opened.
export const unseen=b=>b.items.filter(p=>p.id>(b.seen||0));
export function deposit(s,job,item){
 const b=bag(s,job);
 if(b.items.length>=rules.bag)return false;
 item.id=++vault(s).serial;
 b.items.push(item);
 return true;
}
export const skipCount=v=>Math.max(0,(v?.hunts||0)-(v?.spent||0));
// Unopened rewards have an identity separate from gear IDs. No inventory space
// or roll is required until the player chooses to open a sealed box.
export const boxRank=wave=>wave>=30?5:wave>=20?3:2;
export const roundGold=wave=>rewards.floor.gold+rewards.floor.step*Math.min(3,Math.floor((wave-1)/10));
// What an eclipse hunter pays.
export const eclipseGems=tier=>rewards.hunterGems.from+rewards.hunterGems.tier*tier;
function seal(b,v,wave,source){
 v.boxSerial=(v.boxSerial||0)+1;
 b.boxes.push({id:v.boxSerial,rank:boxRank(wave),wave,source});
}
// Three picks after Bronze, Silver and Gold, two of the richest after Eclipse.
export const pickCount=tier=>tier===3?2:3;
function shuffled(list){
 const out=list.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
// Five floors in a row fill the five places: weapon, armour, gloves, helmet, boots.
const boxPlace=wave=>[4,1,2,0,3][(wave-1)%5];
// The three chests of a tenth floor are given once. A skip card may collect them before the floor is won.
function milestone(b,v,wave,won){
 if(wave%10)return;
 if(b.paid?.includes(wave)){if(won)b.paid=b.paid.filter(n=>n!==wave);return}
 if(!won){if(isWon(b,wave))return;b.paid=[...(b.paid||[]),wave]}
 // The set is saved before the reward screen opens, so closing the game never loses it.
 const tier=Math.min(3,wave/10-1),left=pickCount(tier);
 v.pickSerial=(v.pickSerial||0)+1;
 b.picks=[...(b.picks||[]).filter(set=>set.left>0),{id:v.pickSerial,wave,tier,left,deck:shuffled(tier===3?["gear","look"]:["gear","look","money"]),won:[]}];
 b.checkpoint=Math.max(b.checkpoint||1,Math.min(31,wave+1));
 seal(b,v,wave,"checkpoint");
}
function event(s,b,v,kind,wave,tier,double){
 switch(kind){
   case "bonus":v.hunts=(v.hunts||0)+1;s.gems+=eclipseGems(tier);break;
   case "hunter":seal(b,v,wave,"hunter");v.keys[tier===3?2:1]++;break;
   // Keys belong to the first win. Later ones pay coins and dust.
   case "boss":bossReward(s,b,v,tier,!isWon(b,wave));break;
   case "clear":
     s.coins+=roundGold(wave)*(double?2:1);v.dust+=rewards.floor.dust+tier;
     b.highest=Math.max(b.highest||1,wave);
     if(winFloor(b,wave)){seal(b,v,wave,"floor");milestone(b,v,wave,true)}
     break;
   default:return false;
 }
 return true;
}
export function operate(s,job,a){
 const b=bag(s,job),v=vault(s);
 if(a.type==="unseal"){
   if(!Array.isArray(a.ids)||!a.ids.length||a.ids.length+b.items.length>rules.bag)return false;
   const batch=b.boxes.slice(0,a.ids.length);
   if(batch.length!==a.ids.length||batch.some((x,i)=>x.id!==a.ids[i]||x.rank!==boxRank(x.wave)))return false;
   for(const x of batch)deposit(s,job,generate(x.rank,Math.random,x.source==="floor"?boxPlace(x.wave):undefined));
   b.boxes.splice(0,batch.length);return true;
 }
 if(a.type==="reward"){
   if(!Number.isSafeInteger(a.wave)||a.wave<1||!tiers[a.tier]||!["hunter","boss","bonus"].includes(a.kind))return false;
   if(a.kind==="bonus"&&a.expected!==(v.hunts||0))return false;
   return event(s,b,v,a.kind,a.wave,a.tier);
 }
 if(a.type==="delivery"){
   // Idempotent per member, even if the socket drops after a save but before ACK.
   const {run,seq,wave,tier,item,kind}=a;
   if(!/^[0-9a-f]{24}$/.test(run)||!Number.isSafeInteger(seq)||seq<1||
      !Number.isSafeInteger(wave)||wave<1||!tiers[tier])return false;
   const book=v.deliveries??={};
   if(seq<=(book[run]||0))return true;
   if(seq!==(book[run]||0)+1)return false;
   if(kind==="clear"||!item){
     if(!event(s,b,v,kind,wave,tier,a.double))return false;
     if(kind==="clear"){v.onlineBest=Math.max(v.onlineBest||0,wave);b.team=Math.max(b.team||0,wave)}
   }else{
     if(!["bonus","hunter","boss","drop"].includes(kind)||!item||item.level!==0||
        !slots[item.slot]||!quality[item.rank]||!sets[item.set]||!Array.isArray(item.subs))return false;
     // Keep personal gear in a reserve if another tab filled the bag mid-round.
     if(b.items.length>=rules.bag){
       (b.reserve??=[]).push({...item});
       if(kind==="boss")bossReward(s,b,v,tier,!isWon(b,wave));
       if(kind==="hunter")v.keys[tier===3?2:1]++;
     }else if(!operate(s,job,{type:"pickup",item,tier,boss:kind==="boss",treasure:kind==="hunter",again:isWon(b,wave)}))return false;
     if(kind==="bonus"){v.hunts=(v.hunts||0)+1;s.gems+=eclipseGems(tier)}
   }
   book[run]=seq;
   if(Object.keys(book).length>48)delete book[Object.keys(book)[0]];
   return true;
 }
 if(a.type==="round"){
   if(!Number.isSafeInteger(a.wave)||a.wave<1)return false;
   b.highest=Math.max(b.highest||1,a.wave);startFloor(b,a.wave);
   if(a.cleared){
     event(s,b,v,"clear",a.wave,Math.min(3,Math.floor((a.wave-1)/10)),a.double);
     const key=a.squad?"teamBest":"soloBest";
     v[key]=Math.max(v[key]||0,a.wave);
     const lane=a.squad?"team":"solo";b[lane]=Math.max(b[lane]||0,a.wave);
   }

   return true;
 }
 // All card, currency, checkpoint and item changes share one profile commit.
 if(a.type==="eclipseWin"){
   if((v.hunts||0)!==a.expected||![1,2,3].includes(a.item?.rank)||!tiers[a.tier])return false;
   if(!operate(s,job,{type:"pickup",item:a.item}))return false;
   v.hunts=a.expected+1;
   s.gems+=eclipseGems(a.tier);
   return true;
 }
 if(a.type==="skip"){
   // `held`: the caller found a revival milestone in the way. The card stays unspent.
   if(a.held||!Number.isSafeInteger(a.wave)||a.wave<1||a.wave>b.highest||
     !skipCount(v)||a.receipt!==(v.spent||0))return false;
   for(let n=a.wave+1;n<=a.wave+3;n++){
     const tier=Math.min(3,Math.floor((n-1)/10));
     const boss=n%10===0||n>=25&&n%10===5;
     if(boss)bossReward(s,b,v,tier,!isWon(b,n));
     else s.coins+=rewards.skipGold*(tier+1);
     milestone(b,v,n,false);
   }
   v.spent=a.receipt+1;
   b.highest=Math.max(b.highest,a.wave+4);startFloor(b,a.wave+4);
   return true;
 }
 // A lost floor. After two in a row the weaker side is raised for free, or the floor itself becomes milder.
 if(a.type==="loss"){
   if(!isFloor(a.wave))return false;
   if(loseFloor(b,a.wave))b.gift={floor:a.wave,...comfort(s,job,b,a.wave)};else delete b.gift;
   return true;
 }
 if(a.type==="pickup"){
   if(!a.item||!slots[a.item.slot]||!sets[a.item.set]||!quality[a.item.rank]||
      !Array.isArray(a.item.subs)||a.item.level!==0||(a.boss&&!tiers[a.tier]))return false;
   if(!deposit(s,job,{...a.item}))return false;
   if(a.treasure)v.keys[a.tier===3?2:1]++;
   if(a.boss)bossReward(s,b,v,a.tier,!a.again);
   return true;
 }
 return change(s,b,v,a);
}

const sides={sword:[4,2,3],shield:[1,0,3]};
function comfort(s,job,b,floor){
 const now=strength(s,job),side=now.sword<=now.shield?"sword":"shield",kit=loadout(b);
 // An empty place first, then the piece that has been raised least.
 const empty=sides[side].slice(0,2).find(i=>!kit.parts[i]);
 if(empty!==undefined&&b.items.length<rules.bag){
   const item=generate(1,Math.random,empty);
   deposit(s,job,item);b.wear[empty]=item.id;return {kind:"piece",side};
 }
 const piece=sides[side].map(i=>kit.parts[i]).filter(p=>p&&p.level<rules.mostLevel).sort((x,y)=>x.level-y.level)[0];
 if(piece){piece.level++;return {kind:"level",side}}
 b.help=floor;return {kind:"help"};
}
function bossReward(s,b,v,tier,key=true){
 b.tier=Math.max(b.tier,Math.min(3,tier+1));
 if(key)v.keys[[0,0,1,2][tier]]++;
 v.dust+=rewards.bossDust[tier];s.coins+=rewards.bossGold*(1+tier);
}
export const attributes=["الصحة","الدفاع","الهجوم","السرعة","تسريع المهارة","خفض الضرر","ضربة حاسمة","تجدد المراوغة"];
export const bonuses=["هجوم +4% / حاسمة +5%","دفاع +4% / صحة +10%","سرعة +4% / مراوغة +10%"];
const {weights}=rules;
const worth=p=>rules.worth[p.rank]*(1+p.level*rules.level);
export function stats(item){
 const numbers=Array(8).fill(0);
 if(!item)return numbers;
 const {rank,slot,level,subs}=item;
 const value=worth(item);
 const main=slot===4?2:slot;
 numbers[main]=value;
 if(rank)numbers[main+4]=value*rules.second;
 for(const i of subs)numbers[i]+=value*rules.extra;
 return numbers.map((v,i)=>Math.round(v*weights[i]*10)/10);
}
export function loadout(b,wear=b.wear){
 const parts=wear.map((id,i)=>b.items.find(p=>p.id===id&&p.slot===i));
 const counts=[0,0,0],values=Array(8).fill(0);
 let sword=0,shield=0;
 for(const p of parts)if(p){
   counts[p.set]++;
   const list=stats(p),main=p.slot===4?2:p.slot,raw=worth(p);
   list.forEach((v,i)=>values[i]+=v);
   // Weapon and gloves cut, crown and armour guard, boots do half of each. Extra attributes come on top.
   if(main===2)sword+=2*raw;else if(p.slot<2)shield+=2*raw;else{sword+=raw;shield+=raw}
   if(main!==2)sword+=list[2];
   shield+=(main===1?0:list[1])+list[5];
 }
 if(counts[0]>=2)sword+=rules.pair;
 if(counts[1]>=2)shield+=rules.pair;
 for(let i=0;i<3;i++){
   if(counts[i]>=2)values[[2,1,3][i]]+=rules.pair;
   if(counts[i]>=4)values[[6,0,7][i]]+=rules.fullSet[i];
 }
 const power=rules.power.from+Math.round(values.reduce((sum,x)=>sum+x*rules.power.point,0));
 const mods=values.map((v,i)=>Math.min(v,(rules.caps[i]+(i===2&&parts[4]?rules.weaponCap:0)))/100);
 return {parts,counts,power,mods,sword,shield};
}
export function best(b){
 // Within each slot and set, only the strongest piece can improve the total.
 const choices=b.wear.map((_,i)=>sets.map((_,set)=>b.items.filter(p=>p.slot===i&&p.set===set)
   .sort((a,b)=>sum(b)-sum(a))[0]?.id).filter(Boolean));

 function sum(p){return stats(p).reduce((v,n)=>v+n,0)}
 let top=-1,ids;
 function search(list){
   if(list.length===choices.length){
     const score=loadout(b,list).power;
     if(score>top){ids=list;top=score}
     return;
   }
   const row=choices[list.length];
   for(const id of row.length?row:[0])search([...list,id]);
 }
 search([]);return ids;
}
// Damage an equipped breastplate absorbs in the solo adventure.
export const plateGuard=p=>p?Math.min(rules.plate.most,rules.plate.from+rules.plate.rank*p.rank+rules.plate.level*p.level):0;
export const cost=p=>rules.upgrade.from+p.rank+p.level*rules.upgrade.level;
export function salvage(p){return {dust:rules.scrap.dust[p.rank]+p.level,coins:rules.scrap.coins+rules.scrap.rank*p.rank}}
export const resale=p=>rules.resale.rank[p.rank]+p.level*rules.resale.level;
// Keep the strongest of each identical slot/set/rank, in addition to
// anything worn, locked or upgraded. Never sweep another hero's inventory.
export function duplicates(b){
 const keep=new Map(),key=p=>p.slot+"/"+p.set+"/"+p.rank;
 const score=p=>stats(p).reduce((n,x)=>n+x,0);
 for(const p of b.items){
   const old=keep.get(key(p));
   if(!old||score(p)>score(old)||score(p)===score(old)&&b.wear.includes(p.id))keep.set(key(p),p);
 }
 return b.items.filter(p=>keep.get(key(p))!==p&&!p.locked&&!p.level&&!b.wear.includes(p.id));
}
function change(s,b,v,a){
 if(a.type==="best"){b.wear=best(b);return true}
 if(a.type==="seen"){b.seen=v.serial;return true}
 const item=b.items.find(p=>p.id===a.id);
 const selling=a.type==="sell"||a.type==="duplicates";
 if(selling||a.type==="salvage"||a.type==="bulk"){
   const scrap=a.type==="duplicates"?duplicates(b):b.items.filter(p=>!p.locked&&!b.wear.includes(p.id)&&(a.type==="bulk"?p.rank<=1:p===item));
   if(!scrap.length)return false;
   for(const p of scrap){
     if(selling){s.coins+=resale(p);continue}
     const gain=salvage(p);v.dust+=gain.dust;s.coins+=gain.coins;
   }
   b.items=b.items.filter(p=>!scrap.includes(p));
   while(b.reserve?.length&&b.items.length<rules.bag)b.items.push({...b.reserve.shift(),id:++v.serial});
   return true;
 }
 if(!item)return false;
 switch(a.type){
   case "lock":item.locked=!item.locked;return true;
   case "equip":b.wear[item.slot]=item.id;return true;
   case "remove":if(b.wear[item.slot]!==item.id)return false;b.wear[item.slot]=0;return true;
   case "upgrade":
     if(item.level>=rules.mostLevel||v.dust<cost(item))return false;
     v.dust-=cost(item);item.level++;return true;
 }
 return false;
}
