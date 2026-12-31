import {wornStyleSets} from "./style-sets.js";
import {weaponSeat} from "./seats.js";
import {edgeLight,lit} from "./radiance.js";
import {
 Et as Geometry,yt as Attribute,We as Standard,ne as Mesh,Qe as Group,R as Vec,xn as Box3,at as DoubleSide,
 Dt as Box,Rt as Cylinder,Tn as Sphere,Hs as Plane,on as Torus,ui as Cone,cs as Octahedron
} from "./three-runtime.js";

const tau=Math.PI*2,cache=new Map(),scratch=new Group();
const number="-?(?:\\d+(?:\\.\\d*)?|\\.\\d+)";
const num=value=>Number(String(value).replace(/H$/,""));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function parameter(text,names,fallback){
 for(const name of names){
  const match=text.match(new RegExp("(?:^|[,;:\\s])"+name+"\\s*(?:=|\\s)\\s*("+number+")H?","i"));
  if(match)return num(match[1]);
 }
 return fallback;
}
function expression(text,fallback,names=["arc","thetaLength","phiLength"]){
 const match=text.match(new RegExp("(?:"+names.join("|")+")\\s*(?:=|\\s)\\s*([^,;]+)","i"));if(!match)return fallback;
 const source=match[1].trim(),degrees=source.match(new RegExp("^("+number+")\\s*°"));if(degrees)return num(degrees[1])*Math.PI/180;
 const tokens=source.match(/Math\.PI|π|(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/()]/g);
 if(!tokens||tokens.join("")!==source.replace(/\s/g,""))return fallback;
 let at=0,value;
 const primary=()=>{
  const token=tokens[at++];
  if(token==="Math.PI"||token==="π")return Math.PI;
  if(token==="("){const n=sum();if(tokens[at++]!==")")throw Error("brackets");return n}
  if(token==="+"||token==="-"){const n=primary();return token==="-"?-n:n}
  if(token!==undefined&&/^(?:\d|\.\d)/.test(token))return Number(token);
  throw Error("number");
 };
 const product=()=>{let n=primary();while(tokens[at]==="*"||tokens[at]==="/"){const op=tokens[at++],next=primary();n=op==="*"?n*next:n/next}return n};
 const sum=()=>{let n=product();while(tokens[at]==="+"||tokens[at]==="-"){const op=tokens[at++],next=product();n=op==="+"?n+next:n-next}return n};
 try{value=sum();return at===tokens.length&&Number.isFinite(value)?value:fallback}catch{return fallback}
}
const segment=(text,names,fallback,min,quality)=>Math.max(min,Math.round(parameter(text,names,fallback)*quality));
function polygon(text){
 const commands=[...text.matchAll(/(?:moveTo|lineTo|quadraticCurveTo)\(([^)]*)\)/g)];
 if(commands.length){
  const points=[];let x=0,y=0;
  for(const command of commands){
   const values=command[1].split(",").map(Number);if(values.some(n=>!Number.isFinite(n)))continue;
   if(command[0].startsWith("quadratic")){
    const [cx,cy,nx,ny]=values;
    for(let i=1;i<=4;i++){const t=i/4,u=1-t;points.push([u*u*x+2*u*t*cx+t*t*nx,u*u*y+2*u*t*cy+t*t*ny])}
    x=nx;y=ny;
   }else{x=values[0];y=values[1];points.push([x,y])}
  }
  if(points.length>2)return points;
 }
 const section=text.match(/Shape points[^]*?(?=depth\s*=|$)/i)?.[0]??text;
 const pairs=[...section.matchAll(new RegExp("\\(\\s*("+number+")\\s*,\\s*("+number+")\\s*\\)","g"))].map(m=>[+m[1],+m[2]]);
 if(pairs.length>2)return pairs;
 if(/diamond|scalloped/i.test(text))return Array.from({length:16},(_,i)=>{const a=i*tau/16,r=i%2?.025:.035;return [Math.cos(a)*r,Math.sin(a)*r]});
 return [[-.015,0],[0,.04],[.015,0]];
}
function area(points){let n=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];n+=a[0]*b[1]-b[0]*a[1]}return n/2}
function triangulate(points){
 const ids=points.map((_,i)=>i),out=[];
 while(ids.length>3){
  let clipped=false;
  for(let k=0;k<ids.length;k++){
   const ia=ids[(k+ids.length-1)%ids.length],ib=ids[k],ic=ids[(k+1)%ids.length],a=points[ia],b=points[ib],c=points[ic];
   const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(cross<=1e-10)continue;
   let inside=false;
   for(const id of ids){if(id===ia||id===ib||id===ic)continue;const p=points[id],u=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),v=(c[0]-b[0])*(p[1]-b[1])-(c[1]-b[1])*(p[0]-b[0]),w=(a[0]-c[0])*(p[1]-c[1])-(a[1]-c[1])*(p[0]-c[0]);if(u>=0&&v>=0&&w>=0){inside=true;break}}
   if(!inside){out.push(ia,ib,ic);ids.splice(k,1);clipped=true;break}
  }
  if(!clipped)break;
 }
 if(ids.length===3)out.push(...ids);return out;
}
function extrude(text){
 let points=polygon(text);if(area(points)<0)points=points.reverse();
 const depth=parameter(text,["depth","thickness"],.005),positions=[],indices=[],n=points.length;
 for(const z of [-depth/2,depth/2])for(const p of points)positions.push(p[0],p[1],z);
 for(const i of triangulate(points))indices.push(i);
 const top=triangulate(points);for(let i=0;i<top.length;i+=3)indices.push(top[i]+n,top[i+2]+n,top[i+1]+n);
 for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(i,j,j+n,i,j+n,i+n)}
 const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(positions),3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function lathe(text,quality){
 let pairs=[...text.matchAll(new RegExp("[\\[\\(]\\s*("+number+")\\s*,\\s*("+number+")\\s*[\\]\\)]","g"))].map(m=>[+m[1],+m[2]]);
 const wanted=Math.max(3,Math.round(pairs.length*Math.max(.5,quality)));
 if(pairs.length>wanted)pairs=Array.from({length:wanted},(_,i)=>pairs[Math.round(i*(pairs.length-1)/(wanted-1))]);
 const segments=segment(text,["segments"],8,3,quality),positions=[],indices=[];
 for(let i=0;i<=segments;i++){const a=i*tau/segments,s=Math.sin(a),c=Math.cos(a);for(const p of pairs)positions.push(p[0]*s,p[1],p[0]*c)}
 for(let i=0;i<segments;i++)for(let j=0;j<pairs.length-1;j++){const a=i*pairs.length+j,b=a+pairs.length;indices.push(a,b,a+1,b,b+1,a+1)}
 const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(positions),3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function tube(text,quality){
 const points=[...text.matchAll(new RegExp("[\\[\\(]\\s*("+number+")\\s*,\\s*("+number+")\\s*,\\s*("+number+")\\s*[\\]\\)]","g"))].map(m=>[+m[1],+m[2],+m[3]]);
 if(points.length<2)points.push([0,0,0],[0,.1,0]);
 const steps=segment(text,["tubularSegments","tubularSeg"],12,3,quality),sides=segment(text,["radialSegments","radialSeg"],4,3,quality),radius=parameter(text,["tube radius","radius"],.008),positions=[],indices=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps*(points.length-1),k=Math.min(points.length-2,Math.floor(t)),f=t-k,p0=points[Math.max(0,k-1)],p1=points[k],p2=points[k+1],p3=points[Math.min(points.length-1,k+2)],center=[],tangent=[];
  for(let a=0;a<3;a++){
   center[a]=.5*((2*p1[a])+(-p0[a]+p2[a])*f+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*f*f+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*f*f*f);
   tangent[a]=.5*((-p0[a]+p2[a])+2*(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*f+3*(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*f*f);
  }
  const length=Math.hypot(...tangent)||1;for(let a=0;a<3;a++)tangent[a]/=length;
  const ref=Math.abs(tangent[1])<.9?[0,1,0]:[1,0,0],side=[tangent[1]*ref[2]-tangent[2]*ref[1],tangent[2]*ref[0]-tangent[0]*ref[2],tangent[0]*ref[1]-tangent[1]*ref[0]],sl=Math.hypot(...side)||1;
  for(let a=0;a<3;a++)side[a]/=sl;
  const up=[tangent[1]*side[2]-tangent[2]*side[1],tangent[2]*side[0]-tangent[0]*side[2],tangent[0]*side[1]-tangent[1]*side[0]];
  for(let j=0;j<=sides;j++){const a=j*tau/sides,c=Math.cos(a)*radius,s=Math.sin(a)*radius;positions.push(center[0]+side[0]*c+up[0]*s,center[1]+side[1]*c+up[1]*s,center[2]+side[2]*c+up[2]*s)}
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,b,b+1,a+1)}
 const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(positions),3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function tetrahedron(radius){
 const points=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],g=new Geometry();
 g.setAttribute("position",new Attribute(new Float32Array(points.flatMap(p=>p.map(n=>n/Math.sqrt(3)*radius))),3));g.setIndex([0,1,2,0,3,1,0,2,3,1,3,2]);g.computeVertexNormals();return g;
}
function icosahedron(radius){
 const t=(1+Math.sqrt(5))/2,points=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
 const faces=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
 const g=new Geometry();g.setAttribute("position",new Attribute(new Float32Array(points.flatMap(p=>p.map(n=>n/Math.hypot(...p)*radius))),3));g.setIndex(faces);g.computeVertexNormals();return g;
}
function primitive(part,quality){
 const d=part.dims;
 switch(part.primitive){
  case "BoxGeometry":{
   let values=[parameter(d,["width"],NaN),parameter(d,["height"],NaN),parameter(d,["depth"],NaN)];
   if(values.some(n=>!Number.isFinite(n))){const m=d.match(new RegExp("^\\s*("+number+")\\s*x\\s*("+number+")\\s*x\\s*("+number+")","i"));if(m)values=m.slice(1).map(Number);else values=[.05,.05,.02]}
   const g=new Box(...values);
   if(quality<.19){const index=g.index.array;g.setIndex([...index.slice(0,18),...index.slice(24)]);g.clearGroups()}
   return g;
  }
  case "SphereGeometry":return quality<.2?tetrahedron(parameter(d,["radius"],.05)):new Sphere(parameter(d,["radius"],.05),segment(d,["widthSegments","wSeg"],8,3,quality),segment(d,["heightSegments","hSeg"],6,2,quality),parameter(d,["phiStart"],0),expression(d,tau,["phiLength"]),parameter(d,["thetaStart"],0),expression(d,Math.PI,["thetaLength"]));
  case "CylinderGeometry":{
   const radius=parameter(d,["radius"],.05);
   return new Cylinder(parameter(d,["radiusTop"],radius),parameter(d,["radiusBottom"],radius),parameter(d,["height"],.05),segment(d,["radialSegments","radialSeg"],8,3,quality),segment(d,["heightSegments"],1,1,quality),/openEnded\s*(?:=|\s)true/i.test(d)||quality<.19,expression(d,0,["thetaStart"]),expression(d,tau));
  }
  case "ConeGeometry":return new Cone(parameter(d,["base radius","radius"],.02),parameter(d,["height"],.05),segment(d,["radialSegments","radialSeg"],6,3,quality),segment(d,["heightSegments"],1,1,quality),/openEnded\s*(?:=|\s)true/i.test(d)||quality<.19,expression(d,0,["thetaStart"]),expression(d,tau));
  case "TorusGeometry":return new Torus(parameter(d,["radius"],.05),parameter(d,["tube"],.008),segment(d,["radialSegments","radialSeg","radial"],4,3,quality),segment(d,["tubularSegments","tubularSeg","tubular"],12,3,quality),expression(d,tau));
  case "PlaneGeometry":return new Plane(parameter(d,["width"],.05),parameter(d,["height"],.1),segment(d,["widthSegments","wSeg"],1,1,quality),segment(d,["heightSegments","hSeg"],1,1,quality));
  case "OctahedronGeometry":return new Octahedron(parameter(d,["radius"],.01),0);
  case "IcosahedronGeometry":return icosahedron(parameter(d,["radius"],.01));
  case "ExtrudeGeometry":return extrude(d);
  case "LatheGeometry":return lathe(d,quality);
  case "TubeGeometry":return tube(d,quality);
  default:return new Box(.04,.04,.04);
 }
}
const rad=value=>Math.abs(value)>tau?value*Math.PI/180:value;
function transforms(part,density){
 const count=Math.max(1,Math.floor((part.count||1)*density)),d=part.dims,out=[];
 const explicit=[...d.matchAll(new RegExp("[\\[\\(]\\s*("+number+")\\s*,\\s*("+number+")\\s*,\\s*("+number+")\\s*[\\]\\)]","g"))].map(m=>m.slice(1).map(Number));
 const positioned=/positions?\s*:/i.test(d)&&explicit.length>=count;
 const xs=(d.match(/x\s*=\s*([-\d.,\s±]+)/i)?.[1]??"").match(new RegExp(number,"g"))?.map(Number)??[];
 for(let i=0;i<count;i++){
  const pos=[...part.pos],rot=part.rot.map(rad);
  if(positioned)pos.splice(0,3,...explicit[i]);
  else if(xs.length>=count&&/spaced|along x|positions|knuckles/i.test(d))pos[0]=xs[i];
  else if(count===2&&/mirror|two|pair/i.test(d)){const x=Math.abs(pos[0]||xs[0]||.03);pos[0]=(i?1:-1)*x;pos[2]*=i?1:-1}
  else if(count>1&&/stacked along Y/i.test(d))pos[1]+=(i-(count-1)/2)*parameter(d,["spacing"],.03);
  else if(count>1&&/bottom edge|along x/i.test(d))pos[0]+=(i-(count-1)/2)*parameter(d,["spacing"],.025);
  else if(count>1){
   const radius=parameter(d,["placed at radius","at radius","circle radius","around disc at radius"],Math.hypot(pos[0],pos[2])||.04),angle=i*tau/count+(/30°/.test(d)?Math.PI/6:0);
   if(/disc|around Z|petal|beads|radial plate|circle/i.test(d)){pos[0]+=Math.cos(angle)*radius;pos[1]+=Math.sin(angle)*radius;rot[2]+=angle}
   else{pos[0]+=Math.sin(angle)*radius;pos[2]+=Math.cos(angle)*radius;rot[1]+=angle}
  }
  if(/spread in fan/i.test(d))rot[2]+=(i/Math.max(1,count-1)-.5)*parameter(d,["fan"],150)*Math.PI/180;
  out.push({pos,rot});
 }
 return out;
}
function merge(geometries){
 let vertices=0,triangles=0;
 for(const g of geometries){vertices+=g.attributes.position.count;triangles+=(g.index?g.index.count:g.attributes.position.count)/3}
 const positions=new Float32Array(vertices*3),normals=new Float32Array(vertices*3),indices=new Uint32Array(triangles*3);
 let v=0,k=0;
 for(const g of geometries){
  const p=g.attributes.position,n=g.attributes.normal;positions.set(p.array,v*3);if(n)normals.set(n.array,v*3);
  if(g.index)for(let i=0;i<g.index.count;i++)indices[k++]=v+g.index.getX(i);else for(let i=0;i<p.count;i++)indices[k++]=v+i;
  v+=p.count;g.dispose();
 }
 const out=new Geometry();out.setAttribute("position",new Attribute(positions,3));out.setAttribute("normal",new Attribute(normals,3));out.setIndex(new Attribute(indices,1));if(!normals.some(Boolean))out.computeVertexNormals();out.computeBoundingSphere();return out;
}
function assemble(item,quality,density){
 const buckets=item.materials.slice(0,2).map(()=>[]);
 for(const part of item.geometry.parts){
  const mat=Math.min(1,part.mat||0);
  for(const transform of transforms(part,density)){
   const g=primitive(part,quality);scratch.position.set(...transform.pos);scratch.rotation.set(...transform.rot);scratch.scale.set(1,1,1);scratch.updateMatrix();g.applyMatrix4(scratch.matrix);buckets[mat].push(g);
  }
 }
 return buckets.filter(list=>list.length).map(list=>merge(list));
}
function triangles(geometries){return geometries.reduce((n,g)=>n+g.index.count/3,0)}
export function styleSetGeometry(item){
 if(cache.has(item.id))return cache.get(item.id);
 let quality=1,density=1,geometries=assemble(item,quality,density),count=triangles(geometries),paired=Math.max(1,item.bones.length),budget=Math.min(600,item.triangle_budget);
 for(let i=0;i<16&&count*paired>budget;i++){
  for(const g of geometries)g.dispose();
  if(quality>.18)quality=Math.max(.18,quality*Math.sqrt(budget/(count*paired))*.92);
  else density=Math.max(.08,density*Math.sqrt(budget/(count*paired))*.9);
  geometries=assemble(item,quality,density);count=triangles(geometries);
 }
 const box=new Box3();for(const geometry of geometries){geometry.computeBoundingBox();box.union(geometry.boundingBox)}
 const result={geometries,triangles:count*paired,drawCalls:geometries.length,quality,density,bounds:box};cache.set(item.id,result);return result;
}

function fit(item,job){
 const groups={broad:["heavy","dragon","gunner"],adorned:["samurai","falcon","roots","watar"],flowing:["mage","tide","shadow"]};
 const group=Object.keys(groups).find(key=>groups[key].includes(job))??"standard",rule=item.anti_clipping?.[group];
 if(rule&&typeof rule==="object")return rule;
 const text=String(rule??""),offset=text.match(/offset\s*\[([^\]]+)\]/)?.[1].split(",").map(Number)??[0,0,0],scale=Number(text.match(/scale\s*([\d.]+)/)?.[1]??1);
 return {offset,scale};
}
const looks=new WeakMap();
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true};
function bounds(hero,bone){
 hero.root.updateWorldMatrix(true,true);
 let signature=17;
 const mark=node=>{
  if(/^(?:style-set-|flair-|chosen-weapon|weapon-seat)/.test(node.name)||!node.visible)return;
  signature=Math.imul(signature,31)+(node.geometry?.id||0);signature=Math.imul(signature,31)+Math.round(node.scale.x*100);
  for(const child of node.children)mark(child);
 };
 mark(bone);
 const known=looks.get(bone);if(known?.signature===signature)return known;
 const box=new Box3(),inverse=bone.matrixWorld.clone().invert(),matrix=inverse.clone(),vertex=new Vec();
 const bare=bone.name==="head"?skull(hero):bone.name==="chest"?{min:new Vec(-.36,.12,-.39),max:new Vec(.36,.32,.29)}:/^hand/.test(bone.name)?{min:new Vec(-.12,-.01,-.12),max:new Vec(.12,.18,.1)}:{min:new Vec(-.11,-.06,-.06),max:new Vec(.11,.14,.17)};
 box.set(bare.min,bare.max);let top=bone.name==="head"?bare.max.y:-Infinity;
 const point=(v,head=false)=>{box.expandByPoint(v);if(head&&Math.hypot(v.x,v.z)<.44)top=Math.max(top,v.y)};
 const visit=node=>{
  if(/^(?:style-set-|flair-|chosen-weapon|weapon-seat|identity-halo|style-twinkle)/.test(node.name)||!node.visible)return;
  if(node.isMesh&&node.geometry?.attributes.position){
   matrix.multiplyMatrices(inverse,node.matrixWorld);const p=node.geometry.attributes.position;
   for(let i=0;i<p.count;i++){vertex.fromBufferAttribute(p,i).applyMatrix4(matrix);point(vertex,bone.name==="head")}
  }
  for(const child of node.children)visit(child);
 };
 visit(bone);
 hero.root.traverse(mesh=>{
  if(!mesh.isSkinnedMesh||!visible(mesh)||!mesh.geometry?.attributes.skinIndex)return;
  const {skinIndex,skinWeight}=mesh.geometry.attributes,p=mesh.geometry.attributes.position,skeleton=mesh.skeleton;
  matrix.multiplyMatrices(inverse,mesh.matrixWorld);
  for(let i=0;i<p.count;i++){
   let best=0;for(let c=1;c<4;c++)if(skinWeight.getComponent(i,c)>skinWeight.getComponent(i,best))best=c;
   if(skeleton.bones[skinIndex.getComponent(i,best)]!==bone)continue;
   mesh.getVertexPosition(i,vertex);vertex.applyMatrix4(matrix);point(vertex,bone.name==="head");
  }
 });
 const result={signature,box,top:Number.isFinite(top)?top:box.max.y};looks.set(bone,result);return result;
}
function skull(hero){
 if(hero.job==="mage"||hero.job==="watar")return {min:new Vec(-.54,-.17,-.75),max:new Vec(.54,.96,.52)};
 if(hero.job==="heavy")return {min:new Vec(-.54,-.11,-.46),max:new Vec(.54,.94,.53)};
 return {min:new Vec(-.54,-.03,-.49),max:new Vec(.54,1.07,.53)};
}
function place(group,item,hero,boneName,bone){
 const look=bounds(hero,bone),body=look.box,size=body.getSize(new Vec()),center=body.getCenter(new Vec()),built=styleSetGeometry(item),real=built.bounds,raw=real.getSize(new Vec()),middle=real.getCenter(new Vec());
 const rule=fit(item,hero.job),name=item.name_en.toLowerCase(),text=(item.name_en+" "+item.silhouette).toLowerCase(),mirror=boneName==="handl"||boneName==="footl"||boneName==="handslotl"?-1:1;
 let scale=1,scaleY=1,scaleZ=1,stretch=1,depthScale=1,base=new Vec();
 if(item.slot==="head"){
  const head=skull(hero),small=/topknot|plume|hairpin|banner crest|peacock fan|fletch comb|bun cover|back plate/.test(text),backPlate=/back plate/.test(text),wide=/straw hat/.test(text),halo=/sunrise halo/.test(name),hard=/helm|hood|cowl|hat|cap|kabuto/.test(name);
  const factor=small?.45:halo?1.02:wide?1.58:hard?1.32:1.4,target=small?1.08*factor:Math.min(1.08*1.72,Math.max(1.08*factor,size.x*1.12));
  scale=target/Math.max(.005,raw.x);if(/snowflake tiara/.test(name))scale*=hero.job==="gunner"?1.155:1.1;
  if(halo){depthScale=Math.min(1,.18/Math.max(.005,raw.z*scale));base.set(-middle.x*scale,.67-middle.y*scale,head.min.z-.08-real.max.z*scale*depthScale);if(hero.job==="mage"||hero.job==="watar")base.z+=.2}
  else if(backPlate){base.set(0,.58-middle.y*scale,head.min.z-.045-real.max.z*scale);if(hero.job==="mage"||hero.job==="watar")base.z+=.14}
  else if(small){const top=hero.job==="shadow"?-.15:Math.max(head.max.y,look.top)-(/^(?:heavy|dragon|gunner)$/.test(hero.job)?.08:0);base.set(/hairpin/.test(text)?.3-middle.x*scale:-middle.x*scale,top+.025-real.min.y*scale,/plume/.test(text)?-.12-middle.z*scale:-middle.z*scale)}
  else{
   const band=hard?real.min.y+raw.y*.2:item.geometry.parts[0].pos[1];
   if(hard)stretch=clamp((Math.max(head.max.y,look.top)+.06-.58)/Math.max(.05,(real.max.y-band)*scale),1,3.2);
   base.set(-middle.x*scale,.58-band*scale*stretch,-middle.z*scale);
  }
  if(!small&&hero.job!=="shadow"){
   if(hard&&!/oni skull|paulownia leaf|frozen silk|sunrise crest/.test(name))base.y+=.28+(/lion mane|radiant pelt|shadow cowl|horned kabuto|straw hat|iron jingasa|chain veil|pompom winter/.test(name)?.18:0);
   else if(/winged brow circlet|snowflake tiara|ice shard crown|frozen antler crown|earmuff band/.test(name))base.y+=.22;
   if(/^(?:heavy|dragon|gunner)$/.test(hero.job)){
    if(/shadow cowl|horned kabuto|chain veil/.test(name))base.y+=.15;
    if(/crescent moon crest/.test(name))base.y-=.12;
    if(/oni skull cap|paulownia leaf cap/.test(name))base.y-=.16;
   }
   if(/iron jingasa/.test(name))base.y+=.75;
   else if(/pompom winter/.test(name))base.y+=.18;
   else if(/winged brow circlet/.test(name))base.y+=.14;
   else if(/snowflake tiara/.test(name))base.y+=.14;
   else if(/ice shard crown/.test(name))base.y+=.2;
   else if(/frozen antler crown/.test(name))base.y+=/^(?:heavy|dragon|gunner)$/.test(hero.job)?.45:.25;
   if(/shadow cowl|horned kabuto|chain veil/.test(name))base.y+=.12;
   if(/radiant pelt/.test(name))base.y+=.1;
   if(/ice shard crown|frozen antler crown/.test(name))base.y+=.12;
   if(/snowflake tiara/.test(name)){
    if(hero.job==="heavy")base.y+=.04;
    if(hero.job==="ninja")base.y-=.04;
    if(hero.job==="gunner")base.y-=.02;
   }
   if(/crescent moon crest/.test(name)&&!/^(?:heavy|dragon|gunner|shadow)$/.test(hero.job))base.y-=.1;
   if(/oni skull cap/.test(name))base.y-=/(?:heavy|dragon|gunner)/.test(hero.job)?.06:.15;
   if(/paulownia leaf cap/.test(name)&&!/^(?:heavy|dragon|gunner|shadow)$/.test(hero.job))base.y-=.18;
   if(/tourney helm/.test(name)&&/^(?:samurai|falcon|roots|watar)$/.test(hero.job))base.y-=.08;
   if(/oni skull cap/.test(name)&&/^(?:samurai|lancer)$/.test(hero.job))base.y-=.2;
   if(/oni skull cap/.test(name)&&hero.job==="heavy")base.y-=.1;
   if(/paulownia leaf cap/.test(name)&&/^(?:samurai|lancer)$/.test(hero.job))base.y-=.15;
   if(/crescent moon crest/.test(name)&&hero.job==="lancer")base.y-=.06;
   if(/horned kabuto|frozen antler crown/.test(name)&&hero.job==="gunner")base.y-=.06;
  }
  if(small&&hero.job!=="shadow"){
   if(/plume/.test(name)&&!/^(?:heavy|dragon|gunner)$/.test(hero.job))base.y-=.07;
   if(/^(?:samurai|falcon|roots|watar|tide)$/.test(hero.job))base.y-=.07;
  }
 }else if(item.slot==="face"){
  const tiny=/chin|mouth guard|face paint|face charm|cheek crystals|monocle|crown mask/.test(text),lower=/muzzle|half mask|lower.face|mouth|chin|breath|smile|veil|beak/.test(text),brow=/brow/.test(text),full=/full.face|full head|oni mask|fox mask|ice queen/.test(text);
  const headWidth=1.08,target=headWidth*(tiny?.48:full?.94:.78);scale=target/Math.max(.005,raw.x);
  const depth=/beak/.test(text)?.38:.22;scaleZ=Math.min(scale,depth/Math.max(.005,raw.z));
  const y=brow?.54:lower?.24:.4,front=hero.job==="shadow"?.87:.505;
  const aside=tiny&&/cheek|paint|charm|monocle/.test(text)?.25:0;
  base.set(aside-middle.x*scale,y-middle.y*scale,front-real.min.z*scaleZ);
  if(item.id==="ninja-face-01")base.z-=.065;
  if(item.id==="ninja-face-06"&&hero.job==="shadow")base.z-=.03;
  if(item.id==="ice-face-07")base.z-=.035;
  if(item.id==="samurai-face-10")base.z-=.035;
 }else if(item.slot==="neck_back"){
  const cape=/cape|cloak|mantle|drape|horo/.test(text),standard=/standard/.test(text),shoulder=/pauldron|epaulette|shoulder|sode|coif/.test(text),collar=/collar|necklace|choker|scarf|chain|rope/.test(text);
  const back=/cape|cloak|back|standard|coif/.test(text)||item.geometry.offset_h[2]<-.025,front=!back&&/sash|holster|breastplate/.test(text);
  const target=/necklace|choker/.test(text)?.62:shoulder?.96:cape?.9:.78;
  const height=standard?1.05:cape?1.1:shoulder?.42:collar?.42:.72,depth=collar||/feather mantle/.test(text)?.85:/cloak|horo/.test(text)?.65:.42;
  scale=Math.min(target/Math.max(.005,raw.x),height/Math.max(.005,raw.y),depth/Math.max(.005,raw.z));
  base.set(-middle.x*scale,.35-real.max.y*scale,clamp(center.z,-.12,.08)-middle.z*scale);
  if(back)base.z=Math.max(body.min.z,/^(?:heavy|dragon|gunner)$/.test(hero.job)?-.43:-.5)-.035-real.max.z*scale;
  else if(front)base.z=Math.min(body.max.z,.45)+.035-real.min.z*scale;
  if(item.id==="sunknight-neck_back-08")base.z=Math.min(body.max.z,.45)+.035-real.min.z*scale;
  if(item.id==="ice-neck_back-02")base.z=Math.max(body.min.z,-.5)+.03-real.max.z*scale;
  if(item.id==="samurai-neck_back-01"&&/^(?:heavy|dragon|gunner)$/.test(hero.job))base.z+=.025;
  if(back)base.z+=.065;else if(front)base.z-=.065;
  if(/^(?:samurai-neck_back-01|ice-neck_back-09)$/.test(item.id))base.z+=.075;
  else if(/^(?:samurai-neck_back-09|samurai-neck_back-10)$/.test(item.id))base.z+=.05;
  if(item.id==="ice-neck_back-03"&&/^(?:lancer|dragon|falcon|roots|mirror|wameed|madar)$/.test(hero.job))base.z+=.05;
  if(/^(?:falcon|tide|mirror)$/.test(hero.job)&&item.id==="ice-neck_back-09")base.z+=.04;
  if(hero.job==="tide"&&/^(?:sunknight-neck_back-07|samurai-neck_back-02|samurai-neck_back-07)$/.test(item.id))base.z+=item.id==="samurai-neck_back-07"?.09:.05;
  if(hero.job==="tide"&&item.id==="samurai-neck_back-05")base.z+=.04;
  if(hero.job==="tide"&&item.id==="samurai-neck_back-10")base.z-=.1;
 }else if(item.slot==="hands"){
  const target=Math.max(.24,size.x)*1.16;scale=target/Math.max(.005,raw.x);base.set(center.x-middle.x*scale,center.y-middle.y*scale,center.z-middle.z*scale);
 }else if(item.slot==="feet"){
  const target=Math.max(.22,size.x)*1.16;scale=target/Math.max(.005,raw.x);base.set(center.x-middle.x*scale,body.min.y-.02-real.min.y*scale,center.z-middle.z*scale);
 }else{
  const target=/guard|tsuba/.test(text)?.22:/trail|smoke/.test(text)?.24:.17;scale=target/Math.max(.005,raw.x);
  const lift=/pommel|end cap/.test(text)?-.06:/charm|tassel|drops/.test(text)?-.025:/blade|trail/.test(text)?.06:0;
  base.set(-middle.x*scale,lift-middle.y*scale,-middle.z*scale);
 }
 const ruleScale=1+(rule.scale-1)*.25;scale*=ruleScale;if(item.slot==="face"){scaleY=scale;scaleZ*=ruleScale}else{scaleY=scale*stretch;scaleZ=scale*depthScale};
 group.position.set(base.x+rule.offset[0],base.y+rule.offset[1],base.z+rule.offset[2]);group.scale.set(scale*mirror,scaleY,scaleZ);
 group.userData.fit={bodyGroup:rule,measured:size.toArray(),scale,kind:item.slot};
}
function material(spec,hero){
 const kind=spec.metalness>=.35?"metal":spec.roughness>=.75?"cloth":"leather";
 const mat=lit(new Standard({color:spec.color,roughness:spec.roughness,metalness:spec.metalness,emissive:spec.emissive,emissiveIntensity:Math.min(.35,spec.emissive_intensity||0),side:DoubleSide}),kind);
 mat.roughness=spec.roughness;mat.metalness=spec.metalness;
 edgeLight(mat,hero.rim,hero.shadow);mat.userData.owned=true;return mat;
}
export function shedStyleSets(hero){
 for(const piece of hero.styleSetPieces||[]){
  for(const group of piece.groups)group.removeFromParent();
  for(const mat of piece.materials)mat.dispose();
 }
 hero.styleSetPieces=null;
}
export function dressStyleSets(hero,state,trial){
 shedStyleSets(hero);
 const list=hero.root&&hero.rig?wornStyleSets(state,hero.job,trial):[];
 if(!list.length)return;
 hero.styleSetPieces=[];
 for(const item of list){
  const built=styleSetGeometry(item),materials=built.geometries.map((_,i)=>material(item.materials[Math.min(i,item.materials.length-1)],hero));
  const groups=[];
  for(const boneName of item.bones){
   const bone=item.slot==="weapon"?weaponSeat(hero,boneName):hero.rig.getObjectByName(boneName);
   if(!bone)continue;
   const group=new Group();group.name="style-set-anchor-"+item.id;
   built.geometries.forEach((geometry,i)=>{
    const mesh=new Mesh(geometry,materials[i]);mesh.name="style-set-"+item.id;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);
   });
   place(group,item,hero,boneName,bone);bone.add(group);groups.push(group);
  }
  if(groups.length)hero.styleSetPieces.push({item,materials,groups});
  else for(const mat of materials)mat.dispose();
 }
}
export function tendStyleSets(hero){
 const shown=hero.alive!==false;
 for(const piece of hero.styleSetPieces||[])for(const group of piece.groups)group.visible=shown;
}
export function tallStyleSets(hero,visit){
 for(const piece of hero.styleSetPieces||[])for(const group of piece.groups)group.traverse(part=>{if(part.isMesh)visit(part)});
}
