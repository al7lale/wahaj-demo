// First person: the player looks through the hero's eyes, so a strike goes where the camera points.
// The camera stands at +yaw and looks back at the hero, which is the hero's own angle turned half round.
export const sight=Math.PI*.3;
// Half of what the screen really shows from side to side. A tall phone sees far less than a wide monitor.
export const halfView=(fov,aspect)=>Math.atan(Math.tan(fov*Math.PI/360)*aspect);
export const lookAngle=yaw=>Math.atan2(-Math.sin(yaw),-Math.cos(yaw));
const turn=(from,to)=>Math.abs(Math.atan2(Math.sin(to-from),Math.cos(to-from)));
export const targetable=f=>f.alive&&f.team!=="ally"&&!(f.shields>0)&&!f.buried;
// The foe the player is looking at. Close to the middle of the view counts for more than close to the hero,
// and a foe touching the hero is seen a little wider. Nothing in view gives null.
export function inSight(foes,pos,range,yaw,half=sight){
 const look=lookAngle(yaw);let best=null,score=Infinity;
 for(const f of foes){
  if(!targetable(f))continue;
  const d=Math.hypot(f.pos.x-pos.x,f.pos.z-pos.z);
  if(d>=range)continue;
  const off=offCentre(f,pos,d,look);
  if(!within(f,d,off,half))continue;
  const s=d*(1+2.2*off);
  if(s<score){score=s;best=f}
 }
 return best;
}
const offCentre=(f,pos,d,look)=>d<.05?0:turn(look,Math.atan2(f.pos.x-pos.x,f.pos.z-pos.z));
const within=(f,d,off,half)=>off<=half+Math.min(.4,(f.radius||.5)/Math.max(.6,d));
// Whether any part of this foe is in the view.
export function onScreen(f,pos,yaw,half=sight){
 const d=Math.hypot(f.pos.x-pos.x,f.pos.z-pos.z);
 return within(f,d,offCentre(f,pos,d,lookAngle(yaw)),half);
}
