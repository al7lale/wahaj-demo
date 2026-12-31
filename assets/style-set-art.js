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
 let value=match[1].trim();const degrees=value.match(new RegExp("^("+number+")\\s*°"));if(degrees)return num(degrees[1])*Math.PI/180;
 value=value.replace(/Math\.PI|π/g,String(Math.PI)).replace(/[^0-9+\-*/.() ]/g,"");
 if(!value||!/[0-9]/.test(value))return fallback;
 try{return Function('"use strict";return ('+value+")")()}catch{return fallback}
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
   return new Cylinder(parameter(d,["radiusTop"],radius),parameter(d,["radiusBottom"],radius),parameter(d,["height"],.05),segment(d,["radialSegments","radialSeg"],8,3,quality),segment(d,["heightSegments"],1,1,quality),/openEnded\s*(?:=|\s)true/i.test(d)||quality<.19,parameter(d,["thetaStart"],0),expression(d,tau));
  }
  case "ConeGeometry":return new Cone(parameter(d,["base radius","radius"],.02),parameter(d,["height"],.05),segment(d,["radialSegments","radialSeg"],6,3,quality),segment(d,["heightSegments"],1,1,quality),/openEnded\s*(?:=|\s)true/i.test(d)||quality<.19,parameter(d,["thetaStart"],0),expression(d,tau));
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
 const result={geometries,triangles:count*paired,drawCalls:geometries.length,quality,density};cache.set(item.id,result);return result;
}

function fit(item,job){
 const groups={broad:["heavy","dragon","gunner"],adorned:["samurai","falcon","roots","watar"],flowing:["mage","tide","shadow"]};
 const group=Object.keys(groups).find(key=>groups[key].includes(job))??"standard",rule=item.anti_clipping?.[group];
 if(rule&&typeof rule==="object")return rule;
 const text=String(rule??""),offset=text.match(/offset\s*\[([^\]]+)\]/)?.[1].split(",").map(Number)??[0,0,0],scale=Number(text.match(/scale\s*([\d.]+)/)?.[1]??1);
 return {offset,scale};
}
function bounds(hero,bone){
 const box=new Box3(),partBox=new Box3(),inverse=bone.matrixWorld.clone().invert(),matrix=inverse.clone();box.makeEmpty();bone.updateWorldMatrix(true,true);
 const visit=node=>{
  if(/^(?:style-|gear-|flair-|chosen-weapon|weapon-seat)/.test(node.name))return;
  if(node.isMesh&&node.visible){
   const g=node.geometry;if(!g.boundingBox)g.computeBoundingBox();
   if(g.boundingBox){matrix.multiplyMatrices(inverse,node.matrixWorld);partBox.copy(g.boundingBox).applyMatrix4(matrix);box.union(partBox)}
  }
  for(const child of node.children)visit(child);
 };
 visit(bone);if(box.isEmpty())box.set(new Vec(-.2,-.2,-.2),new Vec(.2,.2,.2));return box;
}
function place(group,item,hero,boneName,bone){
 const measured=bounds(hero,bone),size=measured.getSize(new Vec()),center=measured.getCenter(new Vec()),declared=item.geometry.bounds_h;
 let target=size.x||.4,base=center.clone(),offsetUnit=2;
 if(item.slot==="head"){target=Math.max(.55,size.x)*1.03;base.set(0,measured.max.y*.55,0)}
 else if(item.slot==="face"){target=Math.max(.55,size.x)*.84;base.set(0,measured.max.y*.38,measured.max.z*.86)}
 else if(item.slot==="neck_back"){target=Math.max(.62,size.x)*1.12;base.set(0,.16,item.geometry.offset_h[2]<0?measured.min.z*.65:measured.max.z*.35)}
 else if(item.slot==="hands"){target=Math.max(.25,size.x)*1.22;base.set(0,0,.025)}
 else if(item.slot==="feet"){target=Math.max(.26,size.x)*1.18;base.set(0,0,.025)}
 else{target=.24;base.set(0,0,0);offsetUnit=.8}
 const scale=target/Math.max(.005,declared[0]),rule=fit(item,hero.job),offset=item.geometry.offset_h;
 group.position.set(base.x+(offset[0]+rule.offset[0])*offsetUnit,base.y+(offset[1]+rule.offset[1])*offsetUnit,base.z+(offset[2]+rule.offset[2])*offsetUnit);
 const mirror=boneName==="handl"||boneName==="footl"||boneName==="handslotl"?-1:1;
 group.scale.set(scale*rule.scale*mirror,scale*rule.scale,scale*rule.scale);
 group.userData.fit={bodyGroup:fit(item,hero.job),measured:size.toArray(),scale:scale*rule.scale};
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
