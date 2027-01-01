// A preview of a richer look and sound, for the owner to judge. It is off unless the address says ?polish=1, and then
// nothing here touches the rules, the numbers of the fight, the characters or the layout.
// It only turns values the shaders already read, lends the one spare lamp to heavy blows, and adds a few sparks to the
// pool that is drawn anyway. So there is no new program, no new pass and no new draw call.
import {ie as Color} from "./three-runtime.js";

export const polished=new URLSearchParams(globalThis.location?.search||"").get("polish")==="1";

// Share of each light of a realm. The key grows and the even light that flattens a body steps back. The lamp behind stays
// as it is: made stronger, it grazes the floor and lifts the dark ground. The fighters get their edge from the shader instead.
export const rig={key:1.25,rim:1,fill:1,hemi:.7,ambient:.6};
export const look={
  edge:2.5,        // the outline that lifts a fighter off a dark floor
  mirror:.82,      // the painted studio around the arena: less of it, or the dark ground turns to haze
  floor:.66,       // the busy tiles step back, so that whoever stands on them comes forward
  ground:.78,      // and the plain ground around them stays as deep as before under the stronger key
};
export const lights=(table,on=polished)=>on?{...table,sun:table.sun*rig.key,rim:table.rim*rig.rim,warm:table.warm*rig.fill,hemi:table.hemi*rig.hemi,amb:table.amb*rig.ambient}:table;

// ---- hits
// The spare point lamp flashes where a heavy blow lands and is gone in a fifth of a second.
// It rests after every flash: at most two and a half a second, however fast the blows come, which is gentle on the eyes.
const glow={x:0,y:0,z:0,left:0,life:.2,rest:0,color:new Color()};
export function flashAt(pos,tint){if(glow.rest>0)return;glow.rest=.4;glow.x=pos.x;glow.y=pos.y+1.1;glow.z=pos.z;glow.color.copy(tint);glow.left=glow.life}
// Returns false when there is nothing to show, so the lamp stays with the skill that had it.
export function lendLamp(lamp,dt){
  glow.rest-=dt;
  if(glow.left<=0)return false;
  const k=glow.left/glow.life;glow.left-=dt;
  lamp.position.set(glow.x,glow.y,glow.z);lamp.color.copy(glow.color);lamp.distance=5.5;lamp.intensity=15*k*k;
  return true;
}
// Own dice: the fight must roll the same numbers with and without the preview.
let dice=41;
const roll=()=>((dice=Math.imul(1664525,dice)+1013904223>>>0)/4294967296);
const pale=new Color("#fff3d0");
// Embers that fly out with the blow, fall and die on the floor. They live a little longer than the sparks of today.
export function embersOf(pool,pos,angle,tint,heavy){
  const count=heavy?9:3;
  for(let i=0;i<count;i++){
    const a=angle+(roll()-.5)*(heavy?2.6:1.5),v=(heavy?4.6:3.4)*(.5+roll()*.8);
    pool.emit(pos.x,pos.y+.8+roll()*.5,pos.z,Math.sin(a)*v,1.6+roll()*2.6,Math.cos(a)*v,.38+roll()*.3,11,1.1,.1+roll()*.1,2,i%3?tint:pale,roll()*6.283);
  }
}

// ---- sound
// A heavy blow gets a body under its click, and one short, dark reflection, so the arena sounds like a place.
export function weigh(tone,heavy){tone(heavy?.2:.085,heavy?118:170,heavy?44:82,"sine",heavy?.17:.06,.004)}
export function room(audio,from,to){
  const late=audio.createDelay(.2),dark=audio.createBiquadFilter(),level=audio.createGain();
  late.delayTime.value=.068;dark.type="lowpass";dark.frequency.value=1500;level.gain.value=.17;
  from.connect(late);late.connect(dark);dark.connect(level);level.connect(to);
}
