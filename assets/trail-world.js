// Scenery, people and signposts of the story road. Built from coloured triangles that share
// a handful of materials, so a whole village costs about as many draw calls as one hero.
import {Et as Geometry,yt as Attribute,We as Standard,De as Basic,ne as Mesh,ie as Color,at as DoubleSide,Qe as Group} from "./three-runtime.js";

const tau=Math.PI*2,add=2;
// Repeatable "random" so every visit shows the same village.
const rnd=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)};
const shade=new Color();
export function batch(){
 const pos=[],rgb=[];
 const tri=(a,b,c,tint,la=1,lb=la,lc=la)=>{
  pos.push(...a,...b,...c);shade.set(tint);
  for(const l of [la,lb,lc])rgb.push(shade.r*l,shade.g*l,shade.b*l);
 };
 const quad=(a,b,c,d,tint,low=1,high=low)=>{tri(a,b,c,tint,low,low,high);tri(a,c,d,tint,low,high,high)};
 // Lower edges are darker: cheap contact shading that keeps every prop on the ground.
 const kit={
  tri,quad,
  tile(x,y,z,w,d,tint,l=1){quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],tint,l)},
  patch(x,y,z,r,tint,n=9,sz=1,l=1){for(let i=0;i<n;i++){const q=j=>{const a=j*tau/n,k=r*(.86+.28*rnd(j%n+x*3+z));return [x+Math.sin(a)*k,y,z+Math.cos(a)*k*sz]};tri([x,y,z],q(i),q(i+1),tint,l)}},
  cone(x,y,z,r,h,top,tint,n=8,depth=1,low=.66){
   const at=(j,high)=>{const a=(j+.5)*tau/n,k=high?top:r;return [x+Math.sin(a)*k,y+(high?h:0),z+Math.cos(a)*k*depth]};
   for(let i=0;i<n;i++){
    if(top)quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),tint,low,1);else tri(at(i,0),at(i+1,0),[x,y+h,z],tint,low,low,1);
    if(top)tri(at(i,1),at(i+1,1),[x,y+h,z],tint);
   }
  },
  box(x,y,z,w,h,d,tint,low=.7){
   const [l,r,b,f]=[x-w/2,x+w/2,z-d/2,z+d/2],t=y+h;
   quad([l,y,f],[r,y,f],[r,t,f],[l,t,f],tint,low,1);quad([r,y,b],[l,y,b],[l,t,b],[r,t,b],tint,low,1);
   quad([l,y,b],[l,y,f],[l,t,f],[l,t,b],tint,low,1);quad([r,y,f],[r,y,b],[r,t,b],[r,t,f],tint,low,1);
   quad([l,t,f],[r,t,f],[r,t,b],[l,t,b],tint);
  },
  // Pitched roof with its ridge along the road.
  gable(x,y,z,w,h,d,tint,wall){
   const [l,r,b,f]=[x-w/2,x+w/2,z-d/2,z+d/2],t=y+h,e=.16;
   quad([l,y,f],[l,y,b],[x,t,b],[x,t,f],tint,.74,1.08);quad([r,y,b],[r,y,f],[x,t,f],[x,t,b],tint,.74,1.08);
   quad([l,y-e,f],[l,y-e,b],[l,y,b],[l,y,f],tint,.5);quad([r,y-e,b],[r,y-e,f],[r,y,f],[r,y,b],tint,.5);
   for(const s of [f-.3,b+.3])tri([l+.35,y,s],[r-.35,y,s],[x,t-.2,s],wall,.86);
   for(let i=1;i<4;i++)for(const s of [-1,1]){const k=i/4,px=x+s*(w/2)*(1-k),py=y+h*k+.02;quad([px,py,f],[px,py,b],[px-s*.1,py+.07,b],[px-s*.1,py+.07,f],tint,.62)}
  },
  ball(x,y,z,r,tint,sy=1,n=8,m=5){
   const at=(i,j)=>{const a=i*tau/n,b=j*Math.PI/m;return [x+Math.sin(b)*Math.sin(a)*r,y-Math.cos(b)*r*sy,z+Math.sin(b)*Math.cos(a)*r]};
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const low=.68+.34*j/m,high=.68+.34*(j+1)/m;
    if(j)tri(at(i,j),at(i+1,j),at(i+1,j+1),tint,low,low,high);
    if(j<m-1||!j)tri(at(i,j),at(i+1,j+1),at(i,j+1),tint,low,high,high);
   }
  },
  limb(a,b,r,tint,n=5,end=r){
   const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=Math.hypot(...d)||1,u=d.map(v=>v/len);
   const side=Math.abs(u[1])<.9?[u[2],0,-u[0]]:[1,0,0],sl=Math.hypot(...side)||1,s=side.map(v=>v/sl);
   const t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];
   const at=(o,i,k)=>{const c=Math.cos(i*tau/n)*k,q=Math.sin(i*tau/n)*k;return [0,1,2].map(j=>o[j]+s[j]*c+t[j]*q)};
   for(let i=0;i<n;i++)quad(at(a,i,r),at(a,i+1,r),at(b,i+1,end),at(b,i,end),tint,.8,1);
  },
  mesh(material){
   const geo=new Geometry();
   geo.setAttribute("position",new Attribute(new Float32Array(pos),3));
   geo.setAttribute("color",new Attribute(new Float32Array(rgb),3));
   geo.computeBoundingSphere?.();
   return new Mesh(geo,material);
  },
  get size(){return pos.length/9}
 };
 return kit;
}
export function materials(){
 const all=[];
 const keep=m=>{all.push(m);return m};
 return {
  lit:keep(new Standard({vertexColors:true,flatShading:true,roughness:.84,metalness:.02,side:DoubleSide})),
  glow:()=>keep(new Basic({vertexColors:true,toneMapped:false,side:DoubleSide})),
  light:()=>keep(new Basic({vertexColors:true,toneMapped:false,side:DoubleSide,transparent:true,blending:add,depthWrite:false,fog:false})),
  dispose(){for(const m of all)m.dispose()}
 };
}

const themes=[
 {ground:0x6d9a48,soft:0x86b356,road:0xdcbf92,joint:0x9c7a55,kerb:0xf0e3c4,water:0x3aa7cf,foam:0xc9f5ff,wood:0x8d5b33,plank:0xb77d49,glow:0xffd35c,walls:[0xfff0d2,0xffe0b0,0xf7e6d8,0xe9f1e4],roofs:[0xd6503c,0x2f8c96,0xe49a34,0x8d5aa6],leaf:[0x4f9a3f,0x74b548,0x3c8448],flower:[0xff6f91,0xffd447,0xffffff,0xb07cff]},
 {ground:0x24615a,soft:0x2f7d68,road:0x6f8f8a,joint:0x2c4a4e,kerb:0xa9d6c8,water:0x2c8fb8,foam:0xb7fff0,wood:0x5d4358,plank:0x7d6078,glow:0x8ffff0,walls:[0x4a3a52],roofs:[0x2f9c84],leaf:[0x1f7d6a,0x2fa37c,0x186058],flower:[0x7dfff0,0xc79bff,0xffffff,0x86c7ff]},
 {ground:0x4a3c48,soft:0x5a4852,road:0x8d7a78,joint:0x3a2c36,kerb:0xb59c92,water:0xff6a1e,foam:0xffd25a,wood:0x4a342f,plank:0x6d5048,glow:0xffa03c,walls:[0x8a7672,0x9c8478,0x776468],roofs:[0x7a3230,0x5a3a48],leaf:[0x55403c,0x6a4a40],flower:[0xff8a3c,0xffc04a]},
 {ground:0x3a2f62,soft:0x4a3c7c,road:0x9384bf,joint:0x382c60,kerb:0xd6c8ff,water:0x5a3aa8,foam:0xd0b4ff,wood:0x4a3c80,plank:0x6656a6,glow:0xffcf66,walls:[0x54489a],roofs:[0x8a5ad0],leaf:[0x6a4fd0,0x8f6cf0],flower:[0xffd76a,0x9fe8ff,0xffffff]}
];
export const themeOf=wave=>themes[wave-1];

// ------------------------------------------------------------- shared ground
function ground(b,t,wave){
 b.tile(0,-.02,0,130,130,t.ground);
 for(let i=0;i<46;i++){
  const side=i%2?1:-1,z=36-i*1.62;
  if(Math.abs(z)<10.5)continue;
  b.patch(side*(7.5+rnd(i)*9),-.005+.0008*i,z,1.5+rnd(i+9)*2.4,i%3?t.soft:t.ground,9,.8,i%3?1:.88);
 }
 // River across the middle, with a bank on both sides.
 b.tile(0,.002,0,130,18.4,t.ground,.7);b.tile(0,.012,0,130,16.6,t.water,wave===3?1:.92);
 for(let i=0;i<34;i++){
  const x=(rnd(i+40)*2-1)*26;if(Math.abs(x)<5.6)continue;
  b.tile(x,.03,(rnd(i+80)*2-1)*7.4,1.2+rnd(i)*2.4,.09,t.foam,.92);
 }
 for(let i=0;i<20;i++){const x=(i-9.5)*2.6;if(Math.abs(x)>5)for(const s of [-1,1])b.ball(x+rnd(i)*.8,.05,s*(8.5+rnd(i+3)*.5),.34+rnd(i+5)*.3,t.kerb,.6,6,3)}
 // Road: rounded cobbles in staggered rows, sand between them.
 for(const [from,to] of [[45,8.6],[-8.6,-28]]){
  b.tile(0,.02,(from+to)/2,11.3,from-to,t.joint);
  for(let row=0,z=from-.5;z>to;z-=1,row++)for(let i=0;i<6;i++){
   const w=1.86,x=(i-2.5)*w+(row%2?.3:-.3);
   if(Math.abs(x)>5.1)continue;
   b.tile(x,.034,z,w-.13,.88,t.road,.86+.2*rnd(row*7+i));
   if(rnd(row*3+i*11)>.72)b.tile(x-.2,.038,z-.1,w*.42,.3,t.kerb,.86);
  }
 }
 for(let i=-28;i<=45;i++){
  const z=i;if(Math.abs(z)<8.6)continue;
  for(const s of [-1,1])b.box(s*5.72,0,z,.42,.2,.9,t.kerb);
 }
}
function bridge(b,t){
 b.box(0,-.4,0,9.9,.42,18.6,t.kerb,.8);
 for(let i=0;i<24;i++)b.box(0,.02,-8.9+i*.775,8.9,.05,.68,t.plank,.9);
 for(const s of [-1,1]){
  b.box(s*4.78,0,0,.34,.62,18.4,t.kerb);b.box(s*4.78,.62,0,.5,.12,18.6,t.kerb,1);
  for(const z of [-9.1,-4.5,0,4.5,9.1])b.box(s*4.78,0,z,.62,1.05,.62,t.kerb);
  for(let i=0;i<3;i++)b.cone(s*5.1,-.2,-5+i*5,.8,.5,1,t.kerb,8);
 }
}
// ---------------------------------------------------------- props by the road
const lampPost=(b,g,t,x,z)=>{
 b.cone(x,0,z,.24,.2,.16,t.wood,6);b.limb([x,.1,z],[x,2.3,z],.07,t.wood);
 const s=x>0?-1:1;b.limb([x,2.25,z],[x+s*.5,2.42,z],.05,t.wood);
 b.cone(x+s*.5,2.22,z,.05,.17,.22,t.wood,6);b.cone(x+s*.5,2.5,z,.24,.2,0,t.wood,6);
 g.cone(x+s*.5,1.92,z,.13,.32,.19,t.glow,6,1,1);
};
const tree=(b,t,x,z,k=1,i=0)=>{
 b.limb([x,0,z],[x+.1*k,1.5*k,z],.2*k,t.wood,6,.14*k);
 const leaf=t.leaf[i%t.leaf.length];
 b.ball(x,2.1*k,z,1.05*k,leaf,.9);b.ball(x+.6*k,1.75*k,z+.35*k,.68*k,leaf,.9,7,4);b.ball(x-.62*k,1.85*k,z-.1*k,.72*k,leaf,.9,7,4);b.ball(x+.1*k,2.85*k,z,.62*k,t.leaf[(i+1)%t.leaf.length],.9,7,4);
};
const pine=(b,t,x,z,k=1,i=0)=>{
 b.limb([x,0,z],[x,2*k,z],.22*k,t.wood,6,.12*k);
 for(let j=0;j<4;j++)b.cone(x,(1+j*.95)*k,z,(1.6-.32*j)*k,1.5*k,0,t.leaf[(i+j)%t.leaf.length],8,1,.6);
};
const flowers=(b,t,x,z,n=6,i=0)=>{
 for(let j=0;j<n;j++){
  const a=rnd(i*13+j)*tau,r=.2+rnd(i+j*5)*.7,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
  b.cone(px,0,pz,.05,.24,.02,t.leaf[0],4);b.ball(px,.3,pz,.1,t.flower[(i+j)%t.flower.length],.8,5,3);
 }
};
const fence=(b,t,x,z,n)=>{for(let j=0;j<n;j++){b.box(x,0,z-j*.5,.12,.72,.16,t.kerb);b.cone(x,.72,z-j*.5,.11,.16,0,t.kerb,4)}for(const y of [.26,.52])b.box(x,y,z-(n-1)*.25,.07,.09,n*.5,t.kerb,1)};
const barrel=(b,t,x,z)=>{b.cone(x,0,z,.3,.36,.38,t.plank,8);b.cone(x,.36,z,.38,.36,.3,t.plank,8,1,1);b.cone(x,.3,z,.385,.1,.385,0x5a6472,8)};

function house(b,g,t,side,z,i,big=1){
 const w=4.2,d=4.4*big,h=2.5+.5*rnd(i),x=side*(7.25+w/2),face=side*7.25,wall=t.walls[i%t.walls.length],roof=t.roofs[i%t.roofs.length];
 b.box(x,0,z,w+.2,.35,d+.2,t.kerb);b.box(x,.35,z,w,h,d,wall,.84);
 // Timber frame.
 for(const e of [-1,1]){b.box(face,.35,z+e*(d/2-.1),.16,h,.2,t.wood);b.box(face-side*.02,.35,z+e*.62,.12,h*.62,.14,t.wood)}
 b.box(face,.35+h*.6,z,.14,.14,d,t.wood);b.box(face,h+.22,z,.18,.18,d,t.wood);
 b.gable(x,h+.35,z,w+1.3,1.9,d+.9,roof,wall);
 b.box(x+side*.9,h+1,z-d*.2,.55,1.6,.55,t.kerb);b.box(x+side*.9,h+2.6,z-d*.2,.7,.14,.7,t.joint);
 // Door, with a step and a warm lamp above it.
 b.box(face-side*.05,.3,z,.14,1.5,.94,t.wood);b.box(face-side*.1,.34,z,.12,1.36,.74,roof,.9);b.box(face-side*.4,0,z,.7,.2,1.2,t.kerb);g.ball(face-side*.18,1,z+.24,.05,t.glow,1,5,3);
 g.cone(face-side*.26,1.94,z,.1,.22,.15,t.glow,6,1,1);
 for(const e of [-1,1]){
  const wz=z+e*(d/2-1.02);
  g.box(face-side*.05,1.05,wz,.1,.82,.78,t.glow,1);
  b.box(face-side*.1,1.05,wz,.06,.82,.07,t.wood);b.box(face-side*.1,1.42,wz,.06,.07,.78,t.wood);
  for(const s of [-1,1])b.box(face-side*.08,1.02,wz+s*.52,.1,.9,.22,roof);
  b.box(face-side*.2,.78,wz,.32,.22,.94,t.wood);
  for(let j=0;j<4;j++)b.ball(face-side*.24,1.05,wz-.33+j*.22,.11,t.flower[(i+j)%t.flower.length],.9,5,3);
 }
 g.box(x-side*(w/2+.1)*.62,h+.95,z+d/2+.17,.5,.5,.06,t.glow,1);
}
function stall(b,g,t,x,z,i){
 const s=Math.sign(x);
 for(const e of [-1,1]){b.limb([x-s*.9,0,z+e*1.3],[x-s*.9,2.1,z+e*1.3],.07,t.wood);b.limb([x+s*.8,0,z+e*1.3],[x+s*.8,2.6,z+e*1.3],.07,t.wood)}
 b.box(x-s*.6,0,z,.8,.92,2.7,t.plank);
 for(let j=0;j<6;j++){const z0=z-1.5+j*.5,c=j%2?0xffffff:t.roofs[i%t.roofs.length];b.quad([x-s*1.35,2,z0],[x-s*1.35,2,z0+.5],[x+s*.9,2.75,z0+.5],[x+s*.9,2.75,z0],c,.9,1.05);b.quad([x-s*1.35,1.72,z0+.05],[x-s*1.35,1.72,z0+.45],[x-s*1.35,2,z0+.5],[x-s*1.35,2,z0],c,.85)}
 for(let j=0;j<8;j++)b.ball(x-s*.62,1,z-1.05+j*.3,.14,t.flower[j%t.flower.length],1,6,4);
 g.cone(x-s*.95,1.55,z,.1,.26,.16,t.glow,6,1,1);
}
function well(b,t,x,z){
 b.cone(x,0,z,1.05,.8,.98,t.kerb,10);b.cone(x,.8,z,1.12,.14,1.12,t.road,10);b.cone(x,.82,z,.78,.13,.78,t.water,10,1,1);
 for(const s of [-1,1])b.limb([x+s*.9,.8,z],[x+s*.9,2.3,z],.08,t.wood);
 b.gable(x,2.3,z,1.5,.8,2.5,t.roofs[1],t.wood);b.limb([x-.9,1.9,z],[x+.9,1.9,z],.06,t.wood);b.limb([x,1.9,z],[x,1.2,z],.02,t.kerb);b.cone(x,1,z,.14,.26,.2,t.plank,7);
}

// ------------------------------------------------------------- the four roads
// parts: {spin:[mesh,axis,speed]} moves every frame; glows[i] lights up after step i.
const scenes=[
 function village(b,g,t,spin,mk){
  const spots=[33,25,16.5,-13,-20.5];
  spots.forEach((z,i)=>{for(const s of [-1,1])if(!(s<0&&z===-13)&&!(s>0&&z===16.5))house(b,g(z),t,s,z+s*.4,i*2+(s>0),i%2?1.08:1)});
  // Behind the first row: more roofs and round trees, so the village has depth.
  for(let i=0;i<7;i++)for(const s of [-1,1]){
   const z=36-i*9.6;if(Math.abs(z)<11)continue;
   b.box(s*(17+rnd(i)*2),0,z,4,2.4+rnd(i),4,t.walls[i%4],.7);b.gable(s*(17+rnd(i)*2),2.4+rnd(i),z,5.2,2,5,t.roofs[(i+(s>0)*2)%4],t.walls[0]);
   tree(b,t,s*(13.4+rnd(i+2)),z-4.4,1.25,i);
  }
  // Meeting square: well, notice board and a market stall.
  well(b,t,7.6,21);stall(b,g(20),t,-7.5,20.7,0);barrel(b,t,-6.6,18.4);barrel(b,t,6.5,23.2);
  // Candle maker: a giant candle marks where the wick waits.
  stall(b,g(14),t,7.5,13.2,2);b.cone(7.8,2.75,13.2,.42,1.5,.4,0xfff6e2,9);b.ball(7.8,4.2,13.2,.4,0xfff6e2,.35,9,4);g(14).cone(7.8,4.35,13.2,.24,.75,0,0xffb02e,7,1,1);
  // Water mill on the river.
  b.box(-11.4,0,10.8,4.4,3,3.6,t.walls[0]);b.gable(-11.4,3,10.8,5.6,1.9,4.6,t.roofs[1],t.walls[0]);g(9).box(-9.15,1.3,10.8,.1,.8,.8,t.glow,1);
  spin.push(mk(-9.4,1.5,7.6,"z",.7,w=>{for(let i=0;i<8;i++){const a=i*tau/8,c=Math.cos(a),q=Math.sin(a);w.limb([0,0,0],[c*1.9,q*1.9,0],.07,t.wood);w.box(c*1.75,q*1.75-.2,0,.5,.4,1.1,t.plank);w.limb([c*1.8,q*1.8,.4],[Math.cos(a+tau/8)*1.8,Math.sin(a+tau/8)*1.8,.4],.06,t.wood)}}));
  // Windmill beside the garden where the child hides.
  b.cone(-10.6,0,-13,2,5.4,1.25,t.walls[1],10);b.cone(-10.6,5.4,-13,1.6,1.5,0,t.roofs[0],10);b.box(-9.05,0,-13,.3,1.7,1,t.wood);g(-12).box(-9.2,2.9,-13,.24,.7,.7,t.glow,1);
  spin.push(mk(-8.9,4.9,-13,"x",.8,w=>{w.ball(0,0,0,.26,t.wood);for(let i=0;i<4;i++){const a=i*tau/4+.3,c=Math.cos(a),q=Math.sin(a),px=-q*.42,py=c*.42;w.limb([0,0,0],[.05,q*2.9,c*2.9],.06,t.wood);w.quad([.08,q*.7,c*.7],[.08,q*2.85,c*2.85],[.08,q*2.85+py*1.2,c*2.85+px*1.2],[.08,q*.7+py*1.2,c*.7+px*1.2],0xfffaf0,.95)}}));
  for(let i=0;i<9;i++)flowers(b,t,6.6+(i%2)*.5,-8.8-i*1.1,5,i);
  fence(b,t,6.2,27.5,3);
  // Lighthouse at the end of the road.
  const L=-31;b.cone(0,0,L,3.6,.9,3.2,t.kerb,12);
  for(let i=0;i<5;i++)b.cone(0,.9+i*1.2,L,2.1-.2*i,1.2,1.9-.2*i,i%2?0xfff6ea:0xe0413c,14,1,.9);
  b.cone(0,6.9,L,1.9,.3,1.9,t.wood,14);for(let i=0;i<10;i++)b.limb([Math.sin(i*tau/10)*1.75,7.2,L+Math.cos(i*tau/10)*1.75],[Math.sin(i*tau/10)*1.75,7.8,L+Math.cos(i*tau/10)*1.75],.05,t.wood);
  g(-40).cone(0,7.2,L,.85,1.5,.85,0xffe27a,10,1,1);b.cone(0,8.7,L,1.3,1.4,0,0xc8323c,12);b.box(0,.9,L+2.02,1.1,1.8,.24,t.wood);
  for(const s of [-1,1]){tree(b,t,s*6.4,-29.4,1.35,s+1);flowers(b,t,s*3.4,-27.4,8,s+4)}
 },
 function forest(b,g,t,spin,mk){
  for(let i=0;i<30;i++){const s=i%2?1:-1,z=42-i*2.55;if(Math.abs(z)<9.6)continue;pine(b,t,s*(7.9+rnd(i)*2.2),z,1+rnd(i+4)*.5,i);pine(b,t,s*(13+rnd(i+7)*4),z-1,1.5+rnd(i)*.6,i+1)}
  // Mushrooms that glow once their part of the wood wakes up.
  for(let i=0;i<22;i++){const s=i%2?-1:1,z=40-i*3.15;if(Math.abs(z)<9.3)continue;const x=s*(6.4+rnd(i)*.5),k=.7+rnd(i+2)*.7;b.cone(x,0,z,.13*k,.6*k,.1*k,0xe9f6ea,6);g(z).ball(x,.62*k,z,.42*k,t.flower[i%4],.62,8,4);if(i%3===0)flowers(b,t,x+s*.7,z+.8,5,i)}
  // Mirror shards lean out of the ground.
  for(const [x,z,h,a] of [[-6.9,19,3,.2],[7.3,12,3.6,-.25],[-7.2,-12,3.2,.2],[7.1,-17,4,-.2],[6.9,29,2.6,-.2]]){const d=a*h;b.quad([x-.75,0,z],[x+.75,0,z],[x+.5+d,h,z],[x-.3+d,h+.7,z],0xbfe9ff,.7,1.1);g(z).quad([x-.55,.15,z+.03],[x+.5,.15,z+.03],[x+.3+d,h-.2,z+.03],[x-.18+d,h+.4,z+.03],0x8fe9ff,.35,1)}
  // The great mirror.
  const n=22,L=-29.5;for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n;b.limb([Math.sin(a)*3.4,4+Math.cos(a)*4,L],[Math.sin(c)*3.4,4+Math.cos(c)*4,L],.34,i%2?0xffd76a:0xe0a030,6);g(-40).tri([0,4,L],[Math.sin(a)*3.2,4+Math.cos(a)*3.8,L],[Math.sin(c)*3.2,4+Math.cos(c)*3.8,L],0x9ff6ff,1,.5+.3*Math.cos(a),.5+.3*Math.cos(c))}
  b.cone(0,0,L,3.2,.7,2.6,t.kerb,10);for(const s of [-1,1]){pine(b,t,s*6,L,2,s+1);b.ball(s*3.5,8,L,.4,0xffd76a)}
  spin.push(mk(0,8.8,L,"y",.9,w=>{w.cone(0,0,0,0,.6,.45,0x9ff6ff,6);w.cone(0,.6,0,.45,.7,0,0xd8ffff,6)}));
 },
 function ashCity(b,g,t,spin,mk){
  // Broken houses: stepped walls, bare beams and embers in the windows.
  [33,25,16.5,-13,-20.5].forEach((z,i)=>{for(const s of [-1,1]){
   const x=s*9.4,wall=t.walls[(i+(s>0))%3],h=1.6+rnd(i*2+s)*1.8;
   for(let j=0;j<5;j++)b.box(s*7.35,0,z-1.8+j*.9,.4,h*(.45+.75*rnd(i*5+j+s)),.9,wall,.6);
   for(let j=0;j<4;j++)b.box(s*(7.8+j),0,z-2.2,1,h*(.5+.8*rnd(i*3+j)),.36,wall,.6);
   b.limb([s*7.4,h,z-2],[s*11,.3,z+1.4],.12,t.wood);b.limb([x,0,z],[x-s*.4,h+1.5,z-.5],.12,t.wood);
   for(let j=0;j<5;j++)b.ball(s*(6.7+rnd(j+i)*1.4),.1,z+rnd(i+j*3)*3-1.5,.2+rnd(j)*.28,wall,.7,5,3);
   g(z).cone(x,.02,z,.6,.9,0,0xff7a1e,6,1,1);g(z).cone(x+.4,.02,z+.3,.34,.55,0,0xffd24a,6,1,1);
  }});
  // Hot cracks beside the road; the cobbles stay clear.
  for(let i=0;i<26;i++){const s=i%2?1:-1,z=40-i*2.7;if(Math.abs(z)<9.4)continue;let x=s*(6.3+rnd(i)*.6),q=z;for(let j=0;j<4;j++){const nx=x+s*(.5+rnd(i+j)*.8),nz=q+(rnd(i*2+j)-.5)*1.4;g(z).quad([x,.03,q-.09],[nx,.03,nz-.07],[nx,.03,nz+.07],[x,.03,q+.09],j%2?0xffc24a:0xff6a1e,1);x=nx;q=nz}}
  for(let i=0;i<8;i++)for(const s of [-1,1]){const z=38-i*9;if(Math.abs(z)<11)continue;b.cone(s*(17+rnd(i)*3),0,z,2.8,6+rnd(i)*4,1.6,0x584650,6);g(z).box(s*(15.4+rnd(i)*2),2.6,z,.2,.9,.7,0xff8a3c,1)}
  // Shelter: a round hall with a lit door and a banner.
  const L=-30.5;b.ball(0,.2,L,5,0xb9a390,.86,16,8);b.box(0,0,L+4.7,3.6,3.2,1,t.kerb);b.box(0,3.2,L+4.7,4.2,.4,1.4,0xe0a030);g(-40).box(0,0,L+5.24,2.3,2.6,.1,0xffd98a,1);
  for(const s of [-1,1]){b.limb([s*3.1,0,L+5],[s*3.1,4.6,L+5],.12,t.wood);b.quad([s*3.1,4.5,L+5],[s*4.5,4.2,L+5],[s*4.5,3,L+5],[s*3.1,3,L+5],0x3aa7cf,.9);g(-40).cone(s*2.4,.1,L+5.4,.24,.7,0,0xffb02e,6,1,1)}
  spin.push(mk(0,5.6,L,"y",.6,w=>{w.ball(0,0,0,.42,0xffd24a);w.cone(0,.4,0,.2,.7,0,0xffd24a,6)}));
 },
 function duskHeart(b,g,t,spin,mk){
  for(let i=0;i<20;i++){const s=i%2?1:-1,z=41-i*3.7;if(Math.abs(z)<9.6)continue;
   const x=s*(7.7+rnd(i)*1.4),h=2.6+rnd(i+3)*2.6;
   b.cone(x,0,z,.9,.3,.8,t.kerb,8);b.cone(x,.3,z,.52,h,.42,t.walls[0],8);b.cone(x,h+.3,z,.75,.28,.75,t.kerb,8);
   g(z).cone(x,h+.95,z,0,.42,.32,i%3?0xffd76a:0x9fe8ff,5,1,1);g(z).cone(x,h+1.37,z,.32,.8,0,i%3?0xffd76a:0x9fe8ff,5,1,1);
   for(let j=0;j<3;j++)b.cone(s*(11+rnd(i+j)*6),-.1,z+j,.4+rnd(j+i)*.4,1.4+rnd(i*j)*2.6,0,t.leaf[(i+j)%2],5);
   // Floating islands.
   const ix=s*(15+rnd(i)*7),iy=3+rnd(i+8)*5;b.cone(ix,iy,z,0,1.7,1.7,t.ground,7,1,.6);b.ball(ix,iy+1.7,z,1.6,t.soft,.24,8,4);b.cone(ix,iy+1.8,z,.3,1.2,0,t.leaf[1],5);
  }
  for(let i=0;i<34;i++){const s=i%2?1:-1,z=42-i*2.1;if(Math.abs(z)>9.4)flowers(b,t,s*6.5,z,3,i)}
  // The eclipse gate: a dark sun in a crown of fire.
  const L=-31,n=20;g(-40).cone(0,0,L,0,0,0,0xffffff,3);
  for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n,m=(a+c)/2,r=i%2?6.2:5.1;b.tri([0,5,L+.06],[Math.sin(a)*3.5,5+Math.cos(a)*3.5,L+.06],[Math.sin(c)*3.5,5+Math.cos(c)*3.5,L+.06],0x0c0620,1);g(30).tri([Math.sin(a)*3.5,5+Math.cos(a)*3.5,L],[Math.sin(c)*3.5,5+Math.cos(c)*3.5,L],[Math.sin(m)*r,5+Math.cos(m)*r,L],i%2?0xffb02e:0xff7a2a,1,1,.6)}
  for(const s of [-1,1]){b.cone(s*5,0,L,1.1,6.4,.6,t.walls[0],8);b.ball(s*5,6.7,L,.6,0xffcf66)}
  spin.push(mk(0,5,L+.4,"z",.35,w=>{for(let i=0;i<3;i++){const a=i*tau/3;w.ball(Math.sin(a)*4.4,Math.cos(a)*4.4,0,.3,0xffe9a0)}}));
 }
];
const lamps=[31,24,12,-11,-18,-25];

// ------------------------------------------------------------------ people
// Round heads, big eyes and one clear costume each. Faces look down the road at the hero.
const looks={
 keeper:{robe:0x2f78b8,trim:0xffd35c,hair:0xf4f1ea,skin:0xffcfa3,h:1.12},
 girl:{robe:0xff6f9c,trim:0xffffff,hair:0x7a4120,skin:0xffd6ae,h:.86},
 man:{robe:0x3f9a5c,trim:0xf0c060,hair:0x3a2620,skin:0xd99a6c,h:1.08},
 lady:{robe:0x9a5ac8,trim:0xffd98a,hair:0x2c1a24,skin:0xf2bd90,h:.94},
 warden:{robe:0x2a8f8a,trim:0xc9fff2,hair:0x0f4a4c,skin:0xbff4ea,h:1.3},
 shade:{robe:0x5a3fb0,trim:0xb99cff,hair:0x2f1f6a,skin:0x9f86f0,h:.86}
};
function person(kind,lit,glow){
 const c=looks[kind],root=new Group(),b=batch(),a=batch(),f=batch();
 for(const s of [-1,1]){b.limb([s*.15,.05,0],[s*.15,.34,0],.1,0x4a3326);b.ball(s*.15,.08,.07,.14,0x4a3326,.7,7,4)}
 b.cone(0,.2,0,.46,.72,.26,c.robe,10);b.cone(0,.22,0,.475,.09,.465,c.trim,10);b.cone(0,.6,0,.345,.1,.335,c.trim,10);b.cone(0,.88,0,.28,.12,.2,c.trim,10);
 const y=1.28;
 b.ball(0,y,0,.4,c.skin,.96,12,8);
 b.ball(0,y+.09,-.09,.42,c.hair,.98,12,7);b.ball(0,y+.27,.05,.34,c.hair,.62,10,5);
 for(const s of [-1,1]){
  b.ball(s*.15,y-.01,.352,.074,0x1c1020,1.35,8,5);b.ball(s*.135,y+.035,.418,.024,0xffffff,1,5,4);
  b.ball(s*.25,y-.13,.29,.055,0xff9a8a,.6,6,4);b.ball(s*.39,y-.02,.02,.07,c.skin,1,6,4);
 }
 b.box(0,y-.17,.366,.13,.03,.03,0x7a2f2a,1);b.ball(0,y-.07,.39,.036,c.skin,1,6,4);
 if(kind==="keeper"){
  b.cone(0,.78,.24,.05,.38,.28,c.hair,8,.6);for(const s of [-1,1]){b.ball(s*.1,y-.12,.36,.085,c.hair,.5,6,4);b.box(s*.15,y+.12,.37,.15,.04,.04,c.hair,1)}
  b.cone(0,y+.2,-.02,.52,.09,.5,c.trim,12);b.cone(0,y+.28,-.02,.42,.78,.02,c.robe,10);b.ball(0,y+1.08,-.02,.08,c.trim,1,6,4);
  b.limb([.52,0,.12],[.52,1.75,.12],.045,0x7a4a2a);b.cone(.52,1.72,.12,.05,.12,.17,c.trim,6);f.ball(.52,1.98,.12,.17,0xffd35c,1.1,8,5);b.cone(.52,2.12,.12,.16,.16,0,c.trim,6);
 }
 if(kind==="girl"||kind==="shade"||kind==="lady"){
  for(const s of [-1,1]){b.ball(s*.42,y-.02,-.06,.17,c.hair,1.25,8,5);b.ball(s*.38,y+.14,-.02,.08,c.trim,1,6,4)}
  if(kind==="girl")for(const s of [-1,1])b.cone(s*.13,y+.4,.02,.11,.16,.03,0xff3f74,5);
  if(kind==="lady")b.cone(0,y+.22,-.04,.44,.16,.3,c.robe,10);
  b.cone(0,.26,.17,.27,.5,.13,c.trim,8,.55);
 }
 if(kind==="man"){b.cone(0,y+.2,0,.44,.16,.36,c.trim,10);b.cone(0,y+.36,0,.36,.1,.1,c.robe,10);b.cone(0,.42,-.3,.2,.5,.2,0x8d5b33,7)}
 if(kind==="warden"){for(const s of [-1,1])b.cone(s*.3,y+.3,-.02,.09,.55,0,c.trim,5);f.ball(0,.8,.28,.12,0x9ff6ff,1,8,5);b.cone(0,y+.26,0,.42,.13,.4,c.trim,10)}
 a.limb([0,0,0],[-.2,-.34,.1],.095,c.robe,6,.075);a.ball(-.22,-.38,.12,.09,c.skin,1,7,5);
 const body=b.mesh(lit),arm=a.mesh(lit),other=a.mesh(lit);
 arm.position.set(-.28,.86,0);other.position.set(.28,.86,0);other.scale.x=-1;
 root.add(body,arm,other);if(f.size)root.add(f.mesh(glow));
 root.scale.setScalar(c.h*1.12);
 root.userData.arm=arm;
 return root;
}
// Things to collect or light. All float a little above a stone plinth.
function treasure(kind,lit,glow,t){
 const root=new Group(),b=batch(),g=batch();
 switch(kind){
  case "candle":b.cone(0,.06,0,.5,.1,.56,0xd8982e,10);b.cone(0,.16,0,.26,.8,.24,0xfff6e2,9);g.cone(0,1,0,.14,.46,0,0xffb02e,7,1,1);g.ball(0,1.1,0,.09,0xfff6c0,1,6,4);break;
  case "lantern":for(const s of [-1,1])b.box(s*.36,.2,0,.09,1,.6,0xc98a2a);b.box(0,.1,0,.95,.14,.8,0xc98a2a);b.cone(0,1.2,0,.66,.4,.08,0xc98a2a,4);b.cone(0,1.6,0,.1,.18,.1,0xc98a2a,6);g.box(0,.28,0,.56,.86,.5,0xffd35c,1);break;
  case "fire":b.cone(0,0,0,.36,.6,.7,0x8d6a4a,8);for(let i=0;i<5;i++){const a=i*tau/5;g.cone(Math.sin(a)*.26,.5,Math.cos(a)*.26,.22,.7,0,0xff7a1e,5,1,1)}g.cone(0,.5,0,.3,1.15,0,0xffd24a,7,1,1);break;
  case "gate":b.cone(0,.1,0,.1,.5,.1,0xffce43,7);for(let i=0;i<10;i++){const a=i*tau/10,c=(i+1)*tau/10;b.limb([Math.sin(a)*.3,.92+Math.cos(a)*.3,0],[Math.sin(c)*.3,.92+Math.cos(c)*.3,0],.09,0xffce43)}b.box(.18,.12,0,.3,.1,.12,0xffce43);b.box(.14,.3,0,.22,.1,.12,0xffce43);break;
  case "steps":for(const [x,z] of [[-.3,.35],[.3,0],[-.3,-.4]]){g.ball(x,.2,z,.19,0x9ff6ff,.35,8,4);g.ball(x,.2,z+.26,.11,0x9ff6ff,.4,7,4)}break;
  default:{const tint={mirror:0x9ff6ff,shade:0x9a6cff,memory:0x65fff4,sun:0xffd24a}[kind]||t.glow;g.cone(0,.3,0,0,.55,.42,tint,6,1,.8);g.cone(0,.85,0,.42,.75,0,tint,6,1,1);for(let i=0;i<3;i++){const a=i*tau/3;g.cone(Math.sin(a)*.62,.6,Math.cos(a)*.62,.09,.34,0,0xffffff,4,1,1)}}
 }
 if(b.size)root.add(b.mesh(lit));if(g.size)root.add(g.mesh(glow));
 return root;
}

// ------------------------------------------------------------- guide lights
// A pillar of light with a bouncing arrow over the goal, and arrows that run along the road to it.
const chevrons=10;
function guide(paint,fx){
 const root=new Group(),gold=0xffd21e,edge=0x5a2c00;
 const column=batch();for(let i=0;i<14;i++){const a=i*tau/14,c=(i+1)*tau/14,r=1.05;column.quad([Math.sin(a)*r,.05,Math.cos(a)*r],[Math.sin(c)*r,.05,Math.cos(c)*r],[Math.sin(c)*r*.8,6.5,Math.cos(c)*r*.8],[Math.sin(a)*r*.8,6.5,Math.cos(a)*r*.8],0xffc83a,.2,0)}
 const pillar=column.mesh(fx);pillar.renderOrder=3;
 const a=batch();a.cone(0,0,0,0,.78,.74,gold,4,1,.72);a.cone(0,.78,0,.3,.7,.3,gold,4,1,.82);a.cone(0,.7,0,.8,.1,.8,edge,4);a.cone(0,1.46,0,.35,.07,.35,edge,4);
 const arrow=a.mesh(paint);
 const r=batch();for(let i=0;i<24;i++){const p=(k,q)=>[Math.sin(q*tau/24)*k,.075,Math.cos(q*tau/24)*k];r.quad(p(1.18,i),p(1.18,i+1),p(1.42,i+1),p(1.42,i),i%4<2?gold:0xffffff,1)}
 const ring=r.mesh(paint);
 const path=[];
 for(let i=0;i<chevrons;i++){
  const v=batch(),shape=(w,y,l,tint)=>{for(const s of [-1,1])v.quad([0,y,-.46*l],[s*w,y,.16*l],[s*w,y,.58*l],[0,y,-.04*l],tint,1)};
  shape(.72,.06,1.25,edge);shape(.56,.075,1,gold);
  const mesh=v.mesh(paint);path.push(mesh);root.add(mesh);
 }
 root.add(pillar,arrow,ring);
 return {root,update(time,from,to,calm){
  const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len,yaw=Math.atan2(-dx,-dz);
  pillar.position.set(to.x,0,to.z);ring.position.set(to.x,0,to.z);arrow.position.set(to.x,2.75+(calm?0:.28*Math.sin(time*5)),to.z);
  arrow.rotation.y=time*1.6;ring.rotation.y=time*.8;
  const beat=calm?1:1+.07*Math.sin(time*5);ring.scale.set(beat,1,beat);
  const run=calm?0:time*2.2%1.7;
  path.forEach((mesh,i)=>{
   const at=1.45+i*1.7+run,show=at<len-1.3;
   mesh.visible=show;if(!show)return;
   mesh.position.set(from.x+ux*at,0,from.z+uz*at);mesh.rotation.y=yaw;
   // Each arrow grows in beside the hero and shrinks far ahead.
   const size=Math.min(1,(at-1.1)/.9)*Math.max(.35,1-Math.max(0,at-9)/11);mesh.scale.set(size,1,size);
  });
 }};
}

export function buildWorld(wave,steps){
 const t=themeOf(wave),mats=materials(),root=new Group(),world=new Group(),spin=[];
 world.rotation.y=Math.PI/4;root.add(world);
 // Lights are grouped by stretch of road, so the place brightens as the child helps it.
 const layers=steps.map(()=>({b:batch(),m:mats.glow(),level:0}));
 const g=z=>layers[Math.min(layers.length-1,Math.max(0,steps.findIndex(step=>28-step.d<=z+4.5)<0?layers.length-1:steps.findIndex(step=>28-step.d<=z+4.5)))].b;
 const land=batch();ground(land,t,wave);bridge(land,t);
 const mk=(x,y,z,axis,speed,draw)=>{const w=batch();draw(w);const mesh=w.mesh(mats.lit);mesh.position.set(x,y,z);mesh.castShadow=true;world.add(mesh);return {mesh,axis,speed}};
 const props=batch();
 for(const z of lamps)for(const s of [-1,1])if((z+s)%3)lampPost(props,g(z),t,s*6.15,z);
 for(const z of [-9.1,9.1])for(const s of [-1,1])g(z).ball(s*4.78,1.24,z,.24,t.glow,1.1,8,5);
 scenes[wave-1](props,g,t,spin,mk);
 for(const step of steps){const z=28-step.d;land.cone(step.x,.03,z,1.36,.1,1.26,t.kerb,16);land.cone(step.x,.13,z,1.02,.02,1.02,t.joint,16)}
 const floor=land.mesh(mats.lit),built=props.mesh(mats.lit);
 floor.receiveShadow=true;built.castShadow=built.receiveShadow=true;world.add(floor,built);
 for(const l of layers)if(l.b.size)world.add(l.b.mesh(l.m));
 const signs=mats.glow();
 const gates=steps.slice(0,-1).map(step=>{
  const b=batch();
  for(let j=-5;j<=5;j++){b.box(j*.92,0,0,.2,1.15,.16,t.plank);b.cone(j*.92,1.15,0,.15,.24,0,t.plank,4)}
  for(const y of [.34,.82])b.box(0,y,.1,10.1,.15,.1,t.wood);
  b.cone(0,.1,.16,.5,.95,.5,0xffce43,10,.4);b.cone(0,.42,.38,.1,.3,.1,0x2a1636,7,.4);
  const gate=b.mesh(mats.lit);gate.castShadow=true;gate.position.set(0,0,28-step.d-2.4);world.add(gate);return gate;
 });
 const people=steps.map(step=>{
  const obj=looks[step.prop]?person(step.prop,mats.lit,signs):treasure(step.prop,mats.lit,signs,t);
  obj.userData.person=!!looks[step.prop];obj.rotation.y=Math.PI/4;obj.position.copy(step.p);
  obj.traverse(x=>{if(x.material===mats.lit)x.castShadow=true});root.add(obj);return obj;
 });
 const memory=treasure("memory",mats.lit,signs,t);root.add(memory);
 const way=guide(mats.glow(),mats.light());root.add(way.root);
 // Beams of the finale: the last lamp lights and sweeps the sky.
 const rays=batch();for(const s of [-1,1])rays.quad([0,-.25,0],[0,.25,0],[s*22,2.2,0],[s*22,-2.2,0],0xffd980,.32,0);
 const beam=rays.mesh(mats.light());beam.position.set(0,wave===1?7.9:wave===2?4:wave===3?5.6:5,wave===3?-30.5:-31);beam.visible=false;world.add(beam);
 return {root,gates,people,memory,layers,beam,triangles:land.size+props.size,
  update(dt,s,from,calm){
   const time=s.elapsed;
   layers.forEach((l,i)=>{const goal=s.index>i?1.15:.34;l.level+=(goal-l.level)*Math.min(1,dt*3||1);const flick=calm||s.index<=i?1:1+.05*Math.sin(time*7+i*2);l.m.color.setScalar(l.level*flick)});
   for(const {mesh,axis,speed} of spin)if(!calm)mesh.rotation[axis]+=dt*speed;
   people.forEach((obj,i)=>{
    if(!obj.visible)return;
    if(obj.userData.person){
     obj.userData.arm.rotation.z=i===s.index?-2.2+(calm?0:.45*Math.sin(time*8)):.12;
     obj.position.y=i===s.index&&!calm?Math.abs(Math.sin(time*5))*.13:0;
     obj.rotation.y=Math.atan2(from.x-obj.position.x,from.z-obj.position.z);
    }else{obj.position.y=.16+(calm?0:.12*Math.sin(time*3+i));obj.rotation.y+=calm?0:dt*(i===s.index?1.6:.5)}
   });
   memory.visible=!s.found;if(memory.visible){memory.position.copy(s.v);memory.position.y=.1+(calm?0:.14*Math.sin(time*4));memory.rotation.y+=dt*2}
   gates.forEach((gate,i)=>{if(i<s.index&&gate.position.y>-2)gate.position.y=Math.max(-2,gate.position.y-dt*5)});
   const step=s.steps[s.index];way.root.visible=!!step;if(step)way.update(time,from,step.p,calm);
   beam.visible=!step;if(!step&&!calm)beam.rotation.set(0,.6*Math.sin(time*1.8),.12*Math.sin(time*1.3));
  },
  dispose(){root.removeFromParent();root.traverse(x=>x.geometry?.dispose());mats.dispose()}
 };
}
