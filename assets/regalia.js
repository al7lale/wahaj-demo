import {fit} from "./rounds.js";
import {forge,plateSeat} from "./insignia.js";
import {colors,loadout,bag,plateGuard} from "./gear.js";
import {weaponSeat} from "./seats.js";
import {We as Standard,ne as Mesh,at as DoubleSide,on as Torus,De as Basic} from "./three-runtime.js";
import {lit} from "./radiance.js";
const library=new Map(),aura=new Torus(.59,.019,5,24);
// `slim` is what a headpiece becomes under a cosmetic hat: a jewel at each temple in its rarity
// colour. The hat then sits on the head instead of on top of a second hat.
export function shape({slot,set,rank},slim=false){
 const key=[slot,set,rank,slim?"slim":""].join("/");
 if(library.has(key))return library.get(key);
 const {lathe,jewel,sun,finish}=forge();
 const dark=[0x6c2828,0x1d3655,0x145454][set],edge=colors[rank],trim=rank>=3?0xffefab:0xd5edff;
 const rays=[8,4,6][set], height=[.22,.13,.29][set]+rank*.025;
 if(slot===0&&slim){
   for(const side of [-1,1]){
     jewel(side*.61,.03,.2,.075,.2+rank*.014,.075,edge);
     jewel(side*.61,.17,.2,.1,.07,.1,trim);
   }
 }else if(slot===0){
   lathe(0,.43,0,1,[[0,.77,dark],[.04,.82,trim],[.115,.82,dark],[.15,.78,edge]],16);
   for(let i=0;i<rays;i++){
     const angle=i*2*Math.PI/rays;
     lathe(.785*Math.sin(angle),.54,.785*Math.cos(angle),.85,[[0,.11,trim],[height*.42,.097,edge],[height,0,trim]],4);
   }
   sun(0,.55,.845,.18,rays,edge);
   if(set===1)for(const side of [-1,1])
     lathe(side*.7,.51,0,1,[[0,.19,dark],[.18,.15,edge,.21*side],[.49+rank*.06,0,trim,.28*side]],6);
   if(set===2)lathe(0,.43,-.08,1,[[0,.835,dark],[.21,.81,dark],[.53,.63,edge],[.83,.24,dark],[1,0,trim]],12);
   if(set===0&&rank>=2)jewel(0,.77,.82,.12,.32,.075,edge);
 }else if(slot===1){
   lathe(0,0,0,.88,[[-.36,.24,dark],[-.3,.315,edge],[-.12,.38,dark],[.09,.41,edge],[.154,.27,trim]],10);
   for(const side of [-1,1]){
     lathe(side*.36,.09,0,1,[[-.15,.22,dark],[-.10,.25,trim],[.01,.252,edge],[.11,.2,dark],[height*.7,0,edge,.09*side]],rays+2);
     if(set===1||rank>=3)for(let j=0;j<2;j++)jewel(side*(.55+.08*j),.16-.12*j,.03,.18,.18,.23,j?edge:trim);
     if(set===2)jewel(.35*side,-.14,.225,.09,.32,.086,edge);
     jewel(side*.38,.055,.236,.08,.12,.048,trim);
   }
   sun(0,-.048,.375,.19,rays,edge);
 }else if(slot===4){
   // Attach a set-specific guard, rune and fins to the original animated
   // weapon socket. Both hands get an inlay on dual-wielding heroes.
   lathe(0,.12,0,1,[[0,.115,dark],[.04,.18,trim],[.09,.16,edge],[.15,.092,trim]],rays);
   for(const side of [-1,1]){
     const w=.18+rank*.024;
     jewel(side*w,.21,0,w*.7,.085,.072,trim);
     lathe(side*w,.2,0,.6,[[0,.077,trim],[height*.52,.065,edge,side*.07],[height*1.3,0,edge,side*(set===1?.1:-.06)]],5);
   }
   sun(0,.23,.18,.134,rays,edge);
   if(rank===5)for(const sign of [-1,1])jewel(.12*sign,.58,0,.045,.26,.048,edge);
 }else{
   const r=slot===2?.162:.185;
   lathe(0,0,0,slot===2?1:1.14,[[-.105,r,dark],[-.06,r*1.13,trim],[.01,r,edge],[.09,r,dark],[.145,r*.8,edge],[.153,0,trim]],rays+3);
   if(slot===2)for(let j=-1;j<=1;j++)lathe(j*.087,0,.106,1,[[-.24-rank*.024,.005,edge,j*.05],[-.11,.055,trim],[.024,.035,dark]],4);
   if(slot===3)for(const side of [-1,1])jewel(side*.135,.105,-.12,.08,.12+set*.06,.19,edge);
   if(set===1)lathe(0,0,0,1,[[.07,r*1.2,edge],[.12,r*1.25,trim],[.21,r,dark]],6);
   for(const side of [-1,1])jewel(side*r,.015,0,.035,height*.46,.083,edge);
 }
 const geo=finish();library.set(key,geo);return geo;
}
const mounts=[["head"],["chest"],["handl","handr"],["footl","footr"],["handslotr","handslotl"]];
export function strip(unit){
 for(const part of unit.gearMeshes||[]){part.removeFromParent();part.material.dispose()}
 unit.gearMeshes=[];unit.bonus=null;unit.bootGlow=null;
}
export function attach(unit,parts){
 strip(unit);
 const place=(mesh,parent,slot,closed=false)=>{
   mesh.name="gear-"+slot;
   // Worn a little high and tipped back, so a helm never hides the eyes or a pair of glasses.
   if(slot===0){mesh.position.y=.12;mesh.rotation.x=-.1;mesh.userData.closed=closed}
   const seat=slot===1&&plateSeat(unit.job);if(seat)mesh.position.set(0,...seat);
   mesh.material.userData.owned=true;
   parent.add(mesh);unit.gearMeshes.push(mesh);
 };
 for(const p of parts)if(p){
   for(const bone of mounts[p.slot]){
     const parent=p.slot===4?weaponSeat(unit,bone):unit.rig.getObjectByName(bone);
     if(p.slot===4&&!parent)continue;
     const mat=lit(new Standard({vertexColors:true,side:DoubleSide,emissive:colors[p.rank],emissiveIntensity:.07+p.rank*.082+(p.level>=7?.25:0)}),
       "metal",{roughness:.38-p.rank*.032,metalness:.78+p.rank*.024});
     place(new Mesh(shape(p,p.slot===0&&!!unit.hatted),mat),parent,p.slot,p.set===2);
   }
 }
 const mythic=parts.some(p=>p?.rank===5);
 if(mythic||parts.some(p=>p?.rank===4)){
   const ring=new Mesh(aura,new Basic({color:colors[mythic?5:4],transparent:true,opacity:.8,toneMapped:false}));
   ring.rotation.x=Math.PI/2;ring.position.y=.12;
   place(ring,unit.root,"aura");
   if(mythic){
     const crest=new Mesh(aura,new Basic({color:"#ffb352",transparent:true,opacity:.9,toneMapped:false}));
     crest.rotation.x=Math.PI/2;crest.position.y=.08;crest.scale.setScalar(1.23);
     place(crest,unit.root,"mythic-aura");
   }
 }
}
export function applyGear(g,h,kit=loadout(bag(g.account.state,h.job))){
 attach(h,kit.parts);
 h.soloPlate=0;
 if(!g.training&&!g.tower&&!g.trial?.loot){
   // Adventure carries only the breastplate, not the farm's offensive multipliers.
   const plate=kit.parts[1];
   if(plate&&!g.party&&!g.teamRun&&!g.authoritative&&!g.trial&&!g.story&&!g.dawn)
     h.soloPlate=plateGuard(plate);
   return;
 }
 h.bare??={maxHp:h.maxHp,speed:h.speed,cdMax:h.cdMax};
 Object.assign(h,h.bare);
 const [hp,def,atk,speed,cool,ward,crit,evade]=kit.mods;
 h.maxHp=Math.round(h.maxHp*(1+hp));h.speed*=1+speed;h.cdMax*=1-cool;
 h.bootGlow=kit.parts[3]?.rank>=3?colors[kit.parts[3].rank]:null;
 // Only the rounds route checks how well this particular hero is prepared.
 const forged=Math.min(4,kit.parts.filter(p=>p&&p.rank>=3&&p.level>=5).length);
 h.bonus={score:kit.power,forged,paired:kit.counts.some(n=>n>=2),atk,crit,evade,taken:(1-ward)/(1+def)};
 fit(g,h);
}
