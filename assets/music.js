// Which theme is playing, and the one hyped boss theme. Procedural Web Audio only.
// Notes are short and scheduled a moment ahead, so a theme never owns an endless oscillator.
// Each theme has its own gain, which is what makes the switch a crossfade and keeps two themes from fighting.

import {bossRound} from "./rounds.js";

// Every boss fight has the theme. A milestone round (every 5th) has it from its first monster.
// Challenge rounds decide for themselves which of their rounds carry a boss.
export function trackFor(game){
 if(!game||game.mode!=="playing")return "";
 if(game.phase==="boss")return "boss";
 if(game.phase!=="hunt"||game.training||game.dawn||game.story)return "round";
 if(game.tower)return "boss";
 if(game.trial)return game.trial.power&&bossRound(game.wave)?"boss":"round";
 return game.wave>0&&game.wave%5===0?"boss":"round";
}

// 150 beats a minute, four steps to a beat, eight bars, then it comes round again.
export const bossStep=.1,bossLength=128;
const root=73.42; // D, on the same Hijaz scale as the round music, so the switch never sounds wrong
const semis=n=>root*2**(n/12);
const bars=[0,0,1,0,-4,-2,1,0];
const gallop=[1,0,1,1, 1,0,1,1, 1,0,1,1, 1,1,1,1];
// Semitones above the root two octaves up. null is a rest.
const hook=[
 [12,null,null,12,null,null,13,null,16,null,null,13,null,12,null,null],
 [12,null,null,12,null,null,13,null,19,null,16,null,13,null,12,null],
 [13,null,null,13,null,null,16,null,20,null,null,16,null,13,null,null],
 [12,null,16,null,19,null,16,null,24,null,null,null,19,null,16,null],
 [20,null,null,20,null,null,19,null,16,null,null,19,null,20,null,null],
 [22,null,null,22,null,null,20,null,19,null,22,null,20,null,19,null],
 [25,null,null,25,null,24,null,22,20,null,19,null,16,null,13,null],
 [24,null,24,24,null,24,null,24,24,24,24,24,25,null,28,null]
];
// One step as plain notes: [voice, seconds, from Hz, to Hz, level]. Voices: a wave name, or "noise".
export function bossNotes(step){
 const at=((step%bossLength)+bossLength)%bossLength,bar=at>>4,i=at&15,out=[],base=bars[bar];
 if(i%4===0)out.push(["sine",.16,168,46,.3]);
 if(i===4||i===12)out.push(["noise",.14,2100,900,.15],["triangle",.09,240,150,.09]);
 if(i%4===2)out.push(["noise",.045,7600,5200,.05]);
 if(gallop[i]){const f=semis(base+(i===14?12:0));out.push(["sawtooth",.1,f,f*.995,.085],["square",.075,f*2,f*2,.026])}
 const note=hook[bar][i];
 if(note!==null){const f=semis(note+12);out.push(["square",.17,f,f,.034],["sawtooth",.2,f*1.006,f*1.003,.03])}
 // A brass stab opens every bar.
 if(i===0)for(const n of [12,19,24])out.push(["sawtooth",.32,semis(base+n),semis(base+n)*.997,.032]);
 // The last bar rolls into the next round of the loop.
 if(bar===7&&i>=8)out.push(["noise",.07,1500+i*130,900,.05+.008*i]);
 return out;
}
// Played once, when the theme takes over.
export const bossSting=[["sine",.7,196,37,.34,0],["noise",.5,500,6200,.12,0],["sawtooth",.55,146.8,220,.07,0],["sawtooth",.55,220,311.1,.055,0]];

// While somebody speaks, the music steps back and then returns. Overlapping voices share one dip.
export const ducked=.38;
export function ducker(gain){
 let until=0;
 const dip=(from,to)=>{
  if(from>=until)until=0;
  until=Math.max(until,to);
  gain.cancelScheduledValues(from);
  gain.setTargetAtTime(ducked,from,.035);
  gain.setTargetAtTime(1,until,.18);
 };
 // Every voice was cut short, so the music may return at once.
 dip.release=at=>{until=0;gain.cancelScheduledValues(at);gain.setTargetAtTime(1,at,.18)};
 return dip;
}

// The way out for everything that sounds inside a fight. Holding it silences what plays and what is already
// scheduled. Letting go opens a fresh gain, so the tail of an old roar never comes back after the pause.
// kit: {now(), bus() -> a connected gain}
export function pausable(kit){
 let bus=null,held=false;
 return {
  get held(){return held},
  out(){if(!bus){bus=kit.bus();bus.gain.value=held?0:1}return bus},
  hold(on){
   if(on===held)return;
   held=on;if(!bus)return;
   if(on){const now=kit.now();bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(0,now,.012)}
   else{bus.disconnect();bus=null}
  }
 };
}

const ahead=.12;
// Every source sent to a theme's gain is kept here until it ends, so a theme can be cut mid-note.
export function hold(bus,source,output){
 const voices=bus.voices??=new Set(),voice={source,output};voices.add(voice);
 source.onended=()=>{voices.delete(voice);output.disconnect()};
}
// Stop once the short fade is over.
function release(bus,at){
 for(const {source} of bus.voices??[])source.stop(at);
}
// Stop right now, because the gain is about to open again.
function cut(bus,now){
 for(const {source,output} of bus.voices??[]){source.onended=null;source.stop(now);source.disconnect();output.disconnect()}
 bus.voices?.clear();
}
// kit: {now(), bus(), play(note, delay, gain), round(delay, gain) -> seconds until its next step}
export function conductor(kit){
 const buses={};let track="",next=0,step=0;
 const fade=(name,level,time)=>{
  const g=(buses[name]??=kit.bus()).gain,now=kit.now();
  g.cancelScheduledValues(now);g.setTargetAtTime(level,now,time);
 };
 return {
  get track(){return track},
  // Sources still connected, over every theme.
  get voices(){return Object.values(buses).reduce((n,bus)=>n+(bus.voices?.size??0),0)},
  // Pause, mute, leaving the arena or switching music off. Nothing new is scheduled until play().
  // A theme that was still fading out stops with the current one.
  hush(){
   if(!track)return;
   const now=kit.now();
   for(const name of Object.keys(buses)){fade(name,0,.012);release(buses[name],now+.06)}
   track="";step=0;
  },
  play(want){
   const now=kit.now();
   if(!want)return this.hush();
   if(want!==track){
    const from=track;
    if(from)fade(from,0,.12);
    track=want;step=0;next=now+(from?.06:.02);
    if(buses[want])cut(buses[want],now);
    fade(want,1,from?.07:.02);
    if(want==="boss")for(const [voice,time,a,b,level,delay] of bossSting)kit.play([voice,time,a,b,level],next-now+delay,buses.boss);
   }
   // After a stall, start from now instead of rushing through the missed steps.
   if(next<now)next=now;
   while(next<now+ahead){
    if(track==="boss"){for(const note of bossNotes(step))kit.play(note,next-now,buses.boss);next+=bossStep}
    else next+=kit.round(step,next-now,buses[track]);
    step++;
   }
  }
 };
}
