// Who shouts what, and how each hero sounds. No page and no audio context here, so all of it can be tested alone.
// game.js plays the notes with Web Audio.

// Short team callouts: [Arabic, English].
export const calls=[["كفو!","NICE!"],["يلا!","LET'S GO!"],["ولّعها!","ON FIRE!"],["روعة!","AWESOME!"]];
// Said to a player who beat a boss, by every teammate still standing.
export const cheers=[["وحش!","BEAST!"],["بطل!","CHAMPION!"],["كفو عليك!","LEGEND!"],["زعيم!","BOSS!"]];
// One comic impact word per ultimate power.
export const impacts={
 bolt:["طراااخ!","ZAP!"],fire:["وووش!","WHOOSH!"],ice:["كراااك!","CRACK!"],wind:["فوووو!","SWOOSH!"],
 dark:["هوووم!","VOOM!"],quake:["دوووم!","BOOM!"],volcano:["بوووم!","KABOOM!"],gravity:["فلوووب!","WHOMP!"]
};
export const callGap=6; // seconds between two rounds of callouts

// One or two teammates answer, the nearest first, each with a different line: [[teammate, line, delay], ...].
export function answers(count,random=Math.random){
 if(!(count>0))return [];
 const pick=()=>Math.min(calls.length-1,Math.floor(random()*calls.length));
 const first=pick(),out=[[0,first,.35]];
 if(count>1&&random()<.7)out.push([1,(first+1+Math.floor(random()*(calls.length-1)))%calls.length,.78]);
 return out;
}

// Up to three proud teammates, never two with the same line: [[teammate, line, delay], ...].
export function praise(count,random=Math.random){
 const first=Math.min(cheers.length-1,Math.floor(random()*cheers.length));
 return [.15,.42,.69].slice(0,Math.max(0,count)).map((wait,i)=>[i,(first+i)%cheers.length,wait]);
}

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
const moods={ult:{word:4,level:.3,rise:.16,stretch:2.3,bend:1.55},call:{word:5,level:.13,rise:0,stretch:1.5,bend:1.3},cheer:{word:6,level:.25,rise:.24,stretch:2,bend:1.4}};
// One shout as plain syllables: {at, time, tone, from, peak, to, mouth:[Hz,Hz], level, over, shine}.
// A hero played as the girl moves a deep voice up into the heroines' range and keeps its own character.
export function voiceNotes(job,mood,girl=false){
 const voice=cast[job]??cast.warrior,[pitch,size,tone,pace]=voice,{word,level,rise,stretch,bend}=moods[mood];
 const lift=girl&&!women.includes(job),base=lift?pitch*1.25+115:pitch,mouth=lift?Math.max(1.12,size*1.22):size,letters=[...voice[word]];
 let at=0;
 return letters.map((letter,i)=>{
  const time=pace*(i===letters.length-1?stretch:1),from=base*(1+rise*i);
  const note={at,time,tone,from,peak:from*bend,to:from*(mood==="cheer"?1.1:.8),mouth:vowels[letter].map(f=>f*mouth),level:level*voice[7]*(tone==="triangle"||tone==="sine"?1.5:1),over:voice[8],shine:voice[9]};
  at+=time*.86;return note;
 });
}
