// How the pieces of cosmetics.js look on a hero. Nothing here is read by movement, hits or damage.
// Everything a piece needs is made when it is put on. After that a frame only writes numbers into arrays that exist
// already: no new objects, one shared shape and one shared program for each kind of light.
import {forge,crownTop,headSeat} from "./insignia.js";
import {lit} from "./radiance.js";
import {wornCosmetics} from "./cosmetics.js";
import {wornStyleSets} from "./style-sets.js";
import {shedStyleSets,tendStyleSets,tallStyleSets} from "./style-set-art.js";
import {
 Et as Geometry, yt as Attribute, We as Standard, De as Basic, Yn as Shader, ne as Mesh, Qe as Group, ie as Color, R as Vec, at as DoubleSide
} from "./three-runtime.js";
const tau=Math.PI*2,white=0xfffbea,gold=0xffc94d,amber=0xe08a1c;
const a=new Vec(),b=new Vec(),c=new Vec(),q=new Vec(),away=new Vec(),aside=new Vec(),up=new Vec(0,1,0);
const inverse=new Group().matrix.clone(),local=inverse.clone(),still=inverse.clone();
const clamp=(n,low,high)=>n<low?low:n>high?high:n;

// ------------------------------------------------------------- pooled lights
// One mesh of small quads for each piece. `look` is [size, strength, kind, heat]: kind 0 always faces the camera,
// kind 1 is a footprint lying on the floor, whose corners are placed when it is left.
let glowMaterial;
const glowing=()=>glowMaterial??=new Shader({
 transparent:true,depthWrite:false,premultipliedAlpha:true,side:DoubleSide,toneMapped:false,forceSinglePass:true,
 polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
 vertexShader:`attribute vec4 look;attribute vec3 tone;varying vec2 vAt;varying vec3 vLook,vTone;
  void main(){
   vAt=uv*2.-1.;vLook=look.yzw;vTone=tone;
   if(look.y<=.003){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec4 view=modelViewMatrix*vec4(position,1.);
   if(look.z<.5)view.xy+=vAt*look.x;
   gl_Position=projectionMatrix*view;
  }`,
 fragmentShader:`varying vec2 vAt;varying vec3 vLook,vTone;
  float oval(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
  void main(){
   vec3 tone=linearToOutputTexel(vec4(vTone,1.)).rgb;float glow,hot,cover;
   if(vLook.y<.5){
    float r=length(vAt);if(r>1.)discard;
    float star=max(0.,1.-3.2*sqrt(abs(vAt.x*vAt.y))-r);
    float soft=exp(-r*r*5.)*(1.-r);
    glow=soft*.75+star*.55;hot=smoothstep(.35,.95,soft+star*.4)*(.5+vLook.z*.5);cover=glow*.4+hot*.5;
   }else{
    // Two soft pads: a sole and a heel, warm at the rim and pale inside.
    float sole=oval(vAt,vec2(0.,.3),vec2(.62,.52)),heel=oval(vAt,vec2(0.,-.56),vec2(.45,.28)),d=min(sole,heel);
    if(d>1.3)discard;
    glow=smoothstep(1.3,.92,d)*.85;hot=smoothstep(.95,.3,d)*vLook.z*.6;cover=glow*.7;
   }
   gl_FragColor=vec4((tone*glow+mix(tone,vec3(1.),.6)*hot)*vLook.x,clamp(cover*vLook.x,0.,.9));
   if(gl_FragColor.a<.004)discard;
  }`
});
const spare=new Map();
class Lights{
 constructor(count,parent){
  this.count=count;this.next=0;
  this.life=new Float32Array(count);this.span=new Float32Array(count).fill(1);
  this.size=new Float32Array(count);this.power=new Float32Array(count);
  this.at=new Float32Array(count*3);this.go=new Float32Array(count*3);
  const g=this.geometry=spare.get(count)?.pop()??Lights.shape(count);
  this.xyz=g.attributes.position;this.look=g.attributes.look;this.tone=g.attributes.tone;
  this.look.array.fill(0);this.look.needsUpdate=true;
  const mesh=this.mesh=new Mesh(g,glowing());
  mesh.name="flair-lights";mesh.frustumCulled=false;mesh.renderOrder=6;parent.add(mesh);
 }
 static shape(count){
  const g=new Geometry(),uv=new Float32Array(count*8),index=[];
  for(let i=0;i<count;i++){uv.set([0,0,1,0,1,1,0,1],i*8);index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
  g.setAttribute("position",new Attribute(new Float32Array(count*12),3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setAttribute("look",new Attribute(new Float32Array(count*16),4));
  g.setAttribute("tone",new Attribute(new Float32Array(count*12),3));
  g.setIndex(index);return g;
 }
 paint(i,color){for(let k=i*4;k<i*4+4;k++)this.tone.setXYZ(k,color.r,color.g,color.b);this.tone.needsUpdate=true}
 put(i,x,y,z,size,power,heat=1){
  for(let k=i*4;k<i*4+4;k++){this.xyz.setXYZ(k,x,y,z);this.look.setXYZW(k,size,power,0,heat)}
 }
 // The oldest light of the range is used again, so a pool never grows.
 emit(from,to,x,y,z,vx,vy,vz,size,span,power){
  if(this.next<from||this.next>=to)this.next=from;
  const i=this.next++,n=i*3;
  this.at[n]=x;this.at[n+1]=y;this.at[n+2]=z;this.go[n]=vx;this.go[n+1]=vy;this.go[n+2]=vz;
  this.life[i]=this.span[i]=span;this.size[i]=size;this.power[i]=power;
 }
 drift(from,to,dt){
  for(let i=from;i<to;i++){
   if(this.life[i]<=0){if(this.look.array[i*16+1])this.put(i,0,0,0,0,0);continue}
   this.life[i]-=dt;const n=i*3,t=Math.max(0,this.life[i]/this.span[i]);
   for(let k=0;k<3;k++)this.at[n+k]+=this.go[n+k]*dt;
   this.put(i,this.at[n],this.at[n+1],this.at[n+2],this.size[i]*(.45+.55*t),this.power[i]*Math.min(1,t*1.7)*Math.min(1,(1-t)*9+.15),t);
  }
 }
 send(){this.xyz.needsUpdate=this.look.needsUpdate=true}
 free(){
  this.mesh.removeFromParent();
  let list=spare.get(this.count);if(!list)spare.set(this.count,list=[]);
  if(list.length<4)list.push(this.geometry);else this.geometry.dispose();
 }
}

// ------------------------------------------------------------- shared shapes
const shapes=new Map(),shape=(key,make)=>{if(!shapes.has(key))shapes.set(key,make(forge()));return shapes.get(key)};
let brightMaterial;
const bright=()=>brightMaterial??=new Basic({vertexColors:true,side:DoubleSide,toneMapped:false});
// A ring lying flat, its tube drawn with `sides` faces.
function hoop(quad,r,thick,tall,steps,sides,tint){
 const at=(i,j)=>{const t=i*tau/steps,s=j*tau/sides,out=r+thick*Math.cos(s);return [Math.sin(t)*out,tall*Math.sin(s),Math.cos(t)*out]};
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++)quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),typeof tint==="function"?tint(j,i):tint);
}
// A four-pointed star standing upright on the ring, turned outwards.
function star(triangle,angle,r,y,size,tint,core){
 const s=Math.sin(angle),k=Math.cos(angle),at=(u,v,w)=>[s*(r+w)+k*u,y+v,k*(r+w)-s*u];
 for(let i=0;i<8;i++){
  const p=j=>{const t=j*Math.PI/4,l=j%2?size*.3:size*(j%4?.72:1);return at(Math.sin(t)*l,Math.cos(t)*l,0)};
  for(const w of [size*.24,-size*.24])triangle(p(i),p(i+1),at(0,0,w),i%2?tint:core);
 }
}
const haloShape=()=>shape("halo",({triangle,quad,finish})=>{
 hoop(quad,.5,.026,.018,40,6,j=>j<3?white:gold);
 hoop(quad,.41,.009,.009,40,4,gold);
 for(let i=0;i<8;i++)star(triangle,i*tau/8,.5,.012,i%2?.085:.15,gold,white);
 return finish();
});
// The crown at a radius of one half. It is open in the middle, so the tip of a hat or a plume rises through it.
const crownShape=()=>shape("crown",({triangle,quad,jewel,finish})=>{
 const steps=36,wall=(low,high,r1,r2,tint)=>{for(let i=0;i<steps;i++){const p=(j,y,r)=>[Math.sin(j*tau/steps)*r,y,Math.cos(j*tau/steps)*r];quad(p(i,low,r1),p(i+1,low,r1),p(i+1,high,r2),p(i,high,r2),tint)}};
 wall(0,.1,.5,.505,0xd99a34);wall(0,.1,.462,.467,0x8d5a18);wall(.1,.1,.467,.505,0xffe6a0);
 hoop(quad,.5,.018,.016,steps,5,0xffd98a);
 // Points around the band, lower towards the back.
 for(let i=1;i<10;i++){
  const t=i*tau/10,tall=.1+.085*(1+Math.cos(t))*.5+.05,s=Math.sin(t),k=Math.cos(t),at=(u,y,w)=>[s*(.485+w)+k*u,y,k*(.485+w)-s*u];
  for(const w of [.022,-.022]){triangle(at(-.075,.095,w*.5),at(0,.095+tall,0),at(0,.13,w),0xf3bd57);triangle(at(0,.13,w),at(0,.095+tall,0),at(.075,.095,w*.5),0xd18f2c)}
  jewel(...at(0,.105+tall,0),.02,.03,.02,0xfff2c8);
 }
 // The moon, its horns up, bevelled on both faces.
 const n=22,y=.31,z=.505,r=.215,dip=.082,inner=.178,open=.62;
 const rim=(i,outer)=>{const t=(open+(1-2*open/tau)*tau*i/n);return outer?[-Math.sin(t)*r,y+Math.cos(t)*r]:null};
 const cut=([x,yy])=>{ // the same way seen from the raised centre of the smaller circle
  const cx=0,cy=y+dip,dx=x-cx,dy=yy-cy,l=Math.hypot(dx,dy)||1,m=Math.min(l,inner);return [cx+dx/l*m,cy+dy/l*m]};
 for(let i=0;i<n;i++){
  const o=rim(i,true),o2=rim(i+1,true),e=cut(o),e2=cut(o2),m=[(o[0]+e[0])/2,(o[1]+e[1])/2],m2=[(o2[0]+e2[0])/2,(o2[1]+e2[1])/2],thin=k=>.05*Math.sin(Math.PI*k/n)**.7+.004;
  for(const d of [1,-1]){
   quad([...o,z],[...o2,z],[...m2,z+d*thin(i+1)],[...m,z+d*thin(i)],0xffe6a0);
   quad([...m,z+d*thin(i)],[...m2,z+d*thin(i+1)],[...e2,z],[...e,z],0xd9992f);
  }
 }
 jewel(0,.315,z,.05,.066,.044,0x66dcff);jewel(0,.052,.51,.05,.04,.03,0x3fc4f0);
 for(const d of [-1,1])jewel(d*.2,.052,.468,.03,.028,.022,0xfff2c8);
 return finish();
});
const wispShape=()=>shape("wisp",({lathe,jewel,finish})=>{
 // A drop of fire with a curl at the tip, and two friendly eyes.
 lathe(0,0,0,1,[[-.105,0,0xff6a1c],[-.082,.062,0xff7a24],[-.02,.102,0xff8d2c],[.05,.082,0xffab3c],[.12,.046,0xffc95a,.012],[.19,.018,0xffe08a,.034],[.235,0,0xfff0b8,.058]],10);
 for(const d of [-1,1])lathe(d*.092,-.03,-.01,.9,[[-.02,0,0xff8d2c,d*-.012],[.02,.026,0xff9d34,d*.006],[.08,0,0xffd677,d*.026]],5);
 for(const d of [-1,1]){jewel(d*.04,.012,.093,.017,.027,.013,0x3a1408);jewel(d*.034,.022,.105,.006,.008,.004,0xffffff)}
 return finish();
});
// A light gauntlet in the hand bone's own measure: a shell around the fist, a flared cuff towards the elbow and a ring
// of stars. `room` is how far a hand reaches there.
const room=.155,cuffShape=()=>shape("cuff",({triangle,quad,finish})=>{
 const steps=14,ring=(y,r)=>Array.from({length:steps},(_,i)=>[Math.sin(i*tau/steps)*r,y,Math.cos(i*tau/steps)*r]);
 const rows=[[-.17,.1,0xffe08a],[-.16,room+.004,0xffe08a],[-.135,room+.02,gold],[-.11,room+.022,0xc2571a],[-.03,room+.01,0xc2571a],[-.02,room+.022,gold],[.0,room+.022,gold],[.01,room+.012,0xe27a22],[.09,room+.012,0xf08c2a],[.16,room*.86,0xf59a34],[.205,room*.55,0xffb24a],[.22,0,0xffb24a]].map(([y,r,tone])=>({at:ring(y,r),tone}));
 for(let k=0;k+1<rows.length;k++)for(let i=0;i<steps;i++){const j=(i+1)%steps;quad(rows[k].at[i],rows[k].at[j],rows[k+1].at[j],rows[k+1].at[i],rows[k].tone)}
 for(let i=0;i<4;i++)star(triangle,i*tau/4,room+.022,.075,.062,gold,white);
 return finish();
});
// Heroes who fight with claws or armoured fists hide their hands in them, so the light has to reach past those.
function fistReach(hand){
 let r=0;hand.updateWorldMatrix(true,true);inverse.copy(hand.matrixWorld).invert();
 for(const child of hand.children)child.traverse(part=>{
  if(!part.isMesh||!part.visible||mine(part))return;
  const p=part.geometry.attributes.position;local.multiplyMatrices(inverse,part.matrixWorld);
  for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(local);r=Math.max(r,q.length())}
 });
 return r>.3&&r<.8?r:0;
}

// ------------------------------------------------------------- the headwear
// Heads differ from hero to hero: horns, antlers, plumes, brims, hoods, a wardrobe hat, a forged helm. The pieces that
// share that space are placed by what is really there. `top[k]` is the highest point at k steps from the middle axis,
// `back[k]` and `side[k]` how far the head reaches at a height. Worked out once for each look and kept.
const step=.04,rings=36,low=-1,rows=60,measured=new Map();
let sum,found;
const mine=part=>part.name.startsWith("flair")||part.name==="style-twinkle"||part.name==="identity-halo";
function mark(part){
 if(mine(part)||!part.visible)return;
 if(part.isMesh)sum=(Math.imul(sum,31)+part.geometry.id)|0;
 else if(part.name==="style-fit")sum=(Math.imul(sum,31)+Math.round(part.scale.x*100)*9973+Math.round(part.rotation.x*200)*131+Math.round(part.rotation.y*200))|0;
 for(let i=0;i<part.children.length;i++)mark(part.children[i]);
}
function trace(part,matrix){
 if(mine(part)||!part.visible)return;
 // A hat is measured at rest: its sway and its equip bounce are covered by the room that is left around it.
 const rest=part.userData.rest,at=matrix.clone();
 if(rest){const calm=part.clone(false);calm.position.y=rest.y;calm.rotation.set(rest.x,0,0);calm.scale.setScalar(rest.size*1.05);calm.updateMatrix();at.multiply(calm.matrix)}
 else{part.updateMatrix();at.multiply(part.matrix)}
 if(part.isMesh&&!part.isSkinnedMesh){
  const p=part.geometry.attributes.position,index=part.geometry.index,count=index?index.count:p.count;
  for(let i=0;i+2<count;i+=3){
   [a,b,c].forEach((v,j)=>v.fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(at));
   // Corners alone would miss the middle of a large facet.
   const cut=Math.min(8,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.05)));
   for(let m=0;m<=cut;m++)for(let n=0;n<=cut-m;n++){
    q.copy(a).multiplyScalar(m/cut).addScaledVector(b,n/cut).addScaledVector(c,(cut-m-n)/cut);
    const r=Math.hypot(q.x,q.z),k=Math.floor(r/step),row=Math.round((q.y-low)/step);
    if(k<rings)found.top[k]=Math.max(found.top[k],q.y);
    if(row>=0&&row<rows){
     if(q.z<0&&Math.abs(q.x)<Math.max(.34,-q.z*.8))found.back[row]=Math.max(found.back[row],r);
     if(Math.abs(q.x)>Math.abs(q.z)*.7)found.side[row]=Math.max(found.side[row],Math.abs(q.x));
    }
   }
  }
 }
 for(const child of part.children)trace(child,at);
}
function survey(bone){
 sum=17;for(let i=0;i<bone.children.length;i++)mark(bone.children[i]);
 let known=measured.get(sum);
 if(!known){
  if(measured.size>=48)measured.clear();
  const key=sum;found=known={top:new Float32Array(rings).fill(-9),back:new Float32Array(rows),side:new Float32Array(rows)};
  for(const child of bone.children)trace(child,still);
  measured.set(key,known);
 }
 return known;
}
// The highest point between two distances from the middle axis.
function peak(top,from,to){
 let y=-9;for(let k=Math.max(0,Math.floor(from/step));k<rings&&k*step<to;k++)y=Math.max(y,top[k]);return y;
}
const reach=(list,y)=>{
 const row=(y-low)/step,k=Math.floor(row);let r=0;
 for(let i=k-1;i<=k+2;i++)if(i>=0&&i<rows)r=Math.max(r,list[i]);
 return r;
};
// The least height a piece over the head may start at, in the head bone's own measure, whatever the hero wears there.
const bald=.98;
// A royal costume has a floating crown of its own. It rides on the hero, not on the head, so it is asked for each time.
function overCrown(hero){
 if(!hero.crown)return -9;
 const seat=headSeat(hero);return seat?(crownTop(hero)+.27-seat[0])/seat[1]:2;
}
const sizes=[.6,.7,.8,.92,1.04,1.18];
function seatCrown(look){
 let best=null;
 for(const size of sizes){
  const inside=.43*size,seat=Math.max(bald-.2*size,peak(look.top,inside,.63*size)+.03),tip=peak(look.top,0,inside)-seat;
  // Low and wide sits best. A tall tip may pass through the open middle, but not bury the crown.
  const cost=seat-.42*size+Math.max(0,tip-.34)*1.2;
  if(!best||cost<best.cost-1e-6)best={cost,size,seat};
 }
 return best;
}

// ------------------------------------------------------------- the pieces
const tint=new Color();
const builders={
 "star-halo"(hero,item){
  const head=hero.rig.getObjectByName("head"),group=new Group();group.name="flair-top";head.add(group);
  const ring=new Mesh(haloShape(),bright());ring.name="flair-halo";group.add(ring);
  const lights=new Lights(item.sparks,group);for(let i=0;i<item.sparks;i++)lights.paint(i,tint.set(item.trim));
  let seen=null,height=0;
  return {group,tend(hero,dt,clock,calm){
   const look=survey(head),over=overCrown(hero);
   if(look!==seen){seen=look;height=Math.max(bald,peak(look.top,0,.72))+.17}
   group.position.y=Math.max(height,over)+(calm?.02:.02+.02*Math.sin(clock*1.7));
   ring.rotation.y=calm?0:clock*.42;
   for(let i=0;i<item.sparks;i++){
    const t=i*tau/item.sparks-clock*(calm?0:.3),beat=calm?.6:.5+.5*Math.sin(clock*2.6+i*2.4);
    lights.put(i,Math.sin(t)*.5,.03+.035*((i*5)%3),Math.cos(t)*.5,.1+.05*beat,.15+.6*beat*beat);
   }
   lights.send();
  },free(){lights.free()}};
 },
 "crescent-crown"(hero){
  const head=hero.rig.getObjectByName("head"),group=new Group();group.name="flair-top";head.add(group);
  const material=lit(new Standard({vertexColors:true,side:DoubleSide,emissive:0xffb84a,emissiveIntensity:.16}),"metal");material.userData.owned=true;
  const crown=new Mesh(crownShape(),material);crown.name="flair-crown";crown.castShadow=true;group.add(crown);
  let seen=null,seat=null;
  return {group,tend(hero){
   const look=survey(head);if(look!==seen){seen=look;seat=seatCrown(look);group.scale.setScalar(seat.size)}
   group.position.y=Math.max(seat.seat,overCrown(hero));
  },free(){material.dispose()}};
 },
 "ember-wisp"(hero,item){
  const group=new Group();group.name="flair-wisp";hero.root.add(group);
  const body=new Mesh(wispShape(),bright());body.name="flair-ember";group.add(body);
  const lights=new Lights(item.sparks,hero.root),head=hero.rig.getObjectByName("head");
  lights.paint(0,tint.set(item.base));for(let i=1;i<item.sparks;i++)lights.paint(i,tint.set(i%2?item.trim:item.base));
  let out=.95,seen=null,lag=0,wait=0,lean=0;
  return {group,tend(hero,dt,clock,calm){
   const look=survey(head),seat=headSeat(hero)??[.866,.7],y=seat[0]+.2;
   if(look!==seen){
    seen=look;out=.62;
    // Beside the shoulder, clear of everything the head carries at that height, horns and wings included.
    for(let h=y-.3;h<=y+.42;h+=.04)out=Math.max(out,reach(look.side,(h-seat[0])/seat[1])*seat[1]);
   }
   // A head that leans over in a blow pushes the ember aside instead of touching it.
   inverse.copy(hero.root.matrixWorld).invert();head.updateWorldMatrix(true,false);local.multiplyMatrices(inverse,head.matrixWorld);
   q.set(0,.45,0).applyMatrix4(local);const wants=Math.max(0,q.x)+Math.max(0,Math.abs(q.y-(seat[0]+.45*seat[1]))-.05)*.6;
   lean=wants>lean?wants:lean+(wants-lean)*Math.min(1,dt*5);
   const wide=Math.max(out,hero.suitShape?1.12:0)+.32+lean,t=clock*(calm?.35:1.25);
   // It is carried by the air: a runner leaves it a little behind.
   lag+=(clamp(Math.hypot(hero.vel?.x||0,hero.vel?.z||0)*.045,0,.34)-lag)*Math.min(1,dt*4);
   group.position.set(wide+.09*Math.cos(t),y+.07*Math.sin(t*1.7),.05+.2*Math.sin(t)-lag);
   group.rotation.set(-lag*.5,.35*Math.cos(t),calm?0:.12*Math.sin(t*1.7));
   const puff=calm?1:1+.05*Math.sin(clock*7);group.scale.set(1/puff,puff,1/puff);
   const {x,y:h,z}=group.position;
   lights.put(0,x,h+.01,z-.02,.36,.5+(calm?0:.07*Math.sin(clock*5.3)),.2);
   wait-=dt;if(wait<=0){
    wait=calm?.5:.13;const s=Math.random()*tau;
    lights.emit(1,item.sparks,x+Math.sin(s)*.06,h+.05,z+Math.cos(s)*.06,Math.sin(s)*.06,.3+Math.random()*.16,Math.cos(s)*.06-lag*1.6,.05+Math.random()*.03,.95,.85);
   }
   lights.drift(1,item.sparks,dt);lights.send();
  },free(){lights.free()}};
 },
 "spark-gloves"(hero,item){
  const hands=["handl","handr"].map(name=>hero.rig.getObjectByName(name)),cuffs=[];
  const material=lit(new Standard({vertexColors:true,side:DoubleSide,emissive:0xff8a1c,emissiveIntensity:.34}),"cloth");material.userData.owned=true;
  for(const hand of hands){const cuff=new Mesh(cuffShape(),material);cuff.castShadow=true;cuff.name="flair-cuff";hand.add(cuff);cuffs.push(cuff)}
  const lights=new Lights(item.sparks,hero.root);for(let i=0;i<item.sparks;i++)lights.paint(i,tint.set(i<2||i%3?item.base:item.trim));
  const glow=hands.map(hand=>.36+.45*fistReach(hand));
  let wait=0;
  return {tend(hero,dt,clock,calm){
   const busy=!calm&&(hero.anim==="attack"||hero.anim==="skill"||hero.anim==="finisher"||hero.anim==="heavy"||hero.anim==="dodge");
   inverse.copy(hero.root.matrixWorld).invert();
   wait-=dt;const spark=wait<=0;if(spark)wait=calm?.3:busy?.03:.08;
   for(let i=0;i<2;i++){
    local.multiplyMatrices(inverse,hands[i].matrixWorld);
    q.set(0,.02,0).applyMatrix4(local);
    lights.put(i,q.x,q.y,q.z,glow[i]*(busy?1.35:1)+(calm?0:.03*Math.sin(clock*6+i)),busy?.7:.38,.1);
    if(!spark)continue;
    const s=Math.random()*tau,r=glow[i]*.6+Math.random()*.07;
    lights.emit(2,item.sparks,q.x+Math.sin(s)*r,q.y+(Math.random()-.5)*.2,q.z+Math.cos(s)*r,Math.sin(s)*.2,.3+Math.random()*.4,Math.cos(s)*.2,busy?.12:.09,busy?.5:.7,1);
   }
   lights.drift(2,item.sparks,dt);lights.send();
  },free(){for(const cuff of cuffs)cuff.removeFromParent();material.dispose();lights.free()}};
 },
 "glow-steps"(hero,item,show){
  // Two lights. The soles belong to the hero: a print shines under each foot wherever the hero goes, stands or turns.
  // The trail stays on the floor of the arena where it was left, so its world matrix never moves. It still hangs on the
  // hero, to change scene and visibility together. In the fitting room the trail walks around the hero and turns along.
  const prints=11,lights=new Lights(item.sparks,hero.root),mesh=lights.mesh,soles=new Lights(2,hero.root);
  mesh.name="flair-steps";soles.mesh.name="flair-soles";mesh.renderOrder=soles.mesh.renderOrder=1;
  if(!show)mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false;
  for(let i=0;i<item.sparks;i++)lights.paint(i,tint.set(i<prints||i%2?item.base:item.trim));
  for(let i=0;i<2;i++)soles.paint(i,tint.set(item.base));
  const feet=["footl","footr"].map(name=>hero.rig.getObjectByName(name));
  const last=new Vec(),life=new Float32Array(prints),span=show?3:2.4;let known=false,gone=0,foot=1,next=0,turn=0,wait=0;
  const lay=(to,i,x,y,z,dx,dz,w,l)=>{for(let k=0;k<4;k++){const u=k===1||k===2?w:-w,v=k>1?l:-l;to.xyz.setXYZ(i*4+k,x+dz*u+dx*v,y,z-dx*u+dz*v)}};
  const press=(x,y,z,dx,dz)=>{
   const i=next;next=(next+1)%prints;life[i]=span;foot=-foot;
   x+=dz*.2*foot;z-=dx*.2*foot;lay(lights,i,x,y,z,dx,dz,.2,.34);
   for(let k=0;k<2;k++){const s=Math.random()*tau;lights.emit(prints,item.sparks,x+Math.sin(s)*.12,y+.05,z+Math.cos(s)*.12,Math.sin(s)*.14,.5+Math.random()*.45,Math.cos(s)*.14,.095,.9,.95)}
  };
  return {tend(hero,dt,clock,calm){
   const scale=hero.root.scale.x||1,lift=(hero.hop||0)+(hero.hover||0),floor=hero.root.position.y-lift+.02,ground=.02/scale-lift/scale;
   inverse.copy(hero.root.matrixWorld).invert();
   for(let i=0;i<2;i++){
    let x=(i?-1:1)*.15,z=.04,dx=0,dz=1,up=0;
    if(feet[i]){
     feet[i].updateWorldMatrix(true,false);local.multiplyMatrices(inverse,feet[i].matrixWorld);
     const e=local.elements,l=Math.hypot(e[8],e[10]);x=e[12];z=e[14];up=Math.max(0,e[13]-ground-.16);
     // The foot points forwards in its own space. A foot that hangs straight down keeps the hero's direction.
     if(l>.35){dx=e[8]/l;dz=e[10]/l}
    }
    lay(soles,i,x+dx*.05,ground,z+dz*.05,dx,dz,.215,.33);
    const power=(hero.alive===false?0:1.15)*clamp(1-up*2.2,.25,1)*(calm?1:.92+.08*Math.sin(clock*4+i*2));
    for(let k=i*4;k<i*4+4;k++)soles.look.setXYZW(k,0,power,1,.35);
   }
   soles.send();
   if(show){
    wait-=dt;if(wait<=0){wait=calm?.6:.26;turn+=.5;press(Math.sin(turn)*.98,.012,Math.cos(turn)*.98,Math.cos(turn),-Math.sin(turn))}
   }else{
    const p=hero.pos,dx=p.x-last.x,dz=p.z-last.z,far=Math.hypot(dx,dz);
    if(!known||far>2.5)gone=0;
    else if(hero.alive!==false&&far>1e-4){
     gone+=far;
     if(gone>=.8){gone%=.8;press(p.x,floor,p.z,dx/far,dz/far)}
    }
    known=true;last.copy(p);
   }
   for(let i=0;i<prints;i++){
    if(life[i]>0)life[i]=Math.max(0,life[i]-dt);
    const t=life[i]/span,power=1.1*Math.min(1,t*1.6);
    for(let k=i*4;k<i*4+4;k++)lights.look.setXYZW(k,0,power,1,.25+.75*t*t);
   }
   lights.drift(prints,item.sparks,dt);lights.send();
  },free(){mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=true;lights.free();soles.free()}};
 },
 "wind-scarf":windScarf
};

// ------------------------------------------------------------- the scarf
// Two light ribbons of nine points each, pulled along by the hero, bent by the air and laid over whatever hangs at the
// back: hair, hood, armour and the cape in its present swing. The points move in the arena and are written in the
// hero's own space, so the knot can never come loose from the body.
const points=9,link=.112,tails=2,across=[-1,-.7,.7,1],ribbons=[],capeRows=new Map();
function ribbonShape(){
 const g=new Geometry(),n=tails*points*4,index=[],tones=new Float32Array(n*3),body=new Color(0x18c2ae),dark=new Color(0x0f9aa2),trim=new Color(0xffd66e);
 for(let t=0;t<tails;t++)for(let i=0;i<points;i++)for(let k=0;k<4;k++){
  const at=(t*points+i)*4+k,tone=k===0||k===3||i===points-1?trim:t?dark:body;tones.set([tone.r,tone.g,tone.b],at*3);
  if(i<points-1&&k<3)index.push(at,at+1,at+5,at,at+5,at+4);
 }
 g.setAttribute("position",new Attribute(new Float32Array(n*3),3));
 g.setAttribute("color",new Attribute(tones.slice(),3));g.userData.tones=tones;g.setIndex(index);return g;
}
// How far back the cape reaches at each height, in its own space.
function capeBack(cape){
 const key=cape.geometry;let list=capeRows.get(key);
 if(!list){
  capeRows.set(key,list=new Float32Array(12));
  const p=key.attributes.position;
  for(let i=0;i<p.count;i++){const row=clamp(Math.round(-p.getY(i)*12),0,11);for(const k of [row-1,row,row+1])if(k>=0&&k<12)list[k]=Math.min(list[k],p.getZ(i))}
 }
 return list;
}
const knotShape=()=>shape("knot",({lathe,jewel,finish})=>{
 for(const d of [-1,1])lathe(d*.05,0,0,.95,[[-.05,.02,0x14a9ae,d*.03],[-.005,.05,0x1fd3bd,d*.055],[.05,.036,0x35e6cf,d*.075],[.075,0,0xffcf62,d*.08]],6);
 jewel(0,.005,-.05,.055,.062,.045,0xffd66e);return finish();
});
// A soft roll around the collar, as wide as the hero's own armour is there.
const collars=new Map();
function collarShape(hero){
 const base=hero.identity?.collar.geometry??null;
 if(collars.has(base))return collars.get(base);
 const steps=24,out=new Float32Array(steps).fill(.3),p=base?.attributes.position;
 for(let i=0;i<(p?.count||0);i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);
  if(y<.1||y>.36||r>.5)continue;
  const k=Math.round(Math.atan2(x,z)/tau*steps+steps)%steps;for(const j of [k-1,k,k+1])out[(j+steps)%steps]=Math.max(out[(j+steps)%steps],r);
 }
 const {quad,finish}=forge(),smooth=i=>{let r=0;for(let j=-2;j<=2;j++)r+=out[(i+j+steps*2)%steps];return Math.max(r/5,out[(i+steps)%steps]*.97)+.045};
 const at=(i,j)=>{const t=i*tau/steps,s=j*tau/7,r=smooth(i%steps)+.066*Math.cos(s);return [Math.sin(t)*r,.205-.05*Math.cos(t)+.08*Math.sin(s)+.008*Math.sin(i*2.1),Math.cos(t)*r]};
 for(let i=0;i<steps;i++)for(let j=0;j<7;j++)quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),j===2?0xffd66e:j%2?0x13b3a2:0x0f9a94);
 const g=finish();collars.set(base,g);return g;
}
function windScarf(hero){
 const chest=hero.rig.getObjectByName("chest"),head=hero.rig.getObjectByName("head");
 // The edge light of the bodies and strong lamps wash a flat ribbon out to white, so the tails keep
 // their own colour and only the folds shade it.
 const material=lit(new Standard({vertexColors:true,side:DoubleSide,emissive:0x0d8f84,emissiveIntensity:.4}),"cloth");material.userData.owned=true;
 const geometry=ribbons.pop()??ribbonShape(),sheet=new Basic({vertexColors:true,side:DoubleSide}),mesh=new Mesh(geometry,sheet),knot=new Mesh(knotShape(),material);
 const wrap=new Mesh(collarShape(hero),material);wrap.name="flair-wrap";chest.add(wrap);
 mesh.name="flair-scarf";mesh.frustumCulled=false;knot.name="flair-knot";hero.root.add(mesh,knot);
 const n=tails*points,now=new Float32Array(n*3),old=new Float32Array(n*3),headIn=inverse.clone(),capeIn=inverse.clone(),rootIn=inverse.clone();
 const xyz=geometry.attributes.position,shades=geometry.attributes.color,tones=geometry.userData.tones,anchor=new Vec(),back=new Vec(),right=new Vec();
 let look=null,cape=null,scale=1,floor=0,ready=false;
 // Moves one point out of everything it may not enter.
 const clear=v=>{
  if(cape){
   q.copy(v).applyMatrix4(capeIn);
   if(q.y<.06&&q.y>-.98&&Math.abs(q.x)<.46&&q.z<.5){
    const limit=cape[clamp(Math.round(-q.y*12),0,11)]-.055;
    if(q.z>limit){q.z=limit;v.copy(q).applyMatrix4(hero.cape.matrixWorld)}
   }
  }
  q.copy(v).applyMatrix4(headIn);
  let limit=reach(look.back,q.y);
  if(limit){limit=Math.min(limit,1.3)+.06;const r=Math.hypot(q.x,q.z);if(r<limit){if(r<.02)q.z=-limit;else{q.x*=limit/r;q.z*=limit/r}v.copy(q).applyMatrix4(head.matrixWorld)}}
  q.copy(v).applyMatrix4(rootIn);
  if(q.y<.95){const r=Math.hypot(q.x,q.z);if(r<.37){if(r<.02)q.z=-.37;else{q.x*=.37/r;q.z*=.37/r}v.copy(q).applyMatrix4(hero.root.matrixWorld)}}
  if(v.y<floor)v.y=floor;
 };
 return {tend(hero,dt,clock,calm){
  look=survey(head);cape=hero.cape?.visible?capeBack(hero.cape):null;
  const root=hero.root,e=root.matrixWorld.elements;scale=root.scale.x;floor=root.position.y-(hero.hop||0)-(hero.hover||0)+.05;
  head.updateWorldMatrix(true,false);headIn.copy(head.matrixWorld).invert();rootIn.copy(root.matrixWorld).invert();
  if(cape){hero.cape.updateWorldMatrix(false,false);capeIn.copy(hero.cape.matrixWorld).invert()}
  back.set(-e[8],0,-e[10]).normalize();right.set(e[0],0,e[2]).normalize();
  // The knot lies at the nape, on top of the hair or the hood that covers it.
  anchor.setFromMatrixPosition(chest.matrixWorld);anchor.y+=.13*scale;anchor.addScaledVector(back,.3*scale);
  // Under the rim of a helmet or a hood there is room near the neck. Without this the tails would hang in the air behind it.
  const top=anchor.y;let k=0;
  for(;k<6;k++){q.copy(anchor).applyMatrix4(headIn);if(reach(look.back,q.y)<.45)break;anchor.y-=.045*scale}
  if(k===6)anchor.y=top;
  clear(anchor);clear(anchor);
  const first=!ready||Math.abs(anchor.x-now[0])+Math.abs(anchor.z-now[2])>2.5;ready=true;
  const h=clamp(dt,.004,.034),keep=Math.pow(.05,h),fall=-5.2*h*h,gust=calm?.25:1,length=link*scale;
  for(let t=0;t<tails;t++){
   const start=t*points,d=t?1:-1;
   for(let i=0;i<points;i++){
    const k=(start+i)*3;
    if(first){a.copy(anchor).addScaledVector(right,d*.07*scale).addScaledVector(back,i*length*.45);a.y-=i*length*.88;now[k]=old[k]=a.x;now[k+1]=old[k+1]=a.y;now[k+2]=old[k+2]=a.z}
    if(i<1){a.copy(anchor).addScaledVector(right,d*.07*scale);now[k]=a.x;now[k+1]=a.y;now[k+2]=a.z;continue}
    // Air: a breeze from the front and a slow wave that travels down the cloth.
    const wave=Math.sin(clock*3.1-i*.75+t*1.9)*gust,air=(1.5+1.1*Math.sin(clock*1.3+t))*gust*h*h,sway=wave*1.9*h*h;
    const x=now[k],y=now[k+1],z=now[k+2];
    now[k]+=(x-old[k])*keep+back.x*air+right.x*(sway+d*.5*h*h);
    now[k+1]+=(y-old[k+1])*keep+fall+wave*.9*h*h;
    now[k+2]+=(z-old[k+2])*keep+back.z*air+right.z*(sway+d*.5*h*h);
    old[k]=x;old[k+1]=y;old[k+2]=z;
   }
   for(let round=0;round<3;round++)for(let i=1;i<points;i++){
    const k=(start+i)*3,p=k-3;
    let x=now[k]-now[p],y=now[k+1]-now[p+1],z=now[k+2]-now[p+2];const r=Math.hypot(x,y,z)||1e-5,m=length/r;
    a.set(now[p]+x*m,now[p+1]+y*m,now[p+2]+z*m);clear(a);
    now[k]=a.x;now[k+1]=a.y;now[k+2]=a.z;
   }
  }
  // From points to cloth. The width follows the shoulders and twists a little on the way down.
  aside.copy(right).transformDirection(rootIn);
  for(let t=0;t<tails;t++)for(let i=0;i<points;i++){
   const k=(t*points+i)*3,n0=(t*points+Math.max(0,i-1))*3,n1=(t*points+Math.min(points-1,i+1))*3;
   // The drawn line is a little smoother than the pulled one, so a push from the body never crumples the cloth.
   const ease=i>0&&i<points-1?.25:0;
   a.set(now[k]*(1-2*ease)+(now[n0]+now[n1])*ease,now[k+1]*(1-2*ease)+(now[n0+1]+now[n1+1])*ease,now[k+2]*(1-2*ease)+(now[n0+2]+now[n1+2])*ease).applyMatrix4(rootIn);
   b.set(now[n1]-now[n0],now[n1+1]-now[n0+1],now[n1+2]-now[n0+2]).transformDirection(rootIn);
   const turn=(calm?.08:.16*Math.sin(clock*2.3-i*.6+t*2))*(i/points);
   c.copy(aside).multiplyScalar(Math.cos(turn)).addScaledVector(up,Math.sin(turn));c.addScaledVector(b,-c.dot(b));
   if(c.lengthSq()<1e-4)c.copy(aside);c.normalize();away.crossVectors(b,c);
   const fold=.62+.38*Math.min(1,Math.abs(away.z)*.75+Math.abs(away.y)*.55);
   const wide=(.06+.1*Math.min(1,i/3))*(i===points-1?.92:1);
   for(let j=0;j<4;j++){
    const at=(t*points+i)*4+j,s=across[j]*wide,tip=i===points-1&&(j===0||j===3)?.08:0;
    xyz.setXYZ(at,a.x+c.x*s+b.x*tip,a.y+c.y*s+b.y*tip,a.z+c.z*s+b.z*tip);shades.setXYZ(at,tones[at*3]*fold,tones[at*3+1]*fold,tones[at*3+2]*fold);
   }
  }
  xyz.needsUpdate=shades.needsUpdate=true;
  knot.position.copy(anchor).applyMatrix4(rootIn);knot.position.z-=.015;
 },free(){mesh.removeFromParent();knot.removeFromParent();wrap.removeFromParent();material.dispose();sheet.dispose();if(ribbons.length<4)ribbons.push(geometry);else geometry.dispose()}};
}

// ------------------------------------------------------------- on and off
export function shedCosmetics(hero){
 shedStyleSets(hero);
 for(const piece of hero.flair?.pieces||[]){piece.free();piece.group?.removeFromParent()}
 hero.flair=null;
}
// `trial` is the piece being tried on in the fitting room.
export function dressCosmetics(hero,state,trial,styleTrial){
 shedCosmetics(hero);
 const occupied=new Set(wornStyleSets(state,hero.job,styleTrial).map(item=>item.slot));
 const blocked={top:"head",neck:"neck_back",hands:"hands"};
 const list=(hero.root&&hero.rig?wornCosmetics(state,hero.job,trial):[]).filter(item=>!occupied.has(blocked[item.spot]));
 if(!list.length)return;
 hero.flair={clock:0,items:list.map(item=>item.id),pieces:list.map(item=>builders[item.id](hero,item,trial===item.id))};
}
// Once per drawn frame, after the body is posed.
export function tendCosmetics(hero,dt,calm=false){
 tendStyleSets(hero);
 const flair=hero.flair;if(!flair)return;
 dt=clamp(dt,0,.05);flair.clock=(flair.clock+dt)%3600;
 hero.root.updateWorldMatrix(false,false);
 if(!flair.chest)flair.chest=hero.rig.getObjectByName("chest");
 const shown=hero.alive!==false;
 for(const name of flair.items)if(name==="spark-gloves"){
  // Both hands hang on the chest, so its line of bones is brought up to date once for the pair.
  const l=flair.left??=hero.rig.getObjectByName("handl"),r=flair.right??=hero.rig.getObjectByName("handr");
  l.updateWorldMatrix(true,false);r.updateWorldMatrix(true,false);
 }else if(name==="wind-scarf")flair.chest.updateWorldMatrix(true,false);
 for(const piece of flair.pieces){
  if(piece.group)piece.group.visible=shown;
  piece.tend(hero,dt,flair.clock,calm);
 }
}
// What a picture of the whole hero has to leave room for.
export function tallCosmetics(hero,visit){
 tallStyleSets(hero,visit);
 for(const piece of hero.flair?.pieces||[])if(piece.group)piece.group.traverse(part=>{if(part.isMesh&&part.name!=="flair-lights")visit(part)});
}
