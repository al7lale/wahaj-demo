// Runs inside the game page. Checks worn pieces against the real, posed triangles of a hero, not against boxes.
// 1. Every visible body triangle is taken where the animation puts it: skinned vertices through their bones.
// 2. The body is drawn into a grid and filled from outside, so every cell knows how deep under the skin it lies.
// 3. Points all over the piece are looked up there, and the piece's triangles are cut against the thin things a grid
//    cannot see: the weapon, the cape, the arms, and whatever else sits on the head.
import {R as Vec} from "/assets/three-runtime.js";
const cell=.03,v=new Vec();
const shown=(o,top)=>{for(let p=o;p&&p!==top.parent;p=p.parent)if(!p.visible)return false;return true};
const under=(o,test,top)=>{for(let p=o;p&&p!==top;p=p.parent)if(test(p.name||""))return true;return false};
export const isPiece=(o,top)=>under(o,n=>/^(flair-|style-set-)/.test(n),top);
// What a body triangle belongs to, in plain words for the report. null: light, ring or shadow, nothing solid.
function label(o,top){
 const m=Array.isArray(o.material)?o.material[0]:o.material;
 if(!m||m.isShaderMaterial||m.transparent&&m.opacity<.9||m.type==="MeshBasicMaterial"&&!o.isSkinnedMesh&&!under(o,n=>n==="head"||/^handslot/.test(n),top))return null;
 if(/halo|twinkle|glow|aura|shadow|ring|pip/i.test(o.name))return null;
 if(under(o,n=>/^handslot|chosen-weapon|weapon-seat/.test(n),top))return "weapon";
 if(/cape|cloth|cloak/i.test(o.name)||under(o,n=>/cape/i.test(n),top))return "cape";
 if(o.isSkinnedMesh)return "skin"; // told apart bone by bone in solid()
 for(let p=o.parent;p&&p!==top;p=p.parent)if(p.isBone)return p.name==="head"?"headgear":/arm|hand|wrist/.test(p.name)?"arm":/leg|foot|toe/.test(p.name)?"leg":"torso";
 return "torso";
}
export function triangles(o,out){
 const p=o.geometry.attributes.position,index=o.geometry.index,n=p.count,at=new Float32Array(n*3);
 for(let i=0;i<n;i++){if(o.getVertexPosition)o.getVertexPosition(i,v);else v.fromBufferAttribute(p,i);v.applyMatrix4(o.matrixWorld);at[i*3]=v.x;at[i*3+1]=v.y;at[i*3+2]=v.z}
 const count=index?index.count:n;
 for(let i=0;i+2<count;i+=3)for(let k=0;k<3;k++){const j=(index?index.getX(i+k):i+k)*3;out.push(at[j],at[j+1],at[j+2])}
}
// The body as it stands now, or with `held` the weapon in its hands.
export function solid(hero,held=false){
 const top=hero.root,tris=[],tags=[];top.updateMatrixWorld(true);
 top.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position||!shown(o,top)||isPiece(o,top))return;
  const tag=label(o,top);if(!tag)return;
  const from=tris.length;triangles(o,tris);
  if(tag!=="skin"){for(let i=from;i<tris.length;i+=9)tags.push(tag);return}
  const {skinIndex,skinWeight}=o.geometry.attributes,index=o.geometry.index;
  for(let i=from,k=0;i<tris.length;i+=9,k+=3){
   const n=index?index.getX(k):k;let best=0;for(let c=1;c<4;c++)if(skinWeight.getComponent(n,c)>skinWeight.getComponent(n,best))best=c;
   const bone=o.skeleton.bones[skinIndex.getComponent(n,best)]?.name||"";
   tags.push(/^head/.test(bone)?"head":/hand|wrist/.test(bone)?"hand":/arm|elbow/.test(bone)?"arm":/foot|toe/.test(bone)?"foot":/leg|knee/.test(bone)?"leg":"torso");
  }
 });
 const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9];
 for(let i=0;i<tris.length;i++)if((tags[(i/9)|0]==="weapon")===held){const a=i%3;low[a]=Math.min(low[a],tris[i]);high[a]=Math.max(high[a],tris[i])}
 for(let a=0;a<3;a++){low[a]-=cell*2;high[a]+=cell*2}
 const [nx,ny,nz]=low.map((l,a)=>Math.ceil((high[a]-l)/cell)+1),size=nx*ny*nz,wall=new Uint8Array(size),near=new Map();
 const id=(x,y,z)=>{const i=Math.floor((x-low[0])/cell),j=Math.floor((y-low[1])/cell),k=Math.floor((z-low[2])/cell);return i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?-1:i+nx*(j+ny*k)};
 // Coarse cells hold the triangles of each place, for the exact cuts.
 const wide=.12,key=(x,y,z)=>Math.floor(x/wide)+","+Math.floor(y/wide)+","+Math.floor(z/wide);
 for(let t=0;t<tris.length;t+=9){
  const T=tris.slice(t,t+9),tag=tags[t/9];
  if(held?tag==="weapon":tag!=="weapon"&&tag!=="cape"){
   const cut=Math.max(1,Math.ceil(Math.max(Math.hypot(T[0]-T[3],T[1]-T[4],T[2]-T[5]),Math.hypot(T[3]-T[6],T[4]-T[7],T[5]-T[8]),Math.hypot(T[0]-T[6],T[1]-T[7],T[2]-T[8]))/(cell*.55)));
   for(let i=0;i<=cut;i++)for(let j=0;j<=cut-i;j++){const a=i/cut,b=j/cut,c=1-a-b,n=id(T[0]*a+T[3]*b+T[6]*c,T[1]*a+T[4]*b+T[7]*c,T[2]*a+T[5]*b+T[8]*c);if(n>=0)wall[n]=1}
  }
  const lo=[0,1,2].map(a=>Math.floor(Math.min(T[a],T[a+3],T[a+6])/wide)),hi=[0,1,2].map(a=>Math.floor(Math.max(T[a],T[a+3],T[a+6])/wide));
  for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=x+","+y+","+z;let l=near.get(k);if(!l)near.set(k,l=[]);l.push(t)}
 }
 // Air reaches every cell that is not walled in. What it cannot reach is the inside of the body.
 const depth=new Int16Array(size).fill(-1),steps=[1,-1,nx,-nx,nx*ny,-nx*ny];let line=[0];depth[0]=0;
 const air=new Uint8Array(size);air[0]=1;
 while(line.length){const next=[];for(const c of line)for(const s of steps){const n=c+s;if(n<0||n>=size||air[n]||wall[n])continue;if(Math.abs(s)===1&&Math.floor(n/nx)!==Math.floor(c/nx))continue;air[n]=1;next.push(n)}line=next}
 for(let i=0;i<size;i++)if(air[i]||wall[i]){depth[i]=0;line.push(i)}
 for(let d=1;line.length;d++){const next=[];for(const c of line)for(const s of steps){const n=c+s;if(n<0||n>=size||depth[n]>=0)continue;depth[n]=d;next.push(n)}line=next}
 const far=.3,away=new Int16Array(size).fill(-1);line=[];for(let i=0;i<size;i++)if(!air[i]){away[i]=0;line.push(i)}
 for(let d=1;line.length&&d*cell<far;d++){const next=[];for(const c of line)for(const s of steps){const n=c+s;if(n<0||n>=size||away[n]>=0)continue;away[n]=d;next.push(n)}line=next}
 // The bare head, left to right: what the width of a hat is measured against.
 let left=1e9,right=-1e9;for(let i=0;i<tris.length;i+=3)if(tags[(i/9)|0]==="head"){left=Math.min(left,tris[i]);right=Math.max(right,tris[i])}
 return {head:right-left,tris,tags,near,wide,depthAt:(x,y,z)=>{const n=id(x,y,z);return n<0?0:depth[n]*cell},
  // Distance from a point in the air to the nearest skin, up to `far`.
  gap(x,y,z){const n=id(x,y,z);return n<0||away[n]<0?far:away[n]*cell}};
}
// Does the edge a-b pass through triangle T (from index t)?
function pierces(ax,ay,az,bx,by,bz,T,t){
 const e1x=T[t+3]-T[t],e1y=T[t+4]-T[t+1],e1z=T[t+5]-T[t+2],e2x=T[t+6]-T[t],e2y=T[t+7]-T[t+1],e2z=T[t+8]-T[t+2],dx=bx-ax,dy=by-ay,dz=bz-az;
 const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)return false;
 const sx=ax-T[t],sy=ay-T[t+1],sz=az-T[t+2],u=(sx*px+sy*py+sz*pz)/det;if(u<0||u>1)return false;
 const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,w=(dx*qx+dy*qy+dz*qz)/det;if(w<0||u+w>1)return false;
 const s=(e2x*qx+e2y*qy+e2z*qz)/det;return s>=0&&s<=1;
}
const crosses=(A,a,B,b)=>{
 for(let i=0;i<3;i++){const p=a+i*3,q=a+(i+1)%3*3;if(pierces(A[p],A[p+1],A[p+2],A[q],A[q+1],A[q+2],B,b))return true}
 for(let i=0;i<3;i++){const p=b+i*3,q=b+(i+1)%3*3;if(pierces(B[p],B[p+1],B[p+2],B[q],B[q+1],B[q+2],A,a))return true}
 return false;
};
// Measures one piece (a list of meshes) against a body made by solid().
export function measure(body,meshes){
 const tris=[];for(const o of meshes)triangles(o,tris);
 let area=0,buried=0,deepest=0;const gaps=[];const cut={},low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9];let bad=false;
 for(let t=0;t<tris.length;t+=9){
  const T=tris.slice(t,t+9);if(T.some(n=>!Number.isFinite(n))){bad=true;continue}
  for(let i=0;i<9;i++){low[i%3]=Math.min(low[i%3],T[i]);high[i%3]=Math.max(high[i%3],T[i])}
  const ux=T[3]-T[0],uy=T[4]-T[1],uz=T[5]-T[2],wx=T[6]-T[0],wy=T[7]-T[1],wz=T[8]-T[2],full=Math.hypot(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx)/2;
  if(full<1e-9)continue;
  const n=Math.min(12,Math.max(1,Math.ceil(Math.sqrt(full)/cell))),pts=n*n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   let a=(i+.5)/n,b=(j+.5)/n;if(a+b>1){a=1-a;b=1-b}
   const x=T[0]+ux*a+wx*b,y=T[1]+uy*a+wy*b,z=T[2]+uz*a+wz*b,d=body.depthAt(x,y,z);
   area+=full/pts;if(d>cell*1.5)buried+=full/pts;if(d>deepest)deepest=d;
   gaps.push([body.gap(x,y,z),full/pts]);
  }
  const w=body.wide,lo=[0,1,2].map(a=>Math.floor(Math.min(T[a],T[a+3],T[a+6])/w)),hi=[0,1,2].map(a=>Math.floor(Math.max(T[a],T[a+3],T[a+6])/w)),tried=new Set();
  for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(const b of body.near.get(x+","+y+","+z)??[]){
   if(tried.has(b))continue;tried.add(b);const tag=body.tags[b/9];if((cut[tag]?.t===t))continue;
   if(crosses(T,0,body.tris,b)){const c=cut[tag]??={n:0};c.t=t;c.n++}
  }
 }
 // One point that touches says little: a hat may hover with a single lash on the hair. `gap` is the distance within
 // which a tenth of the surface lies.
 gaps.sort((a,b)=>a[0]-b[0]);let gap=9,seen=0;for(const [g,w] of gaps){seen+=w;if(seen>=area*.1){gap=g;break}}
 const round=n=>Math.round(n*1000)/1000,count=tris.length/9;
 return {triangles:count,bad,head:round(body.head),buried:round(area?buried/area:0),deepest:round(deepest),gap:round(Math.min(gap,.3)),size:low.map((l,a)=>round(high[a]-l)),low:low.map(round),
  cut:Object.fromEntries(Object.entries(cut).map(([k,c])=>[k,round(c.n/count)]))};
}
// The moments that are checked: the clip of each action at several times, as the game plays them.
export const poses=[["idle",[.4,1.2]],["run",[.2,.45,.7]],["attack",[.08,.18,.3]],["heavy",[.12,.3]],["skill",[.12,.3]],["dodge",[.1,.22]],["finisher",[.15,.35]],["hit",[.1]]];
export function strike(hero,anim){
 hero.anim=anim;hero.animT=0;hero.restartClip=true;hero.swing=null;hero.vel.set(0,0,anim==="run"?7:anim==="dodge"?11:0);
 if(anim==="attack"||anim==="heavy")hero.swing={kind:anim==="heavy"?"heavy":"light",step:0,t:0,end:.34,wind:.1,side:1};
}
