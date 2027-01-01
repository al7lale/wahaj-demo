import {openChests} from "./store-service.js";
import {customize,setFit,tidyFits} from "./finery.js";
import {tidyFloors} from "./floors.js";
import {operate} from "./gear.js";
import {openPick} from "./prizes.js";
import {trade,tidy} from "./wares.js";
import {tidyCosmetics,tradeCosmetic} from "./cosmetics.js";
import {tidyStyleSets,tradeStyleSet,recordStyleMissions,styleSetsOn} from "./style-sets.js";
import {classes,count} from "./embers.js";
import {claimedDays,dayNumber,wardrobe} from "./journey.js";
import {gain,heroPrice,moveIn,openHero,pays,tidyWallet} from "./tokens.js";
import {daily,looks,rewards,training,upgrades} from "./balance.js";
export const dailyCoins=daily.login,{quests}=daily,prices=looks.oldHeroes;
const key="wahaj-expedition-v1";
// A second copy of the last save that was written whole.
export const backupKey=key+"-backup";
// Older releases open the gunner by this note alone. Only an open gunner writes it now.
const forgeKey="wahaj-forge-v1";
const integer=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,1e9):0;
export function profile(storage,clock=dayNumber){
  let data,blocked=false,start=null,moved=false;
  const json=k=>{try{return JSON.parse(storage.getItem(k))}catch{return null}};
  const forgeWon=()=>{try{return storage.getItem(forgeKey)==="won"}catch{return false}};
  // What the older releases counted outside this save.
  function older(){
    const days=json("wahaj-ii-embers");
    return {forge:forgeWon(),round:Math.max(integer(json("wahaj-best")?.round),integer(json("wahaj-guest-v1")?.solo?.round)),
      days:Number.isSafeInteger(days?.streak)&&Number.isSafeInteger(days?.lastDay)?claimedDays(days,clock()):0};
  }
  // A device without a save. Its other records are counted when the game starts, never again after playing.
  function begin(){
    if(!start){
      start=moveIn(fresh(),older());
      moved=!!Object.keys(start.unlocks).length||Object.values(start.wallet).some(w=>w.earned);
    }
    return JSON.parse(JSON.stringify(start));
  }
  function read(){
    const raw=storage.getItem(key);
    if(!raw){
      // Only a reset removes both copies. A lost main record alone comes back from the spare.
      const spare=storage.getItem(backupKey);
      if(spare)try{return parse(spare)}catch(error){if(error.newer)throw error}
      return begin();
    }
    try{return parse(raw)}catch(error){
      // A save from a newer release is healthy, just not ours to replace.
      if(error.newer)throw error;
      const spare=storage.getItem(backupKey);
      if(!spare)throw error;
      return parse(spare);
    }
  }
  function fresh(){
    return {floor:1,chapter:1,memories:0,cleared:0,version:1,gems:0,owned:{},wear:{},coins:0,day:0,login:0,weapon:0,skill:0,unlocks:{},daily:{},peak:0};
  }
  function parse(raw){
    const s=JSON.parse(raw);
    if(s.version>1)throw Object.assign(Error("Save from a newer release"),{newer:true});
    if(s.version!==1||!s.daily||!s.unlocks)throw Error("Unexpected save");
    for(const k of ["coins","login","day","weapon","skill","peak"])s[k]=integer(s[k]);
    s.gems=integer(s.gems);
    s.floor=Math.min(30,integer(s.floor)||1);
    s.chapter=Math.min(4,integer(s.chapter)||1);
    s.cleared=Math.min(4,integer(s.cleared));
    s.memories=integer(s.memories)&15;
    // Only a save from before the wallet opens heroes by its records. This happens once.
    if(s.wallet===undefined){moveIn(s,older());moved=true}
    else s.wallet=tidyWallet(s.wallet);
    // Upgrade the parsed copy of every existing hero together, including heroes the child hasn't picked yet.
    // Share the wallet's single commit and spare copy. Never create missing inventories on read.
    for(const [job,b] of Object.entries(s.gear?.heroes||{})){
      if(!Object.hasOwn(classes,job)||!b||typeof b!=="object")continue;
      if(b.top===undefined)moved=true;
      tidyFloors(b);
    }
    if(forgeWon())s.unlocks.gunner=true;
    s.owned=Object.fromEntries(wardrobe.filter(item=>s.owned?.[item.id]===true).map(item=>[item.id,true]));
    s.wear=Object.fromEntries(Object.entries(s.wear||{}).filter(([job,id])=>
      (Object.hasOwn(classes,job)||["sana","sakhr","nada"].includes(job))&&Number.isSafeInteger(id)&&(id>=0&&id<=1000000||s.owned[id])));
    // The same limits as the ember record, or a settled day would read back as unpaid.
    // Where a Story chapter was left: 1-4 a stop of the road, 5 the arena door, 6 the duel.
    // Every chapter keeps its own place. An older save held a single {chapter,step} instead.
    const old=s.path,paths={};
    for(let n=1;n<=s.chapter;n++){
      const step=[s.paths?.[n],old?.chapter===n?old.step:0].find(x=>Number.isInteger(x)&&x>=1&&x<=6);
      if(step)paths[n]=step;
    }
    delete s.path;
    if(Object.keys(paths).length)s.paths=paths;else delete s.paths;
    if(s.gift!==undefined&&!["day","streak","embers"].every(k=>count(s.gift?.[k])))delete s.gift;
    if(s.market!==undefined)s.market=tidy(s.market);
    if(s.fits!==undefined)s.fits=tidyFits(s.fits,classes);
    if(s.cosmetics!==undefined)s.cosmetics=tidyCosmetics(s.cosmetics,classes);
    if(s.styleSets!==undefined)s.styleSets=tidyStyleSets(s.styleSets,classes);
    s.weapon=Math.min(upgrades.most,s.weapon);s.skill=Math.min(upgrades.most,s.skill);
    return s;
  }
  function refresh(){
    try{data=read();blocked=false}catch{
      blocked=true;
      data??={chapter:1,floor:1,gems:0,memories:0,owned:{},wear:{},version:1,coins:0,day:0,login:0,weapon:0,skill:0,unlocks:{},daily:{},peak:0,wallet:tidyWallet()};
    }
    if(clock()>data.day){data.day=clock();data.daily={}}
    return data;
  }
  function commit(fn){
    refresh();
    if(blocked)return false;
    if(!fn(data))return false;
    const raw=JSON.stringify(data);
    try{storage.setItem(key,raw)}catch{refresh();blocked=true;return false}
    // The save itself is done. A full device may still refuse the spare copy.
    try{storage.setItem(backupKey,raw)}catch{}
    return true;
  }
  function track(s,name){
    const [goal,coins]=quests[name];
    const n=integer(s.daily[name]);
    if(n<goal){s.daily[name]=n+1;if(n+1===goal)s.coins+=coins}
    if(!s.daily.bonus && Object.keys(quests).every(k=>s.daily[k]>=quests[k][0])){
      s.gems+=daily.allGems;s.daily.bonus=true;
    }
  }
  refresh();
  // The new wallet is kept at once, so nothing played from now on is counted as old progress.
  if(moved)commit(()=>true);
  return {
    refresh,get state(){return data},get blocked(){return blocked},
    // Personal technique XP is separate from currency, daily counters and party stats.
    mastery(job){
      const m=data.mastery?.[job],rank=Math.min(training.most,integer(m?.rank));
      return {rank,xp:integer(m?.xp),cost:rank<training.most?training.cost+training.step*rank:0};
    },
    train(job){
      if(!Object.hasOwn(classes,job))return false;
      return commit(s=>{
        const {xp,cost,rank}=this.mastery(job);
        if(!cost||xp<cost)return false;
        s.mastery[job]={rank:rank+1,xp:xp-cost};return true;
      });
    },
    grantXP(job,amount){
      if(!Object.hasOwn(classes,job)||![training.small,training.large].includes(amount))return false;
      return commit(s=>{
        const {xp,rank}=this.mastery(job);
        if(rank>=training.most)return false;
        if(!s.mastery||typeof s.mastery!=="object"||Array.isArray(s.mastery))s.mastery={};
        s.mastery[job]={rank,xp:Math.min(training.cap,xp+amount)};return true;
      });
    },
    customize(job,slot,id,price){
      return Object.hasOwn(classes,job)&&commit(s=>customize(s,job,slot,id,price));
    },
    // Size and angle of a worn piece, for this hero only. null restores the original placement.
    fit(job,id,values){return Object.hasOwn(classes,job)&&commit(s=>setFit(s,job,id,values))},
    openChests(job,request){return Object.hasOwn(classes,job)&&commit(s=>openChests(s,job,request)&&gain(s,{stars:pays.chest.stars*request.count}))},
    // `reward`: the tokens of the battle this action pays for, kept in the same write.
    gear(job,action,reward){
      return Object.hasOwn(classes,job)&&commit(s=>{
        const seen=()=>s.gear?.deliveries?.[action.run]||0,before=seen();
        if(!operate(s,job,action))return false;
        if(action.type==="unseal")gain(s,{stars:pays.chest.stars*action.ids.length});
        // A room pays by numbered receipts. A receipt that comes twice counts once.
        if(action.type==="delivery"&&seen()>before)gain(s,action.kind==="clear"&&pays.team,action.kind==="bonus"&&pays.hunt);
        return gain(s,reward);
      });
    },
    pickChest(job,id){return Object.hasOwn(classes,job)&&commit(s=>openPick(s,job,id)&&gain(s,pays.chest))},
    // The tokens of a battle that keeps nothing else.
    earn(reward){return commit(s=>gain(s,reward))},
    // Opens a hero for good and takes its price, in one write.
    unlock(job,quote){
      if(!commit(s=>openHero(s,job,quote)))return false;
      // An older release reads this note, and not the unlock, for the gunner.
      if(job==="gunner")try{storage.setItem(forgeKey,"won")}catch{}
      return true;
    },
    market(action){return commit(s=>trade(s,action))},
    // Purely cosmetic pieces, bought once with gold and worn hero by hero.
    cosmetic(job,action){return Object.hasOwn(classes,job)&&commit(s=>tradeCosmetic(s,job,action))},
    styleSet(job,action){return Object.hasOwn(classes,job)&&commit(s=>tradeStyleSet(s,job,action))},
    bounty(key){
      const goal=daily.bounties[key];if(!goal)return false;
      return commit(s=>{
        const n=integer(s.daily[key]);if(n>=goal)return false;
        s.daily[key]=n+1;
        if(n+1===goal){s.gems+=daily.bountyGems;s.tints??={};s.tints[key]=true}
        return true;
      });
    },
    tint(key){return commit(s=>{if(key&&!s.tints?.[key])return false;s.tint=key;return true})},
    survived(wave){return commit(s=>{
      const {survival}=rewards;
      const old=integer(s.survival);if(wave>old){
        s.survival=wave;
        s.gems+=survival.gems*(Math.floor(wave/survival.every)-Math.floor(old/survival.every));
      }
      return true;
    })},
    rushWin(rank){return commit(s=>{
      const order=["S","A","B","C"];
      if(!order.includes(rank))return false;
      if(!s.bestRank||order.indexOf(rank)<order.indexOf(s.bestRank))s.bestRank=rank;
      if(rank==="S"&&!s.badge){s.badge=true;s.tints??={};s.tints.champion=true;s.gems+=rewards.rushGems}
      return true;
    })},
    towerWin(floor,reward=pays.tower){
      return commit(s=>{
        if(!Number.isInteger(floor)||floor<1||floor>30||floor>s.floor)return false;
        track(s,"boss");
        s.coins+=rewards.towerFloor;
        gain(s,reward);
        if(floor===30){
          if(s.peak<30)s.gems+=rewards.towerTopGems;
          s.floor=1;
        }else s.floor=Math.max(s.floor,floor+1);
        s.peak=Math.max(s.peak,floor);
        return true;
      });
    },
    memory(chapter){
      return commit(s=>{
        if(![1,2,3,4].includes(chapter)||chapter>s.chapter)return false;
        const bit=1<<(chapter-1);
        if(s.memories&bit)return false;
        s.memories|=bit;s.gems+=rewards.memoryGems;gain(s,pays.memory);
        return true;
      });
    },
    path(chapter){return data.paths?.[chapter]||0},
    trail(chapter,step){
      if(!step&&!this.path(chapter))return true;
      return commit(s=>{
        if(![1,2,3,4].includes(chapter)||chapter>s.chapter||!Number.isInteger(step)||step<0||step>6)return false;
        if(step)(s.paths??={})[chapter]=step;else if(s.paths)delete s.paths[chapter];
        return true;
      });
    },
    dawnWin(chapter,decision,reward=pays.chapter){
      return commit(s=>{
        if(![1,2,3,4].includes(chapter)||chapter>s.chapter)return false;
        if(chapter===4&&!["share","watch"].includes(decision))return false;
        if(chapter>s.cleared){
          s.cleared=chapter;s.gems+=rewards.chapter.gems;s.coins+=rewards.chapter.coins;
        }
        gain(s,reward);
        if(chapter===2&&decision==="peace")s.owned[-5]=true;
        if(chapter===4)s.ending=decision;
        if(s.paths)delete s.paths[chapter];
        s.chapter=Math.min(4,Math.max(s.chapter,chapter+1));
        return true;
      });
    },
    welcome(){
      return commit(s=>{
        if(s.welcome)return false;
        s.welcome=true;
        s.gems+=rewards.welcomeGems;
        return true;
      });
    },
    equipped(job,legacy){
      const id=data.wear?.[job];
      return id==null||id>legacy.unlocked?legacy.suit:id;
    },
    wear(job,id,unlocked,quote=0,currency=null){
      if(!Object.hasOwn(classes,job)||!Number.isSafeInteger(id))return false;
      return commit(s=>{
        if(id<0){
          const item=wardrobe.find(x=>x.id===id);
          if(!item)return false;
          if(!s.owned[id]){
            const unit=currency??(item.gems?'gems':'coins');
            if(!['coins','gems'].includes(unit)||!item[unit])return false;
            if(item[unit]!==quote||s[unit]<quote)return false;
            s[unit]-=quote;
            s.owned[id]=true;
          }
        }else if(id>integer(unlocked))return false;
        s.wear[job]=id;
        return true;
      });
    },
    // `embers` belong to another record. The note stays here until that record holds the day.
    login(streak,embers=0){
      return commit(s=>{
        if(s.login>=clock()||!integer(streak))return false;
        s.login=clock();if(integer(embers))s.gift={day:s.login,streak,embers};s.coins+=dailyCoins[(streak-1)%7];
        if(streak%7===0)s.gems+=daily.weekGems;
        return gain(s,pays.gift);
      });
    },
    event(name,wave=0,tower=false){
      if(!Object.hasOwn(quests,name))return false;
      const [goal]=quests[name];
      if(name!=="boss" && data.day===clock() && data.daily[name]>=goal && !styleSetsOn())return false;
      return commit(s=>{
        track(s,name);recordStyleMissions(s,name);
        if(name==="boss"){
          s.coins+=tower?rewards.towerBoss:rewards.boss;
          if(tower)s.peak=Math.max(s.peak,wave);
        }
        return true;
      });
    },
    buy(id,quote){
      return commit(s=>{
        const upgrade=id==="weapon"||id==="skill";
        if(upgrade?s[id]>=upgrades.most:!Object.hasOwn(prices,id)||s.unlocks[id])return false;
        const price=upgrade?upgrades.price+s[id]*upgrades.step:prices[id];
        if(quote!==price||s.coins<price)return false;
        s.coins-=price;
        if(upgrade)s[id]++;else s.unlocks[id]=true;
        return true;
      });
    }
  };
}
export function available(game,id){
  return Object.hasOwn(classes,id)&&(!Object.hasOwn(heroPrice,id)||game.account.state.unlocks[id]===true);
}
export function award(game,name){
  if(!game.party&&!game.training&&!game.authoritative&&game.mode==="playing")
    game.account.event(name,game.wave,game.tower);
}

