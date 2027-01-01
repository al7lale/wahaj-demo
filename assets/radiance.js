import {hi as Texture,gt as SRGB,ne as Mesh,Et as Geometry,yt as Attr,De as Basic,ie as Color} from "./three-runtime.js";
import {look,polished} from "./polish.js";
import {finish,grainOf,grainVertex,grainFragment,grainHead} from "./surfaces.js";

// One shared switch. Materials created on later waves pick up the current value.
const strength={value:1}, backdrop={value:new Color("#8fdcff")}, neutral={value:new Color("#ffe3bd")};
// The light behind the characters follows the realm; allegiance tints it per unit.
export function edgeTone(color){backdrop.value.set(color)}
// Shadow Summon uniforms of a unit that has none, and of parts that must keep their own light, such as eyes.
export const still={value:0};
const plain={amount:still,body:{value:new Color(0)},accent:{value:new Color(0)},core:{value:new Color(0)}};
// One stable key: every lit character material shares a single program, whichever unit it belongs to.
const edgeKey=()=>"wahaj-edge-surface-2";
// A material keeps the first unit it was lit for. `rebind` hands it to another one: the uniforms are pointed at
// the new holders, the program stays the same and nothing is compiled again.
export function edgeLight(material,role=neutral,shadow=plain,rebind=false){
  if(!material?.isMeshStandardMaterial)return;
  const known=material.onBeforeCompile;
  if(known?.edge){
    // A piece made by `lit` has no owner yet: the first unit that wears it takes it.
    if(rebind||known.loose){known.loose=false;known.aim(role,shadow)}
    return;
  }
  let uniforms=null;
  const point=()=>{
    if(!uniforms)return;
    uniforms.wahajRole=role;
    uniforms.shadowAmount=shadow.amount;
    uniforms.shadowBody=shadow.body;
    uniforms.shadowAccent=shadow.accent;
    uniforms.shadowCore=shadow.core;
  };
  const patch=shader=>{
    uniforms=shader.uniforms;
    uniforms.wahajEdge=strength;
    uniforms.wahajSky=backdrop;
    uniforms.wahajGrain={value:grainOf(material)};
    point();
    if(shader.vertexShader)shader.vertexShader=grainVertex(shader.vertexShader);
    shader.fragmentShader=grainHead+"uniform float wahajEdge, shadowAmount;\nuniform vec3 wahajSky, wahajRole, shadowBody, shadowAccent, shadowCore;\n"+grainFragment(shader.fragmentShader).replace("#include <opaque_fragment>",`
      float edge = 1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
      // A soft wrap plus a tight outline, both strongest on upward-facing edges.
      float lift = smoothstep(-.75,.6,normal.y+normal.x*.3);
      float outline = edge*edge*edge;
      vec3 rim = mix(wahajSky,wahajRole,smoothstep(-.5,.5,normal.x));
      // What the lamps alone gave this pixel. The cloak is lit by it, never by the comparison button's edge.
      vec3 bare = outgoingLight;
      outgoingLight += wahajEdge * rim * (outline*(.4+1.5*lift) + smoothstep(.7,.95,edge)*lift*.65);
      // A recruited guardian: folds of dark smoke and a coloured edge. It replaces the light instead of adding
      // to it, and it does not listen to the light comparison button, so allegiance always reads the same.
      if (shadowAmount > 0.0) {
        float lit = min(1.0,dot(bare,vec3(.2126,.7152,.0722)));
        float fold = .5+.5*sin(vViewPosition.y*5.0+normal.x*4.0+normal.y*3.0);
        vec3 smoke = shadowBody*(.45+1.1*lit+.3*fold)+shadowAccent*lit*lit*.07;
        float fresnel = edge*edge*edge;
        vec3 cloak = smoke+shadowAccent*fresnel*(.95+.45*lift)+shadowCore*smoothstep(.74,.98,edge)*.6;
        outgoingLight = mix(outgoingLight,cloak,shadowAmount);
      }
      #include <opaque_fragment>`);
  };
  patch.edge=true;
  patch.aim=(nextRole,nextShadow)=>{role=nextRole;shadow=nextShadow;point()};
  material.onBeforeCompile=patch;
  material.customProgramCacheKey=edgeKey;
  material.needsUpdate=true;
}
// A piece of equipment: its surface and the edge light together. Whoever wears it first lends it their colour.
export function lit(material,kind,tweak){
  const fresh=!material.onBeforeCompile?.edge;
  finish(material,kind,tweak);edgeLight(material);
  if(fresh&&material.onBeforeCompile?.edge)material.onBeforeCompile.loose=true;
  return material;
}

// A tiny painted studio around the arena: sky, horizon and three soft lamps in the colours of the realm.
// The renderer turns it into one small reflection map (32-pixel faces, about a third of a megabyte),
// so steel and gold have something to mirror. Nothing is downloaded.
const equirect=303;
export function realmSky(scene,power=.42){
  const c=document.createElement("canvas");c.width=128;c.height=64;
  const ctx=c.getContext("2d");
  let map=null,eclipse=false;
  function lamp(x,y,r,color,alpha){
    for(const wrap of [-128,0,128]){
      const g=ctx.createRadialGradient(x+wrap,y,0,x+wrap,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color+"00");
      ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x+wrap-r,y-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
  }
  // Where a lamp stands in the picture: turn around the arena across, height above the floor down.
  const spot=([x,y,z])=>[128*(Math.atan2(z,x)/(2*Math.PI)+.5),64*Math.acos(y/Math.hypot(x,y,z))/Math.PI];
  return {
    get texture(){return map},
    paint(rig){
      const sky=ctx.createLinearGradient(0,0,0,64),dark=color=>"#"+new Color(color).multiplyScalar(.34).getHexString();
      sky.addColorStop(0,dark(rig.hemi[0]));sky.addColorStop(.46,"#"+new Color(rig.hemi[0]).multiplyScalar(.6).getHexString());
      sky.addColorStop(.54,dark(rig.hemi[1]));sky.addColorStop(1,"#0c0a12");
      ctx.fillStyle=sky;ctx.fillRect(0,0,128,64);
      for(const [light,r] of [[rig.key,15],[rig.rim,13],[rig.fill,12]]){const [x,y]=spot(light[2]);lamp(x,y,r,light[0],1);lamp(x,y,r*.4,"#ffffff",.8)}
      const next=new Texture(c);
      next.colorSpace=SRGB;next.mapping=equirect;next.generateMipmaps=false;
      map?.dispose();map=next;
      scene.environment=next;this.dim(eclipse);
    },
    dim(on){eclipse=on;scene.environmentIntensity=on?power*.3:power}
  };
}

// Compile all of the tile work into a single sRGB diffuse map once, off the frame loop.
function mosaic(stone){
  const c=document.createElement("canvas");
  c.width=c.height=1536;
  const ctx=c.getContext("2d");
  ctx.scale(1.5,1.5);
  ctx.drawImage(stone,0,0,1024,1024);
  ctx.translate(512,512);
  const gold="#ffd17c",ink="#10263a",blue="#187282",sun="#fff2a3";
  const ring=(r,w,color)=>{
    ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  };
  function gem(x,w,h,col){
    ctx.beginPath();ctx.moveTo(x-w,0);ctx.lineTo(x,-h);ctx.lineTo(x+w,0);ctx.lineTo(x,h);
    ctx.closePath();ctx.fillStyle=col;ctx.fill();
  }
  function repeat(n,fn){
    ctx.save();
    for(let i=0;i<n;i++){fn(i);ctx.rotate(2*Math.PI/n)}
    ctx.restore();
  }
  const shade=ctx.createRadialGradient(-74,-68,20,0,0,510);
  shade.addColorStop(0,"#f9c76955");shade.addColorStop(.57,"#5d839828");shade.addColorStop(1,"#091831bd");
  ctx.fillStyle=shade;ctx.fillRect(-512,-512,1024,1024);
  // Mortar, a bevel on the sunward edge and small brass pins.
  for(let i=0;i<6;i++){
    const r=114+62*i;
    ring(r,3,"#1a1626a0");ring(r+2,1,"#ffebc487");
    repeat(16+8*i,()=>{
      ctx.fillStyle="#17162b90";ctx.fillRect(r,0,62,2);
      ctx.fillStyle="#ffe6b096";ctx.fillRect(r,2,62,1);
      gem(r+8,2,2,gold);
    });
    ctx.rotate(.093);
  }
  ctx.rotate(-.558);
  for(const [r,width,n] of [[97,18,32],[259,28,64],[479,47,80]]){
    ring(r,width+6,ink);ring(r,width+1,gold);ring(r,width-3,ink);
    repeat(n,i=>{
      gem(r,width*.45,width*.55,i%2?gold:blue);
      gem(r,width*.34,width*.4,ink);
      gem(r,width*.16,width*.21,i%2?sun:"#78fff2");
    });
  }
  ring(43,86,ink);ring(73,2,blue);ring(68,1,gold);
  repeat(16,i=>{
    const d=i%2?1:.72;
    ctx.save();ctx.scale(d,d);
    gem(50,39,14,gold);gem(50,33,11,blue);gem(49,25,5,"#86f7e5");
    ctx.restore();
    if(i%2){
      gem(151,43,13,ink);gem(151,39,10,gold);gem(151,30,7,blue);
      gem(151,20,3,sun);gem(212,8,4,gold);
    }
  });
  repeat(24,()=>{
    gem(427,28,14,ink);gem(427,24,11,gold);gem(427,17,8,blue);
    gem(386,9,3,gold);gem(365,4,2,gold);
  });
  ring(18,6,gold);ring(9,18,"#80ffeb");
  ctx.globalCompositeOperation="soft-light";ctx.globalAlpha=.6;
  ctx.drawImage(stone,-512,-512,1024,1024);
  const map=new Texture(c);
  map.colorSpace=SRGB;map.anisotropy=4;
  return map;
}

// Extra scenery shares the horizon shader, including its camera cutaway.
export function arcade(batch,id,low){
  const {loft,quad,tri,build}=batch();
  const glow=({snow:0xb9faff,forest:0x5bffbb,volcano:0xff7432,desert:0xffad5f,cosmic:0xd685ff})[id]??0x64ffef;
  const dark=0x20203d, brass=0xf3b95e,cloth=id==="snow"?0x265a9f:0x86264c;
  const count=low?12:16;
  for(let i=0;i<count;i++){
    const t=(i+.5)*2*Math.PI/count;
    const at=(u,y,r=13.85)=>[r*Math.sin(t)+u*Math.cos(t),y,r*Math.cos(t)-u*Math.sin(t)];
    const [x,,z]=at(0,0);
    // A different skyline at the playable rim. All pieces share one vertex buffer.
    const span=low?3:5;
    const high=3.9+1.2*Math.sin(i*4.17);
    if(id==="snow"||id==="cavern"){
      const ice=id==="snow";
      loft(x,-1,z,1.25,1.5,.89,ice?0xb6dff7:0x49326a,7);
      for(let j=0;j<span;j++){
        const u=j-(span-1)/2;
        const [a,,b]=at(u*.54,0,14.4);
        const h=high/(1+Math.abs(u)*.48);
        const tint=ice?(j%2?0x4680cb:0x6dc5ec):(j%2?0xd778ff:0x673bd2);
        loft(a,-.5,b,.41,h,.27,tint,5,u*.36,4);
        loft(a+u*.36,h-.5,b,.27,.94,0,ice?0xd6ffff:0xffbeff,5,u*.12,2);
      }
      continue;
    }
    if(id==="forest"||id==="ocean"){
      const reef=id==="ocean";
      loft(x,-1,z,1.52,1.44,1.1,reef?0x23497e:0x143731);
      for(let j=0;j<span;j++){
        const [a,,b]=at(Math.sin(j*4)*1.23,0,14.7+Math.cos(j*4));
        const h=high*(.33+.51*(j%3)/2);
        loft(a,0,b,.36,h,.16,reef?0xff776b:0xb3c897,6);
        if(reef){
          for(let s of [-1,1])loft(a,h-.61,b,.19,1,.055,0xff9b68,5,s*.59,1);
        }else{
          loft(a,h-.13,b,.91,.15,.83,0x80ffbe,8,0,2);
          loft(a,h,b,.91,.62,.17,j%2?0x129983:0x7253ac,8);
        }
      }
      continue;
    }
    if(id==="volcano"||id==="castle"){
      const fire=id==="volcano";
      for(let j=0;j<span;j++){
        const [a,,b]=at((j-span/2)*.78,0,14.6);
        const h=fire?high*(.52+.35*Math.cos(j*4)):high+Math.abs(j-span/2);
        loft(a,-1,b,.65,h+1,.43,fire?0x352436:0x372950,5);
        loft(a,h,b,.47,.16,.48,fire?0xff6111:0xefbc83,5,0,2);
        loft(a,h+.16,b,.45,fire?.53:1.7,0,fire?0x451d25:0x8a2355,5);
        if(fire)loft(a,h+.8,b,.11,.4,0,0xff9f34,4,0,7);
      }
      continue;
    }
    if(id==="desert"){
      loft(x,-1,z,.68,high,.33,0xd5804a,4);
      loft(x,high-1,z,.39,.91,0,brass,4);
      for(let k=0;k<9;k++){
        const a=k*2.4,d=1.82;
        const leaf=(r,y,w)=>[x+r*Math.cos(a)-w*Math.sin(a),high-1.4+y,z+r*Math.sin(a)+w*Math.cos(a)];
        for(const s of [-1,1])quad(leaf(0,0,0),leaf(1,.69,s*.41),leaf(d,-.4,0),leaf(1,.7,0),s===1?0x296759:0x56a568,1,1);
      }
      continue;
    }
    if(id==="sky"||id==="cosmic"){
      const tint=id==="sky"?0xffdc86:0xe38cff;
      const pt=(a,r)=>at(r*Math.sin(a),high+r*Math.cos(a),14.5);
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9;
        quad(pt(a,1.6),pt(a,1.42),pt(a+.34,1.42),pt(a+.34,1.6),tint,1,3);
      }
      loft(x,high-.96,z,.02,1,.54,dark,5,0,3);
      loft(x,high+.04,z,.54,.88,0,tint,5,0,3);
      continue;
    }
    const tier=(y,r,h,top,color,wind=0)=>loft(x,y,z,r,h,top,color,8,0,wind);
    tier(-.75,.68,1,.54,dark);tier(.25,.56,.12,.5,brass);
    tier(.37,.42,.84,.29,dark);tier(1.21,.3,.18,.56,brass);
    tier(1.39,.56,.12,.49,dark);
    tier(1.51,.05,.36,.27,glow,2);tier(1.87,.27,.62,0,glow,2);
    if(i%2)continue;
    const r=16.3;
    for(const side of [-1,1]){
      const [px,,pz]=at(side*.94,0,r);
      loft(px,-1,pz,.2,6.8,.1,brass,6);
      loft(px,5.8,pz,.24,.62,0,glow,5,0,2);
    }
    const p=(u,y)=>at(u,y,r);
    quad(p(-1,5.7),p(1,5.7),p(1,5.55),p(-1,5.55),brass);
    quad(p(-.77,5.55),p(.77,5.55),p(.77,2.5),p(-.77,2.5),cloth,1,1);
    tri(p(-.77,2.5),p(.77,2.5),p(0,1.58),cloth,1,1);
    const star=(a,d)=>at(Math.sin(a)*d,3.85+Math.cos(a)*d,16.25);
    for(let k=0;k<16;k++)tri(star(k*Math.PI/8,k%2?.27:.65),star((k+1)*Math.PI/8,k%2?.65:.27),star(0,0),brass,1.22,1);
  }
  return build();
}

export function radiance(floor,stone,world,sun,rim,warm,english,pose){
  const old=floor.material.map;
  const enhanced=mosaic(stone);
  const base=[sun,rim,warm].map(l=>l.position.clone());
  let enabled=true;
  try{enabled=localStorage.getItem("wahaj-light")!=="off"}catch{}
  const button=document.createElement("button");
  button.id="compare-light";button.type="button";
  Object.assign(button.style,{color:"#ffdc89",border:"1px solid #d2a657",fontWeight:900,fontSize:"17px",touchAction:"manipulation",minWidth:"38px",height:"38px",background:"#172235db",borderRadius:"8px"});
  document.getElementById("helpmini").after(button);
  const update=()=>{
    floor.material.map=enabled?enhanced:old;
    strength.value=enabled?(polished?look.edge:1):0;
    world.enhance(enabled);
    pose(enabled);
    if(!enabled)[sun,rim,warm].forEach((l,i)=>l.position.copy(base[i]));
    button.textContent=enabled?"✦":"◇";
    button.title=english?(enabled?"Show original":"Show enhanced"):(enabled?"عرض الأصل":"عرض التحسينات");
    button.setAttribute("aria-label",button.title);
    button.setAttribute("aria-pressed",String(enabled));
  };
  button.addEventListener("click",()=>{
    enabled=!enabled;update();
    try{localStorage.setItem("wahaj-light",enabled?"on":"off")}catch{}
  });
  update();
}

// The one soft stamp every contact shadow is printed with: a dark core under the feet that melts into nothing.
let stamp=null;
export function contactStamp(){
  if(stamp)return stamp;
  const c=document.createElement("canvas");
  c.width=c.height=64;
  const ctx=c.getContext("2d"),r=ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [at,color] of [[0,"#0d0718f0"],[.22,"#0f081ddc"],[.45,"#130b2496"],[.7,"#180e2b3a"],[.88,"#1b122a0d"],[1,"#1c132800"]])r.addColorStop(at,color);
  ctx.fillStyle=r;ctx.fillRect(0,0,64,64);
  stamp=new Texture(c);stamp.colorSpace=SRGB;
  return stamp;
}
export const contactMaterial=()=>new Basic({map:contactStamp(),transparent:true,depthWrite:false,toneMapped:false});

// All contact shadows use one texture, one dynamic mesh and a bounded vertex buffer.
// A stamp is three points across and three along, so it bends over the ramps instead of cutting into them.
export function shadowPool(scene,height){
  const limit=64,xyz=new Float32Array(limit*27),uv=[],idx=[];
  for(let j=0;j<limit;j++)for(let k=0;k<9;k++){
    const col=k%3,row=(k-col)/3,i=9*j+k;
    uv.push(col/2,row/2);
    // Wound to face up. Facing down, the graphics card would throw every stamp away.
    if(col<2&&row<2)idx.push(i,i+1,i+4,i+4,i+3,i);
  }
  const geo=new Geometry(),pos=new Attr(xyz,3);
  geo.setAttribute("position",pos);geo.setAttribute("uv",new Attr(new Float32Array(uv),2));
  geo.setIndex(idx);
  const pool=new Mesh(geo,contactMaterial());
  pool.name="Contact shadows";
  pool.frustumCulled=false;pool.renderOrder=-5;pool.visible=false;
  scene.add(pool);
  let count=0;
  // Key light azimuth. With real shadows on, the stamp is a tight contact core.
  // Without them it stretches away from the light and carries the whole shadow.
  const dx=.6, dz=-.8;
  let long=false;
  // One shadow per body: the unit's own dark disc rests while this pool draws it, and returns when it does not.
  function shadow(actor,on){
    if(!actor)return;
    const drawn=on && actor.alive && actor.root.visible && count<limit;
    if(actor.blob)actor.blob.visible=!drawn;
    if(!drawn)return;
    // A body in the air touches less of the floor.
    const air=1/(1+.45*Math.max(0,(actor.hop||0)+(actor.hover||0)));
    const w=(actor.radius||.46)*(long?1.3:1.55)*air, l=w*(long?1.9:.95), i=count++*9;
    const lift=long?w*.85:w*.12, x=actor.pos.x+dx*lift, z=actor.pos.z+dz*lift;
    const ax=dx*l, az=dz*l, bx=-dz*w, bz=dx*w;
    for(let k=0;k<9;k++){
      const col=k%3-1,row=(k-k%3)/3-1,px=x+bx*col+ax*row;
      pos.setXYZ(i+k,px,height(scene,px)+.026,z+bz*col+az*row);
    }
  }
  const draw=(game,stretched=false)=>{
    long=stretched;
    count=0;
    const on=!!strength.value && !game.inspecting;
    shadow(game.active(),on);
    for(const enemy of game.enemies)shadow(enemy,on);
    for(const ally of game.allies)shadow(ally,on);
    for(const remote of game.remoteFighters)shadow(remote.hero,on);
    pool.visible=count>0;
    geo.setDrawRange(0,count*24);
    if(count)pos.needsUpdate=true;
  };
  // Nobody of the last fight stands here any more: its stamps must not stay on the floor of the camera preview.
  draw.rest=()=>{count=0;pool.visible=false;geo.setDrawRange(0,0)};
  return draw;
}
