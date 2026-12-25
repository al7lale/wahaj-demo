// Persist only existing progression records. Room state, controls, names, play traces
// and live entities never enter sync. Treat currency, purchases and XP as one ledger.
export const version="1.2.0";
const keys=["wahaj-expedition-v1","wahaj-ii-embers","wahaj-best","wahaj-forge-v1","wahaj-journey-v1"];
// wahaj-trace-v1 belongs to a removed mode. Older installs may still hold it, so a reset clears it.
const localOnly=["wahaj-expedition-v1-backup","wahaj-errors-1","wahaj-season-1","wahaj-trace-v1","wahaj-profile","wahaj-friendly-podium-1","wahaj-open"];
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
