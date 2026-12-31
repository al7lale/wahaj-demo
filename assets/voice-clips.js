// The recorded shouts: short files for every hero, mood and language, and for the boss, all of them on the device.
// No page here. game.js hands over its audio context, so the player can be tested alone.
import {bossLines,takesOf} from "./hype.js";

export const heroes=["warrior","ninja","samurai","lancer","heavy","archer","dragon","shadow","gunner","falcon","mirror","wameed","madar","mage","watar","roots","tide","tayf"];
export const moods=["call","cheer","hype","ult"],langs=["ar","en"],bossMoods=Object.keys(bossLines);
const speakers=[...heroes,"boss"],moodsOf=job=>job==="boss"?bossMoods:moods;
// The first take has no number, the others end in -2, -3.
export const clipPath=(job,mood,lang,take=0)=>"./assets/vc-"+job+"-"+mood+"-"+lang+(take?"-"+(take+1):"")+".mp3";
// Every recording of one speaker in one language.
export const clipsOf=(job,lang)=>moodsOf(job).flatMap(mood=>Array.from({length:takesOf(job,mood)},(_,take)=>clipPath(job,mood,lang,take)));
export const manifest=speakers.flatMap(job=>langs.flatMap(lang=>clipsOf(job,lang)));

// A shout that is still loading may start this late after its moment, in seconds. Then the moment has passed.
export const patience=.6;
// Every clip is brought to the same peak, so no hero is quieter than another.
const target=1.7;
// A voice that is cut fades for this long, in seconds, so it ends without a click.
const fade=.05;
export function levelOf(buffer){
 const data=buffer.getChannelData(0);let peak=0;
 for(let i=0;i<data.length;i++){const v=Math.abs(data[i]);if(v>peak)peak=v}
 return target/Math.max(.35,peak);
}
// Who goes before whom: the last scream of a boss, the player's own shout, the boss's other words, a teammate.
export const voiceRank={scream:4,"":3,boss:2,team:1};
// One door for every spoken line, recorded or drawn, so two are never heard together. A line that outranks whoever
// speaks replaces them, any other waits its turn, and one that waited too long is given up.
// kit: {sounding(tag) -> is anybody of this group heard or loading, hush(tag) -> ends that group}
export function voiceTurns(kit){
 let queue=[];
 const loudest=()=>Object.keys(voiceRank).reduce((top,tag)=>kit.sounding(tag)?Math.max(top,voiceRank[tag]):top,0);
 const drop=gone=>{queue=queue.filter(x=>!gone.includes(x));for(const x of gone)x.dropped()};
 return {
  // Returns whether the line began at once. `allowed` is asked again when a turn comes, `late` is the longest wait in seconds.
  ask(tag,begin,{late=1.5,allowed=()=>true,dropped=()=>{}}={}){
   const mine=voiceRank[tag];
   if(loudest()>=mine||queue.some(x=>voiceRank[x.tag]>=mine)){
    const at=queue.findIndex(x=>voiceRank[x.tag]<mine);
    queue.splice(at<0?queue.length:at,0,{tag,begin,allowed,dropped,left:late});
    return false;
   }
   for(const other in voiceRank)if(voiceRank[other]<mine)kit.hush(other);
   begin();return true;
  },
  // Once per frame, in real seconds. The wait stands still while the fight does.
  tick(dt){
   if(!queue.length)return;
   for(const x of queue)x.left-=dt;
   drop(queue.filter(x=>x.left<0));
   while(queue.length&&!loudest()){
    const next=queue.shift();
    if(next.allowed())next.begin();else next.dropped();
   }
  },
  waiting:tag=>queue.some(x=>tag===undefined||x.tag===tag),
  clear(tag){drop(queue.filter(x=>tag===undefined||x.tag===tag))}
 };
}
// kit: {audio, out(), lang, volume(), allowed(), duck(from,to), unduck(at), get(path) -> Promise<ArrayBuffer>,
//  extra: {has(job,mood,take)} or nothing: recordings beside the manifest above, see voice-extra.js}
export function clipPlayer(kit){
 // path -> {wait: Promise, busy, clip: {buffer, level} | null after a failure | undefined during the first load}
 const shelf=new Map();
 // Sources that are playing or about to: source -> {gain, tag}. And the shouts whose file is still loading.
 const sounding=new Map(),pending=new Set();let fights=0;
 // The moment the last cut voice is silent. Nobody begins before it.
 let quiet=0;
 const known=(job,mood,take)=>speakers.includes(job)&&moodsOf(job).includes(mood)&&take<takesOf(job,mood)||!!kit.extra?.has(job,mood,take);
 function load(path){
  let entry=shelf.get(path);
  if(!entry)shelf.set(path,entry={clip:undefined,busy:false});
  // A failed file is tried again each time it is asked for. Until it is there, the drawn voice speaks.
  if(!entry.clip&&!entry.busy){
   entry.busy=true;
   entry.wait=Promise.resolve().then(()=>kit.get(path)).then(bytes=>kit.audio.decodeAudioData(bytes))
    .then(buffer=>entry.clip={buffer,level:levelOf(buffer)}).catch(()=>entry.clip=null).finally(()=>{entry.busy=false});
  }
  return entry;
 }
 function start({buffer,level},asked,rate,tag){
  const at=Math.max(asked,quiet);
  const source=kit.audio.createBufferSource(),gain=kit.audio.createGain();
  source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=level*kit.volume();
  source.connect(gain).connect(kit.out());
  source.onended=()=>{sounding.delete(source);gain.disconnect()};
  sounding.set(source,{gain,tag,at,end:at+buffer.duration/rate});
  // The music steps back at once, also when the voice waits for the end of a fade.
  source.start(at);kit.duck(asked,at+buffer.duration/rate);
 }
 return {
  // Called when a fight begins. One line of every kind is decoded at once, so the first shout is ready.
  // The others follow one by one, so the opening of the fight stays smooth.
  // `more`: further recordings this fight can use, as [speaker, mood, take]. They come last.
  async preload(jobs,more=[]){
   const cast=[...new Set(jobs)].filter(job=>speakers.includes(job)),mine=++fights;
   for(const job of cast)for(const mood of moodsOf(job))load(clipPath(job,mood,kit.lang));
   for(const job of cast)for(const path of clipsOf(job,kit.lang)){
    await load(path).wait;
    if(mine!==fights)return;
   }
   for(const [job,mood,take] of more)if(known(job,mood,take)){
    await load(clipPath(job,mood,kit.lang,take)).wait;
    if(mine!==fights)return;
   }
  },
  // Reads a file that will be needed soon.
  warm(job,mood,take=0){load(clipPath(job,mood,kit.lang,take))},
  // `late` is the patience for this one shout, counted on `clock`.
  // `allowed` is asked again when the file arrives. `synth` is played instead when the file cannot be read or decoded. `tag` names a group that stop() can end alone.
  // `dropped` is told when the shout was called off or came too late, so nobody heard any of it.
  play(job,mood,{delay=0,rate=1,take=0,tag="",late=patience,clock=()=>kit.audio.currentTime,allowed=kit.allowed,synth=()=>{},dropped=()=>{}}={}){
   if(!known(job,mood,take))return synth();
   const entry=load(clipPath(job,mood,kit.lang,take)),asked=kit.audio.currentTime;
   if(entry.clip)return start(entry.clip,asked+delay,rate,tag);
   if(entry.clip===null)return synth();
   const turn={tag,clock,dropped,until:clock()+delay+late};pending.add(turn);
   entry.wait.then(clip=>{
    // The fight that asked may be over by now.
    if(!pending.delete(turn))return;
    if(clock()>turn.until||!allowed())return dropped();
    if(clip)start(clip,Math.max(kit.audio.currentTime,asked+delay),rate,tag);else synth();
   });
  },
  // Is somebody speaking, about to, or still loading with time left? A file that came late speaks past its turn.
  // With a tag only that group is asked.
  busy(tag){
   const now=kit.audio.currentTime;
   for(const voice of sounding.values())if((tag===undefined||voice.tag===tag)&&voice.end>now)return true;
   return this.waiting(tag);
  },
  // Only those that are still loading.
  waiting(tag){
   for(const turn of pending)if(tag===undefined||turn.tag===tag){
    if(turn.until>=turn.clock())return true;
    // Its moment has passed.
    pending.delete(turn);turn.dropped();
   }
   return false;
  },
  // How long a cut voice can still be heard, in seconds.
  fading:()=>Math.max(0,quiet-kit.audio.currentTime),
  // Ends what is playing with a very short fade, and forgets what is still loading. With a tag only that group.
  stop(tag){
   const mine=x=>tag===undefined||x.tag===tag;
   for(const turn of pending)if(mine(turn)){pending.delete(turn);turn.dropped()}
   const now=kit.audio.currentTime;let ended=0;
   for(const [source,voice] of sounding)if(mine(voice)){
    // One that has not begun is called off without a sound.
    if(voice.at>now)source.stop(now);
    else{voice.gain.gain.setTargetAtTime(0,now,.012);source.stop(now+fade);if(voice.end>now)quiet=Math.max(quiet,now+fade)}
    sounding.delete(source);ended++;
   }
   if(ended&&!sounding.size)kit.unduck?.(now);
  }
 };
}
