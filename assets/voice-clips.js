// The recorded shouts: one short file per hero, mood and language, all of them on the device.
// No page here. game.js hands over its audio context, so the player can be tested alone.
export const heroes=["warrior","ninja","samurai","lancer","heavy","archer","dragon","shadow","gunner","falcon","mirror","wameed","madar","mage","watar","roots","tide","tayf"];
export const moods=["call","cheer","ult"],langs=["ar","en"];
export const clipPath=(job,mood,lang)=>"./assets/vc-"+job+"-"+mood+"-"+lang+".mp3";
export const manifest=heroes.flatMap(job=>moods.flatMap(mood=>langs.map(lang=>clipPath(job,mood,lang))));

// A shout that is still loading may start this late, in seconds. After that the moment has passed.
export const patience=.6;
// Every clip is brought to the same peak, so no hero is quieter than another.
const target=1.7;
export function levelOf(buffer){
 const data=buffer.getChannelData(0);let peak=0;
 for(let i=0;i<data.length;i++){const v=Math.abs(data[i]);if(v>peak)peak=v}
 return target/Math.max(.35,peak);
}
// kit: {audio, out(), lang, volume(), allowed(), duck(from,to), unduck(at), get(path) -> Promise<ArrayBuffer>}
export function clipPlayer(kit){
 // path -> {wait: Promise, busy, clip: {buffer, level} | null after a failure | undefined during the first load}
 const shelf=new Map();
 // Sources that are playing or about to, and the number of times all of them were stopped.
 const sounding=new Map();let stops=0;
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
 function start({buffer,level},at,rate){
  const source=kit.audio.createBufferSource(),gain=kit.audio.createGain();
  source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=level*kit.volume();
  source.connect(gain).connect(kit.out());
  source.onended=()=>{sounding.delete(source);gain.disconnect()};
  sounding.set(source,gain);
  source.start(at);kit.duck(at,at+buffer.duration/rate);
 }
 return {
  // Called when a fight begins, so the first shout is already decoded.
  preload(jobs){for(const job of new Set(jobs))if(heroes.includes(job))for(const mood of moods)load(clipPath(job,mood,kit.lang))},
  // `synth` is played instead when the file cannot be read or decoded.
  play(job,mood,{delay=0,rate=1,synth=()=>{}}={}){
   if(!heroes.includes(job)||!moods.includes(mood))return synth();
   const entry=load(clipPath(job,mood,kit.lang)),asked=kit.audio.currentTime,round=stops;
   if(entry.clip)return start(entry.clip,asked+delay,rate);
   if(entry.clip===null)return synth();
   entry.wait.then(clip=>{
    // The fight that asked may be over by now.
    if(round!==stops||kit.audio.currentTime-asked>patience||!kit.allowed())return;
    if(clip)start(clip,Math.max(kit.audio.currentTime,asked+delay),rate);else synth();
   });
  },
  // Ends what is playing with a very short fade, and forgets what is still loading.
  stop(){
   stops++;
   if(!sounding.size)return;
   const now=kit.audio.currentTime;
   for(const [source,gain] of sounding){gain.gain.setTargetAtTime(0,now,.012);source.stop(now+.05)}
   sounding.clear();kit.unduck?.(now);
  }
 };
}
