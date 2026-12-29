// Where a worn piece sits on a weapon, and how far a player may resize or turn any worn piece.
// Display only: nothing here is read by hit range, collision or damage.
import {Qe as Group} from "./three-runtime.js";

// Every weapon is drawn along +Y with the hand at the origin. Ornaments are drawn around a
// sword guard, so each other silhouette says where its own guard is: [x, y, z, size].
export const weaponSeats={
 sword:[0,.02,0,1],katana:[0,.06,0,.95],star:[0,-.08,0,.72],staff:[0,1.18,0,.95],spear:[0,1.36,0,.95],
 axe:[0,.18,0,.9],bow:[0,-.2,0,.72],fists:[0,-.21,0,1.34],pike:[0,1.3,0,.95],bazooka:[-.23,.14,0,1.36],
 "sunset-lyre":[0,.68,0,.92],"twin-sun":[0,-.02,0,.85],"dragon-claws":[0,-.19,0,1.3],"eclipse-scythe":[0,.5,0,.95],
 "hook-dagger":[0,0,0,.76],"pulse-cannon":[0,.18,0,1.42],"living-branch":[0,.28,0,.92],"wave-lash":[0,.06,0,.8],
 "mirror-fan":[0,-.13,0,.8],"orbit-wheel":[0,-.12,0,.78]
};
// The drawn weapon inside a hand's socket. It carries its own tilt, so ornaments must live inside it.
export const weaponShape=grip=>grip?.children.find(child=>child.name!=="weapon-seat")??null;
export function weaponSeat(hero,hand){
 const grip=hero.rig.getObjectByName(hand)?.getObjectByName("chosen-weapon");
 if(!grip)return null;
 const shape=weaponShape(grip)??grip;
 let seat=shape.children.find(child=>child.name==="weapon-seat");
 if(!seat){
  const [x,y,z,size]=weaponSeats[shape.name]??weaponSeats.sword;
  seat=new Group();seat.name="weapon-seat";seat.position.set(x,y,z);seat.scale.setScalar(size);shape.add(seat);
 }
 return seat;
}

// Whole percent and whole degrees, so a save stays small and compares exactly.
// How far each kind of piece may lean and turn; `pivot` is the point that stays still, in the parent's own space.
export const fitSteps={size:5,tilt:5,turn:5};
export const plainFit=Object.freeze({size:100,tilt:0,turn:0});
export const fitRules={
 hat:{tilt:[-15,8],turn:45,pivot:[0,.6,0]},
 lens:{tilt:[-10,10],turn:10,pivot:[0,.4,.48]},
 mitt:{tilt:[-30,30],turn:90,pivot:[0,0,0]},
 blade:{tilt:[-25,25],turn:180,pivot:[0,.27,0]}
};
const within=(n,low,high)=>Number.isFinite(n)?Math.round(Math.min(high,Math.max(low,n))):0;
// Anything unreadable becomes the original placement. Strike effects are not worn, so they have no rule.
export function cleanFit(slot,raw){
 const rule=Object.hasOwn(fitRules,slot)&&fitRules[slot];
 if(!rule||!raw||typeof raw!=="object")return {...plainFit};
 return {size:Number.isFinite(raw.size)?within(raw.size,70,140):100,tilt:within(raw.tilt,...rule.tilt),turn:within(raw.turn,-rule.turn,rule.turn)};
}
export const isPlain=fit=>fit.size===100&&!fit.tilt&&!fit.turn;
// The adjustment lives in a parent of the piece. The per-frame sway writes to the piece itself,
// so it can never undo what the player chose.
export function seatFit(part,slot,fit,masked=false){
 let hold=part.parent;
 if(hold?.name!=="style-fit"){
  if(isPlain(fit)||!hold)return;
  const bone=hold;hold=new Group();hold.name="style-fit";bone.add(hold);hold.add(part);
 }
 const [x,y,z]=masked&&slot==="lens"?[0,.345,.86]:fitRules[slot].pivot,k=fit.size/100;
 // A small hat is narrower than the head, so it climbs and perches on the crown instead of sinking
 // in. A big one is raised just enough to keep its brim off the eyes.
 const perch=slot==="hat"?(k<1?(1-k)*(masked?1.4:.9):(k-1)*.5):0;
 hold.rotation.set(fit.tilt*Math.PI/180,fit.turn*Math.PI/180,0);
 hold.scale.setScalar(k);
 hold.position.set(-x*k,perch-y*k,-z*k).applyQuaternion(hold.quaternion);
 hold.position.x+=x;hold.position.y+=y;hold.position.z+=z;
}
export function unseat(part){
 const hold=part.parent;part.removeFromParent();
 if(hold?.name==="style-fit")hold.removeFromParent();
}
