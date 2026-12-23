import {forge} from "./insignia.js";
import {colors,loadout,bag} from "./gear.js";
import {We as Standard,ne as Mesh,at as DoubleSide,on as Torus,De as Basic} from "./three-runtime.js";
const library=new Map(),aura=new Torus(.59,.019,5,24);
function shape({slot,set,rank}){
 const key=[slot,set,rank].join("/");
 if(library.has(key))return library.get(key);
 const {lathe,jewel,sun,finish}=forge();
 const dark=[0x6c2828,0x1d3655,0x145454][set],edge=colors[rank],trim=rank>=3?0xffefab:0xd5edff;
 const rays=[8,4,6][set], height=[.22,.13,.29][set]+rank*.025;
 if(slot===0){
   lathe(0,.43,0,1,[[0,.77,dark],[.04,.82,trim],[.115,.82,dark],[.15,.78,edge]],16);
   for(let i=0;i<rays;i++){
     const angle=i*2*Math.PI/rays;
     lathe(.785*Math.sin(angle),.54,.785*Math.cos(angle),.85,[[0,.11,trim],[height*.42,.097,edge],[height,0,trim]],4);
   }
   sun(0,.55,.845,.18,rays,edge);
 }else if(slot===1){
   lathe(0,0,0,.88,[[-.36,.24,dark],[-.3,.315,edge],[-.12,.38,dark],[.09,.41,edge],[.154,.27,trim]],10);
   for(const side of [-1,1]){
     lathe(side*.36,.09,0,1,[[-.15,.22,dark],[-.10,.25,trim],[.01,.252,edge],[.11,.2,dark],[height*.7,0,edge,.09*side]],rays+2);
     jewel(side*.38,.055,.236,.08,.12,.048,trim);
   }
   sun(0,-.048,.375,.19,rays,edge);
 }else{
   const r=slot===2?.162:.185;
   lathe(0,0,0,slot===2?1:1.14,[[-.105,r,dark],[-.06,r*1.13,trim],[.01,r,edge],[.09,r,dark],[.145,r*.8,edge],[.153,0,trim]],rays+3);
   for(const side of [-1,1])jewel(side*r,.015,0,.035,height*.46,.083,edge);
 }
 const geo=finish();library.set(key,geo);return geo;
}
const mounts=[["head"],["chest"],["handl","handr"],["footl","footr"]];
export function strip(unit){
 for(const part of unit.gearMeshes||[]){part.removeFromParent();part.material.dispose()}
 unit.gearMeshes=[];unit.bonus=null;
}
export function attach(unit,parts){
 strip(unit);
 const place=(mesh,parent,slot)=>{
   mesh.name="gear-"+slot;mesh.material.userData.owned=true;
   parent.add(mesh);unit.gearMeshes.push(mesh);
 };
 for(const p of parts)if(p){
   for(const bone of mounts[p.slot]){
     const parent=unit.rig.getObjectByName(bone);
     const mat=new Standard({vertexColors:true,side:DoubleSide,roughness:.5-p.rank*.07,
       metalness:.32+p.rank*.1,emissive:colors[p.rank],emissiveIntensity:.07+p.rank*.082+(p.level>=7?.25:0)});
     place(new Mesh(shape(p),mat),parent,p.slot);
   }
 }
 if(parts.some(p=>p?.rank===4)){
   const ring=new Mesh(aura,new Basic({color:colors[4],transparent:true,opacity:.8,toneMapped:false}));
   ring.rotation.x=Math.PI/2;ring.position.y=.12;
   place(ring,unit.root,"aura");
 }
}
export function applyGear(g,h){
 const kit=loadout(bag(g.account.state,h.job));
 attach(h,kit.parts);
 if(!g.training&&!g.tower&&!g.trial?.loot)return;
 const [hp,def,atk,speed,cool,ward,crit,evade]=kit.mods;
 h.maxHp=Math.round(h.maxHp*(1+hp));h.speed*=1+speed;h.cdMax*=1-cool;
 h.bonus={atk,crit,evade,taken:(1-ward)/(1+def)};
}
