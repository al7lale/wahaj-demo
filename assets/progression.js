import {classes} from "./embers.js";
import {dayNumber,wardrobe} from "./journey.js";
export const dailyCoins=[25,30,35,40,45,50,100];
export const quests={kill:[8,25],skill:[3,20],boss:[1,40]};
export const prices={archer:150,shadow:350};
const key="wahaj-expedition-v1";
const integer=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,1e9):0;
export function profile(storage,clock=dayNumber){
  let data,blocked=false;
  function read(){
    const raw=storage.getItem(key);
    if(!raw)return {version:1,gems:0,owned:{},wear:{},coins:0,day:0,login:0,weapon:0,skill:0,unlocks:{},daily:{},peak:0};
    const s=JSON.parse(raw);
    if(s.version!==1||!s.daily||!s.unlocks)throw Error("Unexpected save");
    for(const k of ["coins","login","day","weapon","skill","peak"])s[k]=integer(s[k]);
    s.gems=integer(s.gems);
    s.owned=Object.fromEntries(wardrobe.filter(item=>s.owned?.[item.id]===true).map(item=>[item.id,true]));
    s.wear=Object.fromEntries(Object.entries(s.wear||{}).filter(([job,id])=>
      Object.hasOwn(classes,job)&&Number.isSafeInteger(id)&&(id>=0&&id<=1000000||s.owned[id])));
    s.weapon=Math.min(5,s.weapon);s.skill=Math.min(5,s.skill);
    return s;
  }
  function refresh(){
    try{data=read();blocked=false}catch{
      blocked=true;
      data??={version:1,coins:0,day:0,login:0,weapon:0,skill:0,unlocks:{},daily:{},peak:0};
    }
    if(clock()>data.day){data.day=clock();data.daily={}}
    return data;
  }
  function commit(fn){
    refresh();
    if(blocked)return false;
    if(!fn(data))return false;
    try{storage.setItem(key,JSON.stringify(data));return true}
    catch{refresh();blocked=true;return false}
  }
  refresh();
  return {
    refresh,get state(){return data},get blocked(){return blocked},
    welcome(){
      return commit(s=>{
        if(s.welcome)return false;
        s.welcome=true;
        s.gems+=500;
        return true;
      });
    },
    equipped(job,legacy){
      const id=data.wear?.[job];
      return id==null||id>legacy.unlocked?legacy.suit:id;
    },
    wear(job,id,unlocked,quote=0){
      if(!Object.hasOwn(classes,job)||!Number.isSafeInteger(id))return false;
      return commit(s=>{
        if(id<0){
          const item=wardrobe.find(x=>x.id===id);
          if(!item)return false;
          if(!s.owned[id]){
            const unit=item.coins?'coins':'gems';
            if(item[unit]!==quote||s[unit]<quote)return false;
            s[unit]-=quote;
            s.owned[id]=true;
          }
        }else if(id>integer(unlocked))return false;
        s.wear[job]=id;
        return true;
      });
    },
    login(streak){
      return commit(s=>{
        if(s.login>=clock()||!integer(streak))return false;
        s.login=clock();s.coins+=dailyCoins[(streak-1)%7];
        if(streak%7===0)s.gems+=50;
        if(streak>=7)s.unlocks.archer=true;
        return true;
      });
    },
    event(name,wave=0,tower=false){
      if(!Object.hasOwn(quests,name))return false;
      const [goal,coins]=quests[name];
      if(name!=="boss" && data.day===clock() && data.daily[name]>=goal)return false;
      return commit(s=>{
        const n=integer(s.daily[name]);
        if(n<goal){s.daily[name]=n+1;if(n+1===goal)s.coins+=coins}
        if(name==="boss"){
          s.coins+=tower?15:5;
          if(tower)s.peak=Math.max(s.peak,wave);
          else if(wave===10)s.unlocks.dragon=true;
          else if(wave===15)s.unlocks.shadow=true;
        }
        return true;
      });
    },
    buy(id,quote){
      return commit(s=>{
        const upgrade=id==="weapon"||id==="skill";
        if(upgrade?s[id]>=5:!Object.hasOwn(prices,id)||s.unlocks[id])return false;
        const price=upgrade?50+s[id]*25:prices[id];
        if(quote!==price||s.coins<price)return false;
        s.coins-=price;
        if(upgrade)s[id]++;else s.unlocks[id]=true;
        return true;
      });
    }
  };
}
export function available(game,id){
  if(id==="gunner")return game.gunnerUnlocked;
  return !["archer","dragon","shadow"].includes(id)||game.account.state.unlocks[id]===true;
}
export function award(game,name){
  if(!game.party&&!game.training&&!game.authoritative&&game.mode==="playing")
    game.account.event(name,game.wave,game.tower);
}

