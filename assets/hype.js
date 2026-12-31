// Who shouts what, and how each hero sounds. No page and no audio context here, so all of it can be tested alone.
// game.js plays the notes with Web Audio.

// Short team callouts: [Arabic, English].
export const calls=[["كفو!","NICE!"],["يلا!","LET'S GO!"],["أشعلها!","ON FIRE!"],["رائع!","AWESOME!"],
 ["عاش!","WAY TO GO!"],["ممتاز!","EXCELLENT!"],["أحسنت!","WELL DONE!"],["قدها!","YOU GOT THIS!"],["إبداع!","BRILLIANT!"],["استمر!","KEEP GOING!"]];
// Said to a player who beat a boss, by every teammate still standing.
export const cheers=[["وحش!","BEAST!"],["بطل!","CHAMPION!"],["كفو عليك!","LEGEND!"],["زعيم!","BOSS!"],
 ["أسطورة!","UNSTOPPABLE!"],["ما قصرت!","GREAT JOB!"],["فزنا!","WE WON!"],["يا سلام!","AMAZING!"],["انتصرنا!","VICTORY!"],["مبدع!","SUPERSTAR!"]];
// Said by a teammate the game plays, right after the name of their own ultimate.
export const boasts=[["شوفوا قوتي!","WATCH THIS!"],["دوري الآن!","MY TURN!"],["خلوها علي!","I GOT THIS!"],["وهج القوة!","FULL POWER!"],
 ["ما أحد يوقفني!","CAN'T STOP ME!"],["معاكم للأخير!","ALL THE WAY!"],["هجوم!","CHARGE!"],["لحظة الحسم!","GAME TIME!"]];
// The lines each hero was recorded with, as places in the three lists above. The first of each is the oldest recording.
// The bubble and the recording both come from here. tools/generate-voices.py holds the same table; tests/v141.mjs compares them.
export const lines={
 warrior:{call:[2,4,6],cheer:[1,7,9],hype:[0,3]},ninja:{call:[1,5,7],cheer:[0,8,4],hype:[1,4]},
 samurai:{call:[3,6,8],cheer:[3,9,5],hype:[2,5]},lancer:{call:[0,7,9],cheer:[2,4,6],hype:[3,6]},
 heavy:{call:[2,8,4],cheer:[0,5,7],hype:[4,7]},archer:{call:[3,9,5],cheer:[1,6,8],hype:[5,0]},
 dragon:{call:[1,4,7],cheer:[3,7,4],hype:[6,1]},shadow:{call:[2,5,8],cheer:[0,8,5],hype:[7,2]},
 gunner:{call:[0,6,9],cheer:[2,9,6],hype:[0,4]},falcon:{call:[1,7,4],cheer:[1,4,7],hype:[1,5]},
 mirror:{call:[3,8,5],cheer:[2,5,8],hype:[2,6]},wameed:{call:[2,9,6],cheer:[3,6,9],hype:[3,7]},
 madar:{call:[0,4,8],cheer:[1,7,5],hype:[4,0]},mage:{call:[3,5,9],cheer:[2,8,6],hype:[5,1]},
 watar:{call:[0,6,4],cheer:[1,9,7],hype:[6,2]},roots:{call:[1,7,5],cheer:[3,4,8],hype:[7,3]},
 tide:{call:[2,8,6],cheer:[0,5,9],hype:[0,5]},tayf:{call:[1,9,7],cheer:[0,6,4],hype:[1,6]}
};
// The boss of every realm: an evil laugh and an order, one defiant line when they are nearly beaten, a scream when they fall.
export const bossLines={
 enter:[["هاهاها! اهجموا!","HAHAHA! ATTACK!"],["هاهاها! اسحقوهم!","HAHAHA! CRUSH THEM!"],["هاهاها! إلى المعركة!","HAHAHA! TO BATTLE!"]],
 low:[["لا يمكن أن أخسر!","I CANNOT LOSE!"],["لن أستسلم!","I WON'T GIVE UP!"]],
 fall:[["لااا! كيف خسرت!","NOOO! HOW DID I LOSE!"],["لااا! ضاعت قوتي!","NOOO! MY POWER IS GONE!"]]
};
export const lowHealth=.28; // the share of health at which a boss speaks again
const lists={call:calls,cheer:cheers,hype:boasts};
// All lines of a speaker in this mood, each as [Arabic, English]. The place in this list is the "take" of the recording.
export const linesOf=(job,mood)=>job==="boss"?bossLines[mood]:(lines[job]??lines.warrior)[mood].map(i=>lists[mood][i]);
export const lineOf=(job,mood,take=0)=>linesOf(job,mood)[take];
// How many recordings there are. The ultimate is always the same words.
export const takesOf=(job,mood)=>mood==="ult"?1:linesOf(job,mood).length;

// Draws lines from a shuffled bag for each speaker, mood and language. A bag is filled again only when it is empty,
// and a full bag never starts with the line that was said last.
// `lookup` names all lines of a speaker in a mood. spokenLines() of voice-extra.js knows more of them.
export function shuffler(lang,random=Math.random,lookup=linesOf){
 const bags=new Map(),keyOf=(job,mood)=>job+":"+mood+":"+lang;
 const refill=(bag,all)=>{
  const fresh=all.map((_,i)=>i);
  for(let i=fresh.length-1;i>0;i--){const k=Math.min(i,Math.floor(random()*(i+1)));[fresh[i],fresh[k]]=[fresh[k],fresh[i]]}
  bag.left.push(...fresh);
 };
 const bagged={
  // The take that comes next. It stays in the bag until it is reserved or drawn.
  // Words in `said` were just spoken by somebody else and wait for another turn.
  // With `strict` the answer is -1 when nothing else is left. Otherwise the bag is filled again for other words,
  // and when this speaker has none, at least the words said just before are not repeated.
  peek(job,mood,said=[],strict=false){
   const key=keyOf(job,mood),all=lookup(job,mood);let bag=bags.get(key);
   // left: still to come. planned: reserved and not said yet, in their order. last: the take that was said last.
   if(!bag)bags.set(key,bag={left:[],planned:[],last:-1,before:-1});
   const before=bag.planned.at(-1)??bag.last,fresh=i=>all.length<2||i!==before;
   const other=i=>fresh(i)&&!said.includes(all[i]),apart=i=>fresh(i)&&all[i]!==said.at(-1),any=ok=>all.some((_,i)=>ok(i));
   const fits=strict||any(other)?other:any(apart)?apart:fresh;
   if(!bag.left.some(strict?fresh:fits))refill(bag,all);
   // Better a take that no planned line and not the last one has: a planned line may still be called off.
   let at=bag.left.findIndex(i=>fits(i)&&i!==bag.last&&!bag.planned.includes(i));
   if(at<0)at=bag.left.findIndex(fits);
   return at<0?-1:bag.left[at];
  },
  // Takes the next line out of the bag for somebody who will say it later. Then spend() it or release() it.
  reserve(job,mood,said,strict){
   const take=bagged.peek(job,mood,said,strict),bag=bags.get(keyOf(job,mood));
   if(take>=0){bag.left.splice(bag.left.indexOf(take),1);bag.planned.push(take)}
   return take;
  },
  // This planned take is being said now. The answer is the take to say: when the lines between were called off, the plan
  // may repeat the last one, or the words `heard` just before from somebody else. Then it goes back and another is drawn.
  spend(job,mood,take,heard){
   const bag=bags.get(keyOf(job,mood)),at=bag?bag.planned.indexOf(take):-1;
   if(!bag)return take;
   if(at>=0)bag.planned.splice(at,1);
   const all=lookup(job,mood),fresh=i=>i!==bag.last,other=i=>fresh(i)&&all[i]!==heard,any=ok=>all.some((_,i)=>ok(i));
   // With two lines both may be taken. The words everybody just heard are worse to repeat than this speaker's own last line.
   const apart=i=>all[i]!==heard,fits=any(other)?other:any(apart)?apart:fresh;
   if(!fits(take)&&any(fits)){
    if(at>=0)bag.left.unshift(take);
    if(!bag.left.some(fits))refill(bag,all);
    take=bag.left.splice(bag.left.findIndex(fits),1)[0];
   }
   bag.before=bag.last;
   return bag.last=take;
  },
  // The take spent last was called off before anybody heard it. It is the next one again, and the one before it counts as last.
  unsay(job,mood,take){
   const bag=bags.get(keyOf(job,mood));
   if(bag?.last===take){bag.last=bag.before;bag.left.unshift(take)}
  },
  // This planned take will not be said. It is the next one again.
  release(job,mood,take){
   const bag=bags.get(keyOf(job,mood)),at=bag?bag.planned.indexOf(take):-1;
   if(at>=0){bag.planned.splice(at,1);bag.left.unshift(take)}
  },
  // Draws a line and says it at once.
  next(job,mood,said,strict){
   const take=bagged.reserve(job,mood,said,strict);
   return take>=0?bagged.spend(job,mood,take):take;
  }
 };
 return bagged;
}
// One comic impact word per ultimate power.
export const impacts={
 bolt:["طراااخ!","ZAP!"],fire:["وووش!","WHOOSH!"],ice:["كراااك!","CRACK!"],wind:["فوووو!","SWOOSH!"],
 dark:["هوووم!","VOOM!"],quake:["دوووم!","BOOM!"],volcano:["بوووم!","KABOOM!"],gravity:["فلوووب!","WHOMP!"]
};
export const callGap=6; // seconds between two rounds of callouts

export const boastGap=8; // seconds between two teammates who announce their own ultimate
// The turn of each kind, in seconds: at least as long as its longest file. Nobody else starts before that. tests/v141.mjs measures the files.
export const talk={call:1.3,cheer:1.4,hype:2.05,ult:1.6,enter:1.85,low:1.35,fall:2.2};

// One or two teammates answer, the nearest first: [[teammate, earliest delay, take], ...]. Each still waits until nobody speaks. `jobs` are their heroes in that order.
// The second one is the nearest who can say something else. `pick` is the reserve() of a shuffler.
export function answers(jobs,random=Math.random,pick=(job,mood,said)=>linesOf(job,mood).findIndex(x=>!said.includes(x))){
 if(!jobs.length)return [];
 const first=pick(jobs[0],"call",[]),out=[[0,.35,first]],said=[lineOf(jobs[0],"call",first)];
 if(random()<.7)for(let i=1;i<jobs.length;i++){
  const take=pick(jobs[i],"call",said,true);
  if(take>=0){out.push([i,.78,take]);break}
 }
 return out;
}

// Up to three proud teammates, the nearest first: [[teammate, earliest delay], ...]. They too take turns.
export const praise=count=>[.15,.42,.69].slice(0,Math.max(0,count)).map((wait,i)=>[i,wait]);

// Mouth shapes: the two resonances, in Hz, that make a vowel.
const vowels={a:[800,1250],o:[500,900],e:[540,1850],i:[330,2250],u:[350,780]};
// The heroines. Their voices start above 200 Hz with a small bright mouth; every other hero stays under 180 Hz.
export const women=["mage","watar","roots","tide","tayf"];
// [pitch in Hz, mouth size, tone, seconds per syllable, vowels of the ultimate shout, of a callout, of a cheer, loudness trim,
//  second partial (times the pitch), its strength]
export const cast={
 warrior:[132,.94,"sawtooth",.2,"ea","e","eao",1.5,2,.2],ninja:[172,1,"triangle",.12,"ia","i","iei",1,3,.16],
 samurai:[122,.9,"sawtooth",.17,"eia","o","oea",1.5,1.5,.22],lancer:[148,.97,"sawtooth",.15,"ia","a","aea",1.5,2.5,.14],
 heavy:[88,.76,"sawtooth",.28,"uo","o","oua",1.5,3,.34],archer:[160,.98,"triangle",.14,"ie","e","iea",1.1,2,.3],
 dragon:[98,.8,"sawtooth",.26,"oa","a","aoa",1.6,1.5,.36],shadow:[108,.86,"square",.19,"ou","u","uoa",1,2,.12],
 gunner:[115,.84,"square",.16,"oo","e","eoa",1.1,4,.18],falcon:[178,.99,"sawtooth",.11,"iia","i","iai",1.2,3,.1],
 mirror:[140,.92,"triangle",.18,"ei","i","eie",1.2,2.76,.32],wameed:[166,.95,"square",.12,"ai","e","iao",.8,5,.14],
 madar:[154,.88,"sawtooth",.22,"oe","o","oie",1.4,1.25,.24],
 mage:[268,1.2,"triangle",.21,"ue","a","uie",.6,2,.24],watar:[244,1.18,"triangle",.24,"aoe","u","aeo",.8,1.5,.38],
 roots:[208,1.12,"triangle",.27,"ao","o","oae",1.1,2,.1],tide:[226,1.15,"sine",.23,"ua","e","uai",1.1,3,.2],
 tayf:[292,1.24,"square",.13,"ae","a","eai",.6,2,.16]
};
const moods={ult:{word:4,level:.3,rise:.16,stretch:2.3,bend:1.55},call:{word:5,level:.13,rise:0,stretch:1.5,bend:1.3},cheer:{word:6,level:.25,rise:.24,stretch:2,bend:1.4},hype:{word:6,level:.27,rise:.12,stretch:1.7,bend:1.5}};
// One shout as plain syllables: {at, time, tone, from, peak, to, mouth:[Hz,Hz], level, over, shine}.
// A hero played as the girl moves a deep voice up into the heroines' range and keeps its own character.
export function voiceNotes(job,mood,girl=false){
 const voice=cast[job]??cast.warrior,[pitch,size,tone,pace]=voice,{word,level,rise,stretch,bend}=moods[mood]??(mood.startsWith("ult-")?moods.ult:moods.call);
 const lift=girl&&!women.includes(job),base=lift?pitch*1.25+115:pitch,mouth=lift?Math.max(1.12,size*1.22):size,letters=[...voice[word]];
 let at=0;
 return letters.map((letter,i)=>{
  const time=pace*(i===letters.length-1?stretch:1),from=base*(1+rise*i);
  const note={at,time,tone,from,peak:from*bend,to:from*(mood==="cheer"?1.1:.8),mouth:vowels[letter].map(f=>f*mouth),level:level*voice[7]*(tone==="triangle"||tone==="sine"?1.5:1),over:voice[8],shine:voice[9]};
  at+=time*.86;return note;
 });
}
