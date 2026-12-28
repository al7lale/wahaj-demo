// A different warning sound for every kind of heavy boss attack, all drawn with Web Audio.
// tone: ["tone",seconds,from,to,wave,level,delay]   noise: ["noise",seconds,from,to,q,level,filter,delay]
export const cues={
 // Two steel scrapes: a straight cut.
 cleave:[["tone",.13,980,1480,"triangle",.09,0],["tone",.16,1240,1860,"triangle",.085,.12],["noise",.22,2600,5200,1.6,.09,"highpass",.04]],
 // A rising whoop: something is going up and will land.
 leap:[["tone",.42,170,760,"triangle",.13,0],["tone",.3,340,1180,"sine",.07,.1],["noise",.34,300,1500,.9,.09,"bandpass",.04]],
 // A deep drum answered by an echo: a wave along the ground.
 ring:[["tone",.3,128,54,"sine",.26,0],["tone",.3,118,50,"sine",.18,.24],["noise",.42,220,900,.8,.1,"lowpass",.08]],
 // Three quick glassy notes climbing: bolts are being charged.
 cast:[["tone",.11,660,700,"square",.04,0],["tone",.11,880,930,"square",.04,.1],["tone",.2,1175,1290,"square",.045,.2],["noise",.32,1400,4200,1.8,.05,"bandpass",.02]],
 // A bell with a shaky partial: seals light up under your feet.
 seals:[["tone",.5,523,519,"sine",.11,0],["tone",.45,784,770,"sine",.07,.05],["tone",.22,415,622,"triangle",.07,.26]],
 // Masters: a marked disc, and a marked line.
 area:[["tone",.12,392,560,"triangle",.1,0],["tone",.17,587,840,"triangle",.09,.1]],
 line:[["tone",.09,1046,1046,"triangle",.085,0],["tone",.14,1046,1568,"triangle",.09,.12]],
 // The last 15%: an alarm in two falling steps over a growl.
 rage:[["tone",.62,96,44,"sawtooth",.14,0],["noise",.55,420,1700,.8,.16,"bandpass",0],
  ["tone",.17,622,466,"square",.055,.05],["tone",.17,622,466,"square",.055,.27],["tone",.34,740,392,"square",.06,.49]]
};
// Each boss speaks in its own pitch. It stays the same for the whole fight.
const pitches=[.84,1.12,1,1.26,1.18,.92,1.34,.76];
export const pitchOf=b=>pitches[(Number.isInteger(b?.originBoss)?b.originBoss:b?.master??2)%pitches.length];
// `out` holds the two procedural players and `ready`. Sound may never break a fight: any failure is silence.
export function playCue(kind,pitch,out){
 const list=Object.hasOwn(cues,kind)?cues[kind]:null;
 if(!list)return false;
 try{
  if(!out.ready())return false;
  for(const [type,time,from,to,...rest] of list){
   if(type==="tone")out.tone(time,from*pitch,to*pitch,...rest);
   else{const [q,level,filter,delay]=rest;out.noise(time,from,to,q,level,filter,delay)}
  }
  return true;
 }catch{return false}
}
