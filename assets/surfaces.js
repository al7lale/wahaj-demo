// What things are made of: skin, cloth, leather and metal. One small grain picture is drawn by arithmetic the
// first time it is asked for and shared by every fighter from then on. Nothing here runs once a frame.
import {Bh as Picture,Ei as Repeat} from "./three-runtime.js";

// `grain` is how far the picture moves the roughness, so each surface stays inside its own band.
export const surfaces={
  skin:   {roughness:.78,metalness:0,  grain:.14},
  cloth:  {roughness:.88,metalness:0,  grain:.13},
  leather:{roughness:.62,metalness:.05,grain:.22},
  metal:  {roughness:.30,metalness:.84,grain:.50}
};
const order=["skin","cloth","leather","metal"];
// One channel per surface: every material reads the same picture and only its weights differ.
const weights=Object.fromEntries(order.map((kind,i)=>[kind,order.map((_,j)=>i===j?surfaces[kind].grain:0)]));
const none=[0,0,0,0];
export const grainOf=material=>weights[material?.userData?.surface]??none;

export const grainSize=128;
const linear=1006,mipmapped=1008;
let picture=null;
// Every pattern wraps, so a body can be covered without a seam.
export function paintGrain(size=grainSize){
  const data=new Uint8Array(size*size*4),layer=order.map(()=>new Float32Array(size*size));
  let state=9176;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const lattice=n=>{
    const v=Float32Array.from({length:n*n},random),ease=t=>t*t*(3-2*t);
    return (x,y)=>{
      const u=x/size*n,w=y/size*n,i=Math.floor(u),j=Math.floor(w),a=ease(u-i),b=ease(w-j);
      const at=(p,q)=>v[(q%n)*n+p%n];
      return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
    };
  };
  const broad=lattice(6),pores=lattice(48),slub=lattice(16),wear=lattice(9);
  const cells=Array.from({length:70},()=>[random()*size,random()*size]);
  const strokes=Float32Array.from({length:size},random);
  const wrap=d=>{d=d<0?-d:d;return d<size-d?d:size-d};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=y*size+x;
    layer[0][k]=.65*broad(x,y)+.35*pores(x,y);
    // Threads go over and under each other, and no two are equally thick.
    const over=((x>>3)+(y>>3))%2,along=Math.sin(Math.PI*((over?y:x)%8+.5)/8);
    layer[1][k]=(over?.62:.42)*along+.4*slub(x,y);
    // Creases run where two pebbles of hide meet.
    let near=1e9,next=1e9;
    for(let n=0;n<cells.length;n++){const u=wrap(x-cells[n][0]),w=wrap(y-cells[n][1]),d=u*u+w*w;if(d<near){next=near;near=d}else if(d<next)next=d}
    layer[2][k]=.75*Math.min(1,(Math.sqrt(next)-Math.sqrt(near))/5)+.25*wear(x,y);
    // Long brush strokes with a little uneven wear.
    layer[3][k]=.25*strokes[y]+.3*strokes[(y+1)%size]+.25*strokes[(y+2)%size]+.6*wear(x,y);
  }
  // Every channel is stretched to the full range and centred, so the average roughness is the one in the table.
  layer.forEach((values,c)=>{
    let sum=0,far=0;
    for(const v of values)sum+=v;
    const mean=sum/values.length;
    for(const v of values)far=Math.max(far,Math.abs(v-mean));
    for(let k=0;k<values.length;k++)data[k*4+c]=Math.round(127.5+127.5*(values[k]-mean)/far);
  });
  return data;
}
export function grainMap(){
  if(!picture){
    picture=new Picture(paintGrain(),grainSize,grainSize);
    picture.name="surface-grain";
    picture.wrapS=picture.wrapT=Repeat;
    picture.magFilter=linear;picture.minFilter=mipmapped;picture.generateMipmaps=true;
    picture.needsUpdate=true;
  }
  return picture;
}

// Give a material its surface. The picture is shared: disposing the material never disposes the picture.
export function finish(material,kind,tweak){
  const look=surfaces[kind];
  if(!look||!material?.isMeshStandardMaterial)return material;
  material.userData.surface=kind;
  material.roughness=tweak?.roughness??look.roughness;
  material.metalness=tweak?.metalness??look.metalness;
  material.roughnessMap=grainMap();
  return material;
}
// The body parts of the models by name. Painted parts are refined by their own palette in the shader.
export function surfaceOf(name){
  if(/Eyes/.test(name))return null;
  if(/Sword|Axe|Blade|Shield|Knife|Helmet|Crossbow/i.test(name))return "metal";
  if(/Staff|Wand|Leg|Mug/i.test(name))return "leather";
  if(/Head|Skull|Jaw|Face/i.test(name))return "skin";
  return "cloth";
}

const number=n=>n.toFixed(3),vector=a=>"vec4("+a.map(number).join(",")+")";
const toward=kind=>`
        roughnessFactor=mix(roughnessFactor,${number(surfaces[kind].roughness)},part);
        grainMetal=mix(grainMetal,${number(surfaces[kind].metalness)},part);
        grainKind=mix(grainKind,${vector(weights[kind])},part);`;
// The models are coloured from flat swatches, so their texture coordinates cannot carry a pattern. The grain is
// laid over the resting body instead, from whichever side the surface faces, and moves with the skeleton.
export const grainVertex=source=>"varying vec3 vGrainAt;\n"+source.replace("#include <begin_vertex>","#include <begin_vertex>\nvGrainAt=position;");
export const grainHead="varying vec3 vGrainAt;\nuniform vec4 wahajGrain;\n";
export const grainFragment=source=>source
  .replace("#include <roughnessmap_fragment>",`
      float roughnessFactor=roughness, grainMetal=metalness, grainRelief=0.0;
      #ifdef USE_ROUGHNESSMAP
        vec3 grainFace=abs(cross(dFdx(vGrainAt),dFdy(vGrainAt)));
        vec2 grainAt=grainFace.x>max(grainFace.y,grainFace.z)?vGrainAt.zy:grainFace.y>grainFace.z?vGrainAt.xz:vGrainAt.xy;
        vec4 grain=texture2D(roughnessMap,grainAt*2.2);
        vec4 grainKind=wahajGrain;
        #ifdef USE_MAP
        {
          // One mesh holds a face, a belt and a breastplate. The swatch colour tells them apart.
          vec3 dye=sampledDiffuseColor.rgb+vec3(1e-4);
          float top=max(dye.r,max(dye.g,dye.b)), low=min(dye.r,min(dye.g,dye.b));
          float dull=1.0-smoothstep(.24,.36,(top-low)/top);
          float gold=smoothstep(.26,.34,dye.g/dye.r)*(1.0-smoothstep(.26,.38,dye.b/dye.g))*step(dye.g,dye.r)*smoothstep(.3,.5,dye.r);
          float warm=step(dye.b,dye.g)*step(dye.g,dye.r)*smoothstep(.14,.2,dye.g/dye.r)*smoothstep(.28,.42,(top-low)/top)*(1.0-gold);
          float part=warm*(1.0-smoothstep(.55,.7,top));${toward("leather")}
          part=warm*smoothstep(.6,.78,top)*smoothstep(.3,.4,dye.g/dye.r);${toward("skin")}
          part=max(gold,dull*smoothstep(.93,1.0,dye.b/dye.r)*smoothstep(.02,.04,top)*(1.0-smoothstep(.6,.8,top)));${toward("metal")}
        }
        #endif
        grain-=.5;
        roughnessFactor=clamp(roughnessFactor*(1.0+dot(grain,grainKind)),.05,1.0);
        // Threads and creases stand out. Skin and polished steel stay almost flat.
        grainRelief=dot(grain*grainKind,vec4(.4,1.0,.6,.07));
      #endif`)
  .replace("#include <metalnessmap_fragment>",`
      float metalnessFactor=grainMetal;
      #ifndef USE_ENVMAP
        metalnessFactor*=.4; // nothing around to mirror: keep the body colour of the metal
      #endif`)
  .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      #ifdef USE_ROUGHNESSMAP
      {
        // The same sample as relief. It fades out with distance together with the picture's own mipmaps.
        vec3 along=dFdx(-vViewPosition), up=dFdy(-vViewPosition);
        vec3 a=cross(up,normal), b=cross(normal,along);
        float area=dot(along,a)*faceDirection;
        vec3 slope=sign(area)*(dFdx(grainRelief)*a+dFdy(grainRelief)*b);
        normal=normalize(max(abs(area),1e-9)*normal-slope*.012);
      }
      #endif`);
