import {R as Vec} from "./three-runtime.js";
// Every ground warning has one shape: a finite spot, a unit direction and plain numbers. Anything an
// emitter leaves out is filled in here, so no reader has to guess and no frame can fail on a gap.
const real=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const size=(value,fallback=0)=>Math.max(0,real(value,fallback));
const still={set(){},dispose(){}};
const drawn=v=>typeof v?.set==="function"&&typeof v?.dispose==="function";
const checked=new WeakSet();
let serial=0;
const whole=t=>checked.has(t)&&drawn(t.visual)&&(t.crossed===undefined||t.crossed instanceof Set)&&
  Number.isFinite(t.pos?.x+t.pos?.z+t.dir?.x+t.dir?.z+t.t+t.dur+t.radius+t.length+t.width+t.dmg+t.knock+t.delay)&&t.dur>0;
// Returns the finished warning, or null for one that cannot stand anywhere: not an object, no centre or no
// extent. Such a one never becomes an attack at the middle of the arena; it is marked done and swept away.
export function telegraph(t){
  if(!t||typeof t!=="object"||Array.isArray(t)||!Object.isExtensible(t))return null;
  if(whole(t))return t;
  if(t.kind!=="ring"&&t.kind!=="line")t.kind="circle";
  const placed=Number.isFinite(t.pos?.x)&&Number.isFinite(t.pos?.z);
  t.pos=new Vec(real(t.pos?.x),0,real(t.pos?.z));
  const x=real(t.dir?.x),z=real(t.dir?.z),length=Math.hypot(x,z);
  // A warning with no direction of its own faces forward. Circles and rings never read it.
  t.dir=length>1e-6?new Vec(x/length,0,z/length):new Vec(0,0,1);
  t.t=size(t.t);t.dur=Math.max(.05,real(t.dur,.8));t.delay=size(t.delay);
  t.radius=size(t.radius);t.length=size(t.length);t.width=size(t.width);
  t.dmg=real(t.dmg);t.knock=real(t.knock);
  t.done=!!t.done;t.hit=!!t.hit;
  if(!drawn(t.visual)){clearWarning(t);t.visual=still}
  if(t.crossed!==undefined&&!(t.crossed instanceof Set))t.crossed=new Set();
  // Two warnings of one attacker may share a spot and a shape. The number tells them apart on a joined screen.
  if(!checked.has(t)){t.id=++serial;checked.add(t)}
  if(!placed||!(t.kind==="line"?t.length>0&&t.width>0:t.radius>0)){
    t.done=true;clearWarning(t);t.visual=still;return null;
  }
  return t;
}
// Take a warning's drawing off the floor, whatever state it is in.
export function clearWarning(t){
  if(typeof t?.visual?.dispose==="function")t.visual.dispose();
}
// Drop unusable entries in place, before anything reads the list.
export function sweepWarnings(list){
  let kept=0;
  for(const t of list){
    if(telegraph(t))list[kept++]=t;
    else clearWarning(t);
  }
  list.length=kept;
  return list;
}
// The compact row a joined screen receives. A broken row is dropped, never drawn.
export function readWarning(row){
  if(!Array.isArray(row))return null;
  const [owner,kind,center,dir,radius,length,width,progress,id]=row;
  if(!Array.isArray(center)||!center.slice(0,2).every(Number.isFinite)||center.length<2)return null;
  const x=real(dir?.[0]),z=real(dir?.[1]);
  return [owner,kind,center,x||z?[x,z]:[0,1],size(radius),size(length),size(width),Math.min(1,size(progress)),
    Number.isSafeInteger(id)&&id>0?id:null];
}

// The travelling wave hurts this far on both sides of its bright front.
export const ringReach=.74;
export const ringBand=front=>[Math.max(0,front-ringReach),front+ringReach];
export const ringFront=(fraction,radius)=>Math.max(.35,Math.min(1,fraction)*radius);

// An advisory HUD cue. Damage and invulnerability remain in Wx.resolveSnap.
// Read the same primitive shapes on the host and on interpolated replicas.
function urgency(hero,kind,x,z,dx,dz,radius,length,width,fraction){
  const a=hero.pos.x-x,b=hero.pos.z-z;
  const distance=Math.hypot(a,b);
  if(kind==="ring"){
    // The moving band is dangerous before the timer reaches its end, on its near and its far side.
    const gap=distance-ringFront(fraction,radius);
    return distance<radius+ringReach && gap>-ringReach && gap<ringReach+3 ? Math.min(1,1-Math.max(0,gap-ringReach)/3) : -1;
  }
  if(kind==="circle")return distance<=radius+hero.radius*.42 ? fraction : -1;
  if(kind==="line"){
    const along=a*dx+b*dz;
    if(along>=-.35 && along<=length+.35 && Math.abs(b*dx-a*dz)<width*.5+hero.radius*.5)return fraction;
    if(radius>0 && Math.hypot(a-dx*length,b-dz*length)<=radius+hero.radius*.3)return fraction;
  }
  return -1;
}
export function dangerLevel(game,hero){
  if(!hero?.alive || game.phase==="celebrate")return -1;
  let level=-1;
  if(game.party?.incoming){
    for(const row of game.party.incoming){
      const clean=readWarning(row);if(!clean)continue;
      const [,kind,center,dir,r,l,w,f]=clean;
      level=Math.max(level,urgency(hero,kind,center[0],center[1],dir[0],dir[1],r,l,w,f));
    }
  }else{
    for(const raw of game.telegraphs){
      const t=telegraph(raw);
      if(!t || t.done || t.hit || t.crossed?.has(hero) || t.dmg<=0)continue;
      level=Math.max(level,urgency(hero,t.kind,t.pos.x,t.pos.z,t.dir.x,t.dir.z,
        t.radius,t.length,t.width,t.t/t.dur));
    }
  }
  return Number.isFinite(level)?Math.min(level,1):-1;
}
