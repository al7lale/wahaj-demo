// Flags, skulls and stars: earned in play, spent to open a hero. No page and no storage here. The profile keeps
// the wallet inside its own record, so a hero and its price are always written together or not at all.
export const kinds=["flags","skulls","stars"];
// What each closed hero costs. Heroes that are not listed are open from the start.
export const heroPrice={
 tide:["flags",5],falcon:["flags",10],madar:["flags",20],
 dragon:["skulls",10],gunner:["skulls",12],shadow:["skulls",15],
 mirror:["stars",6],archer:["stars",7],tayf:["stars",9],roots:["stars",12],wameed:["stars",12]
};
// What each deed pays. The rewards of a battle are paid once, when it is won.
export const pays={
 tower:{flags:1},hunt:{flags:2},team:{flags:2},
 round:{skulls:1},boss:{skulls:3},dodge:{skulls:1},forge:{skulls:4},
 chapter:{stars:3},memory:{stars:3},chest:{stars:1},skill:{stars:1},gift:{stars:1}
};
export const dodgesNeeded=2,skillsNeeded=3;
const whole=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,1e6):0;
// Spent can never be more than earned.
export const tidyWallet=raw=>Object.fromEntries(kinds.map(kind=>{
 const earned=whole(raw?.[kind]?.earned);
 return [kind,{earned,spent:Math.min(earned,whole(raw?.[kind]?.spent))}];
}));
export const balance=(s,kind)=>whole(s?.wallet?.[kind]?.earned)-whole(s?.wallet?.[kind]?.spent);
export function add(...rewards){
 const sum={};
 for(const reward of rewards)for(const kind of kinds)if(whole(reward?.[kind]))sum[kind]=(sum[kind]||0)+whole(reward[kind]);
 return sum;
}
export const some=reward=>kinds.some(kind=>whole(reward?.[kind]));
// Always true, so it can close the line that earned the reward.
export function gain(s,...rewards){
 const sum=add(...rewards);if(!some(sum))return true;
 s.wallet=tidyWallet(s.wallet);
 for(const kind of kinds)s.wallet[kind].earned=whole(s.wallet[kind].earned+(sum[kind]||0));
 return true;
}
export function openHero(s,job,quote){
 if(!Object.hasOwn(heroPrice,job)||s.unlocks[job])return false;
 const [kind,price]=heroPrice[job];
 if(quote!==price||balance(s,kind)<price)return false;
 s.wallet=tidyWallet(s.wallet);s.wallet[kind].spent+=price;s.unlocks[job]=true;
 return true;
}
// Closed heroes that the same tokens could open now, but not after `job` has been paid for.
export function rivals(s,job){
 const [kind,price]=heroPrice[job],have=balance(s,kind);
 return Object.keys(heroPrice).filter(key=>key!==job&&!s.unlocks[key]&&heroPrice[key][0]===kind&&heroPrice[key][1]<=have&&heroPrice[key][1]>have-price);
}
// The rules of the releases before the wallet. A save from one of them opens its heroes by these, once and for good.
export function oldRules(s){
 const u=s.unlocks;
 if(s.cleared>=2)u.mirror=true;
 if(s.cleared>=3)u.tayf=true;
 if(s.cleared>=4)u.roots=true;
 if(s.peak>=5)u.tide=true;
 if(s.peak>=10)u.falcon=true;
 if(s.peak>=30)u.madar=true;
 if(s.memories===15)u.wameed=true;
}
const bits=n=>{let c=0;for(;n;n>>=1)c+=n&1;return c};
// First start with a wallet, on a tidy save that has none. Every open hero stays, and each old counter that still
// had a closed hero ahead of it turns into a starting balance.
export function moveIn(s,{round=0,days=0,forge=false}={}){
 oldRules(s);if(forge)s.unlocks.gunner=true;
 const closed=(...jobs)=>jobs.some(job=>!s.unlocks[job]);
 s.wallet=tidyWallet();
 gain(s,
  closed("tide","falcon","madar")&&{flags:whole(s.peak)},
  closed("dragon","shadow")&&{skulls:whole(round)},
  closed("mirror","tayf","roots")&&{stars:3*whole(s.cleared)},
  closed("wameed")&&{stars:3*bits(s.memories||0)},
  closed("archer")&&{stars:Math.min(7,whole(days))});
 return s;
}
// ---- One battle ----
// `fight` counts what the player did since the last win: the battle is a round, a floor, a chapter or a whole hunt.
export const freshFight=()=>({dodges:0,skills:0,hunts:0});
// What the battle that was just won pays, or null while a quick hunt or a boss race is still under way.
export function battleReward(g){
 const f=g.fight??freshFight(),t=g.trial,id=t?.id||"";
 if(id.startsWith("farm")&&g.wave<3||id==="rush"&&g.wave<4)return null;
 const boss=!t||id==="rush"||(t.power?t.main||t.mini:g.wave%3===0);
 const main=g.tower?pays.tower:g.party?pays.team:id.startsWith("farm")?pays.hunt:
  g.dawn?pays.chapter:g.story?pays.forge:boss?pays.boss:pays.round;
 return add(main,f.dodges>=dodgesNeeded&&pays.dodge,f.skills>=skillsNeeded&&pays.skill,f.hunts&&pays.hunt);
}
