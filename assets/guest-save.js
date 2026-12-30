// Persist only existing progression records. Room state, controls, names, play traces
// and live entities never enter sync. Treat currency, purchases and XP as one ledger.
export const version="1.4.6-playtest";
// Settings that no longer exist are dropped from a saved record; every other choice is kept.
const retired=["splatter"];
export function cleanOptions(saved){
  if(!saved||typeof saved!=="object"||Array.isArray(saved))return {};
  return Object.fromEntries(Object.entries(saved).filter(([k])=>!retired.includes(k)));
}
const keys=["wahaj-expedition-v1","wahaj-ii-embers","wahaj-best","wahaj-forge-v1","wahaj-journey-v1"];
// wahaj-trace-v1 belongs to a removed mode. Older installs may still hold it, so a reset clears it.
const localOnly=["wahaj-expedition-v1-backup","wahaj-errors-1","wahaj-season-1","wahaj-trace-v1","wahaj-profile","wahaj-friendly-podium-1","wahaj-open","wahaj-guest-v1","wahaj-guest-v1-backup","wahaj-book-v1"];
const read=(storage,list)=>Object.fromEntries(list.map(k=>[k,storage.getItem(k)??null]));
function apply(storage,records){
  const prior=read(storage,Object.keys(records)),written=[];
  function write(k,v){if(v===null)storage.removeItem(k);else storage.setItem(k,v)}
  try{
    for(const key of Object.keys(records)){
      if(records[key]===prior[key])continue;
      write(key,records[key]);written.push(key);
    }
  }catch(error){
    for(const key of written.reverse())write(key,prior[key]);
    throw error;
  }
}
export function resetGuest(storage){
  const list=[...keys,...localOnly];
  for(let i=0;i<storage.length;i++){
    const k=storage.key(i);
    if(/^wahaj-(power-)?bots-v1:/.test(k))list.push(k);
  }
  apply(storage,Object.fromEntries(list.map(k=>[k,null])));
}
function validate(snapshot){
  if(snapshot?.schema!==1||!snapshot.records||Object.keys(snapshot.records).length!==keys.length)
    throw Error("Unsupported save");
  for(const k of keys){
    const value=snapshot.records[k];
    if(value===null)continue;
    if(typeof value!=="string")throw Error("Invalid record");
    if(k==="wahaj-forge-v1"){
      if(value!=="won")throw Error("Invalid unlock");
      continue;
    }
    const data=JSON.parse(value);
    if(!data||typeof data!=="object"||Array.isArray(data))throw Error("Invalid save");
    if(k==="wahaj-expedition-v1"&&(data.version!==1||!data.daily||!data.unlocks))throw Error("Invalid progression");
  }
}
const same=(a,b)=>keys.every(k=>a.records[k]===b.records[k]);
// Never resolve two differing saves silently. CAS rejects a remote edit during a merge.
export function accountAdapter(storage,provider=null){
  let playerId=null;
  const snapshot=()=>({schema:1,records:read(storage,keys)});
  return {
    snapshot,
    get playerId(){return playerId},
    async link(){
      if(!provider)return "guest";
      const id=await provider.link();
      if(typeof id!=="string"||!id.trim())throw Error("Invalid player ID");
      playerId=id;return "linked";
    },
    async sync(choose){
      if(!playerId)return "guest";
      const id=playerId,local=snapshot(),remote=await provider.read(id);
      validate(local);
      if(remote){
        validate(remote.snapshot);
        if(same(local,remote.snapshot))return "current";
      }
      const choice=remote?await choose?.(local,remote.snapshot):"local";
      if(playerId!==id||!same(local,snapshot()))return "conflict";
      if(remote&&choice==="cloud"){
        // The spare copy must belong to the same journey as the save beside it.
        const records=remote.snapshot.records;
        apply(storage,{...records,"wahaj-expedition-v1-backup":records["wahaj-expedition-v1"]});return "reload";
      }
      if(choice!=="local")return "conflict";
      return await provider.compareAndSet(id,remote?.revision??null,local)?"uploaded":"conflict";
    },
    async deleteAccount(){
      if(!playerId)return false;
      if(!await provider.deleteAccount(playerId))return false;
      playerId=null;return true;
    }
  };
}

// ---------------------------------------------------------------- guest profile
// One record says who plays on this device: a display name, a Reference ID that never changes,
// the best Solo and Team rounds, and whether the quick guide was seen. It stays on the device.
// An online service can later take card() as the public identity; everything else is already here.
export const guestKey="wahaj-guest-v1";
export const guestBackup=guestKey+"-backup";
export const refPattern=/^#WHJ-[A-Z0-9]{4}$/;
export const defaultNames=["راشد","نورة"];
export const nameLimit=16;
const crew={
  ar:[["صقر","نمر","فهد","أسد","نسر","ذئب"],["شجاع","سريع","ذكي","لامع","قوي","مرح"]],
  en:[["Brave","Swift","Happy","Lucky","Bright","Mighty"],["Falcon","Tiger","Panda","Lion","Eagle","Wolf"]]
};
// The words of a drawn name in both languages, so it can follow the language of the game.
const kin=[[["صقر","Falcon"],["نمر","Tiger"],["فهد","Cheetah"],["أسد","Lion"],["نسر","Eagle"],["ذئب","Wolf"],["باندا","Panda"]],
  [["شجاع","Brave"],["سريع","Swift"],["ذكي","Clever"],["لامع","Bright"],["قوي","Mighty"],["مرح","Happy"],["محظوظ","Lucky"]]];
// Arabic puts the animal first, English the quality. Anything that is not a drawn name comes back unchanged.
export function aliasIn(name,en=false){
  const [,a,b,n]=/^(\S+) (\S+) ([1-9]\d)$/.exec(name)??[];
  if(!n)return name;
  for(const [from,animal,quality] of [[0,a,b],[1,b,a]]){
    const x=kin[0].find(w=>w[from]===animal),y=kin[1].find(w=>w[from]===quality);
    if(x&&y)return en?y[1]+" "+x[1]+" "+n:x[0]+" "+y[0]+" "+n;
  }
  return name;
}
// No vowels, so four random letters never spell a word. No 0, 1 or look-alike letters.
const letters="BCDFGHJKLMNPQRSTVWXZ23456789";
const chance=limit=>{
  // Refuse the uneven tail of a byte, so every choice is equally likely.
  const top=256-256%limit,byte=new Uint8Array(1);
  do crypto.getRandomValues(byte);while(byte[0]>=top);
  return byte[0]%limit;
};
export const newRef=(pick=chance)=>"#WHJ-"+Array.from({length:4},()=>letters[pick(letters.length)]).join("");
export function newName(en=false,pick=chance){
  const [first,second]=crew[en?"en":"ar"];
  return first[pick(first.length)]+" "+second[pick(second.length)]+" "+(10+pick(90));
}
export const cleanName=text=>typeof text==="string"?
  Array.from(text.replace(/[^\p{L}\p{M}\p{N}_ -]/gu,"").replace(/\s+/g," ").trim()).slice(0,nameLimit).join("").trim():"";
const score=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,1e6):0;
const lane=run=>({round:score(run?.round),kills:score(run?.kills)});
const counted=run=>[run?.round,run?.kills].every(n=>Number.isSafeInteger(n)&&n>=0);
const better=(a,b)=>({round:Math.max(a.round,b.round),kills:Math.max(a.kills,b.kills)});
function parseGuest(raw){
  const g=JSON.parse(raw);
  if(g?.version>1)throw Object.assign(Error("Guest from a newer release"),{newer:true});
  const name=cleanName(g?.name);
  if(g?.version!==1||!name||!refPattern.test(g.ref))throw Error("Unexpected guest");
  return {whole:typeof g.guide==="boolean"&&counted(g.solo)&&counted(g.team),
    guest:{version:1,name,ref:g.ref,...(g.typed===true&&{typed:true}),guide:g.guide===true,solo:lane(g.solo),team:lane(g.team)}};
}
// Stands in for a blocked device storage: the name and results last until the page closes.
function memory(){
  const kept=new Map();
  return {getItem:k=>kept.get(k)??null,setItem:(k,v)=>void kept.set(k,v)};
}
export function guestProfile(storage,{en=false,pick=chance}={}){
  storage??=memory();
  // The last good copy, or null when this device has none. Throws when it must not be replaced.
  // A copy with missing fields counts only when neither copy is whole, so the player keeps the name and reference.
  function stored(){
    let partial=null;
    for(const key of [guestKey,guestBackup]){
      const raw=storage.getItem(key);
      if(raw)try{
        const {whole,guest}=parseGuest(raw);
        if(whole)return guest;
        partial??=guest;
      }catch(error){if(error.newer)throw error}
    }
    return partial;
  }
  const erased=()=>[guestKey,guestBackup].every(k=>storage.getItem(k)==null);
  function write(next){
    const raw=JSON.stringify(next);
    try{storage.setItem(guestKey,raw)}catch{return false}
    // The save itself is done. A full device may still refuse the spare copy.
    try{storage.setItem(guestBackup,raw)}catch{}
    return true;
  }
  // Any record of an earlier game on this device. Nothing writes these before the first run or gift.
  function played(){
    try{return keys.some(k=>storage.getItem(k)!=null)}catch{return false}
  }
  function first(){
    const old=key=>{try{return JSON.parse(storage.getItem(key))}catch{return null}};
    const typed=cleanName(old("wahaj-profile")?.name);
    const own=typed&&!defaultNames.includes(typed);
    return {version:1,name:own?typed:newName(en,pick),ref:newRef(pick),...(own&&{typed:true}),
      // Someone who already played an older release knows the way and keeps their best round.
      guide:played(),solo:lane(old("wahaj-best")),team:lane()};
  }
  // `saved` means this guest is known to have been on the device, so its absence later is a reset.
  let data=null,locked=false,saved=false;
  try{data=stored();saved=!!data}catch{locked=true}
  data??=first();
  // A guest record that never noted the guide may still belong to someone who has played for a while.
  if(!data.guide&&([data.solo,data.team].some(run=>run.round||run.kills)||played()))data={...data,guide:true};
  if(!locked&&write(data))saved=true; // Creates the record, or heals whichever copy was lost.
  // A reset in another tab removed or replaced this guest. A stale tab must not bring anything back.
  const gone=base=>saved&&(base?base.ref!==data.ref:erased());
  // Another tab may have saved since. Its name wins; best rounds and the guide only move forward.
  function commit(change){
    let base;
    try{
      base=stored();
      if(gone(base))return false;
    }catch{return false}
    if(base?.ref===data.ref)base={...base,guide:base.guide||data.guide,solo:better(base.solo,data.solo),team:better(base.team,data.team)};
    const next=change(base??data);
    if(!write(next))return false;
    data=next;saved=true;return true;
  }
  return {
    get name(){return data.name},
    // The player chose this name, so it is shown exactly as entered.
    get typed(){return data.typed===true},
    get ref(){return data.ref},get guide(){return data.guide},
    // Asked before any other record of this guest is written.
    get current(){try{return !gone(stored())}catch{return false}},
    best(mode){return {...data[mode]}},
    // What other players may see.
    card(){return {ref:data.ref,name:data.name}},
    // The name as it was saved, or false when it is empty or could not be saved.
    rename(text){
      const name=cleanName(text);
      if(!name)return false;
      return name===data.name||commit(g=>({...g,name,typed:true}))?data.name:false;
    },
    finishGuide(){
      if(commit(g=>({...g,guide:true})))return true;
      data={...data,guide:true};return false;
    },
    note(mode,run){
      if(mode!=="solo"&&mode!=="team")return false;
      const next=better(data[mode],lane(run));
      if(next.round===data[mode].round&&next.kills===data[mode].kills)return true;
      // A refused write keeps the result in memory. The next save carries it.
      data={...data,[mode]:next};
      return commit(g=>({...g,[mode]:better(g[mode],next)}));
    }
  };
}
