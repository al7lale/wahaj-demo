import {forge,fitHeadgear} from "./insignia.js";
import {weaponSeat,weaponShape,cleanFit,isPlain,plainFit,seatFit,unseat} from "./seats.js";
import {dyeScythe} from "./arts.js";
import {We as Standard,ne as Mesh,ie as Color,at as DoubleSide,De as Basic} from "./three-runtime.js";
import {lit} from "./radiance.js";
import {dressCosmetics} from "./cosmetic-art.js";
import {dressStyleSets} from "./style-set-art.js";
import {wornStyleSets} from "./style-sets.js";
import {tr} from "./locale.js";

// Stable identifiers. Purchased once per profile, mixed independently on every hero.
export const ranges={
  hat:tr("قبعات"),lens:tr("نظارات"),mitt:tr("قفازات"),
  blade:tr("أسلحة"),flash:tr("ضربات")
};
export const catalog=[
  ["hat","summit","قبعة الرحالة","Wayfarer",25,"#753c25","#ffce67"],
  ["hat","sail","ربان الغروب","Sunset captain",85,"#792648","#ff9d51"],
  ["hat","hare","أرنب القمر","Moon hare",100,"#47337d","#ff99f0"],
  ["hat","spire","تاج الأقطاب","Glacier crown",155,"#165788","#7dfdf4"],
  ["lens","aviator","شمس الصحراء","Sun shades",35,"#131033","#ffbd70"],
  ["lens","prism","عدسة الطيف","Spectral visor",70,"#0a3551","#26ffee"],
  ["lens","star","نجم الحفل","Starburst",95,"#671545","#ff7db8"],
  ["lens","scope","عين الفلكي","Astral monocle",110,"#202070","#d3a0ff"],
  ["mitt","talon","مخالب الجمر","Ember claws",50,"#782031","#ff8123"],
  ["mitt","frost","قبضة البَرَد","Frost fists",80,"#1b528d","#88f2ff"],
  ["mitt","thorn","سوار الشوك","Briar cuffs",120,"#144829","#a4ff60"],
  ["mitt","wing","ريشة العُقاب","Eagle wings",155,"#4b285c","#ffdf84"],
  ["blade","fin","زعانف البحر","Reef fins",60,"#0f3057","#45efff"],
  ["blade","rose","زهرة اللهب","Flame rose",95,"#530c27","#ff5073"],
  ["blade","fang","أنياب الليل","Dusk fangs",135,"#381954","#c377ff"],
  ["blade","sun","شمس ذهبية","Sun forge",175,"#70420b","#ffdc67"],
  ["flash","ripple","تموج الفيروز","Turquoise ripples",60,"#089989","#48ffde"],
  ["flash","nova","شرر البركان","Volcanic sparks",95,"#d43013","#ff8f36"],
  ["flash","cross","قطع أرجواني","Orchid cross",125,"#8529cb","#e090ff"],
  ["flash","comet","شهاب الفجر","Dawn comet",150,"#bd7b07","#fff36a"]
].map(([slot,id,ar,en,coins,base,trim],style)=>({slot,id,ar,en,coins,base,trim,style:style%4}));
const index=new Map(catalog.map(item=>[item.id,item]));
export function worn(state,job,slot){
 const id=state.styles?.[job]?.[slot];
 return state.unlockStyle?.[id]===true && index.get(id)?.slot===slot?id:"";
}
export function customize(state,job,slot,id,price){
 if(!Object.hasOwn(ranges,slot)||typeof id!=="string")return false;
 const item=index.get(id);
 if(id!==""&&item?.slot!==slot)return false;
 if(id&&state.unlockStyle?.[id]!==true){
   if(item.coins!==price||!Number.isSafeInteger(state.coins)||state.coins<price)return false;
   state.coins-=price;
   state.unlockStyle={...state.unlockStyle,[id]:true};
 }
 state.styles={...state.styles,[job]:{...state.styles?.[job],[slot]:id}};
 return true;
}

// How this hero wears one piece: size in percent, tilt and turn in degrees. Only looks change.
export const wearable=id=>{const item=index.get(id);return !!item&&item.slot!=="flash"};
export const fitOf=(state,job,id)=>wearable(id)?cleanFit(index.get(id).slot,Object.hasOwn(state.fits||{},job)?state.fits[job][id]:null):{...plainFit};
export function tidyFits(raw,jobs){
 const kept={};
 if(raw&&typeof raw==="object")for(const job of Object.keys(raw)){
  if(!Object.hasOwn(jobs,job)||!raw[job]||typeof raw[job]!=="object")continue;
  for(const id of Object.keys(raw[job])){
   if(!wearable(id))continue;
   const fit=cleanFit(index.get(id).slot,raw[job][id]);
   if(!isPlain(fit))(kept[job]??={})[id]=fit;
  }
 }
 return kept;
}
// `raw` null puts the piece back where it was made to sit.
export function setFit(state,job,id,raw){
 if(!wearable(id))return false;
 const mine={...state.fits?.[job]},fit=cleanFit(index.get(id).slot,raw);
 if(isPlain(fit))delete mine[id];else mine[id]=fit;
 state.fits={...state.fits,[job]:mine};
 if(!Object.keys(mine).length)delete state.fits[job];
 return true;
}
// Move a piece that is already on the hero, without building the hero again.
export function refit(hero,id,fit){
 const item=index.get(id);
 if(wearable(id))for(const part of hero.finishing||[])if(part.name==="style-"+id)seatFit(part,item.slot,cleanFit(item.slot,fit),hero.job==="shadow");
}

const meshes=new Map(),gold=0xffd879,white=0xfcfeff;
// Every hero shares one skull: 0.54 half-width, eyes at (±0.2, 0.4), brow at z 0.48, crown at y 1.05.
// The hooded shadow hero has only two lights for eyes. The frames go around them, open, with a coloured lip instead of a pane.
const frames={
  face:{x:.212,y:.375,z:.55,r:.182,turn:.2,ear:[.565,.45,.04],hinge:.02},
  mask:{x:.31,y:.345,z:.875,r:.262,turn:.32,ear:[.87,.5,.16],hinge:.0}
};
export function shapeOf(item,frame="face"){
 const key=item.slot==="lens"?item.id+"/"+frame:item.id;
 if(meshes.has(key))return meshes.get(key);
 const {lathe,jewel,sun,quad,finish}=forge();
 const {slot,base,trim,style:i}=item;
 const sides=[-1,1];
 if(slot==="hat"){
   if(i===0){
     lathe(0,0,0,1,[[.64,.77,base],[.71,1.44,trim],[.82,1.44,base],[1.52,.21,base],[1.6,0,gold]],16);
     lathe(0,1.02,0,1,[[0,1.09,gold],[.03,1.1,trim],[.13,.96,trim],[.16,.9,gold]],16);
     jewel(0,1.1,1.04,.1,.15,.07,trim);
   }else if(i===1){
     lathe(0,.68,0,1,[[0,.89,base],[.46,1.08,base],[.68,.6,base],[.71,0,trim]],10);
     for(const d of sides){
       quad([0,.62,1.07],[d*1.47,.84,.24],[d*1.53,1.39,.12],[0,1.14,1.13],base);
       quad([0,1.17,1.14],[d*1.53,1.42,.14],[d*1.53,1.52,.13],[0,1.26,1.13],gold);
     }
     sun(0,.98,1.15,.33,6,trim);
   }else if(i===2){
     lathe(0,.68,0,1,[[0,.9,trim],[.23,.96,base],[.64,.73,base],[.88,0,trim]],14);
     for(const d of sides){
       lathe(d*.42,1.16,0,.65,[[0,.16,base],[.76,.315,white,d*.17],[1.18,.17,white,d*.28],[1.27,0,white,d*.31]],8);
       jewel(d*.596,1.9,.176,.149,.43,.05,trim);
     }
   }else{
     // Icicles grow upwards from the band, so nothing hangs over the eyes.
     lathe(0,.65,0,1,[[0,.9,gold],[.07,.95,gold],[.24,.98,base],[.3,.93,trim],[.3,.82,base],[.02,.8,base]],16);
     for(let a=0;a<12;a++){
       const t=a*Math.PI/6,tall=a%2?.36:a===0?.86:.62,x=.9*Math.sin(t),z=.9*Math.cos(t);
       lathe(x,.86,z,1,[[0,.13,base],[tall*.4,.16,a%2?base:trim,x*.05],[tall,0,white,x*.12]],5);
     }
     jewel(0,.83,.97,.13,.17,.09,trim);
   }
 }else if(slot==="lens"){
   const f=frames[frame],cos=Math.cos(f.turn),sin=Math.sin(f.turn);
   // Each lens turns outwards with the cheek. Local (u,v) in the lens plane, w towards the viewer.
   const at=(d,u,v,w=0)=>[d*(f.x+u*cos+w*sin),f.y+v,f.z-u*sin+w*cos];
   const n=[14,4,5,16][i],spin=[0,Math.PI/4,.31,0][i];
   const outline=(k,s)=>{
     const a=spin+2*Math.PI*k/n,c=Math.cos(a),q=Math.sin(a);
     if(i===0)return [c*f.r*1.06*s,(q*(q<0?1:.8))*f.r*s];            // aviator drop
     if(i===1)return [Math.sign(c)*f.r*1.16*s,Math.sign(q)*f.r*.62*s];  // straight visor pane
     return [c*f.r*(i===2?1.16:1.08)*s,q*f.r*(i===2?1.16:1.08)*s];
   };
   const pane=(d,s,w,color,star)=>{
     for(let k=0;k<n;k++){
       const [u,v]=outline(k,s),[u2,v2]=outline(k+1,s);
       if(star){
         const a=spin+2*Math.PI*(k+.5)/n,r=f.r*s*.72;
         const m=at(d,Math.cos(a)*r,Math.sin(a)*r,w);
         quad(at(d,u,v,w),m,at(d,0,0,w+.012),at(d,0,0,w+.012),color);
         quad(m,at(d,u2,v2,w),at(d,0,0,w+.012),at(d,0,0,w+.012),color);
       }else quad(at(d,u,v,w),at(d,u2,v2,w),at(d,0,0,w+.014),at(d,0,0,w+.014),color);
     }
   };
   for(const d of sides){
     if(i===3&&d<0)continue;
     // Solid rim: front face, then a side wall back to the cheek so the frame has thickness.
     for(let k=0;k<n;k++){
       const [u,v]=outline(k,1),[u2,v2]=outline(k+1,1);
       quad(at(d,u,v),at(d,u2,v2),at(d,u2,v2,-.035),at(d,u,v,-.035),gold);
     }
     if(frame==="mask"){
       for(let k=0;k<n;k++)for(const [out,low,w,tint] of [[1.07,.96,.004,gold],[.96,.88,.002,trim]]){
         const p=j=>outline(k+j,out),q=j=>outline(k+j,low);
         quad(at(d,...p(0),w),at(d,...p(1),w),at(d,...q(1),w),at(d,...q(0),w),tint);
       }
       // The star keeps its five points, outside the rim.
       if(i===2)for(let k=0;k<n;k++){const [u,v]=outline(k,1.02),[u1,v1]=outline(k-.34,.98),[u2,v2]=outline(k+.34,.98),tip=at(d,u*1.3,v*1.3,.002);quad(at(d,u1,v1,.002),at(d,u,v,.02),tip,tip,trim);quad(at(d,u,v,.02),at(d,u2,v2,.002),tip,tip,trim)}
     }else{
       pane(d,1,0,trim,i===2);pane(d,i===2?.74:.8,.012,base,i===2);
       jewel(...at(d,-.055,.055,.03),.03,.022,.008,white);
     }
     if(i===3)continue;
     const side=outline(0,1)[0]*(i===1?1:.94);
     const [hx,hy,hz]=at(d,side,.045,-.02),[ex,ey,ez]=f.ear;
     // Arm from the hinge to behind the ear, then a short hook. It stays outside the hair line.
     quad([hx,hy-.02,hz],[hx,hy+.02,hz],[d*ex,ey+.018,ez],[d*ex,ey-.018,ez],gold);
     quad([d*ex,ey+.018,ez],[d*ex,ey-.018,ez],[d*(ex-.02),ey-.12,ez-.1],[d*(ex-.02),ey-.08,ez-.12],gold);
   }
   if(i<3){
     const [bx,,bz]=at(1,-f.r*(i===1?1.1:.98),0),y=f.y+(i===1?.02:.045);
     quad([-bx,y-.018,bz],[0,y-.004,bz+.022],[0,y+.03,bz+.022],[-bx,y+.02,bz],gold);
     quad([0,y-.004,bz+.022],[bx,y-.018,bz],[bx,y+.02,bz],[0,y+.03,bz+.022],gold);
   }else{
     // Fine chain from the monocle to the collar.
     for(let k=0;k<6;k++){const q=k/5,p=at(1,f.r*.7+q*.09,-f.r*.85-q*.3,-.01-q*.03);jewel(...p,.016,.026,.016,gold)}
   }
 }else if(slot==="mitt"){
   lathe(0,0,0,1,[[-.2,.06,trim],[-.134,.195,base],[.01,.215,base],[.09,.195,trim],[.14,.206,gold],[.2,.14,base]],9);
   for(let a=0;a<5;a++){
     const angle=a*Math.PI*.4,x=Math.cos(angle)*.19,z=Math.sin(angle)*.19;
     if(i===0)lathe(x,-.04,z,.86,[[-.35,0,trim,x*.61],[-.21,.041,trim,x*.44],[0,.072,base]],5);
     if(i===1)jewel(x,-.09,z,.119,.213,.113,trim);
     if(i===2)lathe(x,.01,z,1,[[0,.089,gold],[.084,.064,trim,x*.33],[.268,0,trim,x*.78]],5);
     if(i===3)jewel(.082*(a-2),.087,.186,.067,.34-.039*Math.abs(a-2),.074,a%2?white:trim);
   }
 }else if(slot==="blade"){
   lathe(0,.178,0,1,[[0,.098,base],[.067,.202,gold],[.134,.128,trim],[.196,.079,base]],8);
   for(const d of sides){
     if(i===0)for(let k=0;k<3;k++)lathe(d*.156,.23+k*.109,0,.42,[[0,.081,base],[.15,.081,trim,.14*d],[.339,0,trim,(.27-k*.05)*d]],5);
     if(i===1)for(let k=0;k<5;k++)jewel(d*.25,.315+Math.cos(k*1.257)*.123,Math.sin(k*1.257)*.117,.124,.156,.123,k%2?trim:base);
     if(i===2)lathe(.13*d,.217,0,1,[[0,.13,base],[.16,.124,base,.21*d],[.47,.064,trim,.17*d],[.65,0,white,.061*d]],7);
     if(i===3)sun(0,.37,d*.162,.472,10,trim);
   }
 }else{
   // In the fitting room the strike is shown as a curved ribbon of light.
   for(let k=0;k<16;k++){
     const v=(t,w)=>[Math.cos(t*.21)*(.95+w),-.47+t*.043,Math.sin(t*.21)*(.95+w)];
     const w=.018+.088*Math.sin(Math.PI*k/16);
     quad(v(k,0),v(k,w),v(k+1,w),v(k+1,0),k%3?trim:white);
   }
 }
 const result=finish();meshes.set(key,result);return result;
}
const socket={hat:["head"],lens:["head"],mitt:["handl","handr"],blade:["handslotr","handslotl"],flash:["chest"]};
// [scale, lift, tip back]. Seats each hat's band on the brow (y 0.58) of the shared skull.
const seats={summit:[.76,.12,-.05],sail:[.655,.13,-.04],hare:[.68,.1,-.05],spire:[.7,.115,-.04]};
// Hats are sewn except the ice crown, gloves are hide except the frozen pair, the rest is metal and polished glass.
export const madeOf=({slot,id})=>slot==="hat"&&id!=="spire"?"cloth":slot==="mitt"&&id!=="frost"?"leather":"metal";
const star=new Map();
function twinkle(){
 if(!star.size){
   const {jewel,finish}=forge();
   jewel(0,0,0,.02,.13,.02,white);jewel(0,0,0,.13,.02,.02,white);
   star.set("geo",finish());
 }
 const mesh=new Mesh(star.get("geo"),new Basic({vertexColors:true,side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
 mesh.material.userData.owned=true;mesh.name="style-twinkle";return mesh;
}
function clearTwinkles(hero){
 for(const s of hero.twinkles||[]){s.removeFromParent();s.material.dispose()}
 hero.twinkles=[];
}
// shine: play the equip sparkle. Used by the fitting room, never at the start of a battle.
export function adorn(hero,state,preview,shine=false){
 for(const part of hero.finishing||[]){unseat(part);part.material.dispose()}
 clearTwinkles(hero);
 hero.finishing=[];hero.customTrail=null;hero.nextStyleFx=0;hero.sway=null;hero.shineT=0;
 const occupied=new Set(wornStyleSets(state,hero.job,preview?.styleSet).map(item=>item.slot));
 const mapped={hat:"head",lens:"face",mitt:"hands",blade:"weapon"};
 const chosen=slot=>occupied.has(mapped[slot])?undefined:index.get(preview?.slot===slot?preview.id:worn(state,hero.job,slot));
 const hat=chosen("hat"),glasses=chosen("lens");
 hero.hatted=occupied.has("head")||!!hat;
 fitHeadgear(hero,{covered:hero.hatted,glasses:occupied.has("face")||!!glasses});
 dyeScythe(weaponShape(hero.grip),{skin:chosen("blade")??null});
 for(const slot of Object.keys(ranges)){
   const item=chosen(slot);
   if(!item||item.slot!==slot)continue;
   const id=item.id;
   if(slot==="flash"){
     hero.customTrail=id;hero.trail=new Color(item.trim);
     if(!preview)continue;
   }
   for(const mount of socket[slot]){
     const bone=slot==="blade"?weaponSeat(hero,mount):hero.rig.getObjectByName(mount);
     if(!bone)continue;
     const material=lit(new Standard({vertexColors:true,side:DoubleSide,emissive:item.trim,emissiveIntensity:slot==="flash"?.53:slot==="lens"?.04:.1}),madeOf(item));
     material.userData.owned=true;
     const part=new Mesh(shapeOf(item,slot==="lens"&&hero.job==="shadow"?"mask":"face"),material);
     part.name="style-"+id;part.castShadow=slot==="hat";
     let size=1;
     if(slot==="hat"){
       const [scale,lift,tip]=seats[id],hood=hero.job==="shadow"?1.24:1;
       size=scale*hood;part.position.set(0,lift-(hood-1)*.5,hood>1?.06:-.02);part.rotation.x=tip;
     }
     part.scale.setScalar(size);
     part.userData.rest={slot,size,y:part.position.y,x:part.rotation.x,glow:material.emissiveIntensity};
     bone.add(part);hero.finishing.push(part);
     if(wearable(id))seatFit(part,slot,fitOf(state,hero.job,id),hero.job==="shadow");
     if(shine&&preview?.slot===slot){
       hero.shineT=.8;
       const wide=slot==="hat"||slot==="lens"?.62:slot==="flash"?.9:.3,up=slot==="hat"?.95:slot==="lens"?.42:slot==="blade"?.4:0;
       for(let k=0;k<5;k++){
         const s=twinkle(),a=k*1.257+.4;
         s.position.set(Math.sin(a)*wide,up+Math.cos(a)*wide*.6,slot==="hat"||slot==="lens"?.72:.24);
         s.userData.delay=k*.07;s.scale.setScalar(.001);bone.add(s);hero.twinkles.push(s);
       }
     }
   }
 }
 dressCosmetics(hero,state,preview?.cosmetic,preview?.styleSet);
 dressStyleSets(hero,state,preview?.styleSet);
}
// Worn pieces follow the head bone exactly. On top of that a small damped spring lets them lag on
// turns, press back at a run and settle with a tiny bounce, so they read as worn rather than glued.
export function tendFinery(hero,dt,calm=false){
 if(!hero.finishing?.length)return;
 dt=Math.min(.05,Math.max(0,dt));
 const w=hero.sway??={x:0,z:0,vx:0,vz:0,yaw:hero.yaw||0,t:0};
 w.t+=dt;
 let turn=(hero.yaw||0)-w.yaw;w.yaw=hero.yaw||0;
 turn=Math.atan2(Math.sin(turn),Math.cos(turn));
 const speed=Math.min(1,Math.hypot(hero.vel?.x||0,hero.vel?.z||0)/7);
 const lean=calm?0:-.075*speed+.013*Math.sin(w.t*1.9),roll=calm?0:Math.max(-.16,Math.min(.16,-(dt?turn/dt:0)*.022))+.011*Math.sin(w.t*1.3+1);
 w.vx+=((lean-w.x)*120-w.vx*11)*dt;w.x+=w.vx*dt;
 w.vz+=((roll-w.z)*120-w.vz*11)*dt;w.z+=w.vz*dt;
 const step=calm?0:Math.abs(Math.sin((hero.walk||0)*.86))*speed;
 if(hero.shineT>0)hero.shineT=Math.max(0,hero.shineT-dt);
 const pop=calm?0:Math.sin(Math.PI*Math.min(1,(hero.shineT||0)/.8))*.12;
 for(const part of hero.finishing){
   const rest=part.userData.rest;if(!rest)continue;
   const loose=rest.slot==="hat"?1:rest.slot==="lens"?.16:0;
   part.rotation.x=rest.x+w.x*loose;part.rotation.z=w.z*loose;
   part.position.y=rest.y+step*.016*loose;
   part.scale.setScalar(rest.size*(1+pop));
   part.material.emissiveIntensity=rest.glow+(hero.shineT>0?hero.shineT*.5:0);
 }
 if(hero.twinkles?.length){
   if(!hero.shineT)return clearTwinkles(hero);
   for(const s of hero.twinkles){
     const q=Math.max(0,Math.min(1,(.8-hero.shineT-s.userData.delay)/.5));
     s.scale.setScalar(.001+Math.sin(Math.PI*q)*1.1);s.rotation.z=calm?0:q*1.6;
   }
 }
}
export function flourish(game,hero,enemy){
 if(!hero.customTrail||game.simClock<hero.nextStyleFx||!game.vfx)return;
 hero.nextStyleFx=game.simClock+.22;
 const pos=enemy.pos,c=hero.trail;
 switch(hero.customTrail){
 case "ripple":game.vfx.ring(pos,c,.11,1.29,.27);break;
 case "nova":game.vfx.burst(pos,c,6,3.5);break;
 case "cross":for(const d of [-1,1])game.vfx.slash(pos,hero.yaw+d*.8,c,1.47,.98,d===1?1:0);break;
 case "comet":game.vfx.spark(pos,c);game.vfx.ring(pos,c,1.23,.085,.18);break;
 }
}
