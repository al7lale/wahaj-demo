// First person: the player looks through the hero's eyes, so a strike goes where the camera points.
// The camera stands at +yaw and looks back at the hero, which is the hero's own angle turned half round.
export const sight=Math.PI*.3;
export const lookAngle=yaw=>Math.atan2(-Math.sin(yaw),-Math.cos(yaw));
const turn=(from,to)=>Math.abs(Math.atan2(Math.sin(to-from),Math.cos(to-from)));
export const targetable=f=>f.alive&&f.team!=="ally"&&!(f.shields>0)&&!f.buried;
// The foe the player is looking at. Close to the middle of the view counts for more than close to the hero,
// and a foe touching the hero is seen a little wider. Nothing in view gives null.
export function inSight(foes,pos,range,yaw,half=sight){
 const look=lookAngle(yaw);let best=null,score=Infinity;
 for(const f of foes){
  if(!targetable(f))continue;
  const x=f.pos.x-pos.x,z=f.pos.z-pos.z,d=Math.hypot(x,z);
  if(d>=range)continue;
  const off=d<.05?0:turn(look,Math.atan2(x,z));
  if(off>half+Math.min(.4,(f.radius||.5)/Math.max(.6,d)))continue;
  const s=d*(1+2.2*off);
  if(s<score){score=s;best=f}
 }
 return best;
}
