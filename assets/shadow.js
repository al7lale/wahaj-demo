// The Shadow Summon look shared by every recruited guardian: a dark smoky body, a coloured edge, burning eyes
// and a little smoke. The body itself is drawn by the light patch in radiance.js, so it costs no extra draw call.
// A slot (0-2) picks the colour. It is separate from unit.accent, which weapons, abilities and menus keep using.
import {De as Basic,Et as Geometry,ie as Color,ne as Mesh,Qa as Points,R as Vec,Tn as Sphere,Yn as Shader,yt as Attribute} from "./three-runtime.js";
import {edgeLight,still} from "./radiance.js";

export const slots=3;
export const bonds=[
 {accent:0x22e7ff,core:0xc8faff,body:0x101d32}, // electric cyan
 {accent:0xa66bff,core:0xe9d7ff,body:0x1b1434}, // royal purple
 {accent:0xffcb4d,core:0xfff3b0,body:0x231d29}, // golden sun-shadow
];
export const validSlot=n=>Number.isInteger(n)&&n>=0&&n<slots;
// Per-unit uniform holders. Every material of a unit points at the same four, so nothing is ever recompiled.
export const shade=()=>({amount:{value:0},body:{value:new Color()},accent:{value:new Color()},core:{value:new Color()}});
// The first colour nobody wears, or -1 when all three are taken. The caller decides who has to wait.
export function freeSlot(allies,self=null){
 for(let n=0;n<slots;n++)if(!allies.some(u=>u!==self&&u.alive&&u.shadowSlot===n))return n;
 return -1;
}
export const shrouded=unit=>validSlot(unit?.shadowSlot);
// Every living guardian ends up with a colour of its own: a repeated one moves on, and a recruit that was waiting
// for a departing guardian's colour takes it as soon as it is free. The first owner of a colour always keeps it.
export function settleSlots(allies){
 const worn=new Set();
 for(const u of allies)if(u.alive&&shrouded(u)){
  if(worn.has(u.shadowSlot)){u.shadowSlot=null;u.awaitsSlot=true}
  else worn.add(u.shadowSlot);
 }
 for(const u of allies)if(u.alive&&u.awaitsSlot){
  const slot=freeSlot(allies,u);
  if(slot<0)continue;
  u.awaitsSlot=false;shroud(u,slot);
 }
}

const isEyes=part=>/Eyes/.test(part.name);
// Ground marks and the small ally badge speak for the team, not for the body.
const spoken=new Set(["status-pip","kit-ring","element-aura","eye-glow","shadow-eyes"]);

// Two slanted embers in one small geometry, in head-bone space. One material per colour, shared by all rigs.
let gaze=null;
const embers=[];
function eyePair(){
 if(gaze)return gaze;
 const ball=new Sphere(1,8,6),from=ball.attributes.position,index=ball.index,xyz=[],order=[];
 for(const side of [-1,1]){
  const base=xyz.length/3;
  for(let i=0;i<from.count;i++){
   const x=from.getX(i)*.115,y=from.getY(i)*.052;
   xyz.push(side*.19+x*.95-side*y*.3,y*.95+side*x*.3,from.getZ(i)*.05);
  }
  for(let i=0;i<index.count;i++)order.push(base+index.getX(i));
 }
 ball.dispose();
 gaze=new Geometry();
 gaze.setAttribute("position",new Attribute(new Float32Array(xyz),3));gaze.setIndex(order);gaze.computeBoundingSphere();
 return gaze;
}
// The eyes outlive every guardian and are often in no scene at all, so a lost drawing surface asks for them here.
export const eyeResources=()=>[gaze,...embers].filter(Boolean);
const ember=slot=>embers[slot]??=new Basic({color:bonds[slot].core,toneMapped:false}); // the same program as every other plain glow
// How far the face of each head reaches in front of its bone.
const faces=[[/^Knight_/,.37,.56],[/^Barbarian_/,.36,.54],[/^Mage_/,.34,.54],[/^/,.36,.5]];
function lightEyes(unit){
 const drifting=unit.root.getObjectByName("eye-glow");
 if(drifting)drifting.visible=false;
 let own=false,face=null;
 unit.rig.traverse(part=>{
  if(!part.isMesh)return;
  if(isEyes(part)){
   own=true;part.visible=true;
   for(const m of [part.material].flat()){
    m.color.copy(unit.shadow.core.value);
    if(!m.emissive)continue;
    m.emissive.copy(unit.shadow.accent.value);m.emissiveIntensity=2.6;
    // The pose loop restores the resting glow from here after every hit flash.
    (m.userData.baseEm??=new Color()).copy(m.emissive);m.userData.baseEmI=m.emissiveIntensity;
   }
  }else if(!face&&/_(Head|Skull)$/.test(part.name))face=part.name;
 });
 const head=unit.rig.getObjectByName("head");
 if(own||!head)return;
 let eyes=unit.shadowEyes;
 if(!eyes){
  eyes=unit.shadowEyes=new Mesh(eyePair(),ember(unit.shadowSlot));
  eyes.name="shadow-eyes";eyes.castShadow=eyes.receiveShadow=false;
  const [,y,z]=faces.find(([rig])=>rig.test(face||""));
  eyes.position.set(0,y,z);
 }
 eyes.material=ember(unit.shadowSlot);
 if(eyes.parent!==head)head.add(eyes);
}
const ours=(unit,part)=>part===unit.blob||part===unit.marker||part.parent===unit.marker||part.userData.cpuDisplay||
 spoken.has(part.name)||spoken.has(part.parent?.name);
function dressPart(unit,part){
 if(!part.isMesh||ours(unit,part))return;
 const look=unit.shadow;
 for(const m of [part.material].flat()){
  if(m.isMeshStandardMaterial){edgeLight(m,unit.rim,isEyes(part)?{...look,amount:still}:look,true);m.shadowLook=isEyes(part)?null:look}
  // Unlit crests, shards and halos already glow. They only change colour, and only when they belong to this unit.
  else if(m.isMeshBasicMaterial&&m.userData.owned)m.color.copy(look.accent.value);
 }
}
// Equipment is dressed in the moment it is attached, wherever on the body: a helm, a blade in the hand, or a new
// piece in the place of an old one. The frame loop never looks for it.
function watchParts(unit){
 if(unit.shadowWatch)return;
 const watch=unit.shadowWatch={
  add:({child})=>{
   if(child===unit.shadowEyes||child.userData.cpuDisplay)return;
   child.traverse(node=>{dressPart(unit,node);watch.follow(node)});
   lightEyes(unit);
  },
  drop:({child})=>child.traverse(watch.leave),
  follow(node){node.addEventListener("childadded",watch.add);node.addEventListener("childremoved",watch.drop)},
  leave(node){node.removeEventListener("childadded",watch.add);node.removeEventListener("childremoved",watch.drop)},
 };
 unit.root.traverse(watch.follow);
}

// Dress every part the unit wears right now, and every part it will be given later.
export function shroud(unit,slot=unit.shadowSlot){
 if(!unit.shadow||!validSlot(slot))return;
 const {accent,core,body}=bonds[slot],look=unit.shadow;
 unit.shadowSlot=slot;
 look.body.value.set(body);look.accent.value.set(accent);look.core.value.set(core);
 look.amount.value=unit.joinLeft>0?look.amount.value:1;
 unit.root.traverse(part=>dressPart(unit,part));
 lightEyes(unit);
 watchParts(unit);
}
export const flareTime=.45;
// Once per frame for a living guardian: the fade-in after joining and the short flare of an assist. Uniforms only.
export function tendShadow(unit,dt,calm=false){
 if(!shrouded(unit))return;
 const look=unit.shadow;
 look.amount.value=!calm&&unit.joinLeft>0?Math.min(1,(1.2-unit.joinLeft)/.7):1;
 if(unit.flareT>0){
  unit.flareT=Math.max(0,unit.flareT-dt);
  look.accent.value.set(bonds[unit.shadowSlot].accent).multiplyScalar(1+(calm?.7:1.8)*unit.flareT/flareTime);
 }
}
// Called from every road a unit leaves by, as often as it likes. The eyes are shared, so they are only detached.
export function unshroud(unit){
 unit.shadowEyes?.removeFromParent();
 if(unit.shadowWatch)unit.root.traverse(unit.shadowWatch.leave);
 unit.shadowEyes=unit.shadowWatch=null;
 unit.shadowSlot=null;unit.awaitsSlot=false;unit.flareT=0;
 if(unit.shadow)unit.shadow.amount.value=0;
}

// One pool of soft puffs for all guardians together. The graphics card moves them; a frame writes only new ones.
export class ShadowSmoke{
 constructor(scene,count=56){
  this.count=this.capacity=count;this.clock=0;this.until=-1;this.next=0;this.turn=0;this.due=0;
  this.origin=new Float32Array(count*3);this.drift=new Float32Array(count*3);
  this.span=new Float32Array(count*4).fill(-9); // born, life, size, slot
  const g=this.geometry=new Geometry();
  for(const [name,array,n] of [["position",this.origin,3],["drift",this.drift,3],["span",this.span,4]])g.setAttribute(name,new Attribute(array,n));
  this.uniforms={clock:{value:0},pixels:{value:700},shown:{value:new Vec(1,1,1)},
   smoke:{value:bonds.map(b=>new Color(b.body))},glow:{value:bonds.map(b=>new Color(b.accent))}};
  this.points=new Points(g,new Shader({uniforms:this.uniforms,transparent:true,depthWrite:false,toneMapped:false,
   vertexShader:`
    attribute vec3 drift; attribute vec4 span;
    uniform float clock, pixels; uniform vec3 shown, smoke[3], glow[3];
    varying vec3 vSmoke, vGlow; varying float vAge;
    void main(){
     float age=clock-span.x, t=age/max(.001,span.y);
     int slot=int(span.w+.5);
     vAge=t;
     if(t<0.||t>=1.||shown[slot]<.5){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
     vSmoke=smoke[slot];vGlow=glow[slot];
     vec4 view=modelViewMatrix*vec4(position+drift*age,1.);
     gl_Position=projectionMatrix*view;
     gl_PointSize=min(150.,span.z*(.55+.75*t)*pixels/max(.8,-view.z));
    }`,
   fragmentShader:`
    varying vec3 vSmoke, vGlow; varying float vAge;
    void main(){
     float r=length(gl_PointCoord-.5)*2.;
     float a=(1.-smoothstep(.1,1.,r))*smoothstep(0.,.15,vAge)*(1.-vAge*vAge)*.78;
     if(a<.006)discard;
     vec3 tint=mix(vSmoke,vGlow,.12+.3*smoothstep(.35,.9,r));
     gl_FragColor=vec4(linearToOutputTexel(vec4(tint,1.)).rgb,a);
    }`}));
  this.points.name="Shadow smoke";this.points.frustumCulled=false;this.points.visible=false;this.points.renderOrder=2;
  scene.add(this.points);
 }
 // 0 in power saver, a smaller share on Low.
 limit(n){
  this.capacity=Math.max(0,Math.min(this.count,Math.floor(n)));
  this.next=0;this.geometry.setDrawRange(0,this.capacity);
  if(!this.capacity)this.clear();
 }
 tend(allies,dt,pixels){
  this.uniforms.clock.value=this.clock+=dt;
  if(pixels)this.uniforms.pixels.value=pixels;
  if(this.clock>3000)this.clear();
  this.due=this.capacity&&dt>0?Math.min(4,this.due+dt*this.capacity/1.35):0;
  for(;this.due>=1;this.due--){
   let unit=null;
   for(let i=0;i<allies.length&&!unit;i++){
    const u=allies[(this.turn+i)%allies.length];
    if(u.alive&&u.root.visible&&shrouded(u)){unit=u;this.turn=(this.turn+i+1)%allies.length}
   }
   if(!unit)break;
   this.emit(unit);
  }
  this.points.visible=this.capacity>0&&this.clock<this.until;
 }
 emit(unit){
  const n=this.next,a=Math.random()*6.283,r=(.46+.3*Math.random())*unit.scale,life=.9+.45*Math.random();
  this.next=(n+1)%this.capacity;
  this.origin[n*3]=unit.root.position.x+Math.sin(a)*r;
  this.origin[n*3+1]=unit.root.position.y+(.1+1.15*Math.random())*unit.scale;
  this.origin[n*3+2]=unit.root.position.z+Math.cos(a)*r;
  this.drift[n*3]=Math.sin(a)*.16;this.drift[n*3+1]=.42+.4*Math.random();this.drift[n*3+2]=Math.cos(a)*.16;
  this.span[n*4]=this.clock;this.span[n*4+1]=life;this.span[n*4+2]=(.42+.3*Math.random())*unit.scale;this.span[n*4+3]=unit.shadowSlot;
  this.until=Math.max(this.until,this.clock+life);
  const at=this.geometry.attributes;at.position.needsUpdate=at.drift.needsUpdate=at.span.needsUpdate=true;
 }
 // The camera cuts a body away when it stands before the hero. Its smoke goes with it, for that picture only.
 veil(unit){if(shrouded(unit))this.uniforms.shown.value.setComponent(unit.shadowSlot,0)}
 unveil(){this.uniforms.shown.value.set(1,1,1)}
 clear(){
  this.clock=this.due=this.next=this.turn=0;this.until=-1;this.uniforms.clock.value=0;
  this.span.fill(-9);this.geometry.attributes.span.needsUpdate=true;this.points.visible=false;
 }
 dispose(){this.points.removeFromParent();this.geometry.dispose();this.points.material.dispose()}
}
